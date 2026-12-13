import { useState, useCallback, useRef, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";
import { useSetTypes } from "./useSetTypes";
import { useCategories } from "./useCategories";
import { scrollToTop } from "../utils/scrollToTop";

export function useSetsListWithFilters(endpoint, isInfinity = false) {
  const [filters, setFilters] = useState({
    searchText: "",
    categoryId: "",
    setType: "",
    fromLangCode: "",
    progress: "",
  });

  // Committed search text used in queryKey; updated only on submit or clear.
  const [appliedSearchText, setAppliedSearchText] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const categories = useCategories();
  const types = useSetTypes();

  const queryFilters = { ...filters, searchText: appliedSearchText };

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.sets.list(endpoint, queryFilters, page),
    queryFn: ({ signal }) =>
      setsApi.getList(
        endpoint,
        {
          page,
          perPage: pageSize,
          searchText: queryFilters.searchText || null,
          categoryId: queryFilters.categoryId || null,
          setType: queryFilters.setType || null,
          fromLangCode: queryFilters.fromLangCode || null,
          progress: queryFilters.progress || null,
        },
        signal,
      ),
    placeholderData: keepPreviousData,
    staleTime: isInfinity ? Infinity : undefined,
  });

  const sets = data?.items ?? [];
  const pagination = {
    currentPage: data?.currentPage ?? 1,
    pageSize,
    totalItems: data?.totalItems ?? 0,
    startItem: data?.startItem ?? 0,
    endItem: data?.endItem ?? 0,
    hasPrev: data?.hasPreviousPage ?? false,
    hasNext: data?.hasNextPage ?? false,
  };

  const updateFilters = useCallback((patch, opts = {}) => {
    setFilters((prev) => ({ ...prev, ...patch }));

    if (opts.reload !== false) {
      setPage(1);
    }
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setAppliedSearchText(filters.searchText);
      setPage(1);
    },
    [filters.searchText],
  );

  const clearSearch = useCallback(() => {
    setFilters((prev) => ({ ...prev, searchText: "" }));

    if (appliedSearchText !== "") {
      setAppliedSearchText("");
      setPage(1);
    }
  }, [appliedSearchText]);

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
    clearSearch,
    handleSubmit,
    handlePageChange,
  };
}
