import { FormProvider } from "react-hook-form";
import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/FormField";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
import { useSetForm } from "../../../hooks/useSetForm";
import { useAppStore } from "../../../stores/useAppStore";
import type { FlashcardSet } from "../../../types/models";
import SetLanguageFields from "./SetLanguageFields";
import SetAiPromptField from "./SetAiPromptField";
import AiFileControl from "./AiFileControl";
import AiLimitControl from "./AiLimitControl";
import GeneratedCardsPreview from "./GeneratedCardsPreview";
import styles from "./SetForm.module.scss";

export interface SetFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: FlashcardSet | null;
}

export default function SetForm({
  isOpen,
  onClose,
  initialData,
}: SetFormProps) {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const {
    types,
    methods,
    isPending,
    isAiEnabled,
    setIsAiEnabled,
    generatedCards,
    handleSwapLanguages,
    removeGeneratedCard,
    submitForm,
  } = useSetForm({ initialData, onClose });

  const {
    register,
    formState: { errors },
  } = methods;

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true} size="sm">
      <div className={styles.setForm}>
        <Modal.Header>
          <h2 className={styles.title}>
            {initialData ? "Редагування сету" : "Новий сет"}
          </h2>
          {!initialData && (
            <ToggleSwitch
              id="ai-checkbox-input"
              className={styles.aiSwitch}
              checked={isAiEnabled}
              onChange={(e) => setIsAiEnabled(e.target.checked)}
              label="ШІ"
              labelPosition="right"
            />
          )}
        </Modal.Header>

        <FormProvider {...methods}>
          <form onSubmit={submitForm}>
            {(!generatedCards || isAiEnabled) && (
              <SetLanguageFields
                types={types}
                onSwapLanguages={handleSwapLanguages}
              />
            )}

            {!isAiEnabled && (
              <>
                <FormField id="set-name-input" error={errors.name?.message}>
                  <FormField.Label required>Назва сету</FormField.Label>
                  <FormField.Control>
                    <input type="text" data-autofocus {...register("name")} />
                  </FormField.Control>
                  <FormField.Error />
                </FormField>

                <FormField
                  id="set-description-input"
                  error={errors.description?.message}
                >
                  <FormField.Label>Опис сету</FormField.Label>
                  <FormField.Control>
                    <textarea {...register("description")} />
                  </FormField.Control>
                  <FormField.Error />
                </FormField>

                <GeneratedCardsPreview
                  cards={generatedCards}
                  onRemove={removeGeneratedCard}
                />

                {!isTheOnlyUserMode && (
                  <ToggleSwitch
                    id="is-public-checkbox-input"
                    className={styles.isPublicSwitch}
                    registerProps={register("isPublic")}
                    label="Публічний"
                    labelPosition="left"
                  />
                )}

                <Button type="submit" variant="primary" disabled={isPending}>
                  {isPending ? "Збереження..." : "Зберегти"}
                </Button>
              </>
            )}

            {isAiEnabled && (
              <>
                <SetAiPromptField />

                <div className={styles.aiControls}>
                  <AiFileControl />
                  <AiLimitControl />
                </div>

                <Button
                  type="submit"
                  variant="gradient"
                  className={styles.generateButton}
                  disabled={isPending}
                >
                  {isPending ? "Генерація..." : "Згенерувати"}
                </Button>
              </>
            )}
          </form>
        </FormProvider>
      </div>
    </Modal>
  );
}
