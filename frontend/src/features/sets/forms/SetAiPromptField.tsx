import { useWatch, type Control, type UseFormRegister } from "react-hook-form";
import FormField from "../../../components/ui/FormField";
import type { SetFormValues } from "../../../hooks/useSetForm";

export interface SetAiPromptFieldProps {
  control: Control<SetFormValues>;
  register: UseFormRegister<SetFormValues>;
  error?: string;
}

export default function SetAiPromptField({
  control,
  register,
  error,
}: SetAiPromptFieldProps) {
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
