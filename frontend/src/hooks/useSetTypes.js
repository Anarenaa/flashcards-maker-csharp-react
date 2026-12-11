import { useQuery } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";

const EMPTY_TYPES = [];

export function useSetTypes() {
  const { data = EMPTY_TYPES } = useQuery({
    queryKey: queryKeys.sets.types,
    queryFn: setsApi.getTypes,
    staleTime: Infinity,
  });
  return data;
}
