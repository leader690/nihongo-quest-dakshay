import { useState } from "react";
import { QButton } from "@/components/QButton";
import { SpeakButton } from "@/components/Jp";
import { toRomaji } from "@/game/romaji";

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\s,.?!、。？！'-]/g, "")
    .replace(/wo/g, "o");

export function matchesTyped(input: string, answer: string): boolean {
  const typed = normalise(input);
  return !!typed && (typed === normalise(answer) || typed === normalise(toRomaji(answer)));
}

interface Props {
  audio: string;
  locked: boolean;
  onSubmit: (input: string) => void;
  onShowChoices: () => void;
}

/** Dictation: hear it, then type it in romaji or kana. */
export function TypeAnswer({ audio, locked, onSubmit, onShowChoices }: Props) {
  const [input, setInput] = useState("");
  return (
    <div className="grid gap-4">
      <h2 className="text-2xl font-semibold">Type what you hear</h2>
      <SpeakButton text={audio} size="lg" />
      <input
        className="min-h-14 rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold"
        aria-label="Your answer in romaji or kana"
        placeholder="Romaji or kana"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={locked}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && input.trim()) onSubmit(input);
        }}
      />
      {!locked && (
        <>
          <QButton size="lg" disabled={!input.trim()} onClick={() => onSubmit(input)}>
            Check
          </QButton>
          <QButton variant="outline" onClick={onShowChoices}>
            Show choices instead
          </QButton>
        </>
      )}
    </div>
  );
}
