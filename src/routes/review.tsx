import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Dumbbell, HeartOff, RefreshCw, Star, X } from "lucide-react";
import { useCallback, useState } from "react";
import { useImmersive } from "@/components/AppShell";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { Kumo } from "@/components/Kumo";
import { Card, PageHeader } from "@/components/PageHeader";
import { QButton } from "@/components/QButton";
import { BreakNote, Rewards, StoppingPoint } from "@/components/Rewards";
import { iconButtonClass, SessionTopBar } from "@/components/SessionTopBar";
import { LESSONS, getExercise } from "@/game/curriculum";
import {
  PRACTICE_XP,
  PRACTICE_XP_DAILY_CAP,
  REVIEW_XP,
  dailyOf,
  dueItems,
  goalMetToday,
  nextDueAt,
  rewardSnapshot,
  type RewardSnapshot,
} from "@/game/engine";
import { shuffle } from "@/game/shuffle";
import { actions, useGame, useNow } from "@/game/store";
import type { Exercise, Rating } from "@/game/types";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review — Nihongo Quest" },
      {
        name: "description",
        content:
          "Practice the Japanese words and sentences you missed, spaced out so they stick. No hearts needed.",
      },
      { property: "og:title", content: "Review — Nihongo Quest" },
      {
        property: "og:description",
        content:
          "Practice the Japanese words and sentences you missed, spaced out so they stick. No hearts needed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewPage,
});

const SESSION_SIZE = 10;
const PRACTICE_SIZE = 6;

type Mode = "due" | "free";
interface Session {
  mode: Mode;
  items: Exercise[];
  before: RewardSnapshot;
}

function formatWait(ms: number): string {
  const minutes = Math.ceil(ms / 60000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

function ReviewPage() {
  const game = useGame();
  const now = useNow(5000);
  const [session, setSession] = useState<Session | null>(null);
  const [pos, setPos] = useState(0);
  const [right, setRight] = useState(0);
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);

  useImmersive(session !== null);

  const due = dueItems(game, now);
  const queued = Object.keys(game.srs).length;
  const nextDue = nextDueAt(game, now);
  const completedLessons = LESSONS.filter((l) => game.lessons[l.id]);

  const start = (mode: Mode) => {
    const items =
      mode === "due"
        ? due
            .slice(0, SESSION_SIZE)
            .map(getExercise)
            .filter((e): e is Exercise => !!e)
        : shuffle(completedLessons.flatMap((l) => l.exercises)).slice(0, PRACTICE_SIZE);
    if (items.length === 0) return;
    setSession({ mode, items, before: rewardSnapshot(game, now) });
    setPos(0);
    setRight(0);
    setXp(0);
    setFinished(false);
  };

  const current = session?.items[pos];
  const mode = session?.mode;

  const onChecked = useCallback(
    (correct: boolean) => {
      if (!current) return;
      actions.recordAnswer(current.id, correct);
      if (correct) {
        setRight((r) => r + 1);
        if (mode === "free") {
          const earned = actions.addPracticeXp();
          setXp((x) => x + earned);
        }
      }
    },
    [current, mode],
  );

  const onNext = (correct: boolean, rating?: Exclude<Rating, "again">, skipped?: boolean) => {
    if (!session || !current) return;
    if (correct && !skipped && session.mode === "due") {
      actions.completeReview(current.id, rating ?? "good");
      setXp((x) => x + REVIEW_XP);
    }
    if (pos + 1 >= session.items.length) {
      actions.finishPractice();
      setFinished(true);
    } else setPos((p) => p + 1);
  };

  if (session && finished) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <Kumo mood={right > 0 ? "cheer" : "happy"} size={140} float />
        <h1 className="text-3xl font-semibold">
          {session.mode === "due" ? "Review complete!" : "Practice complete!"}
        </h1>
        <div className="grid w-full max-w-xs grid-cols-2 gap-3">
          <div
            className="rounded-3xl border-2 border-border bg-card p-4"
            data-testid="review-xp"
            data-xp={xp}
          >
            <p className="flex items-center justify-center gap-1 font-display text-2xl font-semibold">
              <Star className="size-6 fill-sun text-sun" aria-hidden />+{xp} XP
            </p>
            <p className="text-xs font-bold text-muted-foreground">Earned</p>
          </div>
          <div className="rounded-3xl border-2 border-border bg-card p-4">
            <p className="font-display text-2xl font-semibold">
              {right}/{session.items.length}
            </p>
            <p className="text-xs font-bold text-muted-foreground">Correct</p>
          </div>
        </div>
        <Rewards before={session.before} />
        <BreakNote className="max-w-xs" />
        <StoppingPoint goalMet={goalMetToday(game, now)} />
        <div className="grid w-full max-w-xs gap-3">
          <QButton size="lg" block onClick={() => setSession(null)}>
            Back to review
          </QButton>
          <QButton asChild variant="outline" size="lg" block>
            <Link to="/">Lessons</Link>
          </QButton>
        </div>
      </main>
    );
  }

  if (session && current) {
    return (
      <main className="flex min-h-dvh flex-col">
        <SessionTopBar
          value={pos}
          max={session.items.length}
          close={
            <button
              type="button"
              aria-label="End session"
              className={iconButtonClass}
              onClick={() => setSession(null)}
            >
              <X className="size-6" aria-hidden />
            </button>
          }
          right={
            <span className="flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground">
              <HeartOff className="size-4" aria-hidden />
              No hearts needed
            </span>
          }
        />
        <ExercisePlayer
          key={`${session.mode}-${pos}`}
          exercise={current}
          onChecked={onChecked}
          onNext={onNext}
          withRating={session.mode === "due"}
          wrongNote="It'll come back for review in 5 minutes."
        />
      </main>
    );
  }

  return (
    <main>
      <PageHeader title="Review" subtitle="Practice what you missed — no hearts needed">
        <Kumo mood={due.length > 0 ? "think" : "happy"} size={64} className="shrink-0" />
      </PageHeader>
      <div className="grid gap-4 px-4">
        <Card>
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-streak">
              <RefreshCw className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold" data-testid="due-count" data-due={due.length}>
                {due.length} due now
              </h2>
              <p className="text-sm font-semibold text-muted-foreground">
                {queued} item{queued === 1 ? "" : "s"} in your review queue
              </p>
            </div>
          </div>
          {due.length > 0 ? (
            <QButton block size="lg" className="mt-4" onClick={() => start("due")}>
              Start review
            </QButton>
          ) : (
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">
              <Clock className="size-5 shrink-0" aria-hidden />
              {nextDue !== null
                ? `Nothing due right now. Next review in about ${formatWait(nextDue - now)}.`
                : "Nothing to review yet. Items you miss in lessons show up here."}
            </p>
          )}
          <p className="mt-3 text-xs font-semibold text-muted-foreground">
            Each correct review earns {REVIEW_XP} XP. Missed again? It returns in 5 minutes.
            Otherwise you choose Hard, Good or Easy, and the gaps grow each time you remember.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Dumbbell className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold">Free practice</h2>
              <p className="text-sm font-semibold text-muted-foreground">
                {PRACTICE_SIZE} random exercises from lessons you've finished
              </p>
            </div>
          </div>
          {completedLessons.length > 0 ? (
            <QButton block size="lg" variant="soft" className="mt-4" onClick={() => start("free")}>
              Start practice
            </QButton>
          ) : (
            <p className="mt-4 rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">
              Finish your first lesson to unlock free practice.
            </p>
          )}
          <p className="mt-3 text-xs font-semibold text-muted-foreground">
            {dailyOf(game, now).practiceXp >= PRACTICE_XP_DAILY_CAP
              ? "You've collected today's practice XP. Practising more still helps your memory."
              : `Each correct answer earns ${PRACTICE_XP} XP, up to ${PRACTICE_XP_DAILY_CAP} XP a day.`}{" "}
            Anything you miss joins your review queue.
          </p>
        </Card>
      </div>
    </main>
  );
}
