import React, { type ReactNode } from "react";
import { FolderSearch } from "lucide-react";
import SetCard from "./SetCard";
import Loader from "../../components/ui/Loader";
import type { FlashcardSet } from "../../types/models";
import styles from "./SetsGrid.module.scss";

export interface SetsGridProps {
  sets?: FlashcardSet[];
  withTop?: boolean;
  isLoading: boolean;
  isFetching?: boolean;
  isMine?: boolean;
  loadingText?: string;
  emptyText?: string | null;
  extraCard?: ReactNode;
}

function SetsGrid({
  sets,
  withTop = true,
  isLoading,
  isFetching = false,
  isMine = false,
  loadingText = "Шукаємо сети...",
  emptyText = "Упс! Сетів із такими параметрами не знайдено",
  extraCard = null,
}: SetsGridProps) {
  if (isLoading) {
    return (
      <div className={styles.setsGrid}>
        <div className={styles.statusMessage}>
          <Loader loadingText={loadingText} />
        </div>
      </div>
    );
  }

  const isEmpty = !sets || sets.length === 0;

  return (
    <div className={`${styles.setsGrid} ${isFetching ? styles.fetching : ""}`}>
      {extraCard}
      {isEmpty
        ? emptyText && (
            <div className={`${styles.statusMessage} ${styles.emptyState}`}>
              <FolderSearch className={styles.emptyIcon} size={48} />
              <p>{emptyText}</p>
            </div>
          )
        : sets.map((set) => (
            <SetCard key={set.id} set={set} isMine={isMine} withTop={withTop} />
          ))}
    </div>
  );
}

export default React.memo(SetsGrid);
