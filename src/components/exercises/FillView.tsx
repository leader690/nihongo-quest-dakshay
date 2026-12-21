import { useEffect } from "react";
import { SpeakButton } from "@/components/Jp";
import { speak } from "@/game/speech";
import { toRomaji } from "@/game/romaji";
import { useGame } from "@/game/store";
import type { FillExercise } from "@/game/types";
import { OptionList } from "./OptionList";

interface Props {
  exercise: FillExercise;
  selected: number | null;
  locked: boolean;
  onSelect: (index: number) => void;
}

export function FillView({ exercise, selected, locked, onSelect }: Props) {
  const { settings } = useGame();
  const [before = "", after = ""] = exercise.sentence.split("___");
  const chosen = selected === null ? null : (exercise.options[selected] ?? null);
  const full = exercise.sentence.replace("___", exercise.options[exercise.answer] ?? "");
  useEffect(() => {
    if (exercise.listen && settings.autoSpeak) speak(full, settings);
  }, [exercise.id]);
  return (
    <div className="grid gap-5">
      <h2 className="text-2xl font-semibold">Fill in the blank</h2>
      <div className="rounded-3xl border-2 border-border bg-card p-4">
        <p lang="ja" className="flex flex-wrap items-end gap-x-2 gap-y-2 text-2xl font-bold">
          {before.trim() && <span>{before.trim()}</span>}
          <span
            data-testid="blank"
            className="inline-flex min-h-11 min-w-20 items-center justify-center rounded-xl border-2 border-dashed border-primary bg-secondary px-3 text-primary"
          >
            {chosen ?? <span className="sr-only">blank</span>}
          </span>
          {after.trim() && <span>{after.trim()}</span>}
        </p>
        {settings.showRomaji && (
          <p className="mt-2 text-sm font-medium text-muted-foreground">
            {toRomaji(exercise.sentence.replace("___", chosen ?? "…"))}
          </p>
        )}
        <p className="mt-3 border-t-2 border-border pt-3 text-base font-semibold text-muted-foreground">
          {exercise.translation}
        </p>
      </div>
      {exercise.listen && !locked && (
        <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
          <SpeakButton text={full} />
          Listen, then choose the missing kana.
        </div>
      )}
      {locked && (
        <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
          <SpeakButton text={full} />
          Hear the full sentence
        </div>
      )}
      <OptionList
        label="Choose the missing word"
        options={exercise.options}
        selected={selected}
        correctIndex={exercise.answer}
        locked={locked}
        onSelect={onSelect}
      />
    </div>
  );
}
