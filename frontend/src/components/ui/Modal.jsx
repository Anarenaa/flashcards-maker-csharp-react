import { createContext, useContext, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import styles from "./Modal.module.scss";

const ModalContext = createContext({ titleId: undefined });

export const Modal = ({
  isOpen,
  onClose,
  children,
  showCloseButton,
  isCentered = false,
  size = "md",
}) => {
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ModalContext.Provider value={{ titleId }}>
      <div className={styles.backdrop}>
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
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
              <X size={20} aria-hidden="true" />
            </button>
          )}

          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
};

function ModalHeader({ className = "", children }) {
  const { titleId } = useContext(ModalContext);

  return (
    <div
      id={titleId}
      className={`top-panel ${styles.header} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

function ModalBody({ className = "", children }) {
  return <div className={`${styles.body} ${className}`.trim()}>{children}</div>;
}

function ModalFooter({ className = "", children }) {
  return (
    <div className={`${styles.footer} ${className}`.trim()}>{children}</div>
  );
}

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;
