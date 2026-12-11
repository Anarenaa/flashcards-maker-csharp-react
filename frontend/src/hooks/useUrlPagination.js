import { useCallback } from "react";
import { useSearchParams } from "react-router";

export function useUrlPagination(defaultPageSize = 10) {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const pageSizeParam = searchParams.get("pageSize");

  const pageSize =
    pageSizeParam === "all" ? "all" : Number(pageSizeParam) || defaultPageSize;

  const setPaginationParams = useCallback(
    (newPage, newPageSize) => {
      setSearchParams(
        (prev) => {
          const nextPage = String(newPage);
          const nextPageSize = String(newPageSize);
          if (
            prev.get("page") === nextPage &&
            prev.get("pageSize") === nextPageSize
          ) {
            return prev;
          }
          const next = new URLSearchParams(prev);
          next.set("page", nextPage);
          next.set("pageSize", nextPageSize);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { page, pageSize, setPaginationParams };
}
