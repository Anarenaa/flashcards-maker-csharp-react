import type { ReactNode } from "react";
import { renderHook, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../setupTests";
import { useSetDetails } from "../../hooks/useSetDetails";
import { useFlashcards } from "../../hooks/useFlashcards";

vi.mock("../../hooks/useFlashcards", () => ({
  useFlashcards: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={["/?page=1&pageSize=10"]}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </MemoryRouter>
  );
};

it("should fetch set info and handle pagination changes correctly", async () => {
  server.use(
    http.get("*/api/sets/1", () => {
      return new HttpResponse(
        JSON.stringify({ id: 1, name: "Test Set", flashcardsCount: 15 }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }),
  );

  vi.mocked(useFlashcards).mockImplementation((_setId, page, pageSize) => {
    return {
      cards: [{ id: 1, term: "Apple", definition: "Яблуко" }],
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: vi.fn() as unknown as ReturnType<
        typeof useFlashcards
      >["refetch"],
      pagination: {
        currentPage: page,
        pageSize,
        totalItems: 15,
        startItem: 1,
        endItem: 10,
        hasPrev: page > 1,
        hasNext: page < 2,
      },
    };
  });

  const { result } = renderHook(() => useSetDetails("/api/sets", 1), {
    wrapper: createWrapper(),
  });

  await waitFor(() => {
    expect(result.current.isSetInfoLoading).toBe(false);
  });

  expect(result.current.setInfo).toEqual({
    id: 1,
    name: "Test Set",
    flashcardsCount: 15,
  });
  expect(result.current.page).toBe(1);

  act(() => {
    result.current.changePageSize(20);
  });

  expect(result.current.pageSize).toBe(20);
  expect(result.current.page).toBe(1);

  act(() => {
    result.current.handlePageChange("next");
  });

  expect(result.current.page).toBe(2);
});
