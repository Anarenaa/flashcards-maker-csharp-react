import styles from "./Button.module.scss";

const VARIANT_CLASSES = {
  primary: "primary-button",
  secondary: "btn-secondary",
  gradient: "gradient-button",
  danger: "danger-button",
  contrast: styles.contrast,
};

export default function Button({
  variant = "primary",
  type = "button",
  className = "",
  children,
  ...rest
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <button
      type={type}
      className={`${styles.button} ${variantClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
