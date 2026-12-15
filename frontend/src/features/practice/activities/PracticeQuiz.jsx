import { useState } from "react";
import PronounceButton from "../../../components/ui/PronounceButton";
import styles from "./PracticeQuiz.module.scss";

export default function PracticeQuiz({ card, onAnswer, isReversed }) {
  const [flashErrors, setFlashErrors] = useState({});
  const correct = card.definition;
  const isAnswered = Object.keys(flashErrors).length > 0;

  const handleSelect = (opt, idx) => {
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
          {card.options.map((opt, idx) => {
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
