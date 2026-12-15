import { useWatch } from "react-hook-form";
import FormField from "../../../components/ui/FormField";

export default function SetAiPromptField({ control, register, error }) {
  const currentSetType = useWatch({ control, name: "type" });

  return (
    <FormField id="set-promt-input" error={error}>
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
  );
}
