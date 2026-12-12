import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../setupTests";
import { AuthContext } from "../providers/authContext";
import { routes } from "../routes";
import { useAppStore } from "../stores/useAppStore";

const renderRoutes = ({
  initialEntries = ["/"],
  isAuth = false,
  user = null,
} = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(routes, { initialEntries });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ isAuth, user }}>
        <RouterProvider router={router} />
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
};

describe("App routes guards and fallback pages", () => {
  beforeEach(() => {
    useAppStore.setState({ isTheOnlyUserMode: false });
    server.use(
      http.get("*/api/categories", () => HttpResponse.json([])),
      http.get("*/api/sets/types", () => HttpResponse.json([])),
      http.get("*/api/sets", () =>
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
  });

  it("redirects unauthenticated user from protected route to /login", async () => {
    renderRoutes({ initialEntries: ["/my-sets"], isAuth: false });

    expect(
      await screen.findByRole("heading", { name: "Вхід" }),
    ).toBeInTheDocument();
  });

  it("redirects authenticated user from /login to /main", async () => {
    renderRoutes({
      initialEntries: ["/login"],
      isAuth: true,
      user: { roles: ["User"], userName: "test" },
    });

    expect(
      await screen.findByRole(
        "heading",
        { name: "Flashcards Maker" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it("renders 404 NotFoundPage for unknown routes", async () => {
    renderRoutes({ initialEntries: ["/does-not-exist"], isAuth: false });

    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Сторінку не знайдено" }),
    ).toBeInTheDocument();
  });

  it("renders 403 NotAllowedPage on /not-allowed", async () => {
    renderRoutes({ initialEntries: ["/not-allowed"], isAuth: true });

    expect(await screen.findByText("403")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Доступ заборонено" }),
    ).toBeInTheDocument();
  });
});
