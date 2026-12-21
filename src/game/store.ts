import { useEffect, useState, useSyncExternalStore } from "react";
import {
  addPracticeXp,
  addXp,
  completeLesson,
  completeReview,
  defaultState,
  finishPractice,
  loseHeart,
  parseState,
  rateReview,
  recordAnswer,
  setDailyGoal,
  sync,
  type DailyGoal,
  type GameState,
  type LessonResult,
  type Settings,
} from "./engine";
import type { Rating } from "./types";
import { toast } from "sonner";

export const STORAGE_KEY = "nihongo-quest:v1";
const MIGRATION_KEY = "nihongo-quest:migration:15m-romaji-v1";
const RECOVERY_KEY = "nihongo-quest:recovery:corrupt-save-v1";

const FALLBACK = defaultState(0);
let state: GameState | null = null;
let recoveryRequired = false;
let storageListenerInstalled = false;
const listeners = new Set<() => void>();

function persist(s: GameState) {
  if (recoveryRequired) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Storage full or blocked: keep playing with in-memory progress.
  }
}

/** Start of the current stretch of learning; a long pause starts a new one. */
let sessionStart = 0;
let lastActivity = 0;
const IDLE_MS = 10 * 60 * 1000;

function touchSession(now: number) {
  if (now - lastActivity > IDLE_MS) sessionStart = now;
  lastActivity = now;
}

function set(next: GameState) {
  if (next === state) return;
  touchSession(Date.now());
  state = next;
  persist(next);
  listeners.forEach((l) => l());
}

const get = (): GameState => state ?? FALLBACK;

/** Loads saved progress from this device. Call once in the browser before reading the store. */
export function initStore() {
  if (state) return;
  const now = Date.now();
  let loaded: GameState | null = null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        loaded = parseState(JSON.parse(raw));
      } catch {
        loaded = null;
      }
      if (!loaded) {
        // Keep the exact original bytes before doing anything that could replace them.
        recoveryRequired = true;
        try {
          window.localStorage.setItem(RECOVERY_KEY, raw);
        } catch {
          // If storage is full, leave the original value untouched.
        }
        toast.error(
          "Your saved progress couldn't be read. The original save has been preserved; export it in Settings. New progress is not saved until you import a backup or reset.",
        );
      }
    }

    // Preserve the learner's exact progress and the fraction of the old 30-minute
    // heart timer already elapsed when switching to the new 15-minute cadence.
    if (loaded && window.localStorage.getItem(MIGRATION_KEY) !== "done") {
      const elapsedOld = Math.max(0, now - loaded.heartsAt);
      const earnedOld = Math.floor(elapsedOld / (30 * 60 * 1000));
      const remainderOld = elapsedOld % (30 * 60 * 1000);
      const hearts = Math.min(5, loaded.hearts + earnedOld);
      loaded = {
        ...loaded,
        hearts,
        heartsAt: hearts >= 5 ? now : now - Math.floor(remainderOld / 2),
        settings: { ...loaded.settings, showRomaji: false },
      };
      window.localStorage.setItem(MIGRATION_KEY, "done");
    } else if (raw === null && window.localStorage.getItem(MIGRATION_KEY) !== "done") {
      window.localStorage.setItem(MIGRATION_KEY, "done");
    }
  } catch {
    // A storage read failure must never be interpreted as an empty save.
    recoveryRequired = true;
    toast.error("Saved progress storage is unavailable. Existing data has not been replaced.");
  }

  touchSession(now);
  state = sync(loaded ?? defaultState(now), now);
  persist(state);

  if (!storageListenerInstalled) {
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      try {
        const next = parseState(JSON.parse(event.newValue));
        if (!next) return;
        state = sync(next, Date.now());
        touchSession(Date.now());
        listeners.forEach((listener) => listener());
      } catch {
        // Ignore malformed writes from another tab; never replace the current in-memory state.
      }
    });
    storageListenerInstalled = true;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGame(): GameState {
  return useSyncExternalStore(subscribe, get, () => FALLBACK);
}

/** Re-renders on an interval so countdowns stay current. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Whole minutes of learning since the last long pause. */
export function useSessionMinutes(): number {
  const start = useSyncExternalStore(
    subscribe,
    () => sessionStart,
    () => 0,
  );
  const now = useNow(15000);
  return start > 0 ? Math.max(0, Math.floor((now - start) / 60000)) : 0;
}

export const actions = {
  /** The learner acknowledged a break reminder: start counting again. */
  restartSession: () => {
    sessionStart = lastActivity = Date.now();
    listeners.forEach((l) => l());
  },
  addPracticeXp: (): number => {
    const result = addPracticeXp(get(), Date.now());
    set(result.state);
    return result.xpEarned;
  },
  finishPractice: () => set(finishPractice(get(), Date.now())),
  sync: () => set(sync(get(), Date.now())),
  loseHeart: () => set(loseHeart(get(), Date.now())),
  addXp: (amount: number) => set(addXp(get(), amount, Date.now())),
  recordAnswer: (exerciseId: string, correct: boolean) =>
    set(recordAnswer(get(), exerciseId, correct, Date.now())),
  rateAgain: (exerciseId: string) => set(rateReview(get(), exerciseId, "again", Date.now())),
  completeReview: (exerciseId: string, rating: Exclude<Rating, "again">) =>
    set(completeReview(get(), exerciseId, rating, Date.now())),
  completeLesson: (lessonId: string, score: number): LessonResult => {
    const result = completeLesson(get(), lessonId, score, Date.now());
    set(result.state);
    return result;
  },
  setDailyGoal: (goal: DailyGoal) => set(setDailyGoal(get(), goal, Date.now())),
  updateSettings: (patch: Partial<Settings>) =>
    set({ ...get(), settings: { ...get().settings, ...patch } }),
  importState: (next: GameState) => {
    recoveryRequired = false;
    set(sync(next, Date.now()));
  },
  reset: () => {
    recoveryRequired = false;
    set(defaultState(Date.now()));
  },
};
