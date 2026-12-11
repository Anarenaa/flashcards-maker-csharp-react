import { Play, ChevronLeft, X } from "lucide-react";
import { formatLocalDate } from "../../../utils/formatLocalDate";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setsApi } from "../../../api/setsApi";
import { queryKeys } from "../../../api/queryKeys";
import styles from "./SetHeader.module.scss";

export default function SetHeader({
  setInfo,
  onBack,
  backLabel,
  isMine,
  onAddCard,
  onAddCategory,
  onPractice,
}) {
  const queryClient = useQueryClient();

  const removeCategoryMutation = useMutation({
    mutationFn: (catId) => setsApi.removeCategory(setInfo.id, catId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.details() });
    },
  });

  return (
    <header className={styles.header}>
      <button type="button" className={styles.backLink} onClick={onBack}>
        <ChevronLeft size={18} />
        {backLabel}
      </button>

      <div className={styles.row}>
        <div className={styles.info}>
          <h1>
            {setInfo.name}
            {setInfo.isGenerated && <span>{"\u2728"}</span>}
          </h1>
          {setInfo.description && (
            <p className={styles.description}>{setInfo.description}</p>
          )}

          <div className={styles.meta}>
            <div className={styles.tags}>
              {setInfo.categories.map((tag) => (
                <span
                  key={tag.id}
                  className={`${styles.tag} ${!isMine ? styles.extraPadding : ""}`}
                >
                  {tag.name}
                  {isMine && (
                    <button
                      onClick={() => {
                        removeCategoryMutation.mutate(tag.id);
                      }}
                    >
                      <X size={18} className="icon" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            {setInfo.lastUpdatedAt && (
              <span className={styles.updated}>
                Останнє оновлення: {formatLocalDate(setInfo.lastUpdatedAt)}
              </span>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          {isMine && (
            <>
              <button
                type="button"
                className={`btn-secondary ${styles.addBtn}`}
                onClick={onAddCard}
              >
                + Картка
              </button>
              <button
                type="button"
                className={`btn-secondary ${styles.addBtn}`}
                onClick={onAddCategory}
              >
                + Категорія
              </button>
            </>
          )}
          <button
            type="button"
            className={`btn-secondary ${styles.btnPractice}`}
            onClick={onPractice}
            disabled={setInfo.flashcardsCount === 0}
          >
            <Play size={16} />
            Практикувати
          </button>
        </div>
      </div>
    </header>
  );
}
