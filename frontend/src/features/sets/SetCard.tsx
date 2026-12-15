import { memo, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getCardsCountLabel } from "../../utils/getCardsCountLabel";
import { formatLocalDate } from "../../utils/formatLocalDate";
import toast from "react-hot-toast";
import DefaultAvatar from "../profile/DefaultAvatar";
import ActionsDropdown from "../../components/ui/ActionsDropdown";
import SetForm from "./forms/SetForm";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { setsApi } from "../../api/setsApi";
import { queryKeys } from "../../api/queryKeys";
import type { EntityId, FlashcardSet } from "../../types/models";
import styles from "./SetCard.module.scss";

type SetCardItem = FlashcardSet & {
  avatarUrl?: string | null;
};

export interface SetCardProps {
  set: SetCardItem;
  isMine?: boolean;
  withTop?: boolean;
}

function SetCard({ set, isMine, withTop = true }: SetCardProps) {
  const baseLink = isMine ? `/my-sets/${set.id}` : `/sets/${set.id}`;
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingSetId, setDeletingSetId] = useState<EntityId | null>(null);

  const queryClient = useQueryClient();
  const location = useLocation();

  const deleteMutation = useMutation({
    mutationFn: (setId: EntityId) => setsApi.remove(setId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
      setDeletingSetId(null);
      setTimeout(() => {
        toast.success("Сет успішно видалено");
      }, 200);
    },
  });

  return (
    <>
      <div className={styles.wrapper}>
        {withTop && isMine ? (
          <span
            className={`${styles.privacyStatus} ${set.isPublic ? styles.public : styles.private} ${withTop ? styles.overtop : ""}`}
          >
            {set.isPublic ? "🌐 Публічний" : "🔒 Приватний"}
          </span>
        ) : withTop ? (
          <NavLink
            to={`/users/${set.userId}`}
            className={`${styles.authorWrapper} ${withTop ? styles.overtop : ""}`}
          >
            <div className={styles.authorAvatarMini}>
              {set.avatarUrl ? (
                <img src={set.avatarUrl} alt={set.userName} />
              ) : (
                <DefaultAvatar />
              )}
            </div>
            <span className={styles.authorName}>{set.userName}</span>
          </NavLink>
        ) : null}
        {isMine && (
          <div className={`${styles.actions} ${withTop ? styles.overtop : ""}`}>
            <ActionsDropdown
              onEdit={() => setIsEditModalOpen(true)}
              onDelete={() => setDeletingSetId(set.id)}
              disabled={deleteMutation.isPending}
            />
          </div>
        )}
        <NavLink
          className={styles.card}
          to={`${baseLink}?page=1&pageSize=10`}
          state={{ from: location.pathname }}
        >
          <h3
            className={styles.title}
            style={!withTop ? { paddingRight: "1rem" } : {}}
          >
            {set.name}
            {set.isGenerated && <span>{"\u2728"}</span>}
          </h3>
          <div className={styles.descriptionWrapper}>
            <p className={styles.description}>{set.description}</p>
          </div>

          <div className={styles.progress}>
            <div className={styles.progressLabel}>
              <span>Прогрес вивчення</span>
              <span>{set.progress}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${set.progress}%` }}
              ></div>
            </div>
          </div>

          <footer className={styles.footer}>
            <span className={styles.flashcardsCount}>
              {set.flashcardsCount} {getCardsCountLabel(set.flashcardsCount)}
            </span>
            <span className={styles.createdAt}>
              {formatLocalDate(set.createdAt, { withTime: false })}
            </span>
          </footer>
        </NavLink>
      </div>
      {isEditModalOpen && (
        <SetForm
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={set}
          isTheOnlyUserMode={!withTop}
        />
      )}
      {deletingSetId === set.id && (
        <ConfirmModal
          onConfirm={() => {
            deleteMutation.mutate(set.id);
          }}
          onCancel={() => setDeletingSetId(null)}
        />
      )}
    </>
  );
}

export default memo(SetCard);
