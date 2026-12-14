import { useParams } from "react-router";
import { Modal } from "../../components/ui/Modal";
import PronounceButton from "../../components/ui/PronounceButton";
import Loader from "../../components/ui/Loader";
import { useFlashcardContexts } from "../../hooks/useFlashcardContexts";
import AddContextTrigger from "./AddContextTrigger";
import ContextActions from "./ContextActions";
import styles from "./FlashcardContextsModal.module.scss";

const stripHtml = (htmlString) => htmlString.replace(/<\/?[^>]+(>|$)/g, "");

export default function FlashcardContextsModal({
  isOpen,
  onClose,
  card,
  isSetMine = false,
}) {
  const { id: setId } = useParams();

  const { contexts, isEmpty, isBusy, isDeleting, deleteContext } =
    useFlashcardContexts({ setId, cardId: card.id, isOpen });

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
                {!context.isGenerated && isSetMine && (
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
