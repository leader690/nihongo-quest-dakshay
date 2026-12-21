import { Volume2 } from "lucide-react";
import { toast } from "sonner";
import { isJapanese, toRomaji } from "@/game/romaji";
import { speak, VOICE_MESSAGES } from "@/game/speech";
import { useGame } from "@/game/store";
import type { Settings } from "@/game/engine";
import { cn } from "@/lib/utils";

/** Speaks text and tells the learner when the device has no Japanese voice. */
export function speakWithNotice(text: string, settings: Settings) {
  const result = speak(text, settings);
  if (result !== "ok") toast.message(VOICE_MESSAGES[result], { id: "voice-unavailable" });
}

export function SpeakButton({
  text,
  className,
  size = "md",
}: {
  text: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const { settings } = useGame();
  return (
    <button
      type="button"
      onClick={() => speakWithNotice(text, settings)}
      aria-label={`Listen: ${text}`}
      className={cn(
        "raised inline-flex shrink-0 cursor-pointer items-center justify-center rounded-2xl border-primary-deep bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size === "lg" ? "size-14" : "size-12",
        className,
      )}
    >
      <Volume2 className={size === "lg" ? "size-7" : "size-5"} aria-hidden />
    </button>
  );
}

/** Japanese text with its reading underneath (when the learner has readings turned on). */
export function Jp({
  text,
  className,
  romajiClassName,
  hideRomaji,
}: {
  hideRomaji?: boolean | undefined;
  text: string;
  className?: string | undefined;
  romajiClassName?: string | undefined;
}) {
  const { settings } = useGame();
  const japanese = isJapanese(text);
  return (
    <span className="inline-flex min-w-0 flex-col">
      <span lang={japanese ? "ja" : undefined} className={className}>
        {text}
      </span>
      {japanese && settings.showRomaji && !hideRomaji && toRomaji(text) && (
        <span className={cn("text-xs font-medium text-muted-foreground", romajiClassName)}>
          {toRomaji(text)}
        </span>
      )}
    </span>
  );
}
