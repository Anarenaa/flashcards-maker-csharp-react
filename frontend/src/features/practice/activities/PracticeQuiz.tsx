import { useState } from "react";
import PronounceButton from "../../../components/ui/PronounceButton";
import type { Flashcard } from "../../../types/models";
import styles from "./PracticeQuiz.module.scss";

export interface QuizFlashcard extends Flashcard {
  options?: string[];
}

type QuizOptionStatus = "correct" | "wrong";

export interface PracticeQuizProps {
  card: QuizFlashcard;
  onAnswer: (isCorrect: boolean) => void;
  isReversed: boolean;
}

export default function PracticeQuiz({
  card,
  onAnswer,
  isReversed,
}: PracticeQuizProps) {
  const [flashErrors, setFlashErrors] = useState<
    Record<number, QuizOptionStatus>
  >({});
  const correct = card.definition;
  const isAnswered = Object.keys(flashErrors).length > 0;

  const handleSelect = (opt: string, idx: number) => {
    const isCorrect = opt === correct;
    setFlashErrors({ [idx]: isCorrect ? "correct" : "wrong" });
    onAnswer(isCorrect);
  };

  return (
    <div className={styles.flashcardStatic}>
      <div className={styles.cardFaceStatic}>
        <div className={styles.termContainer}>
          <div className={styles.termText}>{card.term}</div>
          <PronounceButton
            word={card.term}
            lang={isReversed ? card.toLang : card.fromLang}
            size={32}
          />
        </div>
        <div className={styles.quizOptions}>
          {(card.options ?? []).map((opt, idx) => {
            const status = flashErrors[idx];
            return (
              <button
                key={`${card.id}-${opt}-${idx}`}
                type="button"
                disabled={isAnswered}
                className={`${styles.quizBtn} ${
                  status === "correct"
                    ? styles.quizCorrect
                    : status === "wrong"
                      ? styles.quizWrong
                      : ""
                }`}
                onClick={() => handleSelect(opt, idx)}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
