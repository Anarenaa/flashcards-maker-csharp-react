import { RefreshCcw } from "lucide-react";
import { PRACTICE_MODES } from "../../../constants/practiceConstants";
import { usePracticeMap } from "../../../hooks/usePracticeMap";
import PracticeNode from "../../../features/practice/PracticeNode";
import ResetProgressTrigger from "../../../features/practice/ResetProgressTrigger";
import Loader from "../../../components/ui/Loader";
import ErrorState from "../../../components/ui/ErrorState";
import Button from "../../../components/ui/Button";
import BackLink from "../../../components/ui/BackLink";
import PageTitle from "../../../components/ui/PageTitle";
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
    isError,
    refetch,
    handleBack,
    handleToggleReverse,
    goBackToSet,
    resetBatchProgress,
    resetAllProgress,
    isUnlocked,
  } = usePracticeMap();

  if (isInitialLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (isError) {
    return (
      <ErrorState
        fullHeight
        message="Не вдалося завантажити мапу практики."
        onRetry={refetch}
        secondaryAction={
          <Button variant="secondary" onClick={goBackToSet}>
            Назад до сету
          </Button>
        }
      />
    );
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

  const buildModeUrl = (modeId: number): string => {
    const basePath = isMySet
      ? `/my-sets/${setId}/practice/test`
      : `/sets/${setId}/practice/test`;
    const params = new URLSearchParams({
      page: String(pagination.currentPage),
      pageSize: String(pageSize),
      mode: String(modeId),
      isReversed: String(isReversed),
    });
    return `${basePath}?${params.toString()}`;
  };

  return (
    <div className={styles.mapPageContainer}>
      <PageTitle
        title={setInfo?.name ? `Практика: ${setInfo.name}` : "Практика"}
      />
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

          <ResetProgressTrigger
            onConfirmBatch={resetBatchProgress}
            onConfirmAll={resetAllProgress}
          />
        </div>
      </div>

      <div className={styles.progressHeader}>
        <h2>{setInfo?.name}</h2>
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
            name={mode.name}
            to={buildModeUrl(mode.id)}
            unlocked={isUnlocked(mode.id)}
            nextWillBeUnlocked={
              i < PRACTICE_MODES.length - 1 &&
              isUnlocked(PRACTICE_MODES[i + 1].id)
            }
            isLast={i === PRACTICE_MODES.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
