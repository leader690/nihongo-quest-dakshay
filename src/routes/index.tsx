import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronRight, Lock, RefreshCw, Target } from "lucide-react";
import { Kumo } from "@/components/Kumo";
import { Card, ProgressBar } from "@/components/PageHeader";
import { QButton } from "@/components/QButton";
import { StatusBar } from "@/components/StatusBar";
import { LESSONS, UNITS } from "@/game/curriculum";
import {
  completedCount,
  dueItems,
  goalMetToday,
  isLessonUnlocked,
  isUnitUnlocked,
  todayXp,
} from "@/game/engine";
import { useGame, useNow } from "@/game/store";
import type { Lesson } from "@/game/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nihongo Quest — Learn beginner Japanese with Kumo" },
      {
        name: "description",
        content:
          "Twelve bite-sized Japanese lessons for complete beginners: greetings, numbers, food, family, places and first sentences.",
      },
      { property: "og:title", content: "Nihongo Quest — Learn beginner Japanese with Kumo" },
      {
        property: "og:description",
        content:
          "Twelve bite-sized Japanese lessons for complete beginners: greetings, numbers, food, family, places and first sentences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function LessonRow({ lesson, state }: { lesson: Lesson; state: "done" | "next" | "locked" }) {
  const body = (
    <>
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-semibold",
          state === "done" && "bg-success text-success-foreground",
          state === "next" && "bg-primary text-primary-foreground",
          state === "locked" && "bg-muted text-muted-foreground",
        )}
        aria-hidden
      >
        {state === "done" ? <Check className="size-6" /> : state === "locked" ? <Lock className="size-5" /> : lesson.number}
      </span>
      <span className="min-w-0 text-left">
        <span className="block truncate font-display text-lg font-semibold">{lesson.title}</span>
        <span lang="ja" className="block truncate text-sm font-semibold text-muted-foreground">
          {lesson.jp}
        </span>
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-bold">
        {state === "done" && <span className="text-success-deep">Practice</span>}
        {state === "next" && <span className="text-primary">Start</span>}
        {state === "locked" && <span className="text-muted-foreground">Locked</span>}
        {state !== "locked" && <ChevronRight className="size-5 text-muted-foreground" aria-hidden />}
      </span>
    </>
  );
  const base = "flex min-h-18 w-full items-center gap-3 rounded-2xl px-3 py-3";
  if (state === "locked") {
    return (
      <div
        className={cn(base, "border-2 border-dashed border-border bg-muted/50")}
        aria-label={`Lesson ${lesson.number}: ${lesson.title}. Locked — finish the lesson before it first.`}
      >
        {body}
      </div>
    );
  }
  return (
    <Link
      to="/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      aria-label={`Lesson ${lesson.number}: ${lesson.title}. ${state === "done" ? "Completed, practice again" : "Start"}`}
      className={cn(
        base,
        "raised cursor-pointer bg-card hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        state === "next" ? "border-primary" : "border-edge",
      )}
    >
      {body}
    </Link>
  );
}

function Index() {
  const game = useGame();
  const now = useNow(5000);
  const earned = todayXp(game, now);
  const met = goalMetToday(game, now);
  const due = dueItems(game, now).length;
  const done = completedCount(game);
  const nextLesson = LESSONS.find((l) => !game.lessons[l.id]);

  return (
    <main>
      <header className="flex items-center justify-between gap-2 px-4 pt-5">
        <div className="flex min-w-0 items-center gap-2">
          <Kumo size={40} className="shrink-0" />
          <h1 className="text-lg leading-tight font-semibold">Nihongo Quest</h1>
        </div>
        <StatusBar />
      </header>

      <div className="grid gap-4 px-4 pt-5">
        <Card className="flex items-center gap-4">
          <Kumo mood={met ? "cheer" : game.hearts === 0 ? "sleepy" : "happy"} size={84} float className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-display text-lg font-semibold">
              <Target className="size-5 text-primary" aria-hidden />
              {met ? "Daily goal reached!" : "Today's goal"}
            </p>
            <p className="mb-2 text-sm font-semibold text-muted-foreground" data-testid="daily-progress">
              {Math.min(earned, game.dailyGoal)} / {game.dailyGoal} XP
              {earned > game.dailyGoal ? ` (+${earned - game.dailyGoal} bonus)` : ""}
            </p>
            <ProgressBar value={earned} max={game.dailyGoal} label="Daily XP goal" tone={met ? "success" : "sun"} />
            <p className="mt-2 text-xs font-semibold text-muted-foreground">
              {met
                ? `Streak safe for today — ${game.streak} day${game.streak === 1 ? "" : "s"} and counting.`
                : "Reach your goal to grow your streak."}
            </p>
          </div>
        </Card>

        {due > 0 && (
          <Card className="flex items-center gap-3 bg-sun-soft">
            <RefreshCw className="size-6 shrink-0 text-streak" aria-hidden />
            <p className="min-w-0 flex-1 text-sm font-bold">
              {due} item{due === 1 ? "" : "s"} ready to review
            </p>
            <QButton asChild variant="outline" className="shrink-0">
              <Link to="/review">Review</Link>
            </QButton>
          </Card>
        )}

        {UNITS.map((unit) => {
          const unlocked = isUnitUnlocked(game, unit.id);
          const unitDone = unit.lessons.filter((l) => game.lessons[l.id]).length;
          return (
            <section key={unit.id} aria-labelledby={`${unit.id}-title`} className="grid gap-3 pt-2">
              <div className={cn("rounded-3xl p-4", unlocked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                <p className="text-xs font-extrabold uppercase tracking-widest opacity-80">
                  Unit {unit.number} · {unitDone}/{unit.lessons.length} lessons
                </p>
                <h2 id={`${unit.id}-title`} className="flex items-center gap-2 text-2xl font-semibold">
                  {!unlocked && <Lock className="size-5" aria-hidden />}
                  {unit.title}
                </h2>
                <p lang="ja" className="text-sm font-semibold opacity-90">
                  {unit.jp}
                </p>
                <p className="mt-1 text-sm font-medium opacity-90">
                  {unlocked ? unit.description : `Finish Unit ${unit.number - 1} to unlock.`}
                </p>
              </div>
              <ol className="grid gap-3">
                {unit.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <LessonRow
                      lesson={lesson}
                      state={
                        game.lessons[lesson.id]
                          ? "done"
                          : isLessonUnlocked(game, lesson.id)
                            ? "next"
                            : "locked"
                      }
                    />
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        {!nextLesson && (
          <Card className="text-center">
            <Kumo mood="cheer" size={96} className="mx-auto" />
            <h2 className="mt-2 text-xl font-semibold">You finished all {done} lessons!</h2>
            <p className="text-sm font-semibold text-muted-foreground">
              Keep your streak alive with review practice.
            </p>
          </Card>
        )}
      </div>
    </main>
  );
}
