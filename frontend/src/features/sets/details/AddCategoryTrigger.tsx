import { useState } from "react";
import Button from "../../../components/ui/Button";
import AddCategoryForm from "../forms/AddCategoryForm";
import type { EntityId } from "../../../types/models";
import styles from "./SetHeader.module.scss";

export interface AddCategoryTriggerProps {
  setId?: EntityId;
}

export default function AddCategoryTrigger({ setId }: AddCategoryTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        className={styles.addBtn}
        onClick={() => setIsOpen(true)}
      >
        + Категорія
      </Button>
      {isOpen && (
        <AddCategoryForm
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          setId={setId}
        />
      )}
    </>
  );
}
