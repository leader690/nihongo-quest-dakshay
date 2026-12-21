import { describe, expect, it } from "vitest";
import { LESSONS, UNITS } from "@/game/curriculum";
import {
  BADGES,
  HEART_REGEN_MS,
  LESSON_XP,
  MAX_HEARTS,
  PRACTICE_XP_DAILY_CAP,
  QUEST_XP,
  REVIEW_XP,
  addPracticeXp,
  addXp,
  checkAnswer,
  completeLesson,
  completeReview,
  dateKey,
  defaultState,
  dueItems,
  finishPractice,
  levelInfo,
  parseState,
  questProgress,
  isLessonUnlocked,
  isUnitUnlocked,
  loseHeart,
  nextHeartInMs,
  parseBackup,
  rateReview,
  recordAnswer,
  serializeBackup,
  setDailyGoal,
  sync,
} from "@/game/engine";
import { toRomaji } from "@/game/romaji";

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const T0 = new Date(2026, 0, 10, 9, 0, 0).getTime();

describe("hearts", () => {
  it("starts with five and regenerates one every 15 minutes", () => {
    let s = defaultState(T0);
    expect(s.hearts).toBe(5);
    s = loseHeart(loseHeart(s, T0), T0);
    expect(s.hearts).toBe(3);
    expect(sync(s, T0 + 14 * MIN).hearts).toBe(3);
    expect(sync(s, T0 + 15 * MIN).hearts).toBe(4);
    expect(sync(s, T0 + 30 * MIN).hearts).toBe(5);
    expect(sync(s, T0 + 10 * DAY).hearts).toBe(MAX_HEARTS);
  });

  it("keeps partial progress towards the next heart", () => {
    let s = loseHeart(loseHeart(defaultState(T0), T0), T0);
    s = sync(s, T0 + 15 * MIN);
    expect(s.hearts).toBe(4);
    expect(nextHeartInMs(s, T0 + 15 * MIN)).toBe(15 * MIN);
  });

  it("never drops below zero and the timer starts at the first loss", () => {
    let s = defaultState(T0);
    const later = T0 + 5 * DAY;
    for (let i = 0; i < 7; i++) s = loseHeart(s, later);
    expect(s.hearts).toBe(0);
    expect(nextHeartInMs(s, later)).toBe(HEART_REGEN_MS);
  });
});

describe("daily goal and streak", () => {
  it("defaults to 20 XP and only counts the streak once the goal is reached", () => {
    let s = defaultState(T0);
    expect(s.dailyGoal).toBe(20);
    s = addXp(s, 10, T0);
    expect(s.streak).toBe(0);
    s = addXp(s, 10, T0);
    expect(s.streak).toBe(1);
    s = addXp(s, 30, T0);
    expect(s.streak).toBe(1);
  });

  it("grows on consecutive days and resets after a missed day", () => {
    let s = addXp(defaultState(T0), 20, T0);
    s = addXp(s, 20, T0 + DAY);
    expect(s.streak).toBe(2);
    // next day without reaching the goal: streak is still alive that day
    s = sync(addXp(s, 5, T0 + 2 * DAY), T0 + 2 * DAY);
    expect(s.streak).toBe(2);
    // the day after a missed day it is gone
    s = sync(s, T0 + 3 * DAY);
    expect(s.streak).toBe(0);
    s = addXp(s, 20, T0 + 3 * DAY);
    expect(s.streak).toBe(1);
    expect(s.bestStreak).toBe(2);
  });

  it("rolls over at local midnight", () => {
    const lateEvening = new Date(2026, 0, 10, 23, 59, 0).getTime();
    const afterMidnight = new Date(2026, 0, 11, 0, 1, 0).getTime();
    expect(dateKey(lateEvening)).toBe("2026-01-10");
    expect(dateKey(afterMidnight)).toBe("2026-01-11");
    let s = addXp(defaultState(lateEvening), 20, lateEvening);
    s = addXp(s, 20, afterMidnight);
    expect(s.streak).toBe(2);
  });

  it("counts the day when the goal is lowered below today's XP", () => {
    let s = addXp(defaultState(T0), 10, T0);
    expect(s.streak).toBe(0);
    s = setDailyGoal(s, 10, T0);
    expect(s.streak).toBe(1);
  });
});

describe("lessons", () => {
  const first = LESSONS[0]!;
  const second = LESSONS[1]!;

  it("has twelve units and 48 lessons with varied exercises covering all four types", () => {
    expect(UNITS).toHaveLength(12);
    expect(LESSONS).toHaveLength(48);
    expect(UNITS.map((u) => u.lessons.length)).toEqual([5, 4, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
    for (const lesson of LESSONS) {
      expect(lesson.exercises.length).toBeGreaterThanOrEqual(6);
      expect(new Set(lesson.exercises.map((e) => e.type))).toEqual(
        new Set(["choice", "fill", "bank", "match"]),
      );
      for (const ex of lesson.exercises) {
        expect(ex.lessonId).toBe(lesson.id);
        if (ex.type === "choice" || ex.type === "fill") {
          expect(new Set(ex.options).size).toBe(ex.options.length);
          expect(ex.answer).toBeGreaterThanOrEqual(0);
          expect(ex.answer).toBeLessThan(ex.options.length);
          expect(checkAnswer(ex, ex.answer)).toBe(true);
        }
        if (ex.type === "fill") expect(ex.sentence.split("___")).toHaveLength(2);
        if (ex.type === "bank") expect(checkAnswer(ex, ex.answer)).toBe(true);
        if (ex.type === "match") {
          expect(new Set(ex.pairs.map((p) => p[0])).size).toBe(ex.pairs.length);
          expect(new Set(ex.pairs.map((p) => p[1])).size).toBe(ex.pairs.length);
        }
      }
    }
  });

  it("awards XP only on the first completion", () => {
    const a = completeLesson(defaultState(T0), first.id, 6, T0);
    expect(a.xpEarned).toBe(LESSON_XP);
    // 10 XP for the lesson + 3 XP for the "finish a lesson" daily quest
    expect(a.state.xp).toBe(13);
    const b = completeLesson(a.state, first.id, 6, T0);
    expect(b.xpEarned).toBe(0);
    expect(b.state.xp).toBe(13);
    expect(b.state.lessons[first.id]?.plays).toBe(2);
  });

  it("unlocks the expanded course in order and preserves the original 12-lesson path", () => {
    let s = defaultState(T0);
    expect(isLessonUnlocked(s, first.id)).toBe(true);
    expect(isLessonUnlocked(s, second.id)).toBe(false);
    for (const lesson of LESSONS.slice(0, 5)) s = completeLesson(s, lesson.id, 6, T0).state;
    expect(isLessonUnlocked(s, "u1-l1")).toBe(true);
    for (const lesson of LESSONS.filter((l) => l.id.startsWith("u1-")))
      s = completeLesson(s, lesson.id, 6, T0).state;
    expect(isUnitUnlocked(s, "kana-kata")).toBe(true);
    const returning = completeLesson(defaultState(T0), "u1-l1", 6, T0).state;
    expect(isLessonUnlocked(returning, "u1-l1")).toBe(true);
    expect(isLessonUnlocked(returning, "u1-l2")).toBe(true);
  });

  it("includes audio-first listening in every original beginner lesson", () => {
    for (const lesson of LESSONS.filter((item) => /^u[1-3]-/.test(item.id))) {
      expect(
        lesson.exercises.some((exercise) => exercise.type === "choice" && !!exercise.audio),
        `${lesson.id} should include an audio-first question`,
      ).toBe(true);
    }
  });
  it("uses unique lesson and exercise ids and gives every lesson listening practice", () => {
    expect(new Set(LESSONS.map((lesson) => lesson.id)).size).toBe(LESSONS.length);
    const exercises = LESSONS.flatMap((lesson) => lesson.exercises);
    expect(new Set(exercises.map((exercise) => exercise.id)).size).toBe(exercises.length);
    for (const lesson of LESSONS) {
      expect(
        lesson.exercises.some(
          (exercise) =>
            (exercise.type === "choice" && !!exercise.audio) ||
            (exercise.type === "fill" && exercise.listen),
        ),
        `${lesson.id} should include listening practice`,
      ).toBe(true);
    }
  });
});

describe("review queue", () => {
  const id = LESSONS[0]!.exercises[0]!.id;

  it("queues a missed item for 5 minutes later", () => {
    const s = recordAnswer(defaultState(T0), id, false, T0);
    expect(dueItems(s, T0 + 4 * MIN)).toEqual([]);
    expect(dueItems(s, T0 + 5 * MIN)).toEqual([id]);
    expect(recordAnswer(defaultState(T0), id, true, T0).srs).toEqual({});
  });

  it("schedules hard 1 day, good 3 days, easy 7 days", () => {
    const base = recordAnswer(defaultState(T0), id, false, T0);
    expect(rateReview(base, id, "hard", T0).srs[id]?.due).toBe(T0 + DAY);
    expect(rateReview(base, id, "good", T0).srs[id]?.due).toBe(T0 + 3 * DAY);
    expect(rateReview(base, id, "easy", T0).srs[id]?.due).toBe(T0 + 7 * DAY);
    expect(rateReview(base, id, "again", T0).srs[id]?.due).toBe(T0 + 5 * MIN);
    const firstGood = rateReview(base, id, "good", T0);
    const secondGood = rateReview(firstGood, id, "good", T0 + 3 * DAY);
    expect(secondGood.srs[id]?.interval).toBe(6 * DAY);
  });

  it("awards review XP without needing hearts", () => {
    let s = recordAnswer(defaultState(T0), id, false, T0);
    for (let i = 0; i < 5; i++) s = loseHeart(s, T0);
    expect(s.hearts).toBe(0);
    s = completeReview(s, id, "good", T0 + 5 * MIN);
    expect(s.xp).toBe(REVIEW_XP);
    expect(s.hearts).toBe(0);
  });
});

describe("no XP farming", () => {
  it("caps free-practice XP at 10 a day and starts again the next day", () => {
    let s = defaultState(T0);
    let earned = 0;
    for (let i = 0; i < 25; i++) {
      const r = addPracticeXp(s, T0);
      s = r.state;
      earned += r.xpEarned;
    }
    expect(PRACTICE_XP_DAILY_CAP).toBe(10);
    expect(earned).toBe(10);
    expect(s.xp).toBe(10);
    expect(addPracticeXp(s, T0 + DAY).xpEarned).toBe(1);
  });
});

describe("daily quests", () => {
  const ids = LESSONS[0]!.exercises.map((e) => e.id);

  it("rewards each quest once per day and resets the next day", () => {
    let s = defaultState(T0);
    for (let i = 0; i < 15; i++) s = recordAnswer(s, ids[i % ids.length]!, true, T0);
    expect(s.xp).toBe(QUEST_XP);
    s = finishPractice(finishPractice(s, T0), T0);
    expect(s.xp).toBe(2 * QUEST_XP);
    expect(questProgress(s, T0).map((q) => q.done)).toEqual([false, true, true]);
    expect(questProgress(s, T0 + DAY).map((q) => q.done)).toEqual([false, false, false]);
  });

  it("gives nothing when quests are turned off", () => {
    let s = defaultState(T0);
    s = { ...s, settings: { ...s.settings, quests: false } };
    s = finishPractice(s, T0);
    expect(s.xp).toBe(0);
  });
});

describe("levels and badges", () => {
  it("levels up at 20, 60 and 120 XP", () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(19).level).toBe(1);
    expect(levelInfo(20)).toEqual({ level: 2, into: 0, span: 40 });
    expect(levelInfo(60).level).toBe(3);
    expect(levelInfo(120).level).toBe(4);
  });

  it("awards badges from progress", () => {
    const earned = (s: ReturnType<typeof defaultState>) =>
      BADGES.filter((b) => b.earned(s)).map((b) => b.id);
    let s = defaultState(T0);
    expect(earned(s)).toEqual([]);
    s = completeLesson(s, LESSONS[0]!.id, LESSONS[0]!.exercises.length, T0).state;
    expect(earned(s)).toEqual(["first-lesson", "clear-sky"]);
    for (const lesson of LESSONS.slice(1, 5)) {
      s = completeLesson(s, lesson.id, lesson.exercises.length, T0).state;
    }
    expect(earned(s)).toEqual(["first-lesson", "clear-sky", "unit-1"]);
  });
});

describe("backup", () => {
  it("still opens progress saved before quests existed", () => {
    const { daily: _daily, settings, ...rest } = defaultState(T0);
    const { quests: _quests, breakReminders: _breaks, ...oldSettings } = settings;
    const loaded = parseState({ ...rest, settings: oldSettings });
    expect(loaded?.settings.quests).toBe(true);
    expect(loaded?.daily.correct).toBe(0);
  });

  it("round-trips progress and rejects other files", () => {
    const s = completeLesson(defaultState(T0), LESSONS[0]!.id, 5, T0).state;
    expect(parseBackup(serializeBackup(s, T0))).toEqual(s);
    expect(parseBackup("not json")).toBeNull();
    expect(parseBackup(JSON.stringify({ app: "other", state: s }))).toBeNull();
    expect(
      parseBackup(JSON.stringify({ app: "nihongo-quest", state: { ...s, hearts: 99 } })),
    ).toBeNull();
  });
});

describe("readings", () => {
  it("converts kana to romaji", () => {
    expect(toRomaji("こんにちは")).toBe("konnichiwa");
    expect(toRomaji("わたし は がくせい です")).toBe("watashi wa gakusei desu");
    expect(toRomaji("がっこう")).toBe("gakkou");
    expect(toRomaji("おちゃ")).toBe("ocha");
    expect(toRomaji("じゅう")).toBe("juu");
    expect(toRomaji("コーヒー を ください")).toBe("koohii o kudasai");
    expect(toRomaji("びょういん")).toBe("byouin");
    expect(toRomaji("会議の予定")).toBe("kaiginoyotei");
  });
});
