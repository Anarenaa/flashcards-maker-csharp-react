import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { EntityId, Flashcard, FlashcardContext } from "../../types/models";
import FlashcardContextForm from "./forms/FlashcardContextForm";
import ConfirmModal from "../../components/ui/ConfirmModal";
import styles from "./FlashcardContextsModal.module.scss";

export interface ContextActionsProps {
  card: Flashcard;
  context: FlashcardContext;
  isDeleting: boolean;
  onDelete: (contextId: EntityId, options?: { onSuccess?: () => void }) => void;
}

export default function ContextActions({
  card,
  context,
  isDeleting,
  onDelete,
}: ContextActionsProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className={styles.actions}>
      <button
        type="button"
        aria-label="Редагувати"
        onClick={() => setIsEditOpen(true)}
      >
        <Pencil size={15} className="icon" />
      </button>
      <button
        type="button"
        aria-label="Видалити"
        onClick={() => setIsDeleteOpen(true)}
        disabled={isDeleting}
      >
        <Trash2 size={15} className="icon" />
      </button>

      {isEditOpen && (
        <FlashcardContextForm
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          card={card}
          initialData={context}
        />
      )}

      {isDeleteOpen && (
        <ConfirmModal
          onConfirm={() => {
            onDelete(context.id, {
              onSuccess: () => setIsDeleteOpen(false),
            });
          }}
          onCancel={() => setIsDeleteOpen(false)}
        />
      )}
    </div>
  );
}
