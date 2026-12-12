import { useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { useParams } from "react-router";
import { Modal } from "../../components/ui/Modal";
import FlashcardContextForm from "./forms/FlashcardContextForm";
import PronounceButton from "../../components/ui/PronounceButton";
import Loader from "../../components/ui/Loader";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { useFlashcardContexts } from "../../hooks/useFlashcardContexts";
import styles from "./FlashcardContextsModal.module.scss";

const stripHtml = (htmlString) => htmlString.replace(/<\/?[^>]+(>|$)/g, "");

export default function FlashcardContextsModal({
  isOpen,
  onClose,
  card,
  isSetMine = false,
}) {
  const { id: setId } = useParams();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContext, setEditingContext] = useState(null);
  const [deletingContextId, setDeletingContextId] = useState(null);

  const { contexts, isEmpty, isBusy, isDeleting, deleteContext } =
    useFlashcardContexts({ setId, cardId: card.id, isOpen });

  const handleEditClick = (context) => {
    setEditingContext(context);
    setIsFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingContext(null);
    setIsFormOpen(true);
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true}>
        <div className={styles.wrapper}>
          {isSetMine && (
            <button
              className={styles.addButton}
              aria-label="Додати контекст"
              onClick={handleAddClick}
            >
              <Plus size={24} />
            </button>
          )}

          {isBusy ? (
            <Loader loadingText="Генеруємо приклади..." />
          ) : isEmpty ? (
            <p>Не вдалося знайти або згенерувати контексти. Додайте новий.</p>
          ) : (
            <div className={styles.scrollContainer}>
              {contexts.map((context) => (
                <div key={context.id} className={styles.contextBlock}>
                  <div className={styles.topPanel}>
                    <div className={styles.sentenceRow}>
                      {/* Backend returns sanitized HTML (only <strong> allowed) */}
                      <div
                        dangerouslySetInnerHTML={{ __html: context.sentence }}
                      />
                      <PronounceButton
                        word={stripHtml(context.sentence)}
                        lang={card.fromLang}
                      />
                    </div>
                    {context.translation && (
                      <>
                        <hr />
                        <div
                          className={styles.translation}
                          dangerouslySetInnerHTML={{
                            __html: context.translation,
                          }}
                        />
                      </>
                    )}
                  </div>
                  {!context.isGenerated && isSetMine && (
                    <div className={styles.actions}>
                      <button
                        aria-label="Редагувати"
                        onClick={() => handleEditClick(context)}
                      >
                        <Pencil size={15} className="icon" />
                      </button>
                      <button
                        aria-label="Видалити"
                        onClick={() => setDeletingContextId(context.id)}
                        disabled={isDeleting}
                      >
                        <Trash2 size={15} className="icon" />
                      </button>
                      {deletingContextId === context.id && (
                        <ConfirmModal
                          onConfirm={() => {
                            deleteContext(context.id, {
                              onSuccess: () => setDeletingContextId(null),
                            });
                          }}
                          onCancel={() => setDeletingContextId(null)}
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
      {isFormOpen && isSetMine && (
        <FlashcardContextForm
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingContext(null);
          }}
          card={card}
          initialData={editingContext}
        />
      )}
    </>
  );
}
