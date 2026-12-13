import { RefreshCcw, Trash } from "lucide-react";
import { PRACTICE_MODES } from "../../../constants/practiceConstants";
import { usePracticeMap } from "../../../hooks/usePracticeMap";
import PracticeNode from "../../../features/practice/PracticeNode";
import ResetProgressModal from "../../../features/practice/ResetProgressModal";
import Loader from "../../../components/ui/Loader";
import BackLink from "../../../components/ui/BackLink";
import styles from "./PracticeMapPage.module.scss";

export default function PracticeMapPage() {
  const {
    setId,
    isMySet,
    setInfo,
    flashcards,
    pagination,
    pageSize,
    isReversed,
    progress,
    backText,
    isInitialLoading,
    isMapDataLoading,
    isResetModalOpen,
    setIsResetModalOpen,
    handleBack,
    handleToggleReverse,
    goBackToSet,
    resetBatchProgress,
    resetAllProgress,
    isUnlocked,
    getModeName,
  } = usePracticeMap();

  if (isInitialLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (flashcards.length === 0) {
    return (
      <div className={styles.mapPageEmpty}>
        <p className={styles.title}>На цій сторінці немає карток.</p>
        <button className="primary-button" onClick={goBackToSet}>
          Назад до сету
        </button>
      </div>
    );
  }

  if (isMapDataLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  return (
    <div className={styles.mapPageContainer}>
      <div className={styles.mapTopBar}>
        <BackLink onClick={handleBack}>{backText}</BackLink>

        <div className={styles.mapTopActions}>
          <button
            type="button"
            aria-pressed={isReversed}
            onClick={handleToggleReverse}
            className={`${styles.btnTop} ${styles.btnTopReverse} ${isReversed ? styles.btnTopReverseActive : ""}`}
          >
            <span className={styles.reverseLabel}>Зворотний режим</span>
            <div className={styles.reverseIconBg} aria-hidden="true">
              <RefreshCcw size={16} />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className={`${styles.btnTopReset} ${styles.btnTop}`}
          >
            <span>Скинути прогрес</span>
            <div className={styles.resetIconBg} aria-hidden="true">
              <Trash size={16} />
            </div>
          </button>
        </div>
      </div>

      {isResetModalOpen && (
        <ResetProgressModal
          isOpen={isResetModalOpen}
          onConfirmBatch={resetBatchProgress}
          onConfirmAll={resetAllProgress}
          onClose={() => setIsResetModalOpen(false)}
        />
      )}

      <div className={styles.progressHeader}>
        <h2>{setInfo.name}</h2>
        <div className={styles.flashcardsCount}>
          {`(${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems} карток)`}
        </div>
        <div className={styles.percentage}>{Math.round(progress * 100)}%</div>
        <p className={styles.progressSubtitle}>Рівень володіння набором</p>
      </div>

      <div className={styles.roadmap}>
        {PRACTICE_MODES.map((mode, i) => (
          <PracticeNode
            key={mode.id}
            modeId={mode.id}
            unlocked={isUnlocked(mode.id)}
            nextWillBeUnlocked={
              i < PRACTICE_MODES.length - 1 &&
              isUnlocked(PRACTICE_MODES[i + 1].id)
            }
            isLast={i === PRACTICE_MODES.length - 1}
            getModeName={getModeName}
            setId={setId}
            isMySet={isMySet}
            isReversed={isReversed}
            page={pagination.currentPage}
            pageSize={pageSize}
          />
        ))}
      </div>
    </div>
  );
}
