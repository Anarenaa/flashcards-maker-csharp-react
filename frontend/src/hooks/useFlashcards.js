import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";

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

  const cards = data?.items ?? [];
  const pagination = {
    currentPage: data?.currentPage ?? 1,
    pageSize,
    totalItems: data?.totalItems ?? 0,
    startItem: data?.startItem ?? 0,
    endItem: data?.endItem ?? 0,
    hasPrev: data?.hasPreviousPage ?? false,
    hasNext: data?.hasNextPage ?? false,
  };

  return {
    cards,
    isLoading,
    isFetching,
    isError,
    refetch,
    pagination,
  };
}
