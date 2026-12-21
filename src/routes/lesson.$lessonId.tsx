import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Heart, Lock, Star, X } from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { Jp, SpeakButton } from "@/components/Jp";
import { Kumo } from "@/components/Kumo";
import { QButton } from "@/components/QButton";
import { BreakNote, Rewards, StoppingPoint } from "@/components/Rewards";
import { iconButtonClass, SessionTopBar } from "@/components/SessionTopBar";
import { formatCountdown, HeartsPill } from "@/components/StatusBar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getLesson } from "@/game/curriculum";
import {
  goalMetToday,
  isLessonUnlocked,
  nextHeartInMs,
  rewardSnapshot,
  todayXp,
} from "@/game/engine";
import { actions, useGame, useNow } from "@/game/store";
import type { Exercise, Lesson } from "@/game/types";

export const Route = createFileRoute("/lesson/$lessonId")({
  loader: ({ params }) => {
    const lesson = getLesson(params.lessonId);
    if (!lesson) throw notFound();
    return { title: lesson.title, number: lesson.number, exerciseCount: lesson.exercises.length };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `Lesson ${loaderData.number}: ${loaderData.title} — Nihongo Quest`
      : "Lesson — Nihongo Quest";
    const description = loaderData
      ? `Practice “${loaderData.title}” in Japanese with ${loaderData.exerciseCount} interactive exercises and spoken audio.`
      : "A beginner Japanese lesson on Nihongo Quest.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: LessonPage,
  notFoundComponent: LessonMissing,
  errorComponent: LessonError,
});

function Centered({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      {children}
    </main>
  );
}

function LessonMissing() {
  return (
    <Centered>
      <Kumo mood="think" size={120} />
      <h1 className="text-2xl font-semibold">Lesson not found</h1>
      <p className="text-muted-foreground">Kumo couldn't find that lesson.</p>
      <QButton asChild size="lg">
        <Link to="/">Back to lessons</Link>
      </QButton>
    </Centered>
  );
}

function LessonError() {
  return (
    <Centered>
      <Kumo mood="sad" size={120} />
      <h1 className="text-2xl font-semibold">This lesson didn't load</h1>
      <QButton asChild size="lg">
        <Link to="/">Back to lessons</Link>
      </QButton>
    </Centered>
  );
}

function OutOfHearts({ title }: { title: string }) {
  const game = useGame();
  const now = useNow();
  const next = nextHeartInMs(game, now);
  return (
    <Centered>
      <Kumo mood="sleepy" size={132} float />
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="max-w-xs font-semibold text-muted-foreground">
        Time for a little rest. Hearts refill on their own, one every 15 minutes — and review
        practice never needs them.
      </p>
      {next !== null && (
        <p
          className="flex items-center gap-2 rounded-full bg-card px-4 py-2 font-display text-lg font-semibold"
          data-testid="next-heart"
        >
          <Heart className="size-5 fill-heart text-heart" aria-hidden />
          Next heart in <span className="tabular-nums">{formatCountdown(next)}</span>
        </p>
      )}
      <div className="grid w-full max-w-xs gap-3 pt-2">
        <QButton asChild size="lg" block>
          <Link to="/review">Practice without hearts</Link>
        </QButton>
        <QButton asChild variant="outline" size="lg" block>
          <Link to="/">Back to lessons</Link>
        </QButton>
      </div>
    </Centered>
  );
}

type Phase = "intro" | "play" | "done" | "failed";

function LessonPage() {
  const { lessonId } = Route.useParams();
  const lesson = getLesson(lessonId);
  const game = useGame();
  if (!lesson) return <LessonMissing />;
  if (!isLessonUnlocked(game, lesson.id)) {
    return (
      <Centered>
        <span className="flex size-20 items-center justify-center rounded-3xl bg-muted text-muted-foreground">
          <Lock className="size-9" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">This lesson is locked</h1>
        <p className="max-w-xs font-semibold text-muted-foreground">
          Finish the lessons before “{lesson.title}” to open it.
        </p>
        <QButton asChild size="lg">
          <Link to="/">Back to lessons</Link>
        </QButton>
      </Centered>
    );
  }
  return <LessonSession key={lesson.id} lesson={lesson} />;
}

function LessonSession({ lesson }: { lesson: Lesson }) {
  const game = useGame();
  const now = useNow(5000);
  const navigate = useNavigate();
  const total = lesson.exercises.length;
  const [phase, setPhase] = useState<Phase>("intro");
  const [before] = useState(() => rewardSnapshot(game, now));
  const [queue, setQueue] = useState<Exercise[]>(lesson.exercises);
  const [pos, setPos] = useState(0);
  const [solved, setSolved] = useState(0);
  const missed = useRef(new Set<string>());
  const [outcome, setOutcome] = useState<{ xp: number; first: boolean; score: number } | null>(
    null,
  );
  const current = queue[pos];

  const onChecked = useCallback(
    (correct: boolean) => {
      if (!current) return;
      actions.recordAnswer(current.id, correct);
      if (!correct) {
        missed.current.add(current.id);
        actions.loseHeart();
      }
    },
    [current],
  );

  const onNext = (correct: boolean) => {
    if (!current) return;
    if (!correct) {
      if (game.hearts <= 0) {
        setPhase("failed");
        return;
      }
      setQueue((q) => [...q, current]);
      setPos((p) => p + 1);
      return;
    }
    setSolved((s) => s + 1);
    if (pos + 1 >= queue.length) {
      const score = total - missed.current.size;
      const result = actions.completeLesson(lesson.id, score);
      setOutcome({ xp: result.xpEarned, first: result.firstCompletion, score });
      setPhase("done");
      return;
    }
    setPos((p) => p + 1);
  };

  if (phase === "failed") return <OutOfHearts title="Out of hearts" />;

  if (phase === "intro") {
    if (game.hearts <= 0) return <OutOfHearts title="No hearts left" />;
    return (
      <main className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between gap-3 px-4 pt-4">
          <Link to="/" aria-label="Back to lessons" className={iconButtonClass}>
            <X className="size-6" aria-hidden />
          </Link>
          <HeartsPill />
        </div>
        <div className="flex-1 px-4 pb-6">
          <div className="flex items-center gap-3 pb-4 pt-2">
            <Kumo size={72} float className="shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                Lesson {lesson.number}
              </p>
              <h1 className="text-3xl font-semibold">{lesson.title}</h1>
              <p lang="ja" className="font-semibold text-muted-foreground">
                {lesson.jp}
              </p>
            </div>
          </div>
          {lesson.tip && (
            <p
              className="mb-4 rounded-2xl border-2 border-primary/30 bg-secondary p-3 text-sm font-semibold"
              data-testid="lesson-tip"
            >
              <span className="font-extrabold">Tip: </span>
              {lesson.tip}
            </p>
          )}
          <h2 className="pb-2 text-lg font-semibold">Words in this lesson</h2>
          <ul className="grid gap-2">
            {lesson.vocab.map((word) => (
              <li
                key={word.jp}
                className="flex items-center gap-3 rounded-2xl border-2 border-border bg-card p-2.5"
              >
                <SpeakButton text={word.jp} />
                <div className="min-w-0 flex-1">
                  <Jp text={word.jp} className="text-lg font-bold" />
                </div>
                <span className="max-w-[45%] text-right text-sm font-semibold text-muted-foreground">
                  {word.en}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="safe-bottom sticky bottom-0 border-t-2 border-border bg-background px-4 pt-4">
          <QButton block size="lg" onClick={() => setPhase("play")}>
            {game.lessons[lesson.id] ? "Practice again" : "Start lesson"}
          </QButton>
          {game.lessons[lesson.id] && (
            <p className="pt-2 text-center text-xs font-semibold text-muted-foreground">
              You've already earned this lesson's XP. Practice runs are just for fun.
            </p>
          )}
        </div>
      </main>
    );
  }

  if (phase === "done" && outcome) {
    const earned = todayXp(game, now);
    const met = goalMetToday(game, now);
    return (
      <Centered>
        <Kumo mood="cheer" size={148} float />
        <h1 className="text-3xl font-semibold">Lesson complete!</h1>
        <div className="grid w-full max-w-xs grid-cols-2 gap-3">
          <div
            className="rounded-3xl border-2 border-border bg-card p-4"
            data-testid="lesson-xp"
            data-xp={outcome.xp}
          >
            <p className="flex items-center justify-center gap-1 font-display text-2xl font-semibold">
              <Star className="size-6 fill-sun text-sun" aria-hidden />+{outcome.xp} XP
            </p>
            <p className="text-xs font-bold text-muted-foreground">
              {outcome.first ? "First completion" : "Practice run"}
            </p>
          </div>
          <div className="rounded-3xl border-2 border-border bg-card p-4">
            <p className="font-display text-2xl font-semibold">
              {outcome.score}/{total}
            </p>
            <p className="text-xs font-bold text-muted-foreground">Right first time</p>
          </div>
        </div>
        {!outcome.first && (
          <p className="max-w-xs text-sm font-semibold text-muted-foreground">
            XP is awarded the first time you complete a lesson. Review practice still earns XP.
          </p>
        )}
        <p className="max-w-xs text-sm font-bold">
          {met
            ? `Daily goal reached — ${game.streak} day streak!`
            : `${Math.max(0, game.dailyGoal - earned)} XP to go for today's goal.`}
        </p>
        <Rewards before={before} />
        {missed.current.size > 0 && (
          <p className="max-w-xs text-sm font-semibold text-muted-foreground">
            {missed.current.size} missed item{missed.current.size === 1 ? "" : "s"} added to your
            review queue.
          </p>
        )}
        <BreakNote className="max-w-xs" />
        <StoppingPoint goalMet={met} />
        <QButton size="lg" block className="max-w-xs" onClick={() => void navigate({ to: "/" })}>
          Continue
        </QButton>
      </Centered>
    );
  }

  if (!current) return <LessonMissing />;

  return (
    <main className="flex min-h-dvh flex-col">
      <SessionTopBar
        value={solved}
        max={total}
        right={<HeartsPill />}
        close={
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button type="button" aria-label="Quit lesson" className={iconButtonClass}>
                <X className="size-6" aria-hidden />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Quit this lesson?</AlertDialogTitle>
                <AlertDialogDescription>
                  You can stop any time. This lesson will start from the beginning next time.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep learning</AlertDialogCancel>
                <AlertDialogAction onClick={() => void navigate({ to: "/" })}>
                  Quit
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />
      <ExercisePlayer
        key={pos}
        exercise={current}
        onChecked={onChecked}
        onNext={onNext}
        wrongNote={
          game.hearts > 0 ? "You'll see this one again before the lesson ends." : undefined
        }
      />
    </main>
  );
}
