import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import { expectNoAxeViolations } from "../../../axe";
import PracticeTestPage from "../../../../pages/user/practice/PracticeTestPage";

vi.mock("../../../../components/ui/PronounceButton", () => ({
  default: () => (
    <button type="button" aria-label="Прослухати вимову">
      Speak
    </button>
  ),
}));

function renderPracticeTest(
  route = "/my-sets/10/practice/test?page=1&pageSize=10&mode=1&isReversed=false",
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route
            path="/my-sets/:id/practice/test"
            element={<PracticeTestPage />}
          />
          <Route
            path="/my-sets/:id/practice"
            element={<div>Practice Map</div>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const mockCards = [
  { id: 1, term: "Apple", definition: "Яблуко", fromLang: "en", toLang: "uk" },
  { id: 2, term: "Book", definition: "Книга", fromLang: "en", toLang: "uk" },
];

beforeEach(() => {
  server.use(
    http.get("*/api/sets/10/flashcards", () =>
      HttpResponse.json({
        items: mockCards,
        currentPage: 1,
        totalItems: 2,
        startItem: 1,
        endItem: 2,
        hasPreviousPage: false,
        hasNextPage: false,
      }),
    ),
    http.post("*/api/sets/10/sessions", () =>
      HttpResponse.json({
        completed: false,
        selectedActivity: 1,
        flashcards: mockCards,
      }),
    ),
    http.post("*/api/practice/results", () => HttpResponse.json({ ok: true })),
  );
});

it("completes a review session, updates progressbar, and saves results", async () => {
  const user = userEvent.setup();
  let savedResults: unknown = null;
  server.use(
    http.post("*/api/practice/results", async ({ request }) => {
      savedResults = await request.json();
      return HttpResponse.json({ ok: true });
    }),
  );

  renderPracticeTest();

  const progressbar = await screen.findByRole("progressbar", {
    name: "Прогрес практики",
  });
  expect(progressbar).toHaveAttribute("aria-valuenow", "1");
  expect(progressbar).toHaveAttribute("aria-valuemax", "2");
  expect(screen.getByText("1 / 2")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Наступна картка" }));
  expect(screen.getByText("2 / 2")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Наступна картка" }));

  expect(
    await screen.findByRole("heading", { name: "Завершено!" }),
  ).toBeInTheDocument();
  await waitFor(() => expect(savedResults).toHaveLength(2));
});

it("shows error state and recovers when retrying a failed session start", async () => {
  const user = userEvent.setup();
  server.use(
    http.post(
      "*/api/sets/10/sessions",
      () => HttpResponse.json({ error: "boom" }, { status: 500 }),
      { once: true },
    ),
  );

  renderPracticeTest();

  expect(
    await screen.findByText(/Не вдалося завантажити сесію практики/i),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Повторити" }));

  expect(await screen.findByText("1 / 2")).toBeInTheDocument();
});

it("has no accessibility violations during review task", async () => {
  const { container } = renderPracticeTest();

  await screen.findByText("1 / 2");

  await expectNoAxeViolations(container);
});
