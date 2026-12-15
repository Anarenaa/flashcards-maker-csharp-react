import { render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../setupTests";
import { expectNoAxeViolations } from "./axe";
import { AuthContext } from "../providers/authContext";
import { routes } from "../routes";
import { useAppStore } from "../stores/useAppStore";
import type { UserProfile } from "../types/models";

interface RenderRoutesOptions {
  initialEntries?: string[];
  isAuth?: boolean;
  user?: UserProfile | null;
}

const createMockUser = (overrides: Partial<UserProfile> = {}): UserProfile => ({
  userName: "test",
  email: "test@example.com",
  isPublic: true,
  setsCount: 0,
  flashcardsCount: 0,
  completedSets: 0,
  masteredCards: 0,
  roles: ["User"],
  ...overrides,
});

const renderRoutes = ({
  initialEntries = ["/"],
  isAuth = false,
  user = null,
}: RenderRoutesOptions = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(routes, { initialEntries });

  return {
    router,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{ isAuth, user }}>
          <RouterProvider router={router} />
        </AuthContext.Provider>
      </QueryClientProvider>,
    ),
  };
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
    const { router } = renderRoutes({
      initialEntries: ["/login"],
      isAuth: true,
      user: createMockUser({ roles: ["User"], userName: "test" }),
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/main");
    });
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

  it("renders root ErrorBoundary when a route throws an unexpected error", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const BrokenRoute = (): never => {
      throw new Error("Boom");
    };

    const router = createMemoryRouter(
      [
        {
          ErrorBoundary: routes[0].ErrorBoundary,
          children: [{ path: "/boom", Component: BrokenRoute }],
        },
      ],
      { initialEntries: ["/boom"] },
    );

    const { container } = render(
      <AuthContext.Provider value={{ isAuth: true, user: null }}>
        <RouterProvider router={router} />
      </AuthContext.Provider>,
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Щось пішло не так" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Оновити сторінку" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "На головну" })).toHaveAttribute(
      "href",
      "/main",
    );

    await expectNoAxeViolations(container);
    consoleError.mockRestore();
  });
});
