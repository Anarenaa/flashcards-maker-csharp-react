import { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import styles from "./ActionsDropdown.module.scss";

export interface ActionsDropdownProps {
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

export default function ActionsDropdown({
  onEdit,
  onDelete,
  disabled = false,
}: ActionsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={styles.dropdown} ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Дії"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        className={`${styles.triggerBtn} icon`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <MoreVertical size={18} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className={styles.menu} role="menu">
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={() => {
              setIsOpen(false);
              onEdit();
            }}
          >
            <Edit size={14} aria-hidden="true" /> Редагувати
          </button>
          <button
            type="button"
            role="menuitem"
            className={`${styles.item} ${styles.delete}`}
            onClick={() => {
              setIsOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={14} aria-hidden="true" /> Видалити
          </button>
        </div>
      )}
    </div>
  );
}
