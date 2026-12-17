import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useSetDetails } from "../../../hooks/useSetDetails";
import { CatalogLayout } from "../../../components/layouts/CatalogLayout";
import { SetDetailsContext } from "../../../features/sets/details/setDetailsContext";
import SetHeader from "../../../features/sets/details/SetHeader";
import AddFlashcardTrigger from "../../../features/sets/details/AddFlashcardTrigger";
import AddCategoryTrigger from "../../../features/sets/details/AddCategoryTrigger";
import PageSizeSelector from "../../../features/sets/details/PageSizeSelector";
import FlashcardsGrid from "../../../features/sets/details/FlashcardsGrid";
import PaginationFooter from "../../../features/sets/PaginationFooter";
import Loader from "../../../components/ui/Loader";
import ErrorState from "../../../components/ui/ErrorState";
import PageTitle from "../../../components/ui/PageTitle";

export default function SetDetailsPage() {
  const { id: setId } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const isMine = location.pathname.startsWith("/my-sets");
  const endpoint = isMine ? "/my-sets" : "/sets";
  const backPath = isMine ? "/my-sets" : "/main";
  const backLabel = isMine ? "Назад до моїх сетів" : "Назад";
  const practiceLink = `${endpoint}/${setId}/practice`;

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

  const detailsContextValue = useMemo(
    () => ({
      setId,
      isMine,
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
      <PageTitle title={setInfo?.name ?? "Сет"} />
      <CatalogLayout variant="details">
        <CatalogLayout.Header>
          <SetHeader
            setInfo={setInfo}
            onBack={() => navigate(backPath, { replace: true })}
            backLabel={backLabel}
            isMine={isMine}
            ownerActions={ownerActions}
            onPractice={() => {
              navigate(
                `${practiceLink}?page=${pagination.currentPage}&pageSize=${pagination.pageSize}`,
              );
            }}
          />
        </CatalogLayout.Header>

        <CatalogLayout.Controls>
          <PageSizeSelector
            pagination={pagination}
            options={pageSizeOptions}
            onChange={changePageSize}
          />
        </CatalogLayout.Controls>

        <CatalogLayout.Content as="main">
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
              onPageChange={handlePageChange}
            />
          )}
        </CatalogLayout.Content>

        <CatalogLayout.Footer>
          <PaginationFooter
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        </CatalogLayout.Footer>
      </CatalogLayout>
    </SetDetailsContext.Provider>
  );
}
