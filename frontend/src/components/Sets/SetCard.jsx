import { NavLink, useLocation } from "react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getCardsCountLabel } from "../../utils/getCardsCountLabel";
import { formatLocalDate } from "../../utils/formatLocalDate";
import toast from "react-hot-toast";
import DefaultProfileImage from "../Profile/DefaultProfileImage";
import ActionsDropdown from "../Shared/ActionsDropdown";
import SetForm from "../../features/sets/SetForm";
import ConfirmModal from "../Shared/ConfirmModal";
import api from "../../services/api";
import "./SetCard.scss";

export default function SetCard({ set, isMine, withTop = true }) {
  const baseLink = isMine ? `/my-sets/${set.id}` : `/sets/${set.id}`;
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingSetId, setDeletingSetId] = useState(null);

  const queryClient = useQueryClient();
  const location = useLocation();

  const deleteMutation = useMutation({
    mutationFn: (setId) => api.delete(`/my-sets/${setId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["sets"]);
      setDeletingSetId(null);
      setTimeout(() => {
        toast.success("Сет успішно видалено");
      }, 200);
    },
  });

  return (
    <>
      <div className="set-card-wrapper">
        {withTop && isMine ? (
          <span
            className={`privacy-status ${set.isPublic ? "public" : "private"} ${withTop ? "overtop" : ""} `}
          >
            {set.isPublic ? "🌐 Публічний" : "🔒 Приватний"}
          </span>
        ) : withTop ? (
          <NavLink
            to={`/users/${set.userId}`}
            className={`author-wrapper ${withTop ? "overtop" : ""}`}
          >
            <div className="author-avatar-mini">
              {set.avatarUrl ? (
                <img src={set.avatarUrl} alt={set.userName} />
              ) : (
                <DefaultProfileImage />
              )}
            </div>
            <span className="author-name">{set.userName}</span>
          </NavLink>
        ) : null}
        {isMine && (
          <div className={`set-card-actions ${withTop ? "overtop" : ""} `}>
            <ActionsDropdown
              onEdit={() => setIsEditModalOpen(true)}
              onDelete={() => setDeletingSetId(set.id)}
              disabled={deleteMutation.isPending}
            />
          </div>
        )}
        <NavLink
          className="set-card"
          to={`${baseLink}?page=1&pageSize=10`}
          state={{ from: location.pathname }}
        >
          <h3
            className="set-card__title"
            style={!withTop ? { paddingRight: "1rem" } : {}}
          >
            {set.name}
            {set.isGenerated && <span>{"\u2728"}</span>}
          </h3>
          <div className="description-wrapper">
            <p className="set-card__description">{set.description}</p>
          </div>

          <div className="progress">
            <div className="progress__label">
              <span>Прогрес вивчення</span>
              <span>{set.progress}%</span>
            </div>
            <div className="progress__track">
              <div
                className="progress-fill"
                style={{ width: `${set.progress}%` }}
              ></div>
            </div>
          </div>

          <footer className="set-card__footer">
            <span className="flashcards-count">
              {set.flashcardsCount} {getCardsCountLabel(set.flashcardsCount)}
            </span>
            <span className="created-at">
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
