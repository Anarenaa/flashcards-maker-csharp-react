import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import { expectNoAxeViolations } from "../../axe";
import SetDetailsLayout from "../../../components/layouts/SetDetailsLayout";

vi.mock("../../../components/ui/PronounceButton", () => ({
  default: () => (
    <button type="button" aria-label="Прослухати вимову">
      Speak
    </button>
  ),
}));

function renderDetails(route = "/my-sets/10?page=1&pageSize=10") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route
            path="/my-sets/:id"
            element={
              <SetDetailsLayout
                endpoint="/my-sets"
                setId="10"
                isMine={true}
                onBack={vi.fn()}
                backLabel="Назад до моїх сетів"
                onPracticeLink="/my-sets/10/practice"
              />
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  server.use(
    http.get("*/api/my-sets/10", () =>
      HttpResponse.json({
        id: 10,
        name: "German A1",
        description: "Basic vocabulary",
        type: 0,
        isGenerated: false,
        flashcardsCount: 2,
        categories: [{ id: 1, name: "Languages" }],
        lastUpdatedAt: "2026-08-01T10:00:00Z",
      }),
    ),
    http.get("*/api/sets/10/flashcards", () =>
      HttpResponse.json({
        items: [
          { id: 1, term: "Apfel", definition: "Яблуко", fromLang: "de" },
          { id: 2, term: "Buch", definition: "Книга", fromLang: "de" },
        ],
        currentPage: 1,
        totalItems: 2,
        startItem: 1,
        endItem: 2,
        hasPreviousPage: false,
        hasNextPage: false,
      }),
    ),
    http.get("*/api/categories", () =>
      HttpResponse.json([{ id: 2, name: "Travel" }]),
    ),
  );
});

it("loads set details and flashcards and opens add card modal", async () => {
  const user = userEvent.setup();
  renderDetails();

  expect(
    await screen.findByRole("heading", { name: "German A1" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Apfel")).toBeInTheDocument();
  expect(screen.getByText("Buch")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "+ Картка" }));
  expect(
    screen.getByRole("heading", { name: "Нова картка" }),
  ).toBeInTheDocument();
});

it("opens add category modal when clicking '+ Категорія'", async () => {
  const user = userEvent.setup();
  renderDetails();

  await screen.findByRole("heading", { name: "German A1" });

  await user.click(screen.getByRole("button", { name: "+ Категорія" }));
  expect(
    screen.getByRole("combobox", { name: "Оберіть категорію" }),
  ).toBeInTheDocument();
});

it("shows error state and recovers on retry when set info request fails", async () => {
  const user = userEvent.setup();
  server.use(
    http.get(
      "*/api/my-sets/10",
      () => HttpResponse.json({ error: "fail" }, { status: 500 }),
      { once: true },
    ),
  );

  renderDetails();

  expect(
    await screen.findByText("Не вдалося завантажити інформацію про сет."),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /Спробувати знову/i }));

  expect(
    await screen.findByRole("heading", { name: "German A1" }),
  ).toBeInTheDocument();
});

it("has no accessibility violations after loading", async () => {
  const { container } = renderDetails();

  await screen.findByRole("heading", { name: "German A1" });

  await expectNoAxeViolations(container);
});
