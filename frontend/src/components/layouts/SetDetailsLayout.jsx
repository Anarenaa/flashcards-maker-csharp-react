import { useState } from "react";
import { useNavigate } from "react-router";
import { useSetDetails } from "../../hooks/useSetDetails";
import SetHeader from "../../features/sets/details/SetHeader";
import PageSizeSelector from "../../features/sets/details/PageSizeSelector";
import FlashcardsGrid from "../../features/sets/details/FlashcardsGrid";
import PaginationFooter from "../../features/sets/PaginationFooter";
import Loader from "../ui/Loader";
import ErrorState from "../ui/ErrorState";
import FlashcardForm from "../../features/flashcards/forms/FlashcardForm";
import AddCategoryForm from "../../features/sets/forms/AddCategoryForm";
import styles from "./SetDetailsLayout.module.scss";

export default function SetDetailsLayout({
  endpoint,
  setId,
  isMine,
  onBack,
  backLabel,
  onPracticeLink,
}) {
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
  const [isFlashcardFormOpen, setIsFlashcardFormOpen] = useState(false);
  const [isAddCategoryFormOpen, setIsAddCategoryFormOpen] = useState(false);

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

  return (
    <>
      <div className={styles.page}>
        <SetHeader
          setInfo={setInfo}
          onBack={onBack}
          backLabel={backLabel}
          isMine={isMine}
          onAddCard={() => {
            setIsFlashcardFormOpen(true);
          }}
          onAddCategory={() => setIsAddCategoryFormOpen(true)}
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
            setId={setId}
            flashcardsCount={setInfo?.flashcardsCount}
            isLoading={isLoading}
            isMine={isMine}
            isLanguageType={setInfo?.type === 0}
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
      {isFlashcardFormOpen && (
        <FlashcardForm
          isOpen={isFlashcardFormOpen}
          onClose={() => setIsFlashcardFormOpen(false)}
          setId={setId}
          totalItems={pagination.totalItems}
          pageSize={pageSize}
          handlePageChange={handlePageChange}
        />
      )}
      {isAddCategoryFormOpen && (
        <AddCategoryForm
          isOpen={isAddCategoryFormOpen}
          onClose={() => setIsAddCategoryFormOpen(false)}
          setId={setId}
        />
      )}
    </>
  );
}
