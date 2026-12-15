import ReviewActivity from "./activities/ReviewActivity";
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
  shuffle,
  saveStep,
  markWrong,
  nextTask,
  goToPrev,
  isReversed,
}) {
  const cardId = task.card?.id;

  const handleQuizAnswer = (isCorrect) => {
    if (!cardId) return;
    if (!isCorrect) markWrong(cardId);
    saveStep(cardId, isCorrect, 2);
    setTimeout(nextTask, 600);
  };

  const handleWritingComplete = (isCorrect) => {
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

      {task.assignedMode === 1 && (
        <>
          <ReviewActivity
            key={cardId}
            card={task.card}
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

      {(task.assignedMode === 2 || task.card?.cardActivityType === 2) && (
        <PracticeQuiz
          key={cardId}
          card={task.card}
          onAnswer={handleQuizAnswer}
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
          key={cardId}
          card={task.card}
          onComplete={handleWritingComplete}
          isReversed={isReversed}
        />
      )}
    </>
  );
}
