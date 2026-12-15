import { Loader2, Lightbulb } from "lucide-react";
import { useWatch, type Control } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import type { EntityId } from "../../../types/models";
import { flashcardsApi } from "../../../api/flashcardsApi";
import styles from "./FlashcardForm.module.scss";

export interface DefinitionHintButtonProps {
  control: Control<{ term: string; definition: string }>;
  setId: EntityId;
  onHintLoaded: (hintText: string) => void;
}

export default function DefinitionHintButton({
  control,
  setId,
  onHintLoaded,
}: DefinitionHintButtonProps) {
  const termValue = useWatch({ control, name: "term" });

  const hintMutation = useMutation({
    mutationFn: (term: string) => flashcardsApi.getHint(setId, term),
    onSuccess: (hint) => {
      const hintText =
        typeof hint === "string" ? hint : (hint.definition ?? "");
      onHintLoaded(hintText);
    },
  });

  const isDisabled =
    !termValue || termValue.trim() === "" || hintMutation.isPending;

  return (
    <button
      type="button"
      className={`${styles.hintButton} icon`}
      title="Підказка"
      aria-label="Згенерувати підказку визначення"
      onClick={() => hintMutation.mutate(termValue)}
      disabled={isDisabled}
    >
      {hintMutation.isPending ? (
        <Loader2 size={20} className="spinner-icon" aria-hidden="true" />
      ) : (
        <Lightbulb size={20} aria-hidden="true" />
      )}
    </button>
  );
}
