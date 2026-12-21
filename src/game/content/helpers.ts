import type { BankExercise, ChoiceExercise, FillExercise, MatchExercise, Vocab } from "../types";

export type Draft =
  | Omit<ChoiceExercise, "id" | "lessonId">
  | Omit<FillExercise, "id" | "lessonId">
  | Omit<BankExercise, "id" | "lessonId">
  | Omit<MatchExercise, "id" | "lessonId">;

export interface LessonDraft {
  title: string;
  jp: string;
  vocab: Vocab[];
  exercises: Draft[];
  /** A short explanation shown before the lesson starts. */
  tip?: string;
  /** The lesson teaches characters rather than words. */
  kana?: true;
}

export interface UnitDraft {
  /** Stable id stored in saved progress: never change or reuse one. */
  id: string;
  stage: number;
  title: string;
  jp: string;
  description: string;
  lessons: LessonDraft[];
}

/** Multiple choice; the first option is the correct one (options are shuffled on screen). */
export const choice = (prompt: string, options: string[], jp?: string): Draft =>
  jp
    ? { type: "choice", prompt, jp, options, answer: 0 }
    : { type: "choice", prompt, options, answer: 0 };

/** Reading: the Japanese is shown silently and the learner picks its meaning. */
export const read = (jp: string, options: string[], prompt = "What does this mean?"): Draft => ({
  type: "choice",
  prompt,
  jp,
  quiet: true,
  options,
  answer: 0,
});

/** Character recognition: shown silently, the learner picks its sound. */
export const sound = (kana: string, right: string, wrong: string[]): Draft =>
  read(kana, [right, ...wrong], "Which sound is this?");

/** Recall: given a sound, pick the character that writes it. */
export const recall = (_romaji: string, options: string[]): Draft => ({
  type: "choice",
  prompt: "Listen and choose the matching kana.",
  audio: options[0] ?? "",
  options,
  answer: 0,
});

/** Listening: the audio is played without text and the learner picks what they heard. */
export const hear = (audio: string, options: string[], prompt = "What do you hear?"): Draft => ({
  type: "choice",
  prompt,
  audio,
  options,
  answer: 0,
});

/** Fill in the blank; the first option is the correct one. */
export const fill = (sentence: string, translation: string, options: string[]): Draft => ({
  type: "fill",
  sentence,
  translation,
  options,
  answer: 0,
});

/** Fill in the blank after listening to the whole word or sentence. */
export const fillHear = (sentence: string, translation: string, options: string[]): Draft => ({
  type: "fill",
  sentence,
  translation,
  options,
  answer: 0,
  listen: true,
});

export const bank = (
  source: string,
  answer: string[],
  distractors: string[],
  alt?: string[][],
): Draft =>
  alt
    ? { type: "bank", source, answer, distractors, alt }
    : { type: "bank", source, answer, distractors };

/** Spell a word from character tiles, with its audio available. */
export const spell = (
  meaning: string,
  word: string,
  answer: string[],
  distractors: string[],
): Draft => ({
  type: "bank",
  source: meaning,
  audio: word,
  answer,
  distractors,
});

export const match = (pairs: [string, string][], quiet = false): Draft =>
  quiet ? { type: "match", pairs, quiet: true } : { type: "match", pairs };

export const v = (jp: string, en: string): Vocab => ({ jp, en });

type Kana = [kana: string, sound: string];
type Word = [word: string, meaning: string];

interface KanaSpec {
  title: string;
  jp: string;
  /** "か=ka き=ki" */
  kana: string;
  /** At least four words that use only characters learned so far. */
  words: [Word, Word, Word, Word, ...Word[]];
  tip?: string;
  /** Hiragana for the first five characters of a katakana lesson. */
  hira?: string;
}

/** Builds a character lesson: recognition, listening, reading and spelling, in a fixed order. */
export function kanaLesson(spec: KanaSpec): LessonDraft {
  const ks: Kana[] = spec.kana.split(" ").map((pair) => {
    const [k = "", s = ""] = pair.split("=");
    return [k, s];
  });
  const at = (i: number): Kana => ks[((i % ks.length) + ks.length) % ks.length] ?? ["", ""];
  const others = (i: number): Kana[] => [at(i + 1), at(i + 2), at(i + 3)];
  const chars = ks.map((k) => k[0]);
  const [w0, w1, w2, w3] = spec.words;
  const half = ks.length > 6 ? Math.ceil(ks.length / 2) : ks.length;

  const w1Chars = [...w1[0]];
  const blankAt = Math.max(
    0,
    w1Chars.findIndex((c) => chars.includes(c)),
  );
  const missing = w1Chars[blankAt] ?? "";
  const start = Math.max(0, chars.indexOf(missing));
  const fillOptions = [
    missing,
    ...[1, 2, 3, 4].map((n) => at(start + n)[0]).filter((c) => c !== missing),
  ].slice(0, 4);
  const spare = chars.filter((c) => !w3[0].includes(c)).slice(0, 2);
  const last = ks.length - 1;

  const exercises: Draft[] = [
    hear(at(0)[0], [at(0)[0], ...others(0).map((k) => k[0])], "Which kana do you hear?"),
    match(ks.slice(0, half), true),
    hear(at(1)[0], [at(1)[0], ...others(1).map((k) => k[0])], "Which character do you hear?"),
    hear(w0[0], [w0[0], w1[0], w2[0], w3[0]], "Which word do you hear?"),
    fillHear(w1Chars.map((c, i) => (i === blankAt ? "___" : c)).join(""), w1[1], fillOptions),
    ...(half < ks.length ? [match(ks.slice(half), true)] : []),
    read(w2[0], [w2[1], w0[1], w1[1], w3[1]]),
    spell(w3[1], w3[0], [...w3[0]], spare),
    recall(at(last)[1], [at(last)[0], ...others(last).map((k) => k[0])]),
    ...(spec.hira ? [match([...spec.hira].map((h, i): [string, string] => [at(i)[0], h]))] : []),
  ];

  return {
    title: spec.title,
    jp: spec.jp,
    kana: true,
    vocab: [...ks.map(([k, s]) => v(k, s)), ...spec.words.map(([w, m]) => v(w, m))],
    exercises,
    ...(spec.tip ? { tip: spec.tip } : {}),
  };
}
