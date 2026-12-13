import { useState } from "react";
import SetsPageLayout from "../../components/layouts/SetsPageLayout";
import SetForm from "../../features/sets/forms/SetForm";
import { useAppStore } from "../../stores/useAppStore";
import styles from "./MySetsPage.module.scss";

export default function MySetsPage() {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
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
            type="button"
            className={styles.addNewCard}
            onClick={() => setIsFormOpen(true)}
          >
            <span aria-hidden="true">+</span>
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
