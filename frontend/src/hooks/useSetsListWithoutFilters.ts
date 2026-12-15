import { useState, useCallback, useRef, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";
import { scrollToTop } from "../utils/scrollToTop";
import { usePaginationMeta } from "./usePaginationMeta";
import type { FlashcardSet } from "../types/models";

export type PageDirection = "prev" | "next";

export function useSetsListWithoutFilters(endpoint: string, pageSize = 20) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.sets.paginated(endpoint, page),
    queryFn: ({ signal }) =>
      setsApi.getList(endpoint, { page, perPage: pageSize }, signal),
    placeholderData: keepPreviousData,
  });

  const sets: FlashcardSet[] = data?.items ?? EMPTY_ARRAY;
  const pagination = usePaginationMeta(data, pageSize);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scrollToTop();
  }, [page]);

  const handlePageChange = useCallback(
    (direction: PageDirection): void => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setPage((prevPage) => {
        if (direction === "prev" && pagination.hasPrev) return prevPage - 1;
        if (direction === "next" && pagination.hasNext) return prevPage + 1;
        return prevPage;
      });
    },
    [pagination.hasPrev, pagination.hasNext],
  );

  return {
    sets,
    isLoading,
    isFetching,
    isError,
    refetch,
    pagination,
    handlePageChange,
  };
}
