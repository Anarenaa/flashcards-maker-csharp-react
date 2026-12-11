import React from "react";
import { Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import FlashcardTile from "./FlashcardTile";
import Loader from "../../../components/ui/Loader";
import api from "../../../api/client";
import styles from "./FlashcardsGrid.module.scss";

function FlashcardsGrid({
  cards,
  setId,
  flashcardsCount,
  isLoading,
  isMine,
  isLanguageType,
  emptyText,
  loadingText = "Завантажуємо картки...",
  page,
  pagination,
  onPageChange,
}) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (cardId) => api.delete(`/sets/${setId}/flashcards/${cardId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["setCards"]);

      if (pagination && onPageChange && cards.length === 1 && page > 1) {
        onPageChange(page - 1);
      }

      setTimeout(() => {
        toast.success("Картку успішно видалено");
      }, 200);
    },
  });

  if (isLoading && flashcardsCount > 0) {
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
            setId={setId}
            isMine={isMine}
            isLanguageType={isLanguageType}
            onDelete={(cardId) => deleteMutation.mutate(cardId)}
          />
        ))
      )}
    </div>
  );
}

export default React.memo(FlashcardsGrid);
