import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import type { FlashcardSet } from "../../../../types/models";
import SetHeader from "../../../../features/sets/details/SetHeader";

type MockSetHeaderInfo = FlashcardSet & {
  lastUpdatedAt?: string | null;
};

const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

it("renders set info, categories, and action buttons", () => {
  const mockSetInfo: MockSetHeaderInfo = {
    id: 1,
    name: "Test Set",
    description: "Test Description",
    isPublic: true,
    type: 0,
    isGenerated: false,
    categories: [{ id: 10, name: "React" }],
    flashcardsCount: 5,
    lastUpdatedAt: "2026-01-01",
  };

  renderWithProviders(
    <SetHeader
      setInfo={mockSetInfo}
      onBack={vi.fn()}
      backLabel="Back"
      isMine={true}
      ownerActions={
        <>
          <button type="button">+ Картка</button>
          <button type="button">+ Категорія</button>
        </>
      }
      onPractice={vi.fn()}
    />,
  );

  expect(screen.getByRole("heading", { name: "Test Set" })).toBeInTheDocument();
  expect(screen.getByText("Test Description")).toBeInTheDocument();
  expect(screen.getByText("React")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "+ Картка" })).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "+ Категорія" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Практикувати" })).toBeEnabled();
});

it("disables practice button when flashcardsCount is 0", () => {
  const mockSetInfo: MockSetHeaderInfo = {
    id: 1,
    name: "Empty Set",
    isPublic: true,
    type: 0,
    categories: [],
    flashcardsCount: 0,
  };

  renderWithProviders(
    <SetHeader
      setInfo={mockSetInfo}
      onBack={vi.fn()}
      backLabel="Back"
      isMine={false}
      onPractice={vi.fn()}
    />,
  );

  expect(screen.getByRole("button", { name: "Практикувати" })).toBeDisabled();
});

it("renders ownerActions and calls callbacks when clicked", async () => {
  const user = userEvent.setup();
  const handleAddCard = vi.fn();
  const handleAddCategory = vi.fn();
  const handlePractice = vi.fn();
  const mockSetInfo: MockSetHeaderInfo = {
    id: 1,
    name: "Test Set",
    isPublic: true,
    type: 0,
    categories: [],
    flashcardsCount: 3,
  };

  renderWithProviders(
    <SetHeader
      setInfo={mockSetInfo}
      onBack={vi.fn()}
      backLabel="Back"
      isMine={true}
      ownerActions={
        <>
          <button type="button" onClick={handleAddCard}>
            + Картка
          </button>
          <button type="button" onClick={handleAddCategory}>
            + Категорія
          </button>
        </>
      }
      onPractice={handlePractice}
    />,
  );

  await user.click(screen.getByRole("button", { name: "+ Картка" }));
  expect(handleAddCard).toHaveBeenCalledTimes(1);

  await user.click(screen.getByRole("button", { name: "+ Категорія" }));
  expect(handleAddCategory).toHaveBeenCalledTimes(1);

  await user.click(screen.getByRole("button", { name: "Практикувати" }));
  expect(handlePractice).toHaveBeenCalledTimes(1);
});

it("sends remove category request when clicking category remove button", async () => {
  const user = userEvent.setup();
  let apiCalled = false;
  server.use(
    http.post("*/api/my-sets/1/remove-category", ({ request }) => {
      const url = new URL(request.url);
      if (url.searchParams.get("categoryId") === "10") {
        apiCalled = true;
      }
      return HttpResponse.json({ success: true }, { status: 200 });
    }),
  );

  const mockSetInfo: MockSetHeaderInfo = {
    id: 1,
    name: "Test Set",
    isPublic: true,
    type: 0,
    categories: [{ id: 10, name: "React" }],
    flashcardsCount: 2,
  };

  renderWithProviders(
    <SetHeader
      setInfo={mockSetInfo}
      onBack={vi.fn()}
      backLabel="Back"
      isMine={true}
      onPractice={vi.fn()}
    />,
  );

  await user.click(
    screen.getByRole("button", { name: "Видалити категорію React" }),
  );

  await waitFor(() => {
    expect(apiCalled).toBe(true);
  });
});
