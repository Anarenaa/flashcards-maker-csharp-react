import { useState, type KeyboardEvent } from "react";
import type { UseFormSetValue } from "react-hook-form";
import { Check } from "lucide-react";
import Stepper, { type StepperValue } from "../../../components/ui/Stepper";
import type { SetFormValues } from "../../../hooks/useSetForm";
import styles from "./SetForm.module.scss";

const DEFAULT_CARDS_COUNT = 10;

export interface AiLimitControlProps {
  setValue: UseFormSetValue<SetFormValues>;
}

export default function AiLimitControl({ setValue }: AiLimitControlProps) {
  const [isLimitActive, setIsLimitActive] = useState(false);
  const [cardsCount, setCardsCount] =
    useState<StepperValue>(DEFAULT_CARDS_COUNT);

  const handleToggleLimitActive = (checked: boolean) => {
    setIsLimitActive(checked);
    setValue(
      "cardsCount",
      checked ? (typeof cardsCount === "number" ? cardsCount : null) : null,
    );
  };

  const handleCardsCountChange = (val: StepperValue) => {
    setCardsCount(val);
    if (isLimitActive) {
      setValue("cardsCount", typeof val === "number" ? val : null);
    }
  };

  const handleCheckboxKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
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
