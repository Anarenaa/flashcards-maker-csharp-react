import PronounceButton from "../../../components/ui/PronounceButton";
import styles from "./PracticeReview.module.scss";

export default function PracticeReview({
  card,
  isFlipped,
  onFlip,
  isReversed,
}) {
  return (
    <div
      className={`${styles.flashcard} ${isFlipped ? styles.isFlipped : ""}`}
      onClick={onFlip}
    >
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
