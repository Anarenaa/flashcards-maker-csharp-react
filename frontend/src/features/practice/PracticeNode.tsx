import { useNavigate } from "react-router";
import styles from "./PracticeNode.module.scss";

export interface PracticeNodeProps {
  name: string;
  to: string;
  unlocked: boolean;
  nextWillBeUnlocked: boolean;
  isLast: boolean;
}

export default function PracticeNode({
  name,
  to,
  unlocked,
  nextWillBeUnlocked,
  isLast,
}: PracticeNodeProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.node}>
      {unlocked ? (
        <button
          type="button"
          onClick={() => navigate(to)}
          className={`${styles.circle} ${styles.unlocked}`}
        >
          {name}
        </button>
      ) : (
        <div className={`${styles.circle} ${styles.locked}`}>
          {name}
          <div className={styles.lockedLabel}>🔒 Заблоковано</div>
        </div>
      )}
      {!isLast && (
        <div
          className={`${styles.line} ${nextWillBeUnlocked ? styles.active : ""}`}
        ></div>
      )}
    </div>
  );
}
