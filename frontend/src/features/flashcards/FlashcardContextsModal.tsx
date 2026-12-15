import { useParams } from "react-router";
import type { Flashcard, FlashcardContext } from "../../types/models";
import { Modal } from "../../components/ui/Modal";
import PronounceButton from "../../components/ui/PronounceButton";
import Loader from "../../components/ui/Loader";
import { useFlashcardContexts } from "../../hooks/useFlashcardContexts";
import AddContextTrigger from "./AddContextTrigger";
import ContextActions from "./ContextActions";
import styles from "./FlashcardContextsModal.module.scss";

const stripHtml = (htmlString: string): string =>
  htmlString.replace(/<\/?[^>]+(>|$)/g, "");

const isGeneratedContext = (context: FlashcardContext): boolean =>
  "isGenerated" in context &&
  Boolean((context as { isGenerated?: boolean }).isGenerated);

export interface FlashcardContextsModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: Flashcard;
  isSetMine?: boolean;
}

export default function FlashcardContextsModal({
  isOpen,
  onClose,
  card,
  isSetMine = false,
}: FlashcardContextsModalProps) {
  const { id: setId } = useParams<{ id: string }>();

  const { contexts, isEmpty, isBusy, isDeleting, deleteContext } =
    useFlashcardContexts({ setId: setId ?? "", cardId: card.id, isOpen });

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true}>
      <div className={styles.wrapper}>
        {isSetMine && <AddContextTrigger card={card} />}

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
                {!isGeneratedContext(context) && isSetMine && (
                  <ContextActions
                    card={card}
                    context={context}
                    isDeleting={isDeleting}
                    onDelete={deleteContext}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
