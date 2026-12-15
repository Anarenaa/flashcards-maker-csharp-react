import { useNavigate } from "react-router";
import type { EntityId, PageSize, PracticeModeId } from "../../types/models";
import styles from "./PracticeNode.module.scss";

export interface PracticeNodeProps {
  modeId: PracticeModeId;
  unlocked: boolean;
  nextWillBeUnlocked: boolean;
  isLast: boolean;
  getModeName: (mode: PracticeModeId) => string;
  setId: EntityId | undefined;
  isMySet: boolean;
  isReversed: boolean;
  page: number;
  pageSize: PageSize;
}

export default function PracticeNode({
  modeId,
  unlocked,
  nextWillBeUnlocked,
  isLast,
  getModeName,
  setId,
  isMySet,
  isReversed,
  page,
  pageSize,
}: PracticeNodeProps) {
  const navigate = useNavigate();

  const handleNodeClick = () => {
    const basePath = isMySet
      ? `/my-sets/${setId}/practice/test`
      : `/sets/${setId}/practice/test`;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      mode: String(modeId),
      isReversed: String(isReversed),
    });
    navigate(`${basePath}?${params.toString()}`);
  };

  return (
    <div className={styles.node}>
      {unlocked ? (
        <button
          type="button"
          onClick={handleNodeClick}
          className={`${styles.circle} ${styles.unlocked}`}
        >
          {getModeName(modeId)}
        </button>
      ) : (
        <div className={`${styles.circle} ${styles.locked}`}>
          {getModeName(modeId)}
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
