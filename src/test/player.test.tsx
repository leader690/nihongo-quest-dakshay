import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ExercisePlayer } from "../components/ExercisePlayer";
import type { Exercise } from "../game/types";

const voice = vi.hoisted(() => ({ status: "ready" }));
vi.mock("../game/speech", async (load) => ({
  ...(await load<typeof import("../game/speech")>()),
  useJapaneseVoices: () => ({ status: voice.status, voices: [] }),
  speak: () => "ok",
}));

const listening: Exercise = {
  id: "t",
  lessonId: "t",
  type: "choice",
  prompt: "What do you hear?",
  audio: "ねこ",
  options: ["ねこ", "いぬ"],
  answer: 0,
};

afterEach(() => {
  cleanup();
  voice.status = "ready";
});

describe("ExercisePlayer", () => {
  it("offers a skip when there is no Japanese voice", () => {
    voice.status = "no-voice";
    const onNext = vi.fn();
    render(<ExercisePlayer exercise={listening} onChecked={vi.fn()} onNext={onNext} />);
    expect(screen.queryByText("ねこ")).toBeNull();
    fireEvent.click(screen.getByText("Skip"));
    expect(onNext).toHaveBeenCalledWith(true, undefined, true);
  });

  it("accepts typed romaji in review", () => {
    const onChecked = vi.fn();
    render(
      <ExercisePlayer exercise={listening} onChecked={onChecked} onNext={vi.fn()} withRating />,
    );
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Neko" } });
    fireEvent.click(screen.getByText("Check"));
    expect(onChecked).toHaveBeenCalledWith(true);
  });
});
