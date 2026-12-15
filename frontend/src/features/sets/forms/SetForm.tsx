import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/FormField";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
import { useSetForm } from "../../../hooks/useSetForm";
import type { FlashcardSet } from "../../../types/models";
import SetLanguageFields from "./SetLanguageFields";
import SetAiPromptField from "./SetAiPromptField";
import SetAiControls from "./SetAiControls";
import GeneratedCardsPreview from "./GeneratedCardsPreview";
import styles from "./SetForm.module.scss";

export interface SetFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: FlashcardSet | null;
  isTheOnlyUserMode?: boolean;
}

export default function SetForm({
  isOpen,
  onClose,
  initialData,
  isTheOnlyUserMode,
}: SetFormProps) {
  const {
    types,
    control,
    register,
    setValue,
    errors,
    isPending,
    isAiEnabled,
    setIsAiEnabled,
    generatedCards,
    handleSwapLanguages,
    removeGeneratedCard,
    submitForm,
  } = useSetForm({ initialData, onClose });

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

        <form onSubmit={submitForm}>
          {(!generatedCards || isAiEnabled) && (
            <SetLanguageFields
              types={types}
              control={control}
              register={register}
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
              <SetAiPromptField
                control={control}
                register={register}
                error={errors.prompt?.message}
              />

              <SetAiControls setValue={setValue} />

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
      </div>
    </Modal>
  );
}
