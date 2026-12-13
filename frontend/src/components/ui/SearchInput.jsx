import { X } from "lucide-react";
import styles from "./SearchInput.module.scss";

export default function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Пошук...",
  ariaLabel = "Пошук",
  className = "",
  inputRef,
}) {
  return (
    <div className={`${styles.searchInputContainer} ${className}`.trim()}>
      <input
        ref={inputRef}
        type="text"
        className={styles.input}
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={value}
        onChange={onChange}
      />
      {value && (
        <button
          type="button"
          className={styles.clearBtn}
          aria-label="Очистити пошук"
          onClick={onClear}
        >
          <X size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
