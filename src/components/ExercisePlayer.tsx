import { TypeAnswer, matchesTyped } from "@/components/exercises/TypeAnswer";
import { useJapaneseVoices } from "@/game/speech";
import { nextInterval } from "@/game/engine";
import { useCallback, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Kumo } from "@/components/Kumo";
import { QButton } from "@/components/QButton";
import { answerText, checkAnswer } from "@/game/engine";
import { isJapanese, toRomaji } from "@/game/romaji";
import { useGame } from "@/game/store";
import type { Answer, Exercise, Rating } from "@/game/types";
import { cn } from "@/lib/utils";
import { BankView } from "./exercises/BankView";
import { ChoiceView } from "./exercises/ChoiceView";
import { FillView } from "./exercises/FillView";
import { MatchView } from "./exercises/MatchView";

type GoodRating = Exclude<Rating, "again">;

interface Props {
  exercise: Exercise;
  /** Called as soon as the answer is checked. */
  onChecked: (correct: boolean) => void;
  /** Called when the learner moves on. `rating` is set only when `withRating` and the answer was right. */
  onNext: (correct: boolean, rating?: GoodRating, skipped?: boolean) => void;
  /** Ask how hard a correct answer felt (review sessions). */
  withRating?: boolean;
  wrongNote?: string | undefined;
}

const RATINGS: { rating: GoodRating; label: string; when: string }[] = [
  { rating: "hard", label: "Hard", when: "1 day" },
  { rating: "good", label: "Good", when: "3 days" },
  { rating: "easy", label: "Easy", when: "7 days" },
];

export function ExercisePlayer({
  exercise,
  onChecked,
  onNext,
  withRating = false,
  wrongNote,
}: Props) {
  const game = useGame();
  const { settings } = game;
  const voice = useJapaneseVoices();
  const [choice, setChoice] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [tokens, setTokens] = useState<string[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const locked = result !== null;
  const [showChoices, setShowChoices] = useState(false);
  const typing =
    withRating &&
    !showChoices &&
    exercise.type === "choice" &&
    !!exercise.audio &&
    !exercise.jp &&
    isJapanese(exercise.options[exercise.answer] ?? "");

  const finish = useCallback(
    (answer: Answer) => {
      const correct = checkAnswer(exercise, answer);
      setResult(correct);
      onChecked(correct);
    },
    [exercise, onChecked],
  );

  const onMatchComplete = useCallback((mistakes: number) => finish({ mistakes }), [finish]);

  const canCheck =
    exercise.type === "bank"
      ? tokens.length > 0
      : exercise.type === "match"
        ? false
        : choice !== null;

  const check = () => {
    if (exercise.type === "bank") finish(tokens);
    else if (choice !== null) finish(choice);
  };

  const noAudio =
    exercise.type === "choice" &&
    !!exercise.audio &&
    !exercise.jp &&
    (voice.status === "no-voice" || voice.status === "unsupported");
  if (noAudio && !locked) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"
        data-testid="no-audio"
      >
        <p className="font-semibold">
          This is a listening question and no Japanese voice is available.
        </p>
        <QButton size="lg" onClick={() => onNext(true, undefined, true)}>
          Skip
        </QButton>
      </div>
    );
  }

  const correctText = answerText(exercise);

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      data-testid="exercise"
      data-exercise-id={exercise.id}
      data-exercise-type={exercise.type}
    >
      <div className="flex-1 px-4 pb-6 pt-2">
        {typing && exercise.type === "choice" && (
          <TypeAnswer
            audio={exercise.audio ?? ""}
            locked={locked}
            onShowChoices={() => setShowChoices(true)}
            onSubmit={(input) => {
              const right = matchesTyped(input, exercise.options[exercise.answer] ?? "");
              finish(right ? exercise.answer : -1);
            }}
          />
        )}
        {!typing && exercise.type === "choice" && (
          <ChoiceView exercise={exercise} selected={choice} locked={locked} onSelect={setChoice} />
        )}
        {exercise.type === "fill" && (
          <FillView exercise={exercise} selected={choice} locked={locked} onSelect={setChoice} />
        )}
        {exercise.type === "bank" && (
          <BankView
            exercise={exercise}
            picked={picked}
            locked={locked}
            onChange={(nextPicked, nextTokens) => {
              setPicked(nextPicked);
              setTokens(nextTokens);
            }}
          />
        )}
        {exercise.type === "match" && (
          <MatchView exercise={exercise} onComplete={onMatchComplete} />
        )}
      </div>

      <div
        aria-live="polite"
        className={cn(
          "safe-bottom sticky bottom-0 border-t-2 px-4 pt-4",
          result === null && "border-border bg-background",
          result === true && "border-success bg-success-soft",
          result === false && "border-destructive bg-destructive-soft",
        )}
      >
        {result === null ? (
          exercise.type === "match" ? (
            <p className="py-3 text-center text-sm font-semibold text-muted-foreground">
              Match every pair to continue.
            </p>
          ) : typing ? null : (
            <QButton block size="lg" disabled={!canCheck} onClick={check}>
              Check
            </QButton>
          )
        ) : (
          <div className="grid gap-3" data-testid="feedback" data-correct={result}>
            <div className="flex items-start gap-3">
              <Kumo mood={result ? "cheer" : "sad"} size={56} className="shrink-0" />
              <div className="min-w-0">
                <p
                  className={cn(
                    "flex items-center gap-1.5 font-display text-xl font-semibold",
                    result ? "text-success-deep" : "text-destructive-deep",
                  )}
                >
                  {result ? (
                    <CheckCircle2 className="size-5" aria-hidden />
                  ) : (
                    <XCircle className="size-5" aria-hidden />
                  )}
                  {result ? "Correct!" : "Not quite"}
                </p>
                {!result && exercise.type === "match" && (
                  <p className="text-sm font-semibold">
                    You matched them all, but with a slip along the way.
                  </p>
                )}
                {!result && exercise.type !== "match" && (
                  <p className="text-sm font-semibold">
                    Correct answer: <span className="font-extrabold">{correctText}</span>
                    {settings.showRomaji && isJapanese(correctText) && (
                      <span className="block font-medium text-muted-foreground">
                        {toRomaji(correctText)}
                      </span>
                    )}
                  </p>
                )}
                {!result && wrongNote && (
                  <p className="text-sm font-medium text-muted-foreground">{wrongNote}</p>
                )}
              </div>
            </div>
            {result && withRating ? (
              <div>
                <p className="mb-2 text-sm font-bold">How did that feel?</p>
                <div className="grid grid-cols-3 gap-2">
                  {RATINGS.map((r) => {
                    const days = Math.round(
                      nextInterval(game.srs[exercise.id]?.interval, r.rating) / 86_400_000,
                    );
                    return { ...r, when: `${days} day${days === 1 ? "" : "s"}` };
                  }).map(({ rating, label, when }) => (
                    <QButton
                      key={rating}
                      variant="success"
                      className="flex-col gap-0 px-2 py-1.5 leading-tight"
                      aria-label={`${label}, review again in ${when}`}
                      onClick={() => onNext(true, rating)}
                    >
                      {label}
                      <span className="text-xs font-medium">{when}</span>
                    </QButton>
                  ))}
                </div>
              </div>
            ) : (
              <QButton
                block
                size="lg"
                variant={result ? "success" : "danger"}
                onClick={() => onNext(result)}
              >
                Continue
              </QButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
