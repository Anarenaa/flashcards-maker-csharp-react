import { ArrowRight, Check, Plus, X } from "lucide-react";
import { Modal } from "../../../components/ui/Modal";
import { LANGUAGES } from "../../../constants/languages";
import { useSetForm } from "../../../hooks/useSetForm";
import Stepper from "../../../components/ui/Stepper";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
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
    removeGeneratedCard,
    submitForm,
  } = useSetForm({ initialData, onClose });

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true} size="sm">
      <div className={styles.setForm}>
        <div className="top-panel">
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
        </div>
        <form onSubmit={submitForm}>
          {(!generatedCards || isAiEnabled) && (
            <div className="form-field">
              <label htmlFor="set-type-select">
                Що вивчаємо <span className={styles.require}>*</span>
              </label>
              <select
                id="set-type-select"
                className={styles.sortSelect}
                {...register("type", { valueAsNumber: true })}
              >
                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(!generatedCards || isAiEnabled) && (
            <div className={styles.languages}>
              {Number(currentSetType) === 0 && (
                <>
                  <div className="form-field">
                    <label htmlFor="from-lang-select">
                      Мова термінів <span className={styles.require}>*</span>
                    </label>
                    <select
                      id="from-lang-select"
                      className={styles.sortSelect}
                      {...register("fromLang")}
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <ArrowRight size={20} className={styles.arrowIcon} />
                </>
              )}
              <div className="form-field">
                <label htmlFor="to-lang-select">
                  {Number(currentSetType) === 0
                    ? "Мова означень"
                    : "Мова сету "}
                  <span className={styles.require}>*</span>
                </label>
                <select
                  id="to-lang-select"
                  className={styles.sortSelect}
                  {...register("toLang")}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {!isAiEnabled && (
            <div className="form-field">
              <label htmlFor="set-name-input">
                Назва сету <span className={styles.require}>*</span>
              </label>
              <input
                type="text"
                id="set-name-input"
                {...register("name")}
                className={errors.name ? "error-input" : ""}
              />
              {errors.name && (
                <span className="text-danger">{errors.name.message}</span>
              )}
            </div>
          )}
          {!isAiEnabled && (
            <div className="form-field">
              <label htmlFor="set-description-input">Опис сету</label>
              <textarea
                id="set-description-input"
                {...register("description")}
                className={errors.description ? "error-input" : ""}
              ></textarea>
              {errors.description && (
                <span className="text-danger">
                  {errors.description.message}
                </span>
              )}
            </div>
          )}

          {!isAiEnabled && generatedCards && generatedCards.length > 0 && (
            <div className={styles.generatedCards}>
              {generatedCards.map((card, i) => (
                <div
                  key={`${card.term}-${card.definition}-${i}`}
                  className={styles.generatedCard}
                >
                  <div>
                    <span className={styles.generatedCardTerm}>
                      {card.term}{" "}
                    </span>
                    <span className={styles.generatedCardDescription}>
                      - {card.definition}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.generatedCardRemoveBtn}
                    onClick={() => removeGeneratedCard(i)}
                  >
                    <X className="icon" size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {isAiEnabled && (
            <div className="form-field">
              <label htmlFor="set-promt-input">
                Промт для генерації <span className={styles.require}>*</span>
              </label>
              <textarea
                id="set-promt-input"
                {...register("prompt")}
                className={errors.prompt ? "error-input" : ""}
                placeholder={
                  Number(currentSetType) === 0
                    ? "Наприклад: Корисні розмовні фрази для замовлення їжі в ресторані, рівня B1"
                    : "Наприклад: Основні поняття та терміни з біології про клітинне дихання"
                }
              ></textarea>
              {errors.prompt && (
                <span className="text-danger">{errors.prompt.message}</span>
              )}
            </div>
          )}
          {!isAiEnabled && !isTheOnlyUserMode && (
            <ToggleSwitch
              id="is-public-checkbox-input"
              className={styles.isPublicSwitch}
              registerProps={register("isPublic")}
              label="Публічний"
              labelPosition="left"
            />
          )}
          {isAiEnabled && (
            <div className={styles.aiControls}>
              <div className={styles.controlRow}>
                <label className={styles.customCheckbox}>
                  <input
                    type="checkbox"
                    checked={isFileActive}
                    onChange={(e) => handleToggleFileActive(e.target.checked)}
                  />
                  <Check className={styles.checkmark} size={18} />
                </label>

                <label
                  className={`${styles.fileBtn} ${!isFileActive ? styles.disabled : ""}`}
                >
                  <Plus size={20} />
                  <input
                    type="file"
                    disabled={!isFileActive}
                    accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.docx,.doc,"
                    {...register("file")}
                    onChange={(e) => handleFileSelect(e.target.files[0])}
                  />
                  <span className={!isFileActive ? styles.disabled : ""}>
                    <span className={styles.fileName}>{fileName}</span>
                  </span>
                </label>
              </div>

              <div className={styles.controlRow}>
                <label className={styles.customCheckbox}>
                  <input
                    type="checkbox"
                    checked={isLimitActive}
                    onChange={(e) => handleToggleLimitActive(e.target.checked)}
                  />
                  <Check className={styles.checkmark} size={18} />
                </label>

                <div className={!isLimitActive ? styles.disabled : ""}>
                  <Stepper
                    value={cardsCount}
                    onChange={handleCardsCountChange}
                  />
                </div>
              </div>
            </div>
          )}

          {!isAiEnabled && (
            <button
              type="submit"
              className="primary-button"
              disabled={isPending}
            >
              {isPending ? "Збереження..." : "Зберегти"}
            </button>
          )}
          {isAiEnabled && (
            <button
              type="submit"
              className={`gradient-button ${styles.generateButton}`}
              disabled={isPending}
            >
              {isPending ? "Генерація..." : "Згенерувати"}
            </button>
          )}
        </form>
      </div>
    </Modal>
  );
}
