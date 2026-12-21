import { Award, CheckCircle2, Coffee, Sparkles } from "lucide-react";
import {
  BADGES,
  BREAK_AFTER_MIN,
  QUESTS,
  QUEST_XP,
  rewardSnapshot,
  type RewardSnapshot,
} from "@/game/engine";
import { actions, useGame, useNow, useSessionMinutes } from "@/game/store";
import { QButton } from "@/components/QButton";

const row = "flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left animate-pop";

/** Level-ups, badges and quests unlocked since `before` was taken. */
export function Rewards({ before }: { before: RewardSnapshot }) {
  const game = useGame();
  const now = useNow(15000);
  const after = rewardSnapshot(game, now);
  const badges = BADGES.filter((b) => after.badges.includes(b.id) && !before.badges.includes(b.id));
  const quests = QUESTS.filter((q) => after.quests.includes(q.id) && !before.quests.includes(q.id));
  const leveledUp = after.level > before.level;
  if (!leveledUp && badges.length === 0 && quests.length === 0) return null;
  return (
    <ul className="grid w-full max-w-xs gap-2" aria-label="Unlocked this session">
      {leveledUp && (
        <li
          className={`${row} border-primary bg-secondary`}
          data-testid="level-up"
          data-level={after.level}
        >
          <Sparkles className="size-7 shrink-0 text-primary" aria-hidden />
          <span>
            <span className="block font-display text-lg font-semibold">Level up!</span>
            <span className="block text-sm font-semibold text-muted-foreground">
              You reached level {after.level}
            </span>
          </span>
        </li>
      )}
      {badges.map((badge) => (
        <li key={badge.id} className={`${row} border-sun bg-sun-soft`} data-testid="new-badge">
          <Award className="size-7 shrink-0 text-streak" aria-hidden />
          <span>
            <span className="block font-display text-lg font-semibold">
              New badge: {badge.title}
            </span>
            <span className="block text-sm font-semibold text-muted-foreground">
              {badge.description}
            </span>
          </span>
        </li>
      ))}
      {quests.map((quest) => (
        <li
          key={quest.id}
          className={`${row} border-success bg-success-soft`}
          data-testid="quest-done"
        >
          <CheckCircle2 className="size-7 shrink-0 text-success-deep" aria-hidden />
          <span>
            <span className="block font-display text-lg font-semibold">Quest complete</span>
            <span className="block text-sm font-semibold text-muted-foreground">
              {quest.title} · +{QUEST_XP} XP
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Marks the end of a session as a natural place to stop. */
export function StoppingPoint({ goalMet }: { goalMet: boolean }) {
  return (
    <p
      className="max-w-xs text-sm font-semibold text-muted-foreground"
      data-testid="stopping-point"
    >
      {goalMet
        ? "That's today's goal done — a lovely place to stop. Kumo will be here whenever you come back."
        : "This is a good place to pause. Carry on only if you feel like it."}
    </p>
  );
}

/** A gentle nudge after a long stretch of learning. */
export function BreakNote({ className = "" }: { className?: string }) {
  const game = useGame();
  const minutes = useSessionMinutes();
  if (!game.settings.breakReminders || minutes < BREAK_AFTER_MIN) return null;
  return (
    <div
      role="note"
      data-testid="break-note"
      className={`grid w-full gap-3 rounded-3xl border-2 border-border bg-card p-4 text-left ${className}`}
    >
      <p className="flex items-start gap-3 text-sm font-semibold">
        <Coffee className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden />
        <span>
          You've been learning for about {minutes} minutes. A short break helps new words stick —
          stretch, sip some tea, and come back fresh.
        </span>
      </p>
      <QButton variant="outline" onClick={actions.restartSession}>
        Thanks, Kumo
      </QButton>
    </div>
  );
}
