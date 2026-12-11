import { useState } from "react";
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

  return (
    <>
      <div className={styles.instructionText}>
        {INSTRUCTIONS[task.assignedMode]}
      </div>

      {task.assignedMode === 1 && (
        <div className={styles.reviewContainer}>
          <PracticeReview
            card={task.card}
            isFlipped={isFlipped}
            onFlip={() => {
              setIsFlipped(!isFlipped);
            }}
            isReversed={isReversed}
          />
          <div className={styles.navZone}>
            <button
              className={`${styles.btnNavArrow} ${currentIndex === 0 ? styles.transparent : ""}`}
              onClick={() => {
                setIsFlipped(false);
                setTimeout(goToPrev, 200); // wait for the flip-back CSS transition to finish
              }}
            >
              <ArrowLeft />
            </button>
            <button
              className={styles.btnNavArrow}
              onClick={() => {
                setIsFlipped(false);
                saveStep(task.card.id, true, 1);
                setTimeout(nextTask, 200); // wait for the flip-back CSS transition to finish
              }}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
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
