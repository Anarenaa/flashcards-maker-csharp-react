import { X } from "lucide-react";
import type { GeneratedFlashcardDraft } from "../../../types/models";
import styles from "./SetForm.module.scss";

export interface GeneratedCardsPreviewProps {
  cards: GeneratedFlashcardDraft[] | null;
  onRemove: (index: number) => void;
}

export default function GeneratedCardsPreview({
  cards,
  onRemove,
}: GeneratedCardsPreviewProps) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className={styles.generatedCards}>
      {cards.map((card, i) => (
        <div
          key={`${card.term}-${card.definition}-${i}`}
          className={styles.generatedCard}
        >
          <div>
            <span className={styles.generatedCardTerm}>{card.term} </span>
            <span className={styles.generatedCardDescription}>
              - {card.definition}
            </span>
          </div>
          <button
            type="button"
            aria-label={`Видалити картку ${card.term}`}
            className={styles.generatedCardRemoveBtn}
            onClick={() => onRemove(i)}
          >
            <X className="icon" size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
