import { z } from "zod";
import { LESSONS, UNITS, getLesson } from "./curriculum";
import type { Answer, Exercise, Rating } from "./types";

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;
export const LESSON_XP = 10;
export const REVIEW_XP = 2;
export const PRACTICE_XP = 1;
export const GOAL_OPTIONS = [10, 20, 30, 50] as const;
export const DEFAULT_GOAL = 20;

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
export const SRS_INTERVALS: Record<Rating, number> = {
  again: 5 * MIN,
  hard: DAY,
  good: 3 * DAY,
  easy: 7 * DAY,
};

export const stateSchema = z.object({
  version: z.literal(1),
  xp: z.number().int().min(0),
  hearts: z.number().int().min(0).max(MAX_HEARTS),
  /** Time the current heart-regeneration period started. */
  heartsAt: z.number(),
  dailyGoal: z.union([z.literal(10), z.literal(20), z.literal(30), z.literal(50)]),
  streak: z.number().int().min(0),
  bestStreak: z.number().int().min(0),
  /** Local date (YYYY-MM-DD) the daily goal was last reached. */
  lastGoalDate: z.string().nullable(),
  /** XP earned per local date. */
  history: z.record(z.string(), z.number()),
  lessons: z.record(
    z.string(),
    z.object({ completedAt: z.number(), bestScore: z.number(), plays: z.number() }),
  ),
  /** Missed-item review queue keyed by exercise id. */
  srs: z.record(
    z.string(),
    z.object({ due: z.number(), interval: z.number(), lapses: z.number(), reps: z.number() }),
  ),
  stats: z.object({ correct: z.number(), incorrect: z.number(), reviews: z.number() }),
  settings: z.object({
    voiceURI: z.string().nullable(),
    rate: z.number().min(0.5).max(1.5),
    showRomaji: z.boolean(),
    autoSpeak: z.boolean(),
  }),
});

export type GameState = z.infer<typeof stateSchema>;
export type DailyGoal = GameState["dailyGoal"];
export type Settings = GameState["settings"];

export function defaultState(now: number): GameState {
  return {
    version: 1,
    xp: 0,
    hearts: MAX_HEARTS,
    heartsAt: now,
    dailyGoal: DEFAULT_GOAL,
    streak: 0,
    bestStreak: 0,
    lastGoalDate: null,
    history: {},
    lessons: {},
    srs: {},
    stats: { correct: 0, incorrect: 0, reviews: 0 },
    settings: { voiceURI: null, rate: 0.9, showRomaji: true, autoSpeak: true },
  };
}

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");

export function dateKey(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function shiftDateKey(key: string, days: number): string {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  return dateKey(new Date(y, m - 1, d + days, 12).getTime());
}

export const todayXp = (s: GameState, now: number): number => s.history[dateKey(now)] ?? 0;
export const goalMetToday = (s: GameState, now: number): boolean => s.lastGoalDate === dateKey(now);

/* ---------- time-based upkeep ---------- */

/** Regenerates hearts and resets the streak after a missed day. Returns the same object when nothing changed. */
export function sync(s: GameState, now: number): GameState {
  let next = s;

  if (s.hearts >= MAX_HEARTS) {
    // full: nothing to regenerate
  } else if (now < s.heartsAt) {
    next = { ...next, heartsAt: now };
  } else {
    const gained = Math.floor((now - s.heartsAt) / HEART_REGEN_MS);
    if (gained > 0) {
      const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
      next = {
        ...next,
        hearts,
        heartsAt: hearts >= MAX_HEARTS ? now : s.heartsAt + gained * HEART_REGEN_MS,
      };
    }
  }

  const today = dateKey(now);
  if (
    next.streak > 0 &&
    next.lastGoalDate !== today &&
    next.lastGoalDate !== shiftDateKey(today, -1)
  ) {
    next = { ...next, streak: 0 };
  }
  return next;
}

/** Milliseconds until the next heart, or null when hearts are full. */
export function nextHeartInMs(s: GameState, now: number): number | null {
  if (s.hearts >= MAX_HEARTS) return null;
  return Math.max(0, s.heartsAt + HEART_REGEN_MS - now);
}

export function loseHeart(state: GameState, now: number): GameState {
  const s = sync(state, now);
  if (s.hearts <= 0) return s;
  return { ...s, hearts: s.hearts - 1, heartsAt: s.hearts >= MAX_HEARTS ? now : s.heartsAt };
}

/* ---------- XP, goal and streak ---------- */

function applyGoal(s: GameState, now: number): GameState {
  const today = dateKey(now);
  if (s.lastGoalDate === today || (s.history[today] ?? 0) < s.dailyGoal) return s;
  const streak = s.streak + 1;
  return { ...s, streak, bestStreak: Math.max(s.bestStreak, streak), lastGoalDate: today };
}

export function addXp(state: GameState, amount: number, now: number): GameState {
  const s = sync(state, now);
  if (amount <= 0) return s;
  const today = dateKey(now);
  return applyGoal(
    { ...s, xp: s.xp + amount, history: { ...s.history, [today]: (s.history[today] ?? 0) + amount } },
    now,
  );
}

export function setDailyGoal(state: GameState, goal: DailyGoal, now: number): GameState {
  return applyGoal({ ...sync(state, now), dailyGoal: goal }, now);
}

/* ---------- lessons ---------- */

export function isLessonUnlocked(s: GameState, lessonId: string): boolean {
  const index = LESSONS.findIndex((l) => l.id === lessonId);
  if (index < 0) return false;
  if (index === 0) return true;
  const prev = LESSONS[index - 1];
  return !!prev && !!s.lessons[prev.id];
}

export function isUnitUnlocked(s: GameState, unitId: string): boolean {
  const first = UNITS.find((u) => u.id === unitId)?.lessons[0];
  return !!first && isLessonUnlocked(s, first.id);
}

export function completedCount(s: GameState): number {
  return LESSONS.filter((l) => s.lessons[l.id]).length;
}

export interface LessonResult {
  state: GameState;
  xpEarned: number;
  firstCompletion: boolean;
}

/** XP is awarded only the first time a lesson is completed. */
export function completeLesson(
  state: GameState,
  lessonId: string,
  score: number,
  now: number,
): LessonResult {
  const s = sync(state, now);
  if (!getLesson(lessonId)) return { state: s, xpEarned: 0, firstCompletion: false };
  const prev = s.lessons[lessonId];
  const firstCompletion = !prev;
  const withLesson: GameState = {
    ...s,
    lessons: {
      ...s.lessons,
      [lessonId]: {
        completedAt: prev?.completedAt ?? now,
        bestScore: Math.max(prev?.bestScore ?? 0, score),
        plays: (prev?.plays ?? 0) + 1,
      },
    },
  };
  const xpEarned = firstCompletion ? LESSON_XP : 0;
  return { state: addXp(withLesson, xpEarned, now), xpEarned, firstCompletion };
}

/* ---------- answers and spaced repetition ---------- */

/** Counts the answer; a miss puts the item in the review queue, due in 5 minutes. */
export function recordAnswer(
  s: GameState,
  exerciseId: string,
  correct: boolean,
  now: number,
): GameState {
  const stats = {
    ...s.stats,
    correct: s.stats.correct + (correct ? 1 : 0),
    incorrect: s.stats.incorrect + (correct ? 0 : 1),
  };
  if (correct) return { ...s, stats };
  return { ...rateReview(s, exerciseId, "again", now), stats };
}

export function rateReview(
  s: GameState,
  exerciseId: string,
  rating: Rating,
  now: number,
): GameState {
  const prev = s.srs[exerciseId];
  const interval = SRS_INTERVALS[rating];
  return {
    ...s,
    srs: {
      ...s.srs,
      [exerciseId]: {
        due: now + interval,
        interval,
        lapses: (prev?.lapses ?? 0) + (rating === "again" ? 1 : 0),
        reps: (prev?.reps ?? 0) + (rating === "again" ? 0 : 1),
      },
    },
  };
}

/** A correct review answer: schedule by rating and award review XP. */
export function completeReview(
  state: GameState,
  exerciseId: string,
  rating: Exclude<Rating, "again">,
  now: number,
): GameState {
  const s = rateReview(state, exerciseId, rating, now);
  return addXp({ ...s, stats: { ...s.stats, reviews: s.stats.reviews + 1 } }, REVIEW_XP, now);
}

/** Ids of queued items that are due, oldest first. */
export function dueItems(s: GameState, now: number): string[] {
  return Object.entries(s.srs)
    .filter(([, item]) => item.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

export function nextDueAt(s: GameState, now: number): number | null {
  const upcoming = Object.values(s.srs)
    .map((i) => i.due)
    .filter((due) => due > now);
  return upcoming.length ? Math.min(...upcoming) : null;
}

/* ---------- checking answers ---------- */

const sameTokens = (a: string[], b: string[]) => a.length === b.length && a.every((t, i) => t === b[i]);

export function checkAnswer(ex: Exercise, answer: Answer): boolean {
  switch (ex.type) {
    case "choice":
    case "fill":
      return typeof answer === "number" && answer === ex.answer;
    case "bank":
      return (
        Array.isArray(answer) &&
        (sameTokens(answer, ex.answer) || (ex.alt ?? []).some((alt) => sameTokens(answer, alt)))
      );
    case "match":
      return typeof answer === "object" && !Array.isArray(answer) && answer.mistakes === 0;
  }
}

export function answerText(ex: Exercise): string {
  switch (ex.type) {
    case "choice":
      return ex.options[ex.answer] ?? "";
    case "fill":
      return ex.sentence.replace("___", ex.options[ex.answer] ?? "");
    case "bank":
      return ex.answer.join(" ");
    case "match":
      return ex.pairs.map(([jp, en]) => `${jp} = ${en}`).join(", ");
  }
}

/* ---------- backup ---------- */

const backupSchema = z.object({ app: z.literal("nihongo-quest"), state: stateSchema });

export function serializeBackup(s: GameState, now: number): string {
  return JSON.stringify({ app: "nihongo-quest", exportedAt: new Date(now).toISOString(), state: s }, null, 2);
}

export function parseState(raw: unknown): GameState | null {
  const parsed = stateSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function parseBackup(text: string): GameState | null {
  try {
    const parsed = backupSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data.state : null;
  } catch {
    return null;
  }
}
