interface ExerciseBase {
  id: string;
  lessonId: string;
}

/** Multiple choice. `jp` is an optional Japanese prompt shown (and spoken) above the options. */
export interface ChoiceExercise extends ExerciseBase {
  type: "choice";
  prompt: string;
  jp?: string;
  /** Spoken but not shown: a listening question. */
  audio?: string;
  /** The reading is what's being tested: no audio or reading aids before the answer. */
  quiet?: true;
  options: string[];
  answer: number;
}

/** Fill in the blank. `sentence` contains "___" where the answer goes. */
export interface FillExercise extends ExerciseBase {
  type: "fill";
  sentence: string;
  translation: string;
  options: string[];
  answer: number;
  /** The full sentence can be played before answering. */
  listen?: true;
}

/** Word bank translation: build `answer` from shuffled tokens. */
export interface BankExercise extends ExerciseBase {
  type: "bank";
  source: string;
  /** Japanese audio offered alongside the source. */
  audio?: string;
  answer: string[];
  distractors: string[];
  alt?: string[][];
}

/** Matching pairs of [Japanese, English]. */
export interface MatchExercise extends ExerciseBase {
  type: "match";
  pairs: [string, string][];
  /** Left tiles are read silently and spoken only once matched. */
  quiet?: true;
}

export type Exercise = ChoiceExercise | FillExercise | BankExercise | MatchExercise;

export interface Vocab {
  jp: string;
  en: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  number: number;
  title: string;
  jp: string;
  vocab: Vocab[];
  exercises: Exercise[];
  tip?: string;
  kana?: true;
}

export interface Unit {
  id: string;
  number: number;
  stage: number;
  title: string;
  jp: string;
  description: string;
  lessons: Lesson[];
}

/** What the learner submitted for an exercise. */
export type Answer = number | string[] | { mistakes: number };

export type Rating = "again" | "hard" | "good" | "easy";
