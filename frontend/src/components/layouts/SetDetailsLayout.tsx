import { useMemo } from "react";
import { useNavigate } from "react-router";
import { useSetDetails } from "../../hooks/useSetDetails";
import { SetDetailsContext } from "../../features/sets/details/setDetailsContext";
import SetHeader from "../../features/sets/details/SetHeader";
import AddFlashcardTrigger from "../../features/sets/details/AddFlashcardTrigger";
import AddCategoryTrigger from "../../features/sets/details/AddCategoryTrigger";
import PageSizeSelector from "../../features/sets/details/PageSizeSelector";
import FlashcardsGrid from "../../features/sets/details/FlashcardsGrid";
import PaginationFooter from "../../features/sets/PaginationFooter";
import type { EntityId } from "../../types/models";
import Loader from "../ui/Loader";
import ErrorState from "../ui/ErrorState";
import styles from "./SetDetailsLayout.module.scss";

export interface SetDetailsLayoutProps {
  endpoint: string;
  setId?: EntityId;
  isMine?: boolean;
  onBack: () => void;
  backLabel?: string;
  onPracticeLink: string;
}

export default function SetDetailsLayout({
  endpoint,
  setId,
  isMine,
  onBack,
  backLabel,
  onPracticeLink,
}: SetDetailsLayoutProps) {
  const {
    setInfo,
    cards,
    isLoading,
    isError,
    refetch,
    pagination,
    pageSize,
    pageSizeOptions,
    changePageSize,
    handlePageChange,
    page,
  } = useSetDetails(endpoint, setId);

  const navigate = useNavigate();

  const detailsContextValue = useMemo(
    () => ({
      setId,
      isMine: Boolean(isMine),
      isLanguageType: setInfo?.type === 0,
    }),
    [setId, isMine, setInfo?.type],
  );

  if (isLoading && !setInfo) {
    return <Loader fullHeight={true} />;
  }

  if (isError && !setInfo) {
    return (
      <ErrorState
        message="Не вдалося завантажити інформацію про сет."
        onRetry={refetch}
        fullHeight={true}
      />
    );
  }

  const ownerActions = isMine ? (
    <>
      <AddFlashcardTrigger
        totalItems={pagination.totalItems}
        pageSize={pageSize}
        onPageChange={handlePageChange}
      />
      <AddCategoryTrigger />
    </>
  ) : null;

  return (
    <SetDetailsContext.Provider value={detailsContextValue}>
      <div className={styles.page}>
        <SetHeader
          setInfo={setInfo}
          onBack={onBack}
          backLabel={backLabel}
          isMine={isMine}
          ownerActions={ownerActions}
          onPractice={() => {
            navigate(
              `${onPracticeLink}?page=${pagination.currentPage}&pageSize=${pagination.pageSize}`,
            );
          }}
        />

        <PageSizeSelector
          pagination={pagination}
          options={pageSizeOptions}
          onChange={changePageSize}
        />

        {isError ? (
          <ErrorState
            message="Не вдалося завантажити картки сету."
            onRetry={refetch}
          />
        ) : (
          <FlashcardsGrid
            cards={cards}
            flashcardsCount={setInfo?.flashcardsCount}
            isLoading={isLoading}
            emptyText="Створіть свою першу картку"
            page={page}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}

        <PaginationFooter
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>
    </SetDetailsContext.Provider>
  );
}
