import { useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";
import { useFlashcards } from "./useFlashcards";
import { useUrlPagination } from "./useUrlPagination";
import { scrollToTop } from "../utils/scrollToTop";

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20, 25, "all"];

export function useSetDetails(endpoint, setId) {
  const { page, pageSize, setPaginationParams } = useUrlPagination();

  const {
    data: setInfo,
    isLoading: isSetInfoLoading,
    isError: isSetInfoError,
    refetch: refetchSetInfo,
  } = useQuery({
    queryKey: queryKeys.sets.detail(endpoint, setId),
    queryFn: () => setsApi.getDetails(endpoint, setId),
  });

  const {
    cards,
    isLoading: isCardsLoading,
    isFetching,
    isError: isCardsError,
    refetch: refetchCards,
    pagination,
  } = useFlashcards(setId, page, pageSize, setInfo?.flashcardsCount, {
    keepPrevious: true,
  });

  const changePageSize = useCallback(
    (value) => {
      setPaginationParams(1, value);
    },
    [setPaginationParams],
  );

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scrollToTop();
  }, [page]);

  const handlePageChange = useCallback(
    (target) => {
      document.activeElement?.blur();
      if (typeof target === "number") {
        setPaginationParams(target, pageSize);
        return;
      }
      if (target === "prev" && pagination.hasPrev) {
        setPaginationParams(page - 1, pageSize);
      } else if (target === "next" && pagination.hasNext) {
        setPaginationParams(page + 1, pageSize);
      }
    },
    [
      page,
      pageSize,
      pagination.hasPrev,
      pagination.hasNext,
      setPaginationParams,
    ],
  );

  const refetch = useCallback(() => {
    if (isSetInfoError) refetchSetInfo();
    if (isCardsError) refetchCards();
    if (!isSetInfoError && !isCardsError) {
      refetchSetInfo();
      refetchCards();
    }
  }, [isSetInfoError, isCardsError, refetchSetInfo, refetchCards]);

  return {
    setInfo,
    isSetInfoLoading,
    cards,
    isLoading: isCardsLoading || isSetInfoLoading,
    isFetching,
    isError: isSetInfoError || isCardsError,
    refetch,
    pagination,
    pageSize,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    changePageSize,
    handlePageChange,
    page,
  };
}
