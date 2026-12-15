import type { ChangeEvent, Ref, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Select.module.scss";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
  ref?: Ref<HTMLSelectElement>;
}

export default function Select({
  wrapperClassName = "",
  className = "",
  onChange,
  children,
  ref,
  ...rest
}: SelectProps) {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(e);
    e.currentTarget.blur();
  };

  return (
    <div className={`${styles.wrapper} ${wrapperClassName}`.trim()}>
      <select
        ref={ref}
        className={`${styles.select} ${className}`.trim()}
        onChange={handleChange}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
    </div>
  );
}
