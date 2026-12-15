import { Minus, Plus } from "lucide-react";
import styles from "./Stepper.module.scss";

export default function Stepper({ value, onChange, min = 1, max = 100 }) {
  const handleInputChange = (e) => {
    const val = parseInt(e.target.value, 10);

    if (isNaN(val)) {
      onChange("");
      return;
    }

    if (val >= min && val <= max) {
      onChange(val);
    }
  };

  return (
    <div className={styles.stepper}>
      <button
        type="button"
        aria-label="Зменшити"
        onClick={() => value > min && onChange(Number(value) - 1)}
        className={styles.decrementBtn}
      >
        <Minus size={22} className="icon" />
      </button>
      <input
        type="number"
        value={value}
        onChange={handleInputChange}
        onBlur={() => !value && onChange(min)}
      />
      <button
        type="button"
        aria-label="Збільшити"
        onClick={() => value < max && onChange(Number(value) + 1)}
        className={styles.incrementBtn}
      >
        <Plus size={22} className="icon" />
      </button>
    </div>
  );
}
