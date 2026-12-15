import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import { expectNoAxeViolations } from "../../../axe";
import PracticeMapPage from "../../../../pages/user/practice/PracticeMapPage";

function renderPracticeMap(route = "/my-sets/10/practice?page=1&pageSize=10") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/my-sets/:id/practice" element={<PracticeMapPage />} />
          <Route path="/my-sets/:id" element={<div>Set Details</div>} />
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
        name: "English B1",
        flashcardsCount: 2,
        categories: [],
      }),
    ),
    http.get("*/api/sets/10/flashcards", () =>
      HttpResponse.json({
        items: [
          { id: 1, term: "Apple", definition: "Яблуко" },
          { id: 2, term: "Book", definition: "Книга" },
        ],
        currentPage: 1,
        totalItems: 2,
        startItem: 1,
        endItem: 2,
        hasPreviousPage: false,
        hasNextPage: false,
      }),
    ),
    http.get("*/api/sets/10/get-progress", () =>
      HttpResponse.json({ progress: 0.4 }),
    ),
    http.get("*/api/practice/get-limits", () =>
      HttpResponse.json({
        reviewLimit: 0.2,
        quizLimit: 0.5,
        matchingLimit: 0.7,
        writingLimit: 0.9,
      }),
    ),
  );
});

it("displays set title, progress percentage, and unlocks modes based on limits", async () => {
  renderPracticeMap();

  expect(
    await screen.findByRole("heading", { name: "English B1" }),
  ).toBeInTheDocument();
  expect(screen.getByText("(1–2 з 2 карток)")).toBeInTheDocument();
  expect(screen.getByText("40%")).toBeInTheDocument();

  // Modes 1 and 2 are unlocked (0.4 >= 0.2), modes 3-5 are locked (0.4 < 0.5)
  expect(
    screen.getByRole("button", { name: /Флеш картки/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Вікторина/i }),
  ).toBeInTheDocument();
  expect(screen.getAllByText(/Заблоковано/i)).toHaveLength(3);
});

it("toggles reverse mode button state", async () => {
  const user = userEvent.setup();
  renderPracticeMap();

  const reverseBtn = await screen.findByRole("button", {
    name: /Зворотний режим/i,
    pressed: false,
  });

  await user.click(reverseBtn);

  expect(
    screen.getByRole("button", { name: /Зворотний режим/i, pressed: true }),
  ).toBeInTheDocument();
});

it("opens reset progress modal and resets full set progress on confirmation", async () => {
  const user = userEvent.setup();
  let resetAllCalled = false;
  server.use(
    http.post("*/api/sets/10/reset-set-progress", () => {
      resetAllCalled = true;
      return HttpResponse.json({ ok: true });
    }),
  );

  renderPracticeMap();

  await user.click(
    await screen.findByRole("button", { name: /Скинути прогрес/i }),
  );
  expect(
    screen.getByRole("heading", { name: "Скидання прогресу" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Для всього сету" }));

  await waitFor(() => {
    expect(resetAllCalled).toBe(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

it("has no accessibility violations after loading", async () => {
  const { container } = renderPracticeMap();

  await screen.findByRole("heading", { name: "English B1" });

  await expectNoAxeViolations(container);
});
