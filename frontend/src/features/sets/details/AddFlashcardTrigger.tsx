import { useState } from "react";
import Button from "../../../components/ui/Button";
import FlashcardForm from "../../flashcards/forms/FlashcardForm";
import type { EntityId, PageSize } from "../../../types/models";
import type { PageChangeTarget } from "../../../hooks/useSetDetails";
import styles from "./SetHeader.module.scss";

export interface AddFlashcardTriggerProps {
  setId?: EntityId;
  totalItems: number;
  pageSize: PageSize;
  onPageChange: (target: PageChangeTarget) => void;
}

export default function AddFlashcardTrigger({
  setId,
  totalItems,
  pageSize,
  onPageChange,
}: AddFlashcardTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        className={styles.addBtn}
        onClick={() => setIsOpen(true)}
      >
        + Картка
      </Button>
      {isOpen && (
        <FlashcardForm
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          setId={setId ?? ""}
          totalItems={totalItems}
          pageSize={pageSize}
          handlePageChange={onPageChange}
        />
      )}
    </>
  );
}
