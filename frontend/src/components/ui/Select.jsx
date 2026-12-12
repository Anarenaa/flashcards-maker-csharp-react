import { ChevronDown } from "lucide-react";
import styles from "./Select.module.scss";

export default function Select({
  wrapperClassName = "",
  className = "",
  onChange,
  children,
  ...rest
}) {
  const handleChange = (e) => {
    onChange?.(e);
    e.currentTarget.blur();
  };

  return (
    <div className={`${styles.wrapper} ${wrapperClassName}`.trim()}>
      <select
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
