import { useRef } from "react";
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
  onSubmit,
}) {
  const searchInputRef = useRef(null);

  const handleSubmit = (e) => {
    if (!filters.searchText.trim()) {
      searchInputRef.current?.focus();
    }
    onSubmit(e);
  };

  return (
    <>
      <SetsProgressTabs
        activeProgress={filters.progress}
        onChange={(progress) => onChange({ progress })}
      />

      <div className={styles.searchContainer}>
        <form onSubmit={handleSubmit} className={styles.searchBarForm}>
          <SetsSearchBar
            searchText={filters.searchText}
            pagination={pagination}
            inputRef={searchInputRef}
            onChangeSearch={(searchText) =>
              onChange({ searchText }, { reload: false })
            }
            onClearSearch={onClearSearch}
          />

          <SetsFilters
            categoryId={filters.categoryId}
            setType={filters.setType}
            fromLangCode={filters.fromLangCode}
            categories={categories}
            types={types}
            onChange={onChange}
          />
        </form>
      </div>
    </>
  );
}
