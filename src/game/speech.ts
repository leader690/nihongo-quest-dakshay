import { useEffect, useState } from "react";
import type { Settings } from "./engine";

export type SpeakResult = "ok" | "unsupported" | "no-voice";

const hasSpeech = (): boolean =>
  typeof window !== "undefined" &&
  !!window.speechSynthesis &&
  typeof window.SpeechSynthesisUtterance === "function";

function allVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeech()) return [];
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

const isJa = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-").startsWith("ja");

export type VoiceStatus = "unsupported" | "loading" | "no-voice" | "ready";

export interface VoiceInfo {
  status: VoiceStatus;
  voices: SpeechSynthesisVoice[];
}

function readVoiceInfo(): VoiceInfo {
  if (!hasSpeech()) return { status: "unsupported", voices: [] };
  const all = allVoices();
  const voices = all.filter(isJa);
  if (voices.length) return { status: "ready", voices };
  return { status: all.length ? "no-voice" : "loading", voices: [] };
}

/** Japanese voices installed on this device; updates when the browser finishes loading them. */
export function useJapaneseVoices(): VoiceInfo {
  const [info, setInfo] = useState<VoiceInfo>({ status: "loading", voices: [] });
  useEffect(() => {
    const update = () => setInfo(readVoiceInfo());
    update();
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    synth.addEventListener?.("voiceschanged", update);
    // Some browsers never fire voiceschanged: after a moment, treat an empty list as "no voice".
    const timer = window.setTimeout(() => {
      const next = readVoiceInfo();
      setInfo(next.status === "loading" ? { status: "no-voice", voices: [] } : next);
    }, 2500);
    return () => {
      synth.removeEventListener?.("voiceschanged", update);
      window.clearTimeout(timer);
    };
  }, []);
  return info;
}

/** Speaks Japanese text with the chosen voice and speed. Never throws. */
export function speak(text: string, settings: Settings): SpeakResult {
  if (!hasSpeech()) return "unsupported";
  const all = allVoices();
  const voices = all.filter(isJa);
  // A loaded voice list without Japanese means the device cannot read it aloud.
  if (all.length > 0 && voices.length === 0) return "no-voice";
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new window.SpeechSynthesisUtterance(
      text
        .replace(/_+/g, "")
        .replace(/\s*\/\s*/g, "、")
        .replace(/\s+/g, ""),
    );
    utterance.lang = "ja-JP";
    utterance.rate = settings.rate;
    const voice = voices.find((v) => v.voiceURI === settings.voiceURI) ?? voices[0];
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
    return "ok";
  } catch {
    return "unsupported";
  }
}

export const VOICE_MESSAGES: Record<Exclude<SpeakResult, "ok">, string> = {
  unsupported: "Voice playback isn't supported in this browser. You can keep learning with text.",
  "no-voice":
    "No Japanese voice is installed on this device. Add one in your device's text-to-speech settings to hear the words.",
};
