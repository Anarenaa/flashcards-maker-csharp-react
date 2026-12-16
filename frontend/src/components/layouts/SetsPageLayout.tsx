import type { ReactNode } from "react";
import { useSetsListWithFilters } from "../../hooks/useSetsListWithFilters";
import { useAppStore } from "../../stores/useAppStore";
import SetsFilterPanel from "../../features/sets/SetsFilterPanel";
import SetsGrid from "../../features/sets/SetsGrid";
import PaginationFooter from "../../features/sets/PaginationFooter";
import ErrorState from "../ui/ErrorState";

export interface SetsPageLayoutProps {
  endpoint: string;
  isMine?: boolean;
  isInfinity?: boolean;
  loadingText?: string;
  emptyText?: string | null;
  extraCard?: ReactNode;
}

export default function SetsPageLayout({
  endpoint,
  isMine = false,
  isInfinity = false,
  loadingText,
  emptyText,
  extraCard,
}: SetsPageLayoutProps) {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const {
    sets,
    isLoading,
    isFetching,
    isError,
    refetch,
    categories,
    types,
    filters,
    pagination,
    updateFilters,
    submitSearch,
    clearSearch,
    resetFilters,
    handlePageChange,
  } = useSetsListWithFilters(endpoint, isInfinity);

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");
  const isEmpty = !sets || sets.length === 0;

  // Hide empty message on "My Sets" when a new user has no sets and no active filters
  const shouldShowEmptyText = !(isMine && isEmpty && !hasActiveFilters);

  return (
    <div className="main-page-container">
      <SetsFilterPanel
        filters={filters}
        categories={categories}
        types={types}
        pagination={pagination}
        onChange={updateFilters}
        onClearSearch={clearSearch}
        onSubmitSearch={submitSearch}
        onResetFilters={resetFilters}
      />

      {isError ? (
        <ErrorState
          message="Не вдалося завантажити сети. Спробуйте ще раз."
          onRetry={refetch}
        />
      ) : (
        <SetsGrid
          sets={sets}
          withTop={!isTheOnlyUserMode}
          isLoading={isLoading}
          isFetching={isFetching}
          isMine={isMine}
          loadingText={loadingText}
          emptyText={shouldShowEmptyText ? emptyText : null}
          extraCard={isMine && !hasActiveFilters ? extraCard : null}
        />
      )}

      {!isLoading && !isError && (
        <PaginationFooter
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
