import { useState } from "react";
import { Trash } from "lucide-react";
import ResetProgressModal from "./ResetProgressModal";
import styles from "../../pages/user/practice/PracticeMapPage.module.scss";

export interface ResetProgressTriggerProps {
  onConfirmBatch: (onSuccess?: () => void) => void;
  onConfirmAll: (onSuccess?: () => void) => void;
}

export default function ResetProgressTrigger({
  onConfirmBatch,
  onConfirmAll,
}: ResetProgressTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${styles.btnTopReset} ${styles.btnTop}`}
      >
        <span>Скинути прогрес</span>
        <div className={styles.resetIconBg} aria-hidden="true">
          <Trash size={16} />
        </div>
      </button>

      {isOpen && (
        <ResetProgressModal
          isOpen={isOpen}
          onConfirmBatch={() => onConfirmBatch(() => setIsOpen(false))}
          onConfirmAll={() => onConfirmAll(() => setIsOpen(false))}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
