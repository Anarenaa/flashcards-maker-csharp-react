import SetsProgressTabs from "./filters/SetsProgressTabs";
import SetsSearchBar from "./filters/SetsSearchBar";
import SetsFilters from "./filters/SetsFilters";
import type { PaginationMeta, SetsFiltersState } from "../../types/models";
import styles from "./SetsFilterPanel.module.scss";

export interface SetsFilterPanelProps {
  filters: SetsFiltersState;
  pagination: PaginationMeta;
  onChange: (patch: Partial<SetsFiltersState>) => void;
  onClearSearch: () => void;
  onSubmitSearch: (searchText: string) => void;
  onResetFilters: () => void;
}

export default function SetsFilterPanel({
  filters,
  pagination,
  onChange,
  onClearSearch,
  onSubmitSearch,
  onResetFilters,
}: SetsFilterPanelProps) {
  return (
    <>
      <SetsProgressTabs
        activeProgress={filters.progress}
        onChange={(progress) => onChange({ progress })}
      />

      <div className={styles.searchContainer}>
        <div className={styles.searchBarForm}>
          <SetsSearchBar
            startItem={pagination.startItem}
            endItem={pagination.endItem}
            totalItems={pagination.totalItems}
            onSubmitSearch={onSubmitSearch}
            onClearSearch={onClearSearch}
          />

          <SetsFilters
            categoryId={filters.categoryId}
            setType={filters.setType}
            fromLangCode={filters.fromLangCode}
            onChange={onChange}
            onResetFilters={onResetFilters}
          />
        </div>
      </div>
    </>
  );
}
