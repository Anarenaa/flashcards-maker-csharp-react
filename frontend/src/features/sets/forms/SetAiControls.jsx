import { Check, Plus } from "lucide-react";
import Stepper from "../../../components/ui/Stepper";
import styles from "./SetForm.module.scss";

export default function SetAiControls({
  isFileActive,
  fileName,
  isLimitActive,
  cardsCount,
  register,
  onToggleFileActive,
  onFileSelect,
  onToggleLimitActive,
  onCardsCountChange,
}) {
  const handleCheckboxKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <div className={styles.aiControls}>
      <div className={styles.controlRow}>
        <label className={styles.customCheckbox}>
          <input
            type="checkbox"
            aria-label="Додати файл для генерації"
            checked={isFileActive}
            onChange={(e) => onToggleFileActive(e.target.checked)}
            onKeyDown={handleCheckboxKeyDown}
          />
          <Check className={styles.checkmark} size={18} aria-hidden="true" />
        </label>

        <label
          className={`${styles.fileBtn} ${!isFileActive ? styles.disabled : ""}`}
        >
          <Plus size={20} aria-hidden="true" />
          <input
            type="file"
            disabled={!isFileActive}
            accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.docx,.doc,"
            {...register("file")}
            onChange={(e) => onFileSelect(e.target.files[0])}
          />
          <span className={!isFileActive ? styles.disabled : ""}>
            <span className={styles.fileName}>{fileName}</span>
          </span>
        </label>
      </div>

      <div className={styles.controlRow}>
        <label className={styles.customCheckbox}>
          <input
            type="checkbox"
            aria-label="Обмежити кількість карток"
            checked={isLimitActive}
            onChange={(e) => onToggleLimitActive(e.target.checked)}
            onKeyDown={handleCheckboxKeyDown}
          />
          <Check className={styles.checkmark} size={18} aria-hidden="true" />
        </label>

        <fieldset
          disabled={!isLimitActive}
          className={!isLimitActive ? styles.disabled : ""}
        >
          <Stepper value={cardsCount} onChange={onCardsCountChange} />
        </fieldset>
      </div>
    </div>
  );
}
