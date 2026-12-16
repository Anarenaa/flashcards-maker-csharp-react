import styles from "./PracticeSummary.module.scss";

export interface PracticeSummaryProps {
  wrongCount: number;
  onRetry: () => void;
  onRestart: () => void;
  onNextSession: () => void;
  nextLabel: string;
}

export default function PracticeSummary({
  wrongCount,
  onRetry,
  onRestart,
  onNextSession,
  nextLabel,
}: PracticeSummaryProps) {
  const canRetry = wrongCount > 0;

  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryIcon}>🎉</div>
      <h2>Завершено!</h2>
      {canRetry && <p className={styles.summaryDesc}>Помилок: {wrongCount}</p>}

      <div className={styles.summaryActions}>
        {canRetry && (
          <button
            onClick={onRetry}
            className={`gradient-button ${styles.btnRetry}`}
          >
            Виправити помилки
          </button>
        )}
        <button onClick={onRestart} className="gradient-button">
          Пройти спочатку
        </button>
        <button onClick={onNextSession} className="gradient-button">
          {nextLabel}
        </button>
      </div>
    </div>
  );
}
