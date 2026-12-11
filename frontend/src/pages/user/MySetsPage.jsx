import { useState } from "react";
import SetsPageLayout from "../../components/layouts/SetsPageLayout";
import styles from "./MySetsPage.module.scss";
import SetForm from "../../features/sets/forms/SetForm";

export default function MySetsPage({ isTheOnlyUserMode }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  return (
    <>
      <SetsPageLayout
        endpoint="/my-sets"
        isMine={true}
        isInfinity={true}
        isTheOnlyUserMode={isTheOnlyUserMode}
        loadingText="Завантажуємо твої сети..."
        extraCard={
          <button
            className={styles.addNewCard}
            onClick={() => setIsFormOpen(true)}
          >
            <span>+</span>
            Створити новий сет
          </button>
        }
      />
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
