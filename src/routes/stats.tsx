import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  Flame,
  Languages,
  Lock,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import type { ReactNode } from "react";
import { Kumo } from "@/components/Kumo";
import { Card, PageHeader, ProgressBar } from "@/components/PageHeader";
import { LESSONS, UNITS } from "@/game/curriculum";
import {
  BADGES,
  completedCount,
  dateKey,
  dueItems,
  goalMetToday,
  levelInfo,
  shiftDateKey,
  todayXp,
} from "@/game/engine";
import { useGame, useNow } from "@/game/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Progress — Nihongo Quest" },
      {
        name: "description",
        content:
          "See your Japanese learning streak, XP, accuracy and lesson progress in Nihongo Quest.",
      },
      { property: "og:title", content: "Progress — Nihongo Quest" },
      {
        property: "og:description",
        content:
          "See your Japanese learning streak, XP, accuracy and lesson progress in Nihongo Quest.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StatsPage,
});

function Stat({
  icon,
  value,
  label,
  testId,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  testId: string;
}) {
  return (
    <div className="rounded-3xl border-2 border-border bg-card p-4" data-testid={testId}>
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-display text-2xl font-semibold">{value}</span>
      </div>
      <p className="mt-1 text-sm font-bold text-muted-foreground">{label}</p>
    </div>
  );
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function StatsPage() {
  const game = useGame();
  const now = useNow(15000);
  const today = dateKey(now);
  const done = completedCount(game);
  const answered = game.stats.correct + game.stats.incorrect;
  const accuracy = answered > 0 ? Math.round((game.stats.correct / answered) * 100) : null;
  const words = LESSONS.filter((l) => game.lessons[l.id]).reduce((n, l) => n + l.vocab.length, 0);
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = shiftDateKey(today, i - 6);
    const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
    return { key, xp: game.history[key] ?? 0, day: WEEKDAYS[new Date(y, m - 1, d).getDay()] ?? "" };
  });
  const peak = Math.max(game.dailyGoal, ...week.map((d) => d.xp));
  const level = levelInfo(game.xp);
  const earnedBadges = BADGES.filter((b) => b.earned(game)).length;

  return (
    <main>
      <PageHeader title="Progress" subtitle="Every little cloud counts">
        <Kumo mood={goalMetToday(game, now) ? "cheer" : "happy"} size={64} className="shrink-0" />
      </PageHeader>
      <div className="grid gap-4 px-4">
        <Card className="flex items-center gap-3">
          <span
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-2xl font-semibold text-primary-foreground"
            data-testid="stat-level"
          >
            {level.level}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2 pb-1.5">
              <h2 className="flex items-center gap-1.5 text-xl font-semibold">
                <Sparkles className="size-5 text-primary" aria-hidden />
                Level {level.level}
              </h2>
              <span className="text-sm font-bold text-muted-foreground">
                {level.span - level.into} XP to level {level.level + 1}
              </span>
            </div>
            <ProgressBar
              value={level.into}
              max={level.span}
              label={`Progress to level ${level.level + 1}`}
            />
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Stat
            testId="stat-streak"
            icon={<Flame className="size-6 fill-streak text-streak" aria-hidden />}
            value={`${game.streak}`}
            label="Day streak"
          />
          <Stat
            testId="stat-best"
            icon={<Trophy className="size-6 text-streak" aria-hidden />}
            value={`${game.bestStreak}`}
            label="Best streak"
          />
          <Stat
            testId="stat-xp"
            icon={<Star className="size-6 fill-sun text-sun" aria-hidden />}
            value={`${game.xp}`}
            label="Total XP"
          />
          <Stat
            testId="stat-accuracy"
            icon={<Target className="size-6 text-primary" aria-hidden />}
            value={accuracy === null ? "—" : `${accuracy}%`}
            label="Accuracy"
          />
          <Stat
            testId="stat-lessons"
            icon={<BookOpen className="size-6 text-primary" aria-hidden />}
            value={`${done}/${LESSONS.length}`}
            label="Lessons done"
          />
          <Stat
            testId="stat-words"
            icon={<Languages className="size-6 text-primary" aria-hidden />}
            value={`${words}`}
            label="Words met"
          />
        </div>

        <Card>
          <h2 className="text-xl font-semibold">Last 7 days</h2>
          <p className="text-sm font-semibold text-muted-foreground">
            Today: {todayXp(game, now)} of {game.dailyGoal} XP
          </p>
          <ol className="mt-4 grid h-40 grid-cols-7 items-end gap-2" aria-label="XP earned per day">
            {week.map((d) => {
              const reached = d.xp >= game.dailyGoal;
              return (
                <li
                  key={d.key}
                  className="flex h-full flex-col items-center justify-end gap-1"
                  aria-label={`${d.day}: ${d.xp} XP`}
                >
                  <span
                    className="text-xs font-bold tabular-nums text-muted-foreground"
                    aria-hidden
                  >
                    {d.xp}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "w-full rounded-t-xl",
                      reached ? "bg-success" : d.xp > 0 ? "bg-sun" : "bg-muted",
                    )}
                    style={{
                      height: `${Math.max(6, (d.xp / peak) * 100)}%`,
                      maxHeight: "calc(100% - 2.75rem)",
                    }}
                  />
                  <span
                    className={cn(
                      "text-xs font-bold",
                      d.key === today ? "text-primary" : "text-muted-foreground",
                    )}
                    aria-hidden
                  >
                    {d.day}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">
            Green days reached your daily goal. Quiet days are fine too.
          </p>
        </Card>

        <Card>
          <div className="flex items-baseline justify-between gap-2 pb-3">
            <h2 className="text-xl font-semibold">Badges</h2>
            <span className="text-sm font-bold text-muted-foreground" data-testid="badge-count">
              {earnedBadges}/{BADGES.length}
            </span>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {BADGES.map((badge) => {
              const earned = badge.earned(game);
              return (
                <li
                  key={badge.id}
                  data-testid="badge"
                  data-earned={earned}
                  className={cn(
                    "rounded-2xl border-2 p-3",
                    earned ? "border-sun bg-sun-soft" : "border-dashed border-border bg-muted/50",
                  )}
                >
                  {earned ? (
                    <Award className="size-7 text-streak" aria-hidden />
                  ) : (
                    <Lock className="size-6 text-muted-foreground" aria-hidden />
                  )}
                  <p
                    className={cn(
                      "mt-1 font-display font-semibold",
                      !earned && "text-muted-foreground",
                    )}
                  >
                    {badge.title}
                    <span className="sr-only">{earned ? " (earned)" : " (not earned yet)"}</span>
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">{badge.description}</p>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h2 className="pb-3 text-xl font-semibold">Units</h2>
          <ul className="grid gap-4">
            {UNITS.map((unit) => {
              const unitDone = unit.lessons.filter((l) => game.lessons[l.id]).length;
              return (
                <li key={unit.id}>
                  <div className="flex items-baseline justify-between gap-2 pb-1.5">
                    <span className="truncate font-bold">
                      Unit {unit.number}: {unit.title}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-muted-foreground">
                      {unitDone}/{unit.lessons.length}
                    </span>
                  </div>
                  <ProgressBar
                    value={unitDone}
                    max={unit.lessons.length}
                    label={`Unit ${unit.number} progress`}
                    tone="success"
                  />
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-streak">
            <RefreshCw className="size-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Review queue</h2>
            <p className="text-sm font-semibold text-muted-foreground" data-testid="stat-queue">
              {Object.keys(game.srs).length} queued · {dueItems(game, now).length} due now ·{" "}
              {game.stats.reviews} reviewed
            </p>
          </div>
        </Card>
      </div>
    </main>
  );
}
