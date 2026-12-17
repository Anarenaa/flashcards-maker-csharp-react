import { useRef, useState, type FormEvent } from "react";
import Button from "../../../components/ui/Button";
import SearchInput from "../../../components/ui/SearchInput";
import type { PaginationMeta } from "../../../types/models";
import styles from "../SetsFilterPanel.module.scss";

export interface SetsSearchBarProps {
  pagination: Pick<PaginationMeta, "startItem" | "endItem" | "totalItems">;
  onSubmitSearch: (searchText: string) => void;
  onClearSearch: () => void;
}

export default function SetsSearchBar({
  pagination,
  onSubmitSearch,
  onClearSearch,
}: SetsSearchBarProps) {
  const [searchText, setSearchText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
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
        {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
      </div>

      <Button type="submit" variant="contrast" className={styles.btnSearch}>
        Шукати
      </Button>
    </form>
  );
}
