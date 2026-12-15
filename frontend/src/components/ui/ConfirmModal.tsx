import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import Button from "./Button";
import styles from "./ConfirmModal.module.scss";

export interface ConfirmModalProps {
  text?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

export default function ConfirmModal({
  text = "Ви точно бажаєте видалити цей елемент?",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const messageId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCancel) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return createPortal(
    <div className={styles.backdrop}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={styles.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={messageId}
      >
        <div className={styles.iconBadge} aria-hidden="true">
          <AlertTriangle size={24} />
        </div>
        <p id={messageId} className={styles.message}>
          {text}
        </p>
        <div className={styles.actions}>
          <Button
            variant="danger"
            className={styles.actionBtn}
            onClick={onConfirm}
          >
            Так
          </Button>
          <Button
            variant="secondary"
            className={styles.actionBtn}
            onClick={onCancel}
          >
            Ні
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
