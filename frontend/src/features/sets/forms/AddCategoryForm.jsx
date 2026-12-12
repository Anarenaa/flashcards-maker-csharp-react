import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCategories } from "../../../hooks/useCategories";
import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";
import toast from "react-hot-toast";
import { setsApi } from "../../../api/setsApi";
import { queryKeys } from "../../../api/queryKeys";
import styles from "./AddCategoryForm.module.scss";

export default function AddCategoryForm({ isOpen, onClose, setId }) {
  const categories = useCategories();
  const queryClient = useQueryClient();

  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const saveMutation = useMutation({
    mutationFn: (categoryId) => setsApi.addCategory(setId, categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.details() });
      toast.success("Категорію успішно додано");
      onClose();
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCategoryId) return;
    saveMutation.mutate(selectedCategoryId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={true}
      isCentered={true}
      size="sm"
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <Select
          name="category"
          aria-label="Оберіть категорію"
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
        >
          <option value="" disabled>
            Оберіть категорію
          </option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>
        <Button
          type="submit"
          variant="primary"
          disabled={!selectedCategoryId || saveMutation.isPending}
        >
          {saveMutation.isPending ? "Збереження..." : "Зберегти"}
        </Button>
      </form>
    </Modal>
  );
}
