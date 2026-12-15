import { useState, type KeyboardEvent } from "react";
import type { UseFormSetValue } from "react-hook-form";
import { Check, Plus } from "lucide-react";
import type { SetFormValues } from "../../../hooks/useSetForm";
import styles from "./SetForm.module.scss";

const DEFAULT_FILE_LABEL = "Файл не вибрано";

export interface AiFileControlProps {
  setValue: UseFormSetValue<SetFormValues>;
}

export default function AiFileControl({ setValue }: AiFileControlProps) {
  const [isFileActive, setIsFileActive] = useState(false);
  const [fileName, setFileName] = useState(DEFAULT_FILE_LABEL);

  const handleToggleFileActive = (checked: boolean) => {
    setIsFileActive(checked);
    if (!checked) {
      setValue("file", null);
      setFileName(DEFAULT_FILE_LABEL);
    }
  };

  const handleFileSelect = (file: File | undefined) => {
    if (!file) {
      setValue("file", null);
      setFileName(DEFAULT_FILE_LABEL);
    } else {
      setValue("file", file);
      setFileName(file.name);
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
          aria-label="Додати файл для генерації"
          checked={isFileActive}
          onChange={(e) => handleToggleFileActive(e.target.checked)}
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
          accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.docx,.doc"
          onChange={(e) => handleFileSelect(e.target.files?.[0])}
        />
        <span className={!isFileActive ? styles.disabled : ""}>
          <span className={styles.fileName}>{fileName}</span>
        </span>
      </label>
    </div>
  );
}
