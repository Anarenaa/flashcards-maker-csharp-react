import { useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";
import type { EntityId, FlashcardContext } from "../types/models";

export interface UseFlashcardContextsParams {
  setId: EntityId;
  cardId: EntityId | null | undefined;
  isOpen: boolean;
}

export function useFlashcardContexts({
  setId,
  cardId,
  isOpen,
}: UseFlashcardContextsParams) {
  const queryClient = useQueryClient();
  const normalizedCardId = cardId ?? undefined;

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.flashcards.contexts(setId, normalizedCardId),
    queryFn: (): Promise<FlashcardContext[]> => {
      if (normalizedCardId === undefined) return Promise.resolve([]);
      return flashcardsApi.getContexts(setId, normalizedCardId);
    },
    enabled: Boolean(cardId) && isOpen,
  });

  const generateMutation = useMutation({
    mutationFn: (): Promise<FlashcardContext[]> => {
      if (normalizedCardId === undefined) return Promise.resolve([]);
      return flashcardsApi.generateContexts(setId, normalizedCardId);
    },
    onSuccess: (newContexts) => {
      queryClient.setQueryData(
        queryKeys.flashcards.contexts(setId, normalizedCardId),
        newContexts,
      );
    },
  });

  const { mutate: generateContexts, isPending: isGenerating } =
    generateMutation;

  const deleteMutation = useMutation({
    mutationFn: async (contextId: EntityId): Promise<void> => {
      if (normalizedCardId === undefined) return;
      await flashcardsApi.deleteContext(setId, normalizedCardId, contextId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.flashcards.contexts(setId, normalizedCardId),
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

  const contexts: FlashcardContext[] = data
    ? [...data].sort((a, b) => a.id - b.id)
    : [];

  return {
    contexts,
    isEmpty: contexts.length === 0,
    isBusy: isLoading || isGenerating,
    isDeleting: deleteMutation.isPending,
    deleteContext: deleteMutation.mutate,
  };
}
