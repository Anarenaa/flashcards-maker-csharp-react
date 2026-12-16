import React from "react";
import { Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import FlashcardTile from "./FlashcardTile";
import { useSetDetailsContext } from "./setDetailsContext";
import Loader from "../../../components/ui/Loader";
import { flashcardsApi } from "../../../api/flashcardsApi";
import { queryKeys } from "../../../api/queryKeys";
import type {
  EntityId,
  Flashcard,
  PaginationMeta,
} from "../../../types/models";
import styles from "./FlashcardsGrid.module.scss";

export interface FlashcardsGridProps {
  cards?: Flashcard[];
  flashcardsCount?: number;
  isLoading: boolean;
  emptyText?: string;
  loadingText?: string;
  page: number;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
}

function FlashcardsGrid({
  cards,
  flashcardsCount,
  isLoading,
  emptyText,
  loadingText = "Завантажуємо картки...",
  page,
  pagination,
  onPageChange,
}: FlashcardsGridProps) {
  const { setId } = useSetDetailsContext();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (cardId: EntityId) => flashcardsApi.remove(setId ?? "", cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.flashcards.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.details() });

      if (pagination && onPageChange && cards?.length === 1 && page > 1) {
        onPageChange(page - 1);
      }

      setTimeout(() => {
        toast.success("Картку успішно видалено");
      }, 200);
    },
  });

  if (isLoading && (flashcardsCount ?? 0) > 0) {
    return (
      <div className={styles.cardsGrid}>
        <div className={styles.statusMessage}>
          <Loader loadingText={loadingText} />
        </div>
      </div>
    );
  }

  const isEmpty = flashcardsCount === 0 || !cards || cards.length === 0;
  return (
    <div className={styles.cardsGrid}>
      {isEmpty ? (
        <div className={`${styles.statusMessage} ${styles.emptyState}`}>
          <Sparkles className={styles.emptyIcon} size={40} />
          <p>{emptyText}</p>
        </div>
      ) : (
        cards?.map((card) => (
          <FlashcardTile
            key={card.id}
            card={card}
            onDelete={deleteMutation.mutate}
          />
        ))
      )}
    </div>
  );
}

export default React.memo(FlashcardsGrid);
