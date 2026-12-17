import type { ReactNode } from "react";
import { useSetsListWithFilters } from "../../hooks/useSetsListWithFilters";
import { useAppStore } from "../../stores/useAppStore";
import { CatalogLayout } from "../../components/layouts/CatalogLayout";
import SetsFilterPanel from "./SetsFilterPanel";
import SetsProgressTabs from "./filters/SetsProgressTabs";
import SetsSearchBar from "./filters/SetsSearchBar";
import SetsFilters from "./filters/SetsFilters";
import SetsGrid from "./SetsGrid";
import PaginationFooter from "./PaginationFooter";
import ErrorState from "../../components/ui/ErrorState";

export interface SetsPageViewProps {
  endpoint: string;
  isMine?: boolean;
  loadingText?: string;
  emptyText?: string | null;
  extraCard?: ReactNode;
}

export default function SetsPageView({
  endpoint,
  isMine = false,
  loadingText,
  emptyText,
  extraCard,
}: SetsPageViewProps) {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);

  const {
    sets,
    isLoading,
    isFetching,
    isError,
    refetch,
    filters,
    pagination,
    updateFilters,
    submitSearch,
    clearSearch,
    resetFilters,
    handlePageChange,
  } = useSetsListWithFilters(endpoint, isMine);

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");
  const isEmpty = !sets || sets.length === 0;

  // Hide empty message on "My Sets" when a new user has no sets and no active filters
  const shouldShowEmptyText = !(isMine && isEmpty && !hasActiveFilters);

  return (
    <CatalogLayout>
      <CatalogLayout.Controls>
        <SetsProgressTabs
          activeProgress={filters.progress}
          onChange={(progress) => updateFilters({ progress })}
        />

        <SetsFilterPanel>
          <SetsSearchBar
            pagination={pagination}
            onSubmitSearch={submitSearch}
            onClearSearch={clearSearch}
          />

          <SetsFilters
            filters={filters}
            onChange={updateFilters}
            onResetFilters={resetFilters}
          />
        </SetsFilterPanel>
      </CatalogLayout.Controls>

      <CatalogLayout.Content>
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
      </CatalogLayout.Content>

      <CatalogLayout.Footer hidden={isLoading || isError}>
        <PaginationFooter
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </CatalogLayout.Footer>
    </CatalogLayout>
  );
}
