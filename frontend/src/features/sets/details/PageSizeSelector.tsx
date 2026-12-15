import Select from "../../../components/ui/Select";
import type { PageSize, PaginationMeta } from "../../../types/models";
import styles from "./PageSizeSelector.module.scss";

export interface PageSizeSelectorProps {
  pagination: PaginationMeta;
  options: PageSize[];
  onChange: (value: PageSize) => void;
}

export default function PageSizeSelector({
  pagination,
  options,
  onChange,
}: PageSizeSelectorProps) {
  return (
    <div className={styles.selector}>
      <span className={styles.label}>Показувати:</span>

      <Select
        aria-label="Кількість карток на сторінці"
        wrapperClassName={styles.mobile}
        value={pagination.pageSize}
        onChange={(e) =>
          onChange(e.target.value === "all" ? "all" : Number(e.target.value))
        }
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt === "all" ? "Усі" : opt}
          </option>
        ))}
      </Select>
      <div className={styles.desktop}>
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`${styles.option} ${pagination.pageSize === opt ? styles.active : ""}`}
            onClick={() => {
              if (pagination.pageSize !== opt) onChange(opt);
            }}
          >
            {opt === "all" ? "Усі" : opt}
          </button>
        ))}
      </div>

      <div className={styles.counter}>
        {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
      </div>
    </div>
  );
}
