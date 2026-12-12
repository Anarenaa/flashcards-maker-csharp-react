import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import Button from "./Button";
import styles from "./ConfirmModal.module.scss";

export default function ConfirmModal({
  text = "Ви точно бажаєте видалити цей елемент?",
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onCancel) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return createPortal(
    <div className={styles.backdrop}>
      <div className={styles.modal} role="alertdialog" aria-modal="true">
        <div className={styles.iconBadge} aria-hidden="true">
          <AlertTriangle size={24} />
        </div>
        <p className={styles.message}>{text}</p>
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
