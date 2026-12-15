import SetsProgressTabs from "./filters/SetsProgressTabs";
import SetsSearchBar from "./filters/SetsSearchBar";
import SetsFilters from "./filters/SetsFilters";
import type {
  Category,
  PaginationMeta,
  SetsFiltersState,
  SetTypeOption,
} from "../../types/models";
import styles from "./SetsFilterPanel.module.scss";

export interface SetsFilterPanelProps {
  filters: SetsFiltersState;
  categories: Category[];
  types: SetTypeOption[];
  pagination: PaginationMeta;
  onChange: (patch: Partial<SetsFiltersState>) => void;
  onClearSearch: () => void;
  onSubmitSearch: (searchText: string) => void;
  onResetFilters: () => void;
}

export default function SetsFilterPanel({
  filters,
  categories,
  types,
  pagination,
  onChange,
  onClearSearch,
  onSubmitSearch,
  onResetFilters,
}: SetsFilterPanelProps) {
  const hasResettableFilters = Boolean(
    filters.categoryId || filters.setType || filters.fromLangCode,
  );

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
            categories={categories}
            types={types}
            onChange={onChange}
            hasResettableFilters={hasResettableFilters}
            onResetFilters={onResetFilters}
          />
        </div>
      </div>
    </>
  );
}
