import { useEffect } from "react";
import { Jp, SpeakButton } from "@/components/Jp";
import { speak } from "@/game/speech";
import { useGame } from "@/game/store";
import type { ChoiceExercise } from "@/game/types";
import { OptionList } from "./OptionList";

interface Props {
  exercise: ChoiceExercise;
  selected: number | null;
  locked: boolean;
  onSelect: (index: number) => void;
}

export function ChoiceView({ exercise, selected, locked, onSelect }: Props) {
  const { settings } = useGame();
  const { jp } = exercise;

  useEffect(() => {
    // Best effort: browsers may block audio before the first tap.
    if (jp && settings.autoSpeak) speak(jp, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jp]);

  return (
    <div className="grid gap-5">
      <h2 className="text-2xl font-semibold">{exercise.prompt}</h2>
      {jp && (
        <div className="flex items-center gap-4 rounded-3xl border-2 border-border bg-card p-4">
          <SpeakButton text={jp} size="lg" />
          <Jp text={jp} className="text-3xl font-bold" romajiClassName="text-sm" />
        </div>
      )}
      <OptionList
        label={exercise.prompt}
        options={exercise.options}
        selected={selected}
        correctIndex={exercise.answer}
        locked={locked}
        onSelect={onSelect}
      />
    </div>
  );
}
