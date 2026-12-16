import { memo, useState } from "react";
import { BookOpen } from "lucide-react";
import FlashcardContextsModal from "../../flashcards/FlashcardContextsModal";
import PronounceButton from "../../../components/ui/PronounceButton";
import ActionsDropdown from "../../../components/ui/ActionsDropdown";
import FlashcardForm from "../../flashcards/forms/FlashcardForm";
import ConfirmModal from "../../../components/ui/ConfirmModal";
import { useSetDetailsContext } from "./setDetailsContext";
import type { EntityId, Flashcard } from "../../../types/models";
import styles from "./FlashcardTile.module.scss";

export interface FlashcardTileProps {
  card: Flashcard;
  onDelete: (cardId: EntityId) => void;
}

function FlashcardTile({ card, onDelete }: FlashcardTileProps) {
  const { setId, isMine, isLanguageType } = useSetDetailsContext();
  const [isContextModalOpen, setIsContextModalOpen] = useState(false);
  const [isFlashcardFormOpen, setIsFlashcardFormOpen] = useState(false);
  const [deletedCardId, setDeletedCardId] = useState<EntityId | null>(null);

  return (
    <>
      <div className={styles.wrapper}>
        {isMine && (
          <div className={styles.actions}>
            <ActionsDropdown
              onEdit={() => setIsFlashcardFormOpen(true)}
              onDelete={() => {
                setDeletedCardId(card.id);
              }}
            />
          </div>
        )}
        <div className={styles.tile}>
          <div className={styles.termRow}>
            <h2>{card.term}</h2>
            <PronounceButton word={card.term} lang={card.fromLang} />
            {isLanguageType && (
              <button
                type="button"
                aria-label="Переглянути контексти"
                className={`${styles.context} icon`}
                onClick={() => setIsContextModalOpen(true)}
              >
                <BookOpen size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <hr className={styles.divider} />
          <p>{card.definition}</p>
        </div>
      </div>
      {isFlashcardFormOpen && (
        <FlashcardForm
          isOpen={isFlashcardFormOpen}
          onClose={() => setIsFlashcardFormOpen(false)}
          setId={setId ?? ""}
          initialData={card}
        />
      )}
      {isContextModalOpen && (
        <FlashcardContextsModal
          isOpen={isContextModalOpen}
          onClose={() => setIsContextModalOpen(false)}
          card={card}
          isSetMine={isMine}
        />
      )}
      {deletedCardId === card.id && (
        <ConfirmModal
          onConfirm={() => {
            onDelete(card.id);
            setDeletedCardId(null);
          }}
          onCancel={() => setDeletedCardId(null)}
        />
      )}
    </>
  );
}

export default memo(FlashcardTile);
