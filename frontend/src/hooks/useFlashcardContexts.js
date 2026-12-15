import { useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";

export function useFlashcardContexts({ setId, cardId, isOpen }) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.flashcards.contexts(setId, cardId),
    queryFn: () => flashcardsApi.getContexts(setId, cardId),
    enabled: Boolean(cardId) && isOpen,
  });

  const generateMutation = useMutation({
    mutationFn: () => flashcardsApi.generateContexts(setId, cardId),
    onSuccess: (newContexts) => {
      queryClient.setQueryData(
        queryKeys.flashcards.contexts(setId, cardId),
        newContexts,
      );
    },
  });

  const { mutate: generateContexts, isPending: isGenerating } =
    generateMutation;

  const deleteMutation = useMutation({
    mutationFn: (contextId) =>
      flashcardsApi.deleteContext(setId, cardId, contextId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.contexts(setId, cardId),
      });
    },
  });

  const hasTriedAutoGenerate = useRef(false);
  useEffect(() => {
    hasTriedAutoGenerate.current = false;
  }, [cardId, isOpen]);

  useEffect(() => {
    if (
      data &&
      data.length === 0 &&
      !hasTriedAutoGenerate.current &&
      !isGenerating
    ) {
      hasTriedAutoGenerate.current = true;
      generateContexts();
    }
  }, [data, isGenerating, generateContexts]);

  const contexts = data ? [...data].sort((a, b) => a.id - b.id) : [];

  return {
    contexts,
    isEmpty: contexts.length === 0,
    isBusy: isLoading || isGenerating,
    isDeleting: deleteMutation.isPending,
    deleteContext: deleteMutation.mutate,
  };
}
