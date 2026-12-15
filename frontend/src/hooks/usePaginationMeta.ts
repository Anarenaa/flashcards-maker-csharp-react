import { useMemo } from "react";
import type {
  PageSize,
  PaginatedResponse,
  PaginationMeta,
} from "../types/models";

export type PaginationMetaWithPageSize = PaginationMeta & {
  pageSize: PageSize;
};

export function usePaginationMeta<T>(
  data: PaginatedResponse<T> | undefined,
  pageSize: PageSize,
): PaginationMetaWithPageSize {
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
