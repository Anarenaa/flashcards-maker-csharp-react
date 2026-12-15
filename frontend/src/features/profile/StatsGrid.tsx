import styles from "./StatsGrid.module.scss";

export interface StatsGridProps {
  setsCount: number;
  flashcardsCount: number;
  completedSets: number;
  masteredCards: number;
  columnCount?: number;
}

export default function StatsGrid({
  setsCount,
  flashcardsCount,
  completedSets,
  masteredCards,
  columnCount = 2,
}: StatsGridProps) {
  return (
    <div
      className={styles.grid}
      style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)` }}
    >
      <div className={styles.card}>
        <span className={styles.label}>Кількість сетів</span>
        <div className={styles.number}>{setsCount}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Кількість карток</span>
        <div className={styles.number}>{flashcardsCount}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено cетів</span>
        <div className={styles.number}>{completedSets}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено карток</span>
        <div className={styles.number}>{masteredCards}</div>
      </div>
    </div>
  );
}
