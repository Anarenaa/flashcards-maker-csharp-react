import { Loader2, Lightbulb } from "lucide-react";
import { Modal } from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import z from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { handleServerErrors } from "../../../utils/formHandlers.js";
import { flashcardsApi } from "../../../api/flashcardsApi";
import { queryKeys } from "../../../api/queryKeys";
import styles from "./FlashcardForm.module.scss";

const flashcardSchema = z.object({
  term: z.string().min(1, "Введіть термін").max(100, "Забагато символів"),
  definition: z
    .string()
    .min(1, "Введіть визначення")
    .max(500, "Забагато символів"),
});

export default function FlashcardForm({
  isOpen,
  onClose,
  setId,
  totalItems,
  pageSize,
  handlePageChange,
  initialData,
}) {
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(flashcardSchema),
    values: initialData
      ? {
          term: initialData.term,
          definition: initialData.definition,
        }
      : {
          term: "",
          definition: "",
        },
  });
  const termValue = useWatch({ control, name: "term" });

  const createMutation = useMutation({
    mutationFn: (formData) => flashcardsApi.create(setId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.bySet(setId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.details() });
      reset();
      onClose();

      const lastPage = Math.ceil(((totalItems ?? 0) + 1) / pageSize);
      handlePageChange(lastPage);
    },
  });

  const hintMutation = useMutation({
    mutationFn: (term) => flashcardsApi.getHint(setId, term),
    onSuccess: (hintText) => {
      setValue("definition", hintText);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }) => flashcardsApi.update(setId, id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.flashcards.all });
      reset();
      onClose();
    },
  });

  const onSubmit = async (data) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          formData: data,
        });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (error) {
      handleServerErrors(error, setError);
    }
  };

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true} size="sm">
      <Modal.Header>
        <h2 className={styles.title}>
          {initialData ? "Редагування картки" : "Нова картка"}
        </h2>
      </Modal.Header>

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField id="term-input" error={errors.term?.message}>
          <FormField.Label>Термін</FormField.Label>
          <FormField.Control>
            <input type="text" data-autofocus {...register("term")} />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <FormField id="definition-input" error={errors.definition?.message}>
          <FormField.Label>Визначення</FormField.Label>
          <div className={styles.definitionContainer}>
            <FormField.Control>
              <textarea {...register("definition")} />
            </FormField.Control>
            <button
              type="button"
              className={`${styles.hintButton} icon`}
              title="Підказка"
              aria-label="Згенерувати підказку визначення"
              onClick={() => hintMutation.mutate(termValue)}
              disabled={
                !termValue || termValue.trim() === "" || hintMutation.isPending
              }
            >
              {hintMutation.isPending ? (
                <Loader2
                  size={20}
                  className="spinner-icon"
                  aria-hidden="true"
                />
              ) : (
                <Lightbulb size={20} aria-hidden="true" />
              )}
            </button>
          </div>
          <FormField.Error />
        </FormField>

        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Збереження..." : "Зберегти"}
        </Button>
      </form>
    </Modal>
  );
}
