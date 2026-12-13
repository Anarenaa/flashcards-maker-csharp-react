import Button from "../../../components/ui/Button";
import SearchInput from "../../../components/ui/SearchInput";
import styles from "../SetsFilterPanel.module.scss";

export default function SetsSearchBar({
  searchText,
  pagination,
  inputRef,
  onChangeSearch,
  onClearSearch,
}) {
  return (
    <div className={styles.searchRowTop}>
      <SearchInput
        inputRef={inputRef}
        value={searchText}
        placeholder="Шукати сети..."
        ariaLabel="Шукати сети"
        onChange={(e) => {
          const value = e.target.value;
          if (value.trim() === "") {
            onClearSearch();
          } else {
            onChangeSearch(value);
          }
        }}
        onClear={onClearSearch}
      />

      <div className={styles.topPaginationCounter}>
        {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
      </div>

      <Button type="submit" variant="contrast" className={styles.btnSearch}>
        Шукати
      </Button>
    </div>
  );
}
