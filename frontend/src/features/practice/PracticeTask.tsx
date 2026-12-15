import ReviewActivity from "./activities/ReviewActivity";
import PracticeQuiz from "./activities/PracticeQuiz";
import PracticeMatching from "./activities/PracticeMatching";
import PracticeWriting from "./activities/PracticeWriting";
import type { PracticeQueueTask } from "../../hooks/usePracticeSession";
import type { Flashcard } from "../../types/models";
import styles from "./PracticeTask.module.scss";

type PracticeCard = Flashcard & {
  cardActivityType?: number;
  options?: string[];
};

export interface PracticeTaskProps {
  task: PracticeQueueTask;
  currentIndex: number;
  shuffle: <T>(arr: T[]) => T[];
  saveStep: (id: number, correct: boolean, mode: number) => void;
  markWrong: (id: number) => void;
  nextTask: () => void;
  goToPrev: () => void;
  isReversed: boolean;
}

const INSTRUCTIONS: Record<number, string> = {
  1: "Переверніть картку",
  2: "Оберіть варіант",
  3: "Знайдіть пари",
  4: "Напишіть відповідь",
};

export default function PracticeTask({
  task,
  currentIndex,
  shuffle,
  saveStep,
  markWrong,
  nextTask,
  goToPrev,
  isReversed,
}: PracticeTaskProps) {
  const card: PracticeCard | undefined =
    "card" in task ? (task.card as PracticeCard) : undefined;
  const cardId = card?.id;

  const handleQuizAnswer = (isCorrect: boolean) => {
    if (!cardId) return;
    if (!isCorrect) markWrong(cardId);
    saveStep(cardId, isCorrect, 2);
    setTimeout(nextTask, 600);
  };

  const handleWritingComplete = (isCorrect: boolean) => {
    if (!cardId) return;
    saveStep(cardId, isCorrect, 4);
    if (!isCorrect) {
      markWrong(cardId);
      setTimeout(nextTask, 1800);
    } else {
      setTimeout(nextTask, 800);
    }
  };

  return (
    <>
      <div className={styles.instructionText} aria-live="polite">
        {INSTRUCTIONS[task.assignedMode]}
      </div>

      {task.assignedMode === 1 && card && (
        <>
          <ReviewActivity
            key={cardId}
            card={card}
            currentIndex={currentIndex}
            isReversed={isReversed}
            saveStep={saveStep}
            nextTask={nextTask}
            goToPrev={goToPrev}
          />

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

      {(task.assignedMode === 2 || card?.cardActivityType === 2) && card && (
        <PracticeQuiz
          key={cardId}
          card={card}
          onAnswer={handleQuizAnswer}
          isReversed={isReversed}
        />
      )}

      {task.assignedMode === 3 && "batch" in task && (
        <PracticeMatching
          batch={task.batch}
          shuffle={shuffle}
          onComplete={nextTask}
          onSaveStep={saveStep}
        />
      )}

      {(task.assignedMode === 4 || card?.cardActivityType === 4) && card && (
        <PracticeWriting
          key={cardId}
          card={card}
          onComplete={handleWritingComplete}
          isReversed={isReversed}
        />
      )}
    </>
  );
}
