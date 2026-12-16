import { useState } from "react";
import Button from "../../../components/ui/Button";
import FlashcardForm from "../../flashcards/forms/FlashcardForm";
import { useSetDetailsContext } from "./setDetailsContext";
import type { PageSize } from "../../../types/models";
import type { PageChangeTarget } from "../../../hooks/useSetDetails";
import styles from "./SetHeader.module.scss";

export interface AddFlashcardTriggerProps {
  totalItems: number;
  pageSize: PageSize;
  onPageChange: (target: PageChangeTarget) => void;
}

export default function AddFlashcardTrigger({
  totalItems,
  pageSize,
  onPageChange,
}: AddFlashcardTriggerProps) {
  const { setId } = useSetDetailsContext();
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
