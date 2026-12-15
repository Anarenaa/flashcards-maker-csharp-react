import type {
  ChangeEventHandler,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
  Ref,
} from "react";
import styles from "./ToggleSwitch.module.scss";

export interface ToggleSwitchProps {
  id?: string;
  checked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  registerProps?: InputHTMLAttributes<HTMLInputElement> & {
    ref?: Ref<HTMLInputElement>;
  };
  label?: ReactNode;
  labelPosition?: "left" | "right";
  className?: string;
}

export default function ToggleSwitch({
  id,
  checked,
  onChange,
  registerProps,
  label,
  labelPosition = "right",
  className = "",
}: ToggleSwitchProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <label className={`${styles.toggleSwitch} ${className}`} htmlFor={id}>
      {label && labelPosition === "left" && (
        <span className={styles.label}>{label}</span>
      )}
      <input
        type="checkbox"
        role="switch"
        id={id}
        checked={checked}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        {...registerProps}
      />
      <span className={styles.slider} aria-hidden="true"></span>
      {label && labelPosition === "right" && (
        <span className={styles.label}>{label}</span>
      )}
    </label>
  );
}
