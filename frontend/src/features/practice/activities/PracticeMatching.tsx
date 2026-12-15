import { useState, useMemo } from "react";
import type { Flashcard } from "../../../types/models";
import styles from "./PracticeMatching.module.scss";

type MatchingSide = "t" | "d";

interface MatchingCardItem {
  id: number;
  text: string;
  type: MatchingSide;
}

interface SelectedMatchingItem extends MatchingCardItem {
  key: string;
}

type MatchingItemStatus = "correct" | "wrong";

export interface PracticeMatchingProps {
  batch: Flashcard[];
  shuffle: <T>(arr: T[]) => T[];
  onComplete: () => void;
  onSaveStep: (id: number, correct: boolean, mode: number) => void;
}

export default function PracticeMatching({
  batch,
  shuffle,
  onComplete,
  onSaveStep,
}: PracticeMatchingProps) {
  const [prevBatch, setPrevBatch] = useState<Flashcard[]>(batch);
  const [sT, setST] = useState<SelectedMatchingItem | null>(null);
  const [sD, setSD] = useState<SelectedMatchingItem | null>(null);
  const [matches, setMatches] = useState(0);
  const [itemStatuses, setItemStatuses] = useState<
    Record<string, MatchingItemStatus>
  >({});
  const [hiddenItems, setHiddenItems] = useState<Set<number>>(() => new Set());

  if (batch !== prevBatch) {
    setPrevBatch(batch);
    setST(null);
    setSD(null);
    setMatches(0);
    setItemStatuses({});
    setHiddenItems(new Set());
  }

  const terms = useMemo<MatchingCardItem[]>(
    () =>
      shuffle(
        batch.map((c) => ({ id: c.id, text: c.term, type: "t" as const })),
      ),
    [batch, shuffle],
  );

  const defs = useMemo<MatchingCardItem[]>(
    () =>
      shuffle(
        batch.map((d) => ({
          id: d.id,
          text: d.definition,
          type: "d" as const,
        })),
      ),
    [batch, shuffle],
  );

  const handleItemClick = (item: MatchingCardItem, elementKey: string) => {
    if (hiddenItems.has(item.id) || itemStatuses[elementKey] === "correct")
      return;

    const nextST = item.type === "t" ? { ...item, key: elementKey } : sT;
    const nextSD = item.type === "d" ? { ...item, key: elementKey } : sD;

    if (item.type === "t") setST({ ...item, key: elementKey });
    else setSD({ ...item, key: elementKey });

    if (nextST && nextSD) {
      if (nextST.id === nextSD.id) {
        setItemStatuses((prev) => ({
          ...prev,
          [nextST.key]: "correct",
          [nextSD.key]: "correct",
        }));
        onSaveStep(nextST.id, true, 3);
        const newMatches = matches + 1;
        setMatches(newMatches);
        setST(null);
        setSD(null);

        setTimeout(() => {
          setHiddenItems((prev) => new Set([...prev, nextST.id]));
          if (newMatches === batch.length) onComplete();
        }, 300);
      } else {
        setItemStatuses((prev) => ({
          ...prev,
          [nextST.key]: "wrong",
          [nextSD.key]: "wrong",
        }));
        setST(null);
        setSD(null);

        setTimeout(() => {
          setItemStatuses((prev) => {
            const copy = { ...prev };
            delete copy[nextST.key];
            delete copy[nextSD.key];
            return copy;
          });
        }, 400);
      }
    }
  };

  return (
    <div className={styles.matchingWrapper}>
      <div className={styles.matchingColumn}>
        {terms.map((t, idx) => {
          const key = `t_${idx}`;
          const isSelected = sT?.key === key;
          const status = itemStatuses[key];
          const isHidden = hiddenItems.has(t.id);

          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              disabled={isHidden}
              className={`${styles.matchingItem} ${isSelected ? styles.selected : ""} ${status === "correct" ? styles.correctFlash : ""} ${status === "wrong" ? styles.wrongFlash : ""} ${isHidden ? styles.matchedHidden : ""}`}
              onClick={() => handleItemClick(t, key)}
            >
              {t.text}
            </button>
          );
        })}
      </div>
      <div className={styles.matchingColumn}>
        {defs.map((d, idx) => {
          const key = `d_${idx}`;
          const isSelected = sD?.key === key;
          const status = itemStatuses[key];
          const isHidden = hiddenItems.has(d.id);

          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              disabled={isHidden}
              className={`${styles.matchingItem} ${isSelected ? styles.selected : ""} ${status === "correct" ? styles.correctFlash : ""} ${status === "wrong" ? styles.wrongFlash : ""} ${isHidden ? styles.matchedHidden : ""}`}
              onClick={() => handleItemClick(d, key)}
            >
              {d.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
