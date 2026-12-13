import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PracticeReview from "./activities/PracticeReview";
import PracticeQuiz from "./activities/PracticeQuiz";
import PracticeMatching from "./activities/PracticeMatching";
import PracticeWriting from "./activities/PracticeWriting";
import styles from "./PracticeTask.module.scss";

const INSTRUCTIONS = {
  1: "Переверніть картку",
  2: "Оберіть варіант",
  3: "Знайдіть пари",
  4: "Напишіть відповідь",
};

export default function PracticeTask({
  task,
  currentIndex,
  flashcards,
  shuffle,
  saveStep,
  markWrong,
  nextTask,
  goToPrev,
  isReversed,
}) {
  const [prevTask, setPrevTask] = useState(task);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flashErrors, setFlashErrors] = useState({});
  const [writingInput, setWritingInput] = useState("");
  const [writingChecked, setWritingChecked] = useState(false);

  if (task !== prevTask) {
    setPrevTask(task);
    setIsFlipped(false);
    setFlashErrors({});
    setWritingInput("");
    setWritingChecked(false);
  }

  const reviewContainerRef = useRef(null);
  const navTimerRef = useRef(null);
  const cardId = task.card?.id;

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const scheduleReviewNav = useCallback(
    (action) => {
      if (navTimerRef.current) return;
      if (!isFlipped) {
        action();
        return;
      }
      setIsFlipped(false);
      navTimerRef.current = setTimeout(() => {
        navTimerRef.current = null;
        action();
      }, 200); // wait for the flip-back CSS transition to finish
    },
    [isFlipped],
  );

  const handleReviewPrev = useCallback(() => {
    if (currentIndex === 0) return;
    scheduleReviewNav(goToPrev);
  }, [currentIndex, goToPrev, scheduleReviewNav]);

  const handleReviewNext = useCallback(() => {
    if (!cardId) return;
    saveStep(cardId, true, 1);
    scheduleReviewNav(nextTask);
  }, [cardId, nextTask, saveStep, scheduleReviewNav]);

  useEffect(() => {
    if (task.assignedMode !== 1) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleReviewPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleReviewNext();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === "Space") {
        if (!e.target?.classList?.contains(styles.btnNavArrow)) {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      } else if (e.code === "KeyS" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        reviewContainerRef.current
          ?.querySelector('button[aria-label="Прослухати вимову"]')
          ?.click();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task.assignedMode, handleReviewPrev, handleReviewNext]);

  return (
    <>
      <div className={styles.instructionText} aria-live="polite">
        {INSTRUCTIONS[task.assignedMode]}
      </div>

      {task.assignedMode === 1 && (
        <>
          <div
            ref={reviewContainerRef}
            className={styles.reviewContainer}
            onClickCapture={(e) => {
              if (e.detail > 0) e.target.closest?.("button")?.blur();
            }}
          >
            <button
              type="button"
              aria-label="Попередня картка"
              disabled={currentIndex === 0}
              className={`${styles.btnNavArrow} ${currentIndex === 0 ? styles.transparent : ""}`}
              onClick={handleReviewPrev}
            >
              <ArrowLeft aria-hidden="true" />
            </button>

            <PracticeReview
              card={task.card}
              isFlipped={isFlipped}
              onFlip={() => {
                setIsFlipped((prev) => !prev);
              }}
              isReversed={isReversed}
            />

            <button
              type="button"
              aria-label="Наступна картка"
              className={styles.btnNavArrow}
              onClick={handleReviewNext}
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <div className={styles.shortcutsHint} aria-hidden="true">
            <span className={styles.shortcutItem}>
              <kbd>←</kbd> Попередня
            </span>
            <span className={styles.shortcutDivider}>·</span>
            <span className={styles.shortcutItem}>
              <kbd>Пробіл</kbd> Перевернути
            </span>
            <span className={styles.shortcutDivider}>·</span>
            <span className={styles.shortcutItem}>
              <kbd>S</kbd> Озвучити
            </span>
            <span className={styles.shortcutDivider}>·</span>
            <span className={styles.shortcutItem}>
              <kbd>→</kbd> Наступна
            </span>
          </div>
        </>
      )}

      {(task.assignedMode === 2 || task.card?.cardActivityType === 2) && (
        <PracticeQuiz
          card={task.card}
          flashcards={flashcards}
          shuffle={shuffle}
          flashErrors={flashErrors}
          onAnswer={(isCorrect, idx) => {
            setFlashErrors({ [idx]: isCorrect ? "correct" : "wrong" });
            if (!isCorrect) markWrong(task.card.id);
            saveStep(task.card.id, isCorrect, 2);
            setTimeout(nextTask, 600);
          }}
          isReversed={isReversed}
        />
      )}

      {task.assignedMode === 3 && (
        <PracticeMatching
          batch={task.batch}
          shuffle={shuffle}
          onComplete={nextTask}
          onSaveStep={saveStep}
        />
      )}

      {(task.assignedMode === 4 || task.card?.cardActivityType === 4) && (
        <PracticeWriting
          card={task.card}
          inputVal={writingInput}
          setInputVal={setWritingInput}
          isChecked={writingChecked}
          onCheck={() => {
            const isCorrect =
              writingInput.trim().toLowerCase() ===
              task.card.term.toLowerCase();
            setWritingChecked(true);
            saveStep(task.card.id, isCorrect, 4);
            if (!isCorrect) {
              markWrong(task.card.id);
              setTimeout(() => {
                setWritingChecked(false);
                setWritingInput("");
                nextTask();
              }, 1800);
            } else {
              setTimeout(() => {
                setWritingChecked(false);
                setWritingInput("");
                nextTask();
              }, 800);
            }
          }}
          isReversed={isReversed}
        />
      )}
    </>
  );
}
