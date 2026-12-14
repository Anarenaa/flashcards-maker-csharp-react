import { useState } from "react";
import SetForm from "./forms/SetForm";
import styles from "./CreateSetCard.module.scss";

export default function CreateSetCard({ isTheOnlyUserMode }) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.addNewCard}
        onClick={() => setIsFormOpen(true)}
      >
        <span aria-hidden="true">+</span>
        Створити новий сет
      </button>

      {isFormOpen && (
        <SetForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          isTheOnlyUserMode={isTheOnlyUserMode}
        />
      )}
    </>
  );
}
