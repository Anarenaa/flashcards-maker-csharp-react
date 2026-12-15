import type { InputHTMLAttributes, Ref } from "react";
import { X } from "lucide-react";
import styles from "./SearchInput.module.scss";

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  ariaLabel?: string;
  inputRef?: Ref<HTMLInputElement>;
  ref?: Ref<HTMLInputElement>;
}

export default function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Пошук...",
  ariaLabel = "Пошук",
  className = "",
  inputRef,
  ref,
  type = "text",
  ...rest
}: SearchInputProps) {
  return (
    <div className={`${styles.searchInputContainer} ${className}`.trim()}>
      <input
        ref={inputRef ?? ref}
        type={type}
        className={styles.input}
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={value}
        onChange={onChange}
        {...rest}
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
