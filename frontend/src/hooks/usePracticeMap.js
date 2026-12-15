import {
  useParams,
  useSearchParams,
  useLocation,
  useNavigate,
} from "react-router";
import {
  useQuery,
  useQueryClient,
  useMutation,
  keepPreviousData,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { PRACTICE_MODES } from "../constants/practiceConstants";
import { useSetDetails } from "./useSetDetails";
import { useUrlPagination } from "./useUrlPagination";
import { setsApi } from "../api/setsApi";
import { practiceApi } from "../api/practiceApi";
import { queryKeys } from "../api/queryKeys";

export function usePracticeMap() {
  const { id: setId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isMySet = location.pathname.startsWith("/my-sets");
  const endpoint = isMySet ? "/my-sets" : "/sets";

  const { page, pageSize } = useUrlPagination();
  const isReversed = searchParams.get("isReversed") === "true";

  const {
    setInfo,
    cards: flashcards,
    isLoading: isCardsLoading,
    isError: isSetError,
    refetch: refetchSet,
    pagination,
  } = useSetDetails(endpoint, setId);

  const params = `page=${page}&pageSize=${pageSize}`;
  const backNav = isMySet
    ? { url: `/my-sets/${setId}?${params}`, text: "Назад до моїх карток" }
    : { url: `/sets/${setId}?${params}`, text: "Назад до перегляду" };

  const handleBack = () => navigate(backNav.url, { replace: true });

  const flashcardIds = flashcards.map((f) => f.id);

  const {
    data: progressData,
    isLoading: isProgressLoading,
    isError: isProgressError,
    refetch: refetchProgress,
  } = useQuery({
    queryKey: queryKeys.sets.progress(setId, flashcardIds),
    queryFn: () => {
      const isAll =
        pageSize === "all" || flashcards.length === pagination.totalItems;

      return isAll
        ? setsApi.getProgress(setId)
        : practiceApi.getBatchProgress(flashcardIds);
    },
    placeholderData: keepPreviousData,
    enabled: !!setId && flashcards.length > 0,
  });

  const progress = progressData?.progress ?? 0;

  const {
    data: limits,
    isLoading: isLimitsLoading,
    isError: isLimitsError,
    refetch: refetchLimits,
  } = useQuery({
    queryKey: queryKeys.practice.limits,
    queryFn: practiceApi.getLimits,
    staleTime: Infinity,
  });

  const isError = isSetError || isProgressError || isLimitsError;

  const refetch = () => {
    if (isSetError) refetchSet();
    if (isProgressError) refetchProgress();
    if (isLimitsError) refetchLimits();
  };

  const handleToggleReverse = () => {
    setSearchParams(
      {
        page,
        pageSize,
        isReversed: !isReversed,
      },
      { replace: true },
    );
  };

  const resetMutation = useMutation({
    mutationFn: (resetType) =>
      resetType === "all"
        ? setsApi.resetProgress(setId)
        : practiceApi.resetBatchProgress(flashcardIds),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.sets.progressAll(setId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
    },
    onError: () => {
      toast.error("Не вдалося скинути прогрес.", {
        className: "toast-error",
      });
    },
  });

  const isUnlocked = (mode) => {
    if (!limits) return false;
    switch (mode) {
      case 1:
        return true;
      case 2:
        return progress >= limits.reviewLimit;
      case 3:
        return progress >= limits.quizLimit;
      case 4:
        return progress >= limits.matchingLimit;
      case 5:
        return progress >= limits.writingLimit;
      default:
        return false;
    }
  };

  const getModeName = (mode) =>
    PRACTICE_MODES.find((m) => m.id === mode)?.name || "";

  const goBackToSet = () => navigate(`${endpoint}/${setId}`);

  return {
    setId,
    isMySet,
    setInfo,
    flashcards,
    pagination,
    pageSize,
    isReversed,
    progress,
    backText: backNav.text,
    isInitialLoading: isCardsLoading || (!isSetError && !setInfo),
    isMapDataLoading:
      isProgressLoading ||
      isLimitsLoading ||
      (!isError && (!progressData || !limits)),
    isError,
    refetch,
    handleBack,
    handleToggleReverse,
    goBackToSet,
    resetBatchProgress: (onSuccess) =>
      resetMutation.mutate(undefined, { onSuccess }),
    resetAllProgress: (onSuccess) => resetMutation.mutate("all", { onSuccess }),
    isUnlocked,
    getModeName,
  };
}
