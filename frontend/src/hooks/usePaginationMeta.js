import { useMemo } from "react";

export function usePaginationMeta(data, pageSize) {
  return useMemo(
    () => ({
      currentPage: data?.currentPage ?? 1,
      pageSize,
      totalItems: data?.totalItems ?? 0,
      startItem: data?.startItem ?? 0,
      endItem: data?.endItem ?? 0,
      hasPrev: data?.hasPreviousPage ?? false,
      hasNext: data?.hasNextPage ?? false,
    }),
    [data, pageSize],
  );
}
