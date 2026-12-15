import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import styles from "./Modal.module.scss";

interface ModalContextValue {
  titleId: string | undefined;
}

const ModalContext = createContext<ModalContextValue>({ titleId: undefined });

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  children?: ReactNode;
  showCloseButton?: boolean;
  isCentered?: boolean;
  size?: ModalSize;
}

export function Modal({
  isOpen,
  onClose,
  children,
  showCloseButton,
  isCentered = false,
  size = "md",
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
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
}

export interface ModalSectionProps {
  className?: string;
  children?: ReactNode;
}

function ModalHeader({ className = "", children }: ModalSectionProps) {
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

function ModalBody({ className = "", children }: ModalSectionProps) {
  return <div className={`${styles.body} ${className}`.trim()}>{children}</div>;
}

function ModalFooter({ className = "", children }: ModalSectionProps) {
  return (
    <div className={`${styles.footer} ${className}`.trim()}>{children}</div>
  );
}

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;
