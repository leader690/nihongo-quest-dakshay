import { useMemo } from "react";
import { Jp, SpeakButton, speakWithNotice } from "@/components/Jp";
import { isJapanese } from "@/game/romaji";
import { shuffle } from "@/game/shuffle";
import { useGame } from "@/game/store";
import type { BankExercise } from "@/game/types";
import { cn } from "@/lib/utils";

interface Props {
  exercise: BankExercise;
  /** Indexes into the shuffled token list, in the order chosen. */
  picked: number[];
  locked: boolean;
  onChange: (picked: number[], tokens: string[]) => void;
}

const chip =
  "raised inline-flex min-h-12 cursor-pointer items-center rounded-2xl border-edge bg-card px-4 py-1.5 text-lg font-bold hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default";

export function BankView({ exercise, picked, locked, onChange }: Props) {
  const { settings } = useGame();
  const tokens = useMemo(
    () => shuffle([...exercise.answer, ...exercise.distractors]),
    [exercise.answer, exercise.distractors],
  );
  const sourceIsJp = isJapanese(exercise.source);
  const update = (next: number[]) =>
    onChange(
      next,
      next.map((i) => tokens[i] ?? ""),
    );

  return (
    <div className="grid gap-5">
      <h2 className="text-2xl font-semibold">Translate this sentence</h2>
      <div className="flex items-center gap-4 rounded-3xl border-2 border-border bg-card p-4">
        {sourceIsJp && <SpeakButton text={exercise.source} size="lg" />}
        <Jp text={exercise.source} className="text-2xl font-bold" romajiClassName="text-sm" />
      </div>

      <div
        data-testid="bank-answer"
        aria-label="Your answer"
        role="group"
        className="flex min-h-32 flex-wrap content-start gap-2 rounded-3xl border-2 border-dashed border-edge bg-muted/60 p-3"
      >
        {picked.length === 0 && (
          <p className="p-2 text-sm font-semibold text-muted-foreground">
            Tap the words below in the right order.
          </p>
        )}
        {picked.map((tokenIndex) => {
          const token = tokens[tokenIndex] ?? "";
          return (
            <button
              key={tokenIndex}
              type="button"
              disabled={locked}
              aria-label={`Remove ${token}`}
              onClick={() => update(picked.filter((i) => i !== tokenIndex))}
              className={cn(chip, "animate-pop border-primary bg-secondary")}
            >
              <Jp text={token} />
            </button>
          );
        })}
      </div>

      <div
        data-testid="bank-pool"
        aria-label="Word bank"
        role="group"
        className="flex flex-wrap justify-center gap-2"
      >
        {tokens.map((token, tokenIndex) => {
          const used = picked.includes(tokenIndex);
          return (
            <button
              key={tokenIndex}
              type="button"
              disabled={locked || used}
              aria-label={token}
              aria-hidden={used}
              onClick={() => {
                update([...picked, tokenIndex]);
                if (isJapanese(token) && settings.autoSpeak) speakWithNotice(token, settings);
              }}
              className={cn(chip, used && "invisible")}
            >
              <Jp text={token} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
