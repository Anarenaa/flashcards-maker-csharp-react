import { useState } from "react";
import Button from "../../../components/ui/Button";
import AddCategoryForm from "../forms/AddCategoryForm";
import { useSetDetailsContext } from "./setDetailsContext";
import styles from "./SetHeader.module.scss";

export default function AddCategoryTrigger() {
  const { setId } = useSetDetailsContext();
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
