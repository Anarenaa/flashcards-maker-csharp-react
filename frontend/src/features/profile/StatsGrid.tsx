import { useAuth } from "../../providers/authContext";
import type { UserProfile } from "../../types/models";
import styles from "./StatsGrid.module.scss";

export type UserStats = Pick<
  UserProfile,
  "setsCount" | "flashcardsCount" | "completedSets" | "masteredCards"
>;

export interface StatsGridProps {
  stats?: UserStats | null;
  columnCount?: number;
}

export default function StatsGrid({ stats, columnCount = 2 }: StatsGridProps) {
  const { user: currentUser } = useAuth();
  const data = stats !== undefined ? stats : currentUser;

  return (
    <div
      className={styles.grid}
      style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)` }}
    >
      <div className={styles.card}>
        <span className={styles.label}>Кількість сетів</span>
        <div className={styles.number}>{data?.setsCount ?? 0}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Кількість карток</span>
        <div className={styles.number}>{data?.flashcardsCount ?? 0}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено cетів</span>
        <div className={styles.number}>{data?.completedSets ?? 0}</div>
      </div>

      <div className={styles.card}>
        <span className={styles.label}>Вивчено карток</span>
        <div className={styles.number}>{data?.masteredCards ?? 0}</div>
      </div>
    </div>
  );
}
