import { ArrowLeftRight } from "lucide-react";
import { useWatch } from "react-hook-form";
import { LANGUAGES } from "../../../constants/languages";
import FormField from "../../../components/ui/FormField";
import Select from "../../../components/ui/Select";
import { useSetFormContext } from "../../../hooks/useSetForm";
import type { SetTypeOption } from "../../../types/models";
import styles from "./SetForm.module.scss";

export interface SetLanguageFieldsProps {
  types: SetTypeOption[];
  onSwapLanguages: () => void;
}

export default function SetLanguageFields({
  types,
  onSwapLanguages,
}: SetLanguageFieldsProps) {
  const { control, register } = useSetFormContext();
  const currentSetType = useWatch({ control, name: "type" });
  const isLanguageType = Number(currentSetType) === 0;

  return (
    <>
      <FormField id="set-type-select">
        <FormField.Label required>Що вивчаємо</FormField.Label>
        <FormField.Control>
          <Select {...register("type", { valueAsNumber: true })}>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </FormField.Control>
      </FormField>

      <div className={styles.languages}>
        {isLanguageType && (
          <>
            <FormField id="from-lang-select">
              <FormField.Label required>Мова термінів</FormField.Label>
              <FormField.Control>
                <Select {...register("fromLang")}>
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </Select>
              </FormField.Control>
            </FormField>
            <button
              type="button"
              className={styles.swapBtn}
              onClick={onSwapLanguages}
              title="Поміняти мови місцями"
              aria-label="Поміняти мови місцями"
            >
              <ArrowLeftRight size={18} aria-hidden="true" />
            </button>
          </>
        )}

        <FormField id="to-lang-select">
          <FormField.Label required>
            {isLanguageType ? "Мова означень" : "Мова сету"}
          </FormField.Label>
          <FormField.Control>
            <Select {...register("toLang")}>
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </Select>
          </FormField.Control>
        </FormField>
      </div>
    </>
  );
}
