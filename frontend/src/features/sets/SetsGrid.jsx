import React from "react";
import { FolderSearch } from "lucide-react";
import SetCard from "./SetCard";
import Loader from "../../components/ui/Loader";
import "./SetsGrid.scss";

function SetsGrid({
  sets,
  withTop = true,
  isLoading,
  isFetching = false,
  isMine = false,
  loadingText = "Шукаємо сети...",
  emptyText = "Упс! Сетів із такими параметрами не знайдено",
  extraCard = null,
}) {
  if (isLoading) {
    return (
      <div className="sets-grid">
        <div className="grid-status-message">
          <Loader loadingText={loadingText} />
        </div>
      </div>
    );
  }

  const isEmpty = !sets || sets.length === 0;

  return (
    <div className={`sets-grid ${isFetching ? "sets-grid--fetching" : ""}`}>
      {extraCard}
      {isEmpty
        ? emptyText && (
            <div className="grid-status-message empty-state">
              <FolderSearch className="empty-icon" size={48} />
              <p>{emptyText}</p>
            </div>
          )
        : sets.map((set) => (
            <SetCard key={set.id} set={set} isMine={isMine} withTop={withTop} />
          ))}
    </div>
  );
}

export default React.memo(SetsGrid);
