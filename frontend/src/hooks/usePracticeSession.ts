import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { practiceApi } from "../api/practiceApi";
import { queryKeys } from "../api/queryKeys";
import type { EntityId, Flashcard, PracticeResultItem } from "../types/models";

export interface PracticeSessionResponse {
  completed?: boolean;
  flashcards?: Flashcard[];
  selectedActivity?: number;
}

export interface PracticeSessionResultPayload {
  FlashcardId: number;
  IsCorrect: boolean;
  ReviewType: number;
}

export type PracticeQueueTask =
  | { assignedMode: 3; batch: Flashcard[] }
  | { assignedMode: number; card: Flashcard };

export interface UsePracticeSessionParams {
  setId: EntityId | undefined;
  cards: Flashcard[];
  isCardsLoading: boolean;
  globalMode: number;
  isReversed: boolean;
}

const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

function createTaskQueue(
  cards: Flashcard[],
  mode: number,
): PracticeQueueTask[] {
  const tasks: PracticeQueueTask[] =
    mode === 3
      ? Array.from({ length: Math.ceil(cards.length / 5) }, (_, i) => ({
          assignedMode: 3 as const,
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
}: UsePracticeSessionParams) {
  const [prevSessionData, setPrevSessionData] =
    useState<PracticeSessionResponse | null>(null);
  const [taskQueue, setTaskQueue] = useState<PracticeQueueTask[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRestart, setIsRestart] = useState(false);
  const [wrongIds, setWrongIds] = useState<Set<number>>(() => new Set());
  const [isFinished, setIsFinished] = useState(false);
  const [cardsToProcess, setCardsToProcess] = useState<Flashcard[]>([]);
  const resultsRef = useRef<PracticeSessionResultPayload[]>([]);

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (data: PracticeSessionResultPayload[]) =>
      practiceApi.saveResults(data as unknown as PracticeResultItem[]),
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
    queryFn: async (): Promise<PracticeSessionResponse> =>
      (await practiceApi.startSession(setId ?? "", initialFlashcards, {
        mode: globalMode,
        isReversed,
      })) as unknown as PracticeSessionResponse,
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

  const buildQueue = (cards: Flashcard[], mode: number): void => {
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

  const saveStep = (id: number, correct: boolean, mode: number): void => {
    resultsRef.current.push({
      FlashcardId: id,
      IsCorrect: correct,
      ReviewType: globalMode === 5 ? 5 : mode,
    });
  };

  const nextTask = (): void => {
    if (currentIndex + 1 >= taskQueue.length) {
      setIsFinished(true);
      if (!isRestart) {
        saveMutation.mutate(resultsRef.current);
      }
    } else {
      setCurrentIndex((i) => Math.min(taskQueue.length - 1, i + 1));
    }
  };

  const markWrong = (id: number): void =>
    setWrongIds((prev) => new Set(prev).add(id));

  const retry = (): void => {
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

  const restart = (): void => {
    setWrongIds(new Set());
    resultsRef.current = [];
    setIsFinished(false);
    setIsRestart(true);
    buildQueue(cardsToProcess, globalMode);
  };

  const finishAndSave = (): void => {
    if (resultsRef.current.length > 0 && !isFinished)
      saveMutation.mutate(resultsRef.current);
  };

  const retrySave = (): void => {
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
