interface ExerciseBase {
  id: string;
  lessonId: string;
}

/** Multiple choice. `jp` is an optional Japanese prompt shown (and spoken) above the options. */
export interface ChoiceExercise extends ExerciseBase {
  type: "choice";
  prompt: string;
  jp?: string;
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
}

/** Word bank translation: build `answer` from shuffled tokens. */
export interface BankExercise extends ExerciseBase {
  type: "bank";
  source: string;
  answer: string[];
  distractors: string[];
  alt?: string[][];
}

/** Matching pairs of [Japanese, English]. */
export interface MatchExercise extends ExerciseBase {
  type: "match";
  pairs: [string, string][];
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
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  jp: string;
  description: string;
  lessons: Lesson[];
}

/** What the learner submitted for an exercise. */
export type Answer = number | string[] | { mistakes: number };

export type Rating = "again" | "hard" | "good" | "easy";
