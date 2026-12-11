import styles from "./ToggleSwitch.module.scss";

export default function ToggleSwitch({
  id,
  checked,
  onChange,
  registerProps,
  label,
  labelPosition = "right",
  className = "",
}) {
  return (
    <label className={`${styles.toggleSwitch} ${className}`} htmlFor={id}>
      {label && labelPosition === "left" && (
        <span className={styles.label}>{label}</span>
      )}
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        {...registerProps}
      />
      <span className={styles.slider}></span>
      {label && labelPosition === "right" && (
        <span className={styles.label}>{label}</span>
      )}
    </label>
  );
}
