import styles from "./StatsGrid.module.scss";

export default function StatsGrid({ user, columnCount = 2 }) {
  return (
    <div
      className={styles.grid}
      style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)` }}
    >
      <div className={styles.card}>
        <span className={styles.label}>Кількість сетів</span>
        <div className={styles.number}>{user?.setsCount}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Кількість карток</span>
        <div className={styles.number}>{user?.flashcardsCount}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено cетів</span>
        <div className={styles.number}>{user?.completedSets}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено карток</span>
        <div className={styles.number}>{user?.masteredCards}</div>
      </div>
    </div>
  );
}
