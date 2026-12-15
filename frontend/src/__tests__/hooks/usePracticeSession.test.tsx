import type { ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server, createTestQueryClient } from "../../setupTests";
import {
  usePracticeSession,
  type PracticeQueueTask,
} from "../../hooks/usePracticeSession";
import type { Flashcard } from "../../types/models";

const sampleCards: Flashcard[] = [
  { id: 1, term: "Apple", definition: "Яблуко" },
  { id: 2, term: "Book", definition: "Книга" },
  { id: 3, term: "Cat", definition: "Кіт" },
];

function createWrapper() {
  const queryClient = createTestQueryClient();
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

function getCardTask(task: PracticeQueueTask | undefined): Flashcard {
  if (!task || !("card" in task)) {
    throw new Error("Expected a single-card practice task");
  }
  return task.card;
}

function getBatchTask(task: PracticeQueueTask | undefined): Flashcard[] {
  if (!task || !("batch" in task)) {
    throw new Error("Expected a matching batch practice task");
  }
  return task.batch;
}

it("starts session, builds task queue, and saves results on finish", async () => {
  let savedPayload: unknown = null;
  server.use(
    http.post("*/api/sets/10/sessions", () =>
      HttpResponse.json({
        completed: false,
        selectedActivity: 1,
        flashcards: sampleCards.slice(0, 2),
      }),
    ),
    http.post("*/api/practice/results", async ({ request }) => {
      savedPayload = await request.json();
      return HttpResponse.json({ ok: true });
    }),
  );

  const { result } = renderHook(
    () =>
      usePracticeSession({
        setId: "10",
        cards: sampleCards.slice(0, 2),
        isCardsLoading: false,
        globalMode: 1,
        isReversed: false,
      }),
    { wrapper: createWrapper() },
  );

  await waitFor(() => expect(result.current.isReady).toBe(true));
  expect(result.current.totalTasks).toBe(2);
  expect(result.current.currentIndex).toBe(0);

  // goToPrev should clamp at 0
  act(() => result.current.goToPrev());
  expect(result.current.currentIndex).toBe(0);

  const firstCardId = getCardTask(result.current.currentTask).id;
  act(() => {
    result.current.saveStep(firstCardId, true, 1);
    result.current.nextTask();
  });
  expect(result.current.currentIndex).toBe(1);

  const secondCardId = getCardTask(result.current.currentTask).id;
  act(() => {
    result.current.saveStep(secondCardId, true, 1);
    result.current.nextTask();
  });

  expect(result.current.isFinished).toBe(true);
  await waitFor(() => expect(savedPayload).toHaveLength(2));
  expect(savedPayload).toEqual([
    { FlashcardId: firstCardId, IsCorrect: true, ReviewType: 1 },
    { FlashcardId: secondCardId, IsCorrect: true, ReviewType: 1 },
  ]);
});

it("groups cards into batches of 5 in matching mode (mode 3)", async () => {
  const sevenCards: Flashcard[] = Array.from({ length: 7 }, (_, i) => ({
    id: i + 1,
    term: `T${i + 1}`,
    definition: `D${i + 1}`,
  }));

  server.use(
    http.post("*/api/sets/10/sessions", () =>
      HttpResponse.json({
        completed: false,
        selectedActivity: 3,
        flashcards: sevenCards,
      }),
    ),
  );

  const { result } = renderHook(
    () =>
      usePracticeSession({
        setId: "10",
        cards: sevenCards,
        isCardsLoading: false,
        globalMode: 3,
        isReversed: false,
      }),
    { wrapper: createWrapper() },
  );

  await waitFor(() => expect(result.current.isReady).toBe(true));
  expect(result.current.totalTasks).toBe(2);
  expect(getBatchTask(result.current.currentTask)).toHaveLength(5);

  act(() => result.current.nextTask());
  expect(getBatchTask(result.current.currentTask)).toHaveLength(2);
});

it("retries only wrong cards without calling startSession again", async () => {
  let sessionCalls = 0;
  server.use(
    http.post("*/api/sets/10/sessions", () => {
      sessionCalls += 1;
      return HttpResponse.json({
        completed: false,
        selectedActivity: 2,
        flashcards: sampleCards,
      });
    }),
    http.post("*/api/practice/results", () => HttpResponse.json({ ok: true })),
  );

  const { result } = renderHook(
    () =>
      usePracticeSession({
        setId: "10",
        cards: sampleCards,
        isCardsLoading: false,
        globalMode: 2,
        isReversed: false,
      }),
    { wrapper: createWrapper() },
  );

  await waitFor(() => expect(result.current.isReady).toBe(true));
  expect(sessionCalls).toBe(1);

  const wrongCardId = getCardTask(result.current.currentTask).id;
  act(() => {
    result.current.markWrong(wrongCardId);
    result.current.saveStep(wrongCardId, false, 2);
    result.current.nextTask();
  });
  act(() => result.current.nextTask());
  act(() => result.current.nextTask());

  expect(result.current.isFinished).toBe(true);
  expect(result.current.wrongCount).toBe(1);

  act(() => result.current.retry());

  expect(result.current.isFinished).toBe(false);
  expect(result.current.totalTasks).toBe(1);
  expect(getCardTask(result.current.currentTask).id).toBe(wrongCardId);
  expect(sessionCalls).toBe(1);
});

it("restart replays all cards and skips saving duplicate results", async () => {
  let saveCalls = 0;
  server.use(
    http.post("*/api/sets/10/sessions", () =>
      HttpResponse.json({
        completed: false,
        selectedActivity: 1,
        flashcards: sampleCards.slice(0, 1),
      }),
    ),
    http.post("*/api/practice/results", () => {
      saveCalls += 1;
      return HttpResponse.json({ ok: true });
    }),
  );

  const { result } = renderHook(
    () =>
      usePracticeSession({
        setId: "10",
        cards: sampleCards.slice(0, 1),
        isCardsLoading: false,
        globalMode: 1,
        isReversed: false,
      }),
    { wrapper: createWrapper() },
  );

  await waitFor(() => expect(result.current.isReady).toBe(true));

  act(() => {
    result.current.saveStep(1, true, 1);
    result.current.nextTask();
  });
  await waitFor(() => expect(saveCalls).toBe(1));

  act(() => result.current.restart());
  expect(result.current.isFinished).toBe(false);
  expect(result.current.totalTasks).toBe(1);

  act(() => {
    result.current.saveStep(1, true, 1);
    result.current.nextTask();
  });

  await new Promise((r) => setTimeout(r, 50));
  expect(saveCalls).toBe(1);
});

it("sets saveError on failed save and retries via retrySave", async () => {
  let attempt = 0;
  server.use(
    http.post("*/api/sets/10/sessions", () =>
      HttpResponse.json({
        completed: false,
        selectedActivity: 1,
        flashcards: sampleCards.slice(0, 1),
      }),
    ),
    http.post("*/api/practice/results", () => {
      attempt += 1;
      if (attempt === 1) {
        return HttpResponse.json({ error: "fail" }, { status: 500 });
      }
      return HttpResponse.json({ ok: true });
    }),
  );

  const { result } = renderHook(
    () =>
      usePracticeSession({
        setId: "10",
        cards: sampleCards.slice(0, 1),
        isCardsLoading: false,
        globalMode: 1,
        isReversed: false,
      }),
    { wrapper: createWrapper() },
  );

  await waitFor(() => expect(result.current.isReady).toBe(true));

  act(() => {
    result.current.saveStep(1, true, 1);
    result.current.nextTask();
  });

  await waitFor(() => expect(result.current.saveError).toBe(true));

  act(() => result.current.retrySave());

  await waitFor(() => expect(result.current.saveError).toBe(false));
  expect(attempt).toBe(2);
});
