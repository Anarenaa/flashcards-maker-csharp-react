import { useSetsListWithFilters } from "../../hooks/useSetsListWithFilters";
import SetsFilterPanel from "../../features/sets/SetsFilterPanel";
import SetsGrid from "../../features/sets/SetsGrid";
import PaginationFooter from "../../features/sets/PaginationFooter";

export default function SetsPageLayout({
  endpoint,
  isMine = false,
  isInfinity = false,
  isTheOnlyUserMode,
  loadingText,
  emptyText,
  extraCard,
}) {
  const {
    sets,
    isLoading,
    isFetching,
    categories,
    types,
    filters,
    pagination,
    updateFilters,
    clearSearch,
    handleSubmit,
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
        onSubmit={handleSubmit}
      />

      <SetsGrid
        sets={sets}
        withTop={!isTheOnlyUserMode}
        isLoading={isLoading}
        isFetching={isFetching}
        isMine={isMine}
        loadingText={loadingText}
        emptyText={shouldShowEmptyText ? emptyText : null}
        extraCard={isMine && filters.progress === "" ? extraCard : null}
      />

      {!isLoading && (
        <PaginationFooter
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
