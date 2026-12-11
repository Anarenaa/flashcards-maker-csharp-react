import { Pencil, Trash2, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import { Modal } from "../../components/ui/Modal";
import FlashcardContextForm from "./forms/FlashcardContextForm";
import PronounceButton from "../../components/ui/PronounceButton";
import Loader from "../../components/ui/Loader";
import ConfirmModal from "../../components/ui/ConfirmModal";
import api from "../../api/client";
import styles from "./FlashcardContextsModal.module.scss";

export default function FlashcardContextsModal({
  isOpen,
  onClose,
  card,
  isSetMine = false,
}) {
  const { id: setId } = useParams();
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContext, setEditingContext] = useState(null);
  const [deletingContextId, setDeletingContextId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["flashcardContexts", setId, card.id],
    queryFn: () =>
      api
        .get(`/sets/${setId}/flashcards/${card.id}/contexts`)
        .then((res) => res.data),
    enabled: !!card.id && isOpen,
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      api
        .post(`/sets/${setId}/flashcards/${card.id}/generate-context`)
        .then((res) => res.data),
    onSuccess: (newContexts) => {
      queryClient.setQueryData(
        ["flashcardContexts", setId, card.id],
        newContexts,
      );
    },
  });
  const { mutate: generateContexts, isPending: isGenerating } =
    generateMutation;

  const deleteMutation = useMutation({
    mutationFn: (contextId) =>
      api.delete(`/sets/${setId}/flashcards/${card.id}/contexts/${contextId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["flashcardContexts", setId, card.id]);
    },
  });

  const hasTriedAutoGenerate = useRef(false);
  useEffect(() => {
    hasTriedAutoGenerate.current = false;
  }, [card.id, isOpen]);

  useEffect(() => {
    if (
      data &&
      data.length === 0 &&
      !hasTriedAutoGenerate.current &&
      !isGenerating
    ) {
      hasTriedAutoGenerate.current = true;
      generateContexts();
    }
  }, [data, isGenerating, generateContexts]);

  const isEmpty = !data || data.length === 0;

  const cleanHtmlForSpeech = (htmlString) => {
    return htmlString.replace(/<\/?[^>]+(>|$)/g, "");
  };

  const sortedData = data ? [...data].sort((a, b) => a.id - b.id) : [];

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

          {isLoading || generateMutation.isPending ? (
            <Loader loadingText="Генеруємо приклади..." />
          ) : isEmpty ? (
            <p>Не вдалося знайти або згенерувати контексти. Додайте новий.</p>
          ) : (
            <div className={styles.scrollContainer}>
              {sortedData.map((context) => (
                <div key={context.id} className={styles.contextBlock}>
                  <div className={styles.topPanel}>
                    {/* we get html string in response from backend (only <strong> tag allowed) */}
                    <div
                      dangerouslySetInnerHTML={{ __html: context.sentence }}
                    />
                    <PronounceButton
                      word={cleanHtmlForSpeech(context.sentence)}
                      lang={card.fromLang}
                    />
                    {/* we get html string in response from backend if it exists - optional (only <strong> tag allowed) */}
                    {context.translation && (
                      <>
                        <hr />
                        <div>
                          <div
                            dangerouslySetInnerHTML={{
                              __html: context.translation,
                            }}
                          />
                        </div>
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
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={15} className="icon" />
                      </button>
                      {deletingContextId === context.id && (
                        <ConfirmModal
                          onConfirm={() => {
                            deleteMutation.mutate(context.id, {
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
