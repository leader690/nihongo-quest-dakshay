import { Flame, Heart, Star } from "lucide-react";
import { MAX_HEARTS, goalMetToday, nextHeartInMs } from "@/game/engine";
import { useGame, useNow } from "@/game/store";
import { cn } from "@/lib/utils";

export function formatCountdown(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function HeartsPill({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const game = useGame();
  const now = useNow();
  const next = nextHeartInMs(game, now);
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-display font-semibold shadow-xs",
        className,
      )}
      aria-label={
        `${game.hearts} of ${MAX_HEARTS} hearts` +
        (next !== null ? `, next heart in ${formatCountdown(next)}` : "")
      }
      data-testid="hearts"
      data-hearts={game.hearts}
    >
      <Heart className="size-5 fill-heart text-heart" aria-hidden />
      <span aria-hidden>{game.hearts}</span>
      {next !== null && !compact && (
        <span className="text-xs font-medium tabular-nums text-muted-foreground" aria-hidden>
          {formatCountdown(next)}
        </span>
      )}
    </div>
  );
}

export function StatusBar() {
  const game = useGame();
  const now = useNow(5000);
  const met = goalMetToday(game, now);
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <div
        className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1.5 font-display font-semibold shadow-xs"
        aria-label={`${game.streak} day streak`}
        data-testid="streak"
        data-streak={game.streak}
      >
        <Flame
          className={cn("size-5", met ? "fill-streak text-streak" : "text-muted-foreground")}
          aria-hidden
        />
        <span aria-hidden>{game.streak}</span>
      </div>
      <div
        className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1.5 font-display font-semibold shadow-xs"
        aria-label={`${game.xp} XP in total`}
        data-testid="xp"
        data-xp={game.xp}
      >
        <Star className="size-5 fill-sun text-sun" aria-hidden />
        <span aria-hidden>{game.xp}</span>
      </div>
      <HeartsPill compact className="px-2.5" />
    </div>
  );
}
