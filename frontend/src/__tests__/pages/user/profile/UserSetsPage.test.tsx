import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import UserSetsPage from "../../../../pages/user/profile/UserSetsPage";

const renderWithRouter = (initialRoute = "/users/2/sets") => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/users/:id/sets" element={<UserSetsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

it("loads and renders user's public sets list and username in title", async () => {
  server.use(
    http.get("*/api/sets/public/2", () =>
      HttpResponse.json({
        items: [
          {
            id: 101,
            name: "Основи SQL #1",
            userName: "jane_smith",
            description: "Test",
            flashcardsCount: 5,
            progress: 10,
            createdAt: "2026-08-01T10:00:00Z",
          },
        ],
        currentPage: 1,
        totalItems: 1,
        startItem: 1,
        endItem: 1,
        hasPreviousPage: false,
        hasNextPage: false,
      }),
    ),
  );

  renderWithRouter();

  expect(screen.getByRole("status")).toBeInTheDocument();
  expect(await screen.findByText("Основи SQL #1")).toBeInTheDocument();
  expect(screen.getByText("Всі публічні сети")).toBeInTheDocument();
  expect(screen.getByText("@jane_smith")).toBeInTheDocument();
  expect(screen.getByText("1–1 з 1")).toBeInTheDocument();
});

it("renders fallback title and empty message when user has no public sets", async () => {
  server.use(
    http.get("*/api/sets/public/2", () =>
      HttpResponse.json({
        items: [],
        currentPage: 1,
        totalItems: 0,
        startItem: 0,
        endItem: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      }),
    ),
  );

  renderWithRouter();

  expect(await screen.findByText("Сетів не знайдено")).toBeInTheDocument();
  expect(screen.getByText("Всі публічні сети користувача")).toBeInTheDocument();
});

it("requests next page when clicking pagination next button", async () => {
  const user = userEvent.setup();
  const requestedPages: number[] = [];

  server.use(
    http.get("*/api/sets/public/2", ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get("page") || 1);
      requestedPages.push(page);
      return HttpResponse.json({
        items: [
          {
            id: 100 + page,
            name: `Set Page ${page}`,
            userName: "jane_smith",
            flashcardsCount: 2,
            progress: 0,
            createdAt: "2026-08-01T10:00:00Z",
          },
        ],
        currentPage: page,
        totalItems: 30,
        startItem: 1,
        endItem: 20,
        hasPreviousPage: page > 1,
        hasNextPage: page < 2,
      });
    }),
  );

  renderWithRouter();

  expect(await screen.findByText("Set Page 1")).toBeInTheDocument();

  const buttons = screen.getAllByRole("button");
  await user.click(buttons[1]);

  await waitFor(() => expect(requestedPages).toContain(2));
  expect(await screen.findByText("Set Page 2")).toBeInTheDocument();
});
