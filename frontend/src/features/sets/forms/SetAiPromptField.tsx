import { useWatch } from "react-hook-form";
import FormField from "../../../components/ui/FormField";
import { useSetFormContext } from "../../../hooks/useSetForm";

export default function SetAiPromptField() {
  const {
    control,
    register,
    formState: { errors },
  } = useSetFormContext();
  const currentSetType = useWatch({ control, name: "type" });

  return (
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
  );
}
