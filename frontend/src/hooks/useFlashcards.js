import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";
import { usePaginationMeta } from "./usePaginationMeta";

export function useFlashcards(
  setId,
  page,
  pageSize,
  flashcardsCount,
  { keepPrevious = true } = {},
) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.flashcards.list(setId, page, pageSize),
    queryFn: () => flashcardsApi.getBySet(setId, { page, pageSize }),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    enabled: Boolean(
      setId && (flashcardsCount === undefined || flashcardsCount > 0),
    ),
  });

  const cards = data?.items ?? EMPTY_ARRAY;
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
