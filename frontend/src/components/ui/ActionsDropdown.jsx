import { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import styles from "./ActionsDropdown.module.scss";

export default function ActionsDropdown({ onEdit, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={styles.dropdown} ref={menuRef}>
      <button
        type="button"
        aria-label="Дії"
        aria-expanded={isOpen}
        className={`${styles.triggerBtn} icon`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <MoreVertical size={18} />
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
            <Edit size={14} /> Редагувати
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
            <Trash2 size={14} /> Видалити
          </button>
        </div>
      )}
    </div>
  );
}
