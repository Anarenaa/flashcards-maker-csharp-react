import { useState } from "react";
import { Check } from "lucide-react";
import Stepper from "../../../components/ui/Stepper";
import styles from "./SetForm.module.scss";

const DEFAULT_CARDS_COUNT = 10;

export default function AiLimitControl({ setValue }) {
  const [isLimitActive, setIsLimitActive] = useState(false);
  const [cardsCount, setCardsCount] = useState(DEFAULT_CARDS_COUNT);

  const handleToggleLimitActive = (checked) => {
    setIsLimitActive(checked);
    setValue("cardsCount", checked ? cardsCount : null);
  };

  const handleCardsCountChange = (val) => {
    setCardsCount(val);
    if (isLimitActive) {
      setValue("cardsCount", val);
    }
  };

  const handleCheckboxKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <div className={styles.controlRow}>
      <label className={styles.customCheckbox}>
        <input
          type="checkbox"
          aria-label="Обмежити кількість карток"
          checked={isLimitActive}
          onChange={(e) => handleToggleLimitActive(e.target.checked)}
          onKeyDown={handleCheckboxKeyDown}
        />
        <Check className={styles.checkmark} size={18} aria-hidden="true" />
      </label>

      <fieldset
        disabled={!isLimitActive}
        className={!isLimitActive ? styles.disabled : ""}
      >
        <Stepper value={cardsCount} onChange={handleCardsCountChange} />
      </fieldset>
    </div>
  );
}
