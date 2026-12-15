import { useState, useCallback, useRef, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";
import { useSetTypes } from "./useSetTypes";
import { useCategories } from "./useCategories";
import { usePaginationMeta } from "./usePaginationMeta";
import { scrollToTop } from "../utils/scrollToTop";

export function useSetsListWithFilters(endpoint, isInfinity = false) {
  const [filters, setFilters] = useState({
    searchText: "",
    categoryId: "",
    setType: "",
    fromLangCode: "",
    progress: "",
  });

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const categories = useCategories();
  const types = useSetTypes();

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.sets.list(endpoint, filters, page),
    queryFn: ({ signal }) =>
      setsApi.getList(
        endpoint,
        {
          page,
          perPage: pageSize,
          searchText: filters.searchText || null,
          categoryId: filters.categoryId || null,
          setType: filters.setType || null,
          fromLangCode: filters.fromLangCode || null,
          progress: filters.progress || null,
        },
        signal,
      ),
    placeholderData: keepPreviousData,
    staleTime: isInfinity ? Infinity : undefined,
  });

  const sets = data?.items ?? EMPTY_ARRAY;
  const pagination = usePaginationMeta(data, pageSize);

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  }, []);

  const submitSearch = useCallback(
    (nextText) => {
      if (filters.searchText === nextText) return;
      setFilters((prev) => ({ ...prev, searchText: nextText }));
      setPage(1);
    },
    [filters.searchText],
  );

  const clearSearch = useCallback(() => {
    if (filters.searchText !== "") {
      setFilters((prev) => ({ ...prev, searchText: "" }));
      setPage(1);
    }
  }, [filters.searchText]);

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      categoryId: "",
      setType: "",
      fromLangCode: "",
    }));
    setPage(1);
  }, []);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scrollToTop();
  }, [page]);

  const handlePageChange = useCallback(
    (direction) => {
      document.activeElement?.blur();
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
    categories,
    types,
    filters,
    pagination,
    updateFilters,
    submitSearch,
    clearSearch,
    resetFilters,
    handlePageChange,
  };
}
