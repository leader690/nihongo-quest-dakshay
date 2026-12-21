import { useMemo } from "react";
import { Jp, speakWithNotice } from "@/components/Jp";
import { isJapanese } from "@/game/romaji";
import { shuffle } from "@/game/shuffle";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

interface OptionListProps {
  label: string;
  options: string[];
  selected: number | null;
  correctIndex: number;
  locked: boolean;
  onSelect: (index: number) => void;
  allowSpeak?: boolean;
  hideRomaji?: boolean;
}

/** Single-choice answers, shown in a random order. */
export function OptionList({
  label,
  options,
  selected,
  correctIndex,
  locked,
  onSelect,
  allowSpeak = true,
  hideRomaji = false,
}: OptionListProps) {
  const { settings } = useGame();
  const order = useMemo(() => shuffle(options.map((_, i) => i)), [options]);
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-3">
      {order.map((index) => {
        const option = options[index] ?? "";
        const isSelected = selected === index;
        const showCorrect = locked && index === correctIndex;
        const showWrong = locked && isSelected && index !== correctIndex;
        return (
          <button
            key={index}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option}
            disabled={locked}
            onClick={() => {
              onSelect(index);
              if (allowSpeak && isJapanese(option) && settings.autoSpeak)
                speakWithNotice(option, settings);
            }}
            className={cn(
              "raised flex min-h-14 w-full cursor-pointer items-center rounded-2xl px-4 py-2 text-left text-lg font-bold focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default",
              showCorrect
                ? "border-success-deep bg-success-soft"
                : showWrong
                  ? "border-destructive-deep bg-destructive-soft"
                  : isSelected
                    ? "border-primary bg-secondary"
                    : "border-edge bg-card hover:bg-accent",
            )}
          >
            <Jp text={option} hideRomaji={hideRomaji} />
          </button>
        );
      })}
    </div>
  );
}
