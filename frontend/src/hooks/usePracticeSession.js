import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { practiceApi } from "../api/practiceApi";
import { queryKeys } from "../api/queryKeys";

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

function createTaskQueue(cards, mode) {
  const tasks =
    mode === 3
      ? Array.from({ length: Math.ceil(cards.length / 5) }, (_, i) => ({
          assignedMode: 3,
          batch: cards.slice(i * 5, i * 5 + 5),
        }))
      : shuffle(cards).map((card) => ({ assignedMode: mode, card }));

  return mode === 3 ? tasks : shuffle(tasks);
}

export function usePracticeSession({
  setId,
  cards: initialFlashcards,
  isCardsLoading,
  globalMode,
  isReversed,
}) {
  const [prevSessionData, setPrevSessionData] = useState(null);
  const [taskQueue, setTaskQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRestart, setIsRestart] = useState(false);
  const [wrongIds, setWrongIds] = useState(new Set());
  const [isFinished, setIsFinished] = useState(false);
  const [cardsToProcess, setCardsToProcess] = useState([]);
  const resultsRef = useRef([]);

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (data) => practiceApi.saveResults(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.sets.progressAll(setId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
    },
  });

  const {
    data: sessionData,
    isLoading: isSessionLoading,
    isFetching: isSessionFetching,
    isError: isSessionError,
    refetch: retryStartSession,
  } = useQuery({
    queryKey: queryKeys.practice.session(
      setId,
      globalMode,
      isReversed,
      initialFlashcards.map((c) => c.id).join(","),
    ),
    queryFn: () =>
      practiceApi.startSession(setId, initialFlashcards, {
        mode: globalMode,
        isReversed,
      }),
    enabled: !isCardsLoading && initialFlashcards.length > 0,
    staleTime: Infinity,
  });

  if (sessionData && sessionData !== prevSessionData) {
    setPrevSessionData(sessionData);

    if (sessionData.completed) {
      setIsFinished(true);
    } else {
      const cards = sessionData.flashcards || [];
      const mode = sessionData.selectedActivity ?? globalMode;

      setIsFinished(false);
      setCurrentIndex(0);
      setWrongIds(new Set());
      setIsRestart(false);
      setCardsToProcess(cards);
      setTaskQueue(createTaskQueue(cards, mode));
    }
  }

  useEffect(() => {
    resultsRef.current = [];
  }, [sessionData]);

  const buildQueue = (cards, mode) => {
    setTaskQueue(createTaskQueue(cards, mode));
    setCurrentIndex(0);
  };

  const hasNoCards = !isCardsLoading && initialFlashcards.length === 0;
  const isReady =
    !isCardsLoading &&
    !isSessionLoading &&
    !isSessionFetching &&
    (hasNoCards || Boolean(sessionData));
  const effectiveIsFinished = hasNoCards || isFinished;

  const saveStep = (id, correct, mode) => {
    resultsRef.current.push({
      FlashcardId: id,
      IsCorrect: correct,
      ReviewType: globalMode === 5 ? 5 : mode,
    });
  };

  const nextTask = () => {
    if (currentIndex + 1 >= taskQueue.length) {
      setIsFinished(true);
      if (!isRestart) {
        saveMutation.mutate(resultsRef.current);
      }
    } else {
      setCurrentIndex((i) => Math.min(taskQueue.length - 1, i + 1));
    }
  };

  const markWrong = (id) => setWrongIds((prev) => new Set(prev).add(id));

  const retry = () => {
    const wrongCards = cardsToProcess.filter((c) => wrongIds.has(c.id));

    setWrongIds(new Set());
    resultsRef.current = [];
    setIsFinished(false);

    if (wrongCards.length > 0) {
      // build the queue locally to avoid an unnecessary backend request with the same output
      buildQueue(wrongCards, globalMode);
    } else {
      // fallback: request session from the backend if local cards are missing
      retryStartSession();
    }
  };

  const restart = () => {
    setWrongIds(new Set());
    resultsRef.current = [];
    setIsFinished(false);
    setIsRestart(true);
    buildQueue(cardsToProcess, globalMode);
  };

  const finishAndSave = () => {
    if (resultsRef.current.length > 0 && !isFinished)
      saveMutation.mutate(resultsRef.current);
  };
  const retrySave = () => {
    if (resultsRef.current.length > 0) {
      saveMutation.mutate(resultsRef.current);
    }
  };

  return {
    isReady,
    isError: isSessionError,
    currentTask: taskQueue[currentIndex],
    currentIndex,
    totalTasks: taskQueue.length,
    isFinished: effectiveIsFinished,
    wrongCount: wrongIds.size,
    isSaving: saveMutation.isPending,
    saveError: saveMutation.isError,
    retryStartSession,
    shuffle,
    saveStep,
    markWrong,
    nextTask,
    goToPrev: () => setCurrentIndex((i) => Math.max(0, i - 1)),
    retry,
    restart,
    finishAndSave,
    retrySave,
  };
}
