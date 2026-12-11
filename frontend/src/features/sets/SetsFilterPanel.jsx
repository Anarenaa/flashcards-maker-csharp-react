import { X } from "lucide-react";
import { LANGUAGES } from "../../constants/languages";
import styles from "./SetsFilterPanel.module.scss";

const TABS = [
  { value: "", label: "Усі сети" },
  { value: "notstarted", label: "Не початі" },
  { value: "inprogress", label: "В процесі" },
  { value: "completed", label: "Вивчені" },
];

export default function SetsFilterPanel({
  filters,
  categories,
  types,
  pagination,
  onChange,
  onClearSearch,
  onSubmit,
}) {
  return (
    <>
      <div className={styles.tabs}>
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            className={`${styles.tabItem} ${filters.progress === value ? styles.active : ""}`}
            onClick={() => onChange({ progress: value })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.searchContainer}>
        <form onSubmit={onSubmit} className={styles.searchBarForm}>
          <div className={styles.searchRowTop}>
            <div className={styles.searchInputContainer}>
              <input
                type="text"
                placeholder="Шукати сети..."
                value={filters.searchText}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.trim() === "") {
                    onClearSearch();
                  } else {
                    onChange({ searchText: value }, { reload: false });
                  }
                }}
              />
              {filters.searchText && (
                <button
                  type="button"
                  className={styles.searchClearIcon}
                  onClick={onClearSearch}
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <div className={styles.topPaginationCounter}>
              {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
            </div>

            <button type="submit" className={styles.btnSearch}>
              Шукати
            </button>
          </div>

          <div className={styles.searchRowBottom}>
            <select
              className={styles.sortSelect}
              value={filters.categoryId}
              onChange={(e) => onChange({ categoryId: e.target.value })}
            >
              <option value="">Усі категорії</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              className={styles.sortSelect}
              value={filters.setType}
              onChange={(e) => onChange({ setType: e.target.value })}
            >
              <option value="">Усі типи</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              className={styles.sortSelect}
              value={filters.fromLangCode}
              onChange={(e) => onChange({ fromLangCode: e.target.value })}
            >
              <option value="">Усі мови</option>
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>
    </>
  );
}
