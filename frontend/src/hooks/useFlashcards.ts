import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";
import { usePaginationMeta } from "./usePaginationMeta";
import type { EntityId, Flashcard, PageSize } from "../types/models";

export interface UseFlashcardsOptions {
  keepPrevious?: boolean;
}

export function useFlashcards(
  setId: EntityId | undefined,
  page: number,
  pageSize: PageSize,
  flashcardsCount?: number,
  { keepPrevious = true }: UseFlashcardsOptions = {},
) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.flashcards.list(setId, page, pageSize),
    queryFn: () => {
      if (setId === undefined) {
        throw new Error("Missing setId");
      }
      return flashcardsApi.getBySet(setId, { page, pageSize });
    },
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    enabled: Boolean(
      setId && (flashcardsCount === undefined || flashcardsCount > 0),
    ),
  });

  const cards: Flashcard[] = data?.items ?? EMPTY_ARRAY;
  const pagination = usePaginationMeta(data, pageSize);

  return {
    cards,
    isLoading,
    isFetching,
    isError,
    refetch,
    pagination,
  };
}
