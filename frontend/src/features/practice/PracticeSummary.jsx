import styles from "./PracticeSummary.module.scss";

export default function PracticeSummary({
  wrongCount,
  canRetry,
  onRetry,
  onRestart,
  onNextSession,
  isLastMode,
  isLastPage,
  isFinalMixedRound,
}) {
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
          {isFinalMixedRound
            ? "Повернутись до сету"
            : isLastMode && isLastPage
              ? "Повторити всі картки"
              : isLastMode
                ? "Наступні картки"
                : "Далі"}
        </button>
      </div>
    </div>
  );
}
