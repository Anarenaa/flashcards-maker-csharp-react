import { Modal } from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import FormField from "../../../components/ui/FormField";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
import { useSetForm } from "../../../hooks/useSetForm";
import SetLanguageFields from "./SetLanguageFields";
import SetAiControls from "./SetAiControls";
import GeneratedCardsPreview from "./GeneratedCardsPreview";
import styles from "./SetForm.module.scss";

export default function SetForm({
  isOpen,
  onClose,
  initialData,
  isTheOnlyUserMode,
}) {
  const {
    types,
    register,
    errors,
    currentSetType,
    isPending,
    isAiEnabled,
    setIsAiEnabled,
    isFileActive,
    fileName,
    isLimitActive,
    cardsCount,
    generatedCards,
    handleToggleFileActive,
    handleFileSelect,
    handleToggleLimitActive,
    handleCardsCountChange,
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
              currentSetType={currentSetType}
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
              <FormField id="set-promt-input" error={errors.prompt?.message}>
                <FormField.Label required>Промт для генерації</FormField.Label>
                <FormField.Control>
                  <textarea
                    {...register("prompt")}
                    placeholder={
                      Number(currentSetType) === 0
                        ? "Наприклад: Корисні розмовні фрази для замовлення їжі в ресторані, рівня B1"
                        : "Наприклад: Основні поняття та терміни з біології про клітинне дихання"
                    }
                  />
                </FormField.Control>
                <FormField.Error />
              </FormField>

              <SetAiControls
                isFileActive={isFileActive}
                fileName={fileName}
                isLimitActive={isLimitActive}
                cardsCount={cardsCount}
                register={register}
                onToggleFileActive={handleToggleFileActive}
                onFileSelect={handleFileSelect}
                onToggleLimitActive={handleToggleLimitActive}
                onCardsCountChange={handleCardsCountChange}
              />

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
