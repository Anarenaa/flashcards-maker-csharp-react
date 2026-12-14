import { Loader2, Lightbulb } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { flashcardsApi } from "../../../api/flashcardsApi";
import styles from "./FlashcardForm.module.scss";

export default function DefinitionHintButton({ control, setId, onHintLoaded }) {
  const termValue = useWatch({ control, name: "term" });

  const hintMutation = useMutation({
    mutationFn: (term) => flashcardsApi.getHint(setId, term),
    onSuccess: onHintLoaded,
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
