import { X } from "lucide-react";
import styles from "./Modal.module.scss";

export const Modal = ({
  isOpen,
  onClose,
  children,
  showCloseButton,
  isCentered = false,
  size = "md",
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop}>
      <div
        role="dialog"
        aria-modal="true"
        data-size={size}
        className={`${styles.content} ${styles[size] || styles.md} ${isCentered ? styles.centered : ""}`}
      >
        {showCloseButton && (
          <button
            type="button"
            aria-label="Закрити"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        )}

        {children}
      </div>
    </div>
  );
};
