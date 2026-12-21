import { describe, expect, it } from "vitest";
import { LESSONS } from "../game/curriculum";
import { nextInterval } from "../game/engine";
import { isJapanese, toRomaji } from "../game/romaji";

describe("regressions", () => {
  it("romanises every Japanese string in the lessons", () => {
    for (const exercise of LESSONS.flatMap((l) => l.exercises)) {
      const e = exercise as { jp?: string; source?: string; options?: string[] };
      for (const s of [e.jp, e.source, ...(e.options ?? [])]) {
        if (s && isJapanese(s))
          expect(toRomaji(s), s).not.toMatch(/^$|[\u3040-\u30ff\u4e00-\u9fff]/);
      }
    }
  });

  it("grows review gaps up to a cap", () => {
    const first = nextInterval(0, "good");
    expect(nextInterval(first, "good")).toBe(first * 2);
    expect(nextInterval(first * 1000, "easy")).toBe(180 * 24 * 60 * 60 * 1000);
  });
});
