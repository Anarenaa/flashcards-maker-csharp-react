import type { ButtonHTMLAttributes, Ref } from "react";
import styles from "./Button.module.scss";

export type ButtonVariant =
  "primary" | "secondary" | "gradient" | "danger" | "contrast";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "primary-button",
  secondary: "btn-secondary",
  gradient: "gradient-button",
  danger: "danger-button",
  contrast: styles.contrast,
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  ref?: Ref<HTMLButtonElement>;
}

export default function Button({
  variant = "primary",
  type = "button",
  className = "",
  children,
  ref,
  ...rest
}: ButtonProps) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <button
      ref={ref}
      type={type}
      className={`${styles.button} ${variantClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
