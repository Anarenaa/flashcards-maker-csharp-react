import { PRACTICE_MODES } from "../../../constants/practiceConstants";
import {
  useParams,
  useSearchParams,
  useLocation,
  useNavigate,
} from "react-router";
import { useFlashcards } from "../../../hooks/useFlashcards";
import { usePracticeSession } from "../../../hooks/usePracticeSession";
import { useUrlPagination } from "../../../hooks/useUrlPagination";
import PracticeSummary from "../../../features/practice/PracticeSummary";
import PracticeTask from "../../../features/practice/PracticeTask";
import Loader from "../../../components/ui/Loader";
import ErrorState from "../../../components/ui/ErrorState";
import Button from "../../../components/ui/Button";
import BackLink from "../../../components/ui/BackLink";
import PageTitle from "../../../components/ui/PageTitle";
import styles from "./PracticeTestPage.module.scss";

export default function PracticeTestPage() {
  const { id: setId } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isMySet = location.pathname.startsWith("/my-sets");
  const endpoint = isMySet ? "/my-sets" : "/sets";

  const { page, pageSize } = useUrlPagination();
  const globalMode = Number(searchParams.get("mode"));
  const isReversed = searchParams.get("isReversed") === "true";

  const {
    cards,
    isLoading: isCardsLoading,
    isError: isCardsError,
    refetch: refetchCards,
    pagination,
  } = useFlashcards(setId, page, pageSize, undefined, {
    keepPrevious: false,
  });

  const currentModeIndex = PRACTICE_MODES.findIndex((m) => m.id === globalMode);
  const isLastMode = currentModeIndex === PRACTICE_MODES.length - 1;
  const isLastPage = !pagination.hasNext;
  const isFinalMixedRound =
    isLastMode &&
    page === 1 &&
    (pageSize === "all" || pageSize >= pagination.totalItems);

  const session = usePracticeSession({
    setId,
    cards,
    isCardsLoading,
    globalMode,
    isReversed,
  });

  const handleNextSession = () => {
    if (
      currentModeIndex !== -1 &&
      currentModeIndex < PRACTICE_MODES.length - 1
    ) {
      const nextMode = PRACTICE_MODES[currentModeIndex + 1].id;
      setSearchParams(
        {
          page: String(page),
          pageSize: String(pageSize),
          mode: String(nextMode),
          isReversed: String(isReversed),
        },
        { replace: true },
      );
    } else {
      if (isFinalMixedRound) {
        navigate(`${endpoint}/${setId}?page=1&pageSize=10`);
        return;
      }

      if (isLastPage) {
        setSearchParams(
          {
            page: "1",
            pageSize: "all",
            mode: "5",
            isReversed: String(isReversed),
          },
          { replace: true },
        );
        return;
      }

      const firstMode = PRACTICE_MODES[0].id;
      setSearchParams(
        {
          page: String(page + 1),
          pageSize: String(pageSize),
          mode: String(firstMode),
          isReversed: String(isReversed),
        },
        { replace: true },
      );
    }
  };

  const exitPractice = () => {
    session.finishAndSave();
    navigate(
      `${endpoint}/${setId}/practice?page=${page}&pageSize=${pageSize}&isReversed=${isReversed}`,
      { replace: true },
    );
  };

  if (
    isCardsLoading ||
    (!session.isReady && !session.isError && !isCardsError)
  ) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (isCardsError) {
    return (
      <ErrorState
        fullHeight
        message="Не вдалося завантажити картки для практики."
        onRetry={refetchCards}
        secondaryAction={
          <Button variant="secondary" onClick={exitPractice}>
            До мапи
          </Button>
        }
      />
    );
  }

  if (session.isError) {
    return (
      <ErrorState
        fullHeight
        message="Не вдалося завантажити сесію практики. Спробуйте ще раз."
        onRetry={session.retryStartSession}
        retryLabel="Повторити"
        secondaryAction={
          <Button variant="secondary" onClick={exitPractice}>
            До мапи
          </Button>
        }
      />
    );
  }

  return (
    <div className={styles.practicePage}>
      <PageTitle title="Тест практики" />
      <div className={styles.exitContainer}>
        <BackLink onClick={exitPractice}>До мапи</BackLink>
      </div>
      {session.isFinished ? (
        session.saveError ? (
          <ErrorState
            fullHeight
            message="Не вдалося зберегти результати практики."
            onRetry={session.retrySave}
            retryLabel="Спробувати зберегти знову"
            secondaryAction={
              <Button variant="secondary" onClick={exitPractice}>
                До мапи
              </Button>
            }
          />
        ) : (
          <PracticeSummary
            wrongCount={session.wrongCount}
            onRetry={session.retry}
            onRestart={session.restart}
            onNextSession={handleNextSession}
            nextLabel={
              isFinalMixedRound
                ? "Повернутись до сету"
                : isLastMode && isLastPage
                  ? "Повторити всі картки"
                  : isLastMode
                    ? "Наступні картки"
                    : "Далі"
            }
          />
        )
      ) : session.currentTask ? (
        <>
          <div className="top-panel">
            <div
              className={styles.progressContainer}
              role="progressbar"
              aria-label="Прогрес практики"
              aria-valuemin={0}
              aria-valuemax={session.totalTasks}
              aria-valuenow={session.currentIndex + 1}
            >
              <div
                className={styles.pBarFill}
                style={{
                  width: `${((session.currentIndex + 1) / session.totalTasks) * 100}%`,
                }}
              />
            </div>
            <div className={styles.cardCounter} aria-live="polite">
              {session.currentIndex + 1} / {session.totalTasks}
            </div>
          </div>

          <PracticeTask
            task={session.currentTask}
            currentIndex={session.currentIndex}
            saveStep={session.saveStep}
            nextTask={session.nextTask}
            goToPrev={session.goToPrev}
            isReversed={isReversed}
          />
        </>
      ) : (
        <div className={styles.practiceLoader}>
          Немає карток для проходження. Спробуйте ще раз або додайте нові
          картки.
        </div>
      )}
    </div>
  );
}
