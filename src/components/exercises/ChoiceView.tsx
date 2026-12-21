import { useEffect } from "react";
import { Jp, SpeakButton } from "@/components/Jp";
import { speak, useJapaneseVoices } from "@/game/speech";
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
  const { jp, audio, quiet } = exercise;
  const voiceInfo = useJapaneseVoices();
  const showAudioText = !!audio && voiceInfo.status !== "loading" && voiceInfo.status !== "ready";

  useEffect(() => {
    // Best effort: browsers may block audio before the first tap.
    const phrase = audio ?? jp;
    if (!quiet && phrase && settings.autoSpeak && voiceInfo.status !== "no-voice" && voiceInfo.status !== "unsupported") speak(phrase, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jp, audio, quiet, voiceInfo.status]);

  return (
    <div className="grid gap-5">
      <h2 className="text-2xl font-semibold">{exercise.prompt}</h2>
      {audio && !jp && !quiet && (
        <div className="flex items-center gap-4 rounded-3xl border-2 border-border bg-card p-4">
          {!showAudioText && <SpeakButton text={audio} size="lg" />}
          {showAudioText && <Jp text={audio} className="text-2xl font-bold" />}
          <p className="text-base font-semibold text-muted-foreground">Listen carefully, then choose the matching answer.</p>
        </div>
      )}
      {jp && (
        <div className="flex items-center gap-4 rounded-3xl border-2 border-border bg-card p-4">
          {!quiet && <SpeakButton text={jp} size="lg" />}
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
        allowSpeak={!quiet}
      />
    </div>
  );
}
