import { useState } from "react";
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
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const isMySet = location.pathname.startsWith("/my-sets");
  const endpoint = isMySet ? "/my-sets" : "/sets";

  const { page, pageSize } = useUrlPagination();
  const isReversed = searchParams.get("isReversed") === "true";

  const {
    setInfo,
    cards: flashcards,
    isLoading: isCardsLoading,
    pagination,
  } = useSetDetails(endpoint, setId);

  const params = `page=${page}&pageSize=${pageSize}`;
  const backNav = isMySet
    ? { url: `/my-sets/${setId}?${params}`, text: "Назад до моїх карток" }
    : { url: `/sets/${setId}?${params}`, text: "Назад до перегляду" };

  const handleBack = () => navigate(backNav.url, { replace: true });

  const flashcardIds = flashcards.map((f) => f.id);

  const { data: progressData, isLoading: isProgressLoading } = useQuery({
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

  const { data: limits, isLoading: isLimitsLoading } = useQuery({
    queryKey: queryKeys.practice.limits,
    queryFn: practiceApi.getLimits,
    staleTime: Infinity,
  });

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
      setIsResetModalOpen(false);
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
    isInitialLoading: isCardsLoading || !setInfo,
    isMapDataLoading:
      isProgressLoading || isLimitsLoading || !progressData || !limits,
    isResetModalOpen,
    setIsResetModalOpen,
    handleBack,
    handleToggleReverse,
    goBackToSet,
    resetBatchProgress: () => resetMutation.mutate(),
    resetAllProgress: () => resetMutation.mutate("all"),
    isUnlocked,
    getModeName,
  };
}
