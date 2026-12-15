import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PracticeReview from "./PracticeReview";
import type { Flashcard } from "../../../types/models";
import styles from "../PracticeTask.module.scss";

export interface ReviewActivityProps {
  card: Flashcard;
  currentIndex: number;
  isReversed: boolean;
  saveStep: (id: number, correct: boolean, mode: number) => void;
  nextTask: () => void;
  goToPrev: () => void;
}

export default function ReviewActivity({
  card,
  currentIndex,
  isReversed,
  saveStep,
  nextTask,
  goToPrev,
}: ReviewActivityProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const reviewContainerRef = useRef<HTMLDivElement | null>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardId = card?.id;

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const scheduleReviewNav = useCallback(
    (action: () => void) => {
      if (navTimerRef.current) return;
      if (!isFlipped) {
        action();
        return;
      }
      setIsFlipped(false);
      navTimerRef.current = setTimeout(() => {
        navTimerRef.current = null;
        action();
      }, 200); // wait for the flip-back CSS transition to finish
    },
    [isFlipped],
  );

  const handleReviewPrev = useCallback(() => {
    if (currentIndex === 0) return;
    scheduleReviewNav(goToPrev);
  }, [currentIndex, goToPrev, scheduleReviewNav]);

  const handleReviewNext = useCallback(() => {
    if (!cardId) return;
    saveStep(cardId, true, 1);
    scheduleReviewNav(nextTask);
  }, [cardId, nextTask, saveStep, scheduleReviewNav]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleReviewPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleReviewNext();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === "Space") {
        if (
          !(e.target instanceof Element) ||
          !e.target.classList.contains(styles.btnNavArrow)
        ) {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      } else if (e.code === "KeyS" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        reviewContainerRef.current
          ?.querySelector<HTMLButtonElement>(
            'button[aria-label="Прослухати вимову"]',
          )
          ?.click();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleReviewPrev, handleReviewNext]);

  return (
    <div
      ref={reviewContainerRef}
      className={styles.reviewContainer}
      onClickCapture={(e) => {
        if (e.detail > 0 && e.target instanceof Element) {
          e.target.closest("button")?.blur();
        }
      }}
    >
      <button
        type="button"
        aria-label="Попередня картка"
        disabled={currentIndex === 0}
        className={`${styles.btnNavArrow} ${currentIndex === 0 ? styles.transparent : ""}`}
        onClick={handleReviewPrev}
      >
        <ArrowLeft aria-hidden="true" />
      </button>

      <PracticeReview
        card={card}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped((prev) => !prev)}
        isReversed={isReversed}
      />

      <button
        type="button"
        aria-label="Наступна картка"
        className={styles.btnNavArrow}
        onClick={handleReviewNext}
      >
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}
