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
  const handleKeyDown = (e) => {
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
