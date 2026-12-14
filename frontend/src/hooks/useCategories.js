import { useQuery } from "@tanstack/react-query";
import { categoriesApi } from "../api/categoriesApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";

export function useCategories() {
  const { data = EMPTY_ARRAY } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: categoriesApi.getAll,
    staleTime: 5 * 60 * 1000,
  });

  return data;
}
