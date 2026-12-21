import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Jp, speakWithNotice } from "@/components/Jp";
import { shuffle } from "@/game/shuffle";
import { useGame } from "@/game/store";
import type { MatchExercise } from "@/game/types";
import { cn } from "@/lib/utils";

interface Props {
  exercise: MatchExercise;
  onComplete: (mistakes: number) => void;
}

type Side = "jp" | "en";

export function MatchView({ exercise, onComplete }: Props) {
  const { settings } = useGame();
  const { pairs } = exercise;
  const left = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);
  const right = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);
  const [selected, setSelected] = useState<{ side: Side; index: number } | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ jp: number; en: number } | null>(null);
  const mistakes = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    if (!wrong) return;
    const id = window.setTimeout(() => setWrong(null), 450);
    return () => window.clearTimeout(id);
  }, [wrong]);

  useEffect(() => {
    if (matched.length === pairs.length && !done.current) {
      done.current = true;
      onComplete(mistakes.current);
    }
  }, [matched, pairs.length, onComplete]);

  const tap = (side: Side, index: number) => {
    if (side === "jp" && !exercise.quiet && settings.autoSpeak)
      speakWithNotice(pairs[index]?.[0] ?? "", settings);
    if (!selected || selected.side === side) {
      setSelected(selected?.side === side && selected.index === index ? null : { side, index });
      return;
    }
    if (selected.index === index) {
      setMatched((m) => [...m, index]);
    } else {
      mistakes.current += 1;
      setWrong(
        side === "jp" ? { jp: index, en: selected.index } : { jp: selected.index, en: index },
      );
    }
    setSelected(null);
  };

  const renderTile = (side: Side, index: number) => {
    const text = pairs[index]?.[side === "jp" ? 0 : 1] ?? "";
    const isMatched = matched.includes(index);
    const isSelected = selected?.side === side && selected.index === index;
    const isWrong = wrong !== null && wrong[side] === index;
    return (
      <button
        key={`${side}-${index}`}
        type="button"
        disabled={isMatched}
        aria-pressed={isSelected}
        aria-label={isMatched ? `${text}, matched` : text}
        data-side={side}
        onClick={() => tap(side, index)}
        className={cn(
          "raised flex min-h-16 w-full cursor-pointer items-center justify-center gap-1 rounded-2xl px-2 py-2 text-center text-base font-bold focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default",
          isMatched
            ? "border-success-deep bg-success-soft text-muted-foreground"
            : isWrong
              ? "animate-shake border-destructive-deep bg-destructive-soft"
              : isSelected
                ? "border-primary bg-secondary"
                : "border-edge bg-card hover:bg-accent",
        )}
      >
        {isMatched && <Check className="size-4 shrink-0 text-success-deep" aria-hidden />}
        <Jp text={text} className={side === "jp" ? "text-lg" : undefined} />
      </button>
    );
  };

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-2xl font-semibold">Match the pairs</h2>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          Tap a Japanese word, then its meaning.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-3" role="group" aria-label="Japanese words">
          {left.map((i) => renderTile("jp", i))}
        </div>
        <div className="grid content-start gap-3" role="group" aria-label="Meanings">
          {right.map((i) => renderTile("en", i))}
        </div>
      </div>
    </div>
  );
}
