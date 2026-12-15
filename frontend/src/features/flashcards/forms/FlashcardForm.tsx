import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/FormField";
import z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { EntityId, Flashcard, PageSize } from "../../../types/models";
import { handleServerErrors } from "../../../utils/formHandlers";
import { flashcardsApi } from "../../../api/flashcardsApi";
import { queryKeys } from "../../../api/queryKeys";
import DefinitionHintButton from "./DefinitionHintButton";
import styles from "./FlashcardForm.module.scss";

const flashcardSchema = z.object({
  term: z.string().min(1, "Введіть термін").max(100, "Забагато символів"),
  definition: z
    .string()
    .min(1, "Введіть визначення")
    .max(500, "Забагато символів"),
});

type FlashcardFormValues = z.infer<typeof flashcardSchema>;

export interface FlashcardFormProps {
  isOpen: boolean;
  onClose: () => void;
  setId: EntityId;
  totalItems?: number;
  pageSize?: PageSize;
  handlePageChange?: (page: number) => void;
  initialData?: Flashcard;
}

export default function FlashcardForm({
  isOpen,
  onClose,
  setId,
  totalItems,
  pageSize,
  handlePageChange,
  initialData,
}: FlashcardFormProps) {
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FlashcardFormValues>({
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

  const createMutation = useMutation({
    mutationFn: (formData: FlashcardFormValues) =>
      flashcardsApi.create(setId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.bySet(setId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.details() });
      reset();
      onClose();

      if (handlePageChange && typeof pageSize === "number" && pageSize > 0) {
        const lastPage = Math.ceil(((totalItems ?? 0) + 1) / pageSize);
        handlePageChange(lastPage);
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      formData,
    }: {
      id: EntityId;
      formData: FlashcardFormValues;
    }) => flashcardsApi.update(setId, id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.flashcards.all });
      reset();
      onClose();
    },
  });

  const onSubmit = async (data: FlashcardFormValues) => {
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
            <DefinitionHintButton
              control={control}
              setId={setId}
              onHintLoaded={(hintText) => setValue("definition", hintText)}
            />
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
