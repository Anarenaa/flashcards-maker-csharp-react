import { useRef, useState } from "react";
import Button from "../../../components/ui/Button";
import SearchInput from "../../../components/ui/SearchInput";
import styles from "../SetsFilterPanel.module.scss";

export default function SetsSearchBar({
  startItem,
  endItem,
  totalItems,
  onSubmitSearch,
  onClearSearch,
}) {
  const [searchText, setSearchText] = useState("");
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchText.trim()) {
      inputRef.current?.focus();
      return;
    }
    onSubmitSearch(searchText);
  };

  const handleClear = () => {
    setSearchText("");
    onClearSearch();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.searchRowTop}>
      <SearchInput
        inputRef={inputRef}
        value={searchText}
        placeholder="Шукати сети..."
        ariaLabel="Шукати сети"
        onChange={(e) => {
          const value = e.target.value;
          setSearchText(value);
          if (value.trim() === "") {
            onClearSearch();
          }
        }}
        onClear={handleClear}
      />

      <div className={styles.topPaginationCounter}>
        {`${startItem}–${endItem} з ${totalItems}`}
      </div>

      <Button type="submit" variant="contrast" className={styles.btnSearch}>
        Шукати
      </Button>
    </form>
  );
}
