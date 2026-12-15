import SetsProgressTabs from "./filters/SetsProgressTabs";
import SetsSearchBar from "./filters/SetsSearchBar";
import SetsFilters from "./filters/SetsFilters";
import styles from "./SetsFilterPanel.module.scss";

export default function SetsFilterPanel({
  filters,
  categories,
  types,
  pagination,
  onChange,
  onClearSearch,
  onSubmitSearch,
  onResetFilters,
}) {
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
