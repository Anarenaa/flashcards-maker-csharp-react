import { useQuery } from "@tanstack/react-query";
import { setsApi } from "../api/setsApi";
import { queryKeys } from "../api/queryKeys";
import { EMPTY_ARRAY } from "../constants/empty";
import type { SetTypeOption } from "../types/models";

export function useSetTypes(): SetTypeOption[] {
  const { data = EMPTY_ARRAY } = useQuery({
    queryKey: queryKeys.sets.types,
    queryFn: setsApi.getTypes,
    staleTime: Infinity,
  });
  return data;
}
