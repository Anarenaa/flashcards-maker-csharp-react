import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  EntityId,
  Flashcard,
  FlashcardContext,
} from "../../../types/models";
import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/FormField";
import { handleServerErrors } from "../../../utils/formHandlers";
import { flashcardsApi } from "../../../api/flashcardsApi";
import { queryKeys } from "../../../api/queryKeys";
import styles from "./FlashcardContextForm.module.scss";

const contextSchema = z.object({
  sentence: z
    .string()
    .trim()
    .min(1, "Введіть приклад речення")
    .max(100, "Занадто багато символів"),
  translation: z
    .string()
    .trim()
    .min(1, "Переклад речення обов'язковий")
    .max(100, "Занадто багато символів"),
});

type ContextFormValues = z.infer<typeof contextSchema>;

export interface FlashcardContextFormProps {
  isOpen: boolean;
  onClose: () => void;
  card: Flashcard;
  initialData?: FlashcardContext;
}

export default function FlashcardContextForm({
  isOpen,
  onClose,
  card,
  initialData,
}: FlashcardContextFormProps) {
  const { id: setId } = useParams<{ id: string }>();
  const resolvedSetId = setId ?? "";
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContextFormValues>({
    resolver: zodResolver(contextSchema),
    values: initialData
      ? {
          sentence: initialData.sentence,
          translation: initialData.translation ?? "",
        }
      : { sentence: "", translation: "" },
  });

  const createMutation = useMutation({
    mutationFn: (formData: ContextFormValues) =>
      flashcardsApi.createContext(resolvedSetId, card.id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.contexts(resolvedSetId, card.id),
      });
      reset();
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      formData,
    }: {
      id: EntityId;
      formData: ContextFormValues;
    }) => flashcardsApi.updateContext(resolvedSetId, card.id, id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.contexts(resolvedSetId, card.id),
      });
      reset();
      onClose();
    },
  });

  const onSubmit = async (data: ContextFormValues) => {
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
          {initialData ? "Редагувати" : "Додати контекст"}
        </h2>
      </Modal.Header>
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
        <FormField id="context-sentence" error={errors.sentence?.message}>
          <FormField.Label>Речення</FormField.Label>
          <FormField.Control>
            <input
              {...register("sentence")}
              type="text"
              data-autofocus
              placeholder={`Введіть речення зі словом "${card.term}"`}
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <FormField id="context-translation" error={errors.translation?.message}>
          <FormField.Label>Переклад</FormField.Label>
          <FormField.Control>
            <input
              {...register("translation")}
              type="text"
              placeholder="Введіть переклад"
            />
          </FormField.Control>
          <FormField.Error />
        </FormField>

        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Збереження..." : "Зберегти"}
        </Button>
      </form>
    </Modal>
  );
}
