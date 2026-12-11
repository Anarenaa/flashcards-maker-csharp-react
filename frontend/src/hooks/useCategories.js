import { useQuery } from "@tanstack/react-query";
import { categoriesApi } from "../api/categoriesApi";
import { queryKeys } from "../api/queryKeys";

const EMPTY_CATEGORIES = [];

export function useCategories() {
  const { data = EMPTY_CATEGORIES } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: categoriesApi.getAll,
    staleTime: 5 * 60 * 1000,
  });

  return data;
}
