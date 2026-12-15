import { useState } from "react";
import { Plus } from "lucide-react";
import type { Flashcard } from "../../types/models";
import FlashcardContextForm from "./forms/FlashcardContextForm";
import styles from "./FlashcardContextsModal.module.scss";

export interface AddContextTriggerProps {
  card: Flashcard;
}

export default function AddContextTrigger({ card }: AddContextTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.addButton}
        aria-label="Додати контекст"
        onClick={() => setIsOpen(true)}
      >
        <Plus size={24} />
      </button>

      {isOpen && (
        <FlashcardContextForm
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          card={card}
        />
      )}
    </>
  );
}
