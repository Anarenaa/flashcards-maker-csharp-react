import { useState } from "react";
import Button from "../../../components/ui/Button";
import FlashcardForm from "../../flashcards/forms/FlashcardForm";
import styles from "./SetHeader.module.scss";

export default function AddFlashcardTrigger({
  setId,
  totalItems,
  pageSize,
  onPageChange,
}) {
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
          setId={setId}
          totalItems={totalItems}
          pageSize={pageSize}
          handlePageChange={onPageChange}
        />
      )}
    </>
  );
}
