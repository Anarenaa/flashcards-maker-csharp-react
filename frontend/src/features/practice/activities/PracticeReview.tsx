import PronounceButton from "../../../components/ui/PronounceButton";
import type { Flashcard } from "../../../types/models";
import styles from "./PracticeReview.module.scss";

export interface PracticeReviewProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
  isReversed: boolean;
}

export default function PracticeReview({
  card,
  isFlipped,
  onFlip,
  isReversed,
}: PracticeReviewProps) {
  return (
    <div className={`${styles.flashcard} ${isFlipped ? styles.isFlipped : ""}`}>
      <button
        type="button"
        className={styles.flipOverlay}
        onClick={onFlip}
        aria-pressed={isFlipped}
        aria-label={isFlipped ? "Показати термін" : "Перевернути картку"}
      />
      <div className={styles.cardFace}>
        <div className={styles.termContainer}>
          <div className={styles.termText}>{card.term}</div>
          <PronounceButton
            word={card.term}
            lang={isReversed ? card.toLang : card.fromLang}
            size={32}
          />
        </div>
      </div>
      <div className={`${styles.cardFace} ${styles.cardBack}`}>
        <div className={styles.defText}>{card.definition}</div>
      </div>
    </div>
  );
}
