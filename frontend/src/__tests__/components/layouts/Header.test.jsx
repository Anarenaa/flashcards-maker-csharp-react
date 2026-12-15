import { render, waitFor, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../axe";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import { useAppStore } from "../../../stores/useAppStore";
import { AuthContext } from "../../../providers/authContext";
import Header from "../../../components/layouts/Header";

const renderHeader = ({ currentUser } = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <MemoryRouter initialEntries={["/main"]}>
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider
          value={{ isAuth: Boolean(currentUser), user: currentUser }}
        >
          <Header />
        </AuthContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
};

describe("Base Interaction and API (Logout/Routing)", () => {
  beforeEach(() => {
    useAppStore.setState({ isTheOnlyUserMode: false });
    const mockUser = { roles: ["User"], username: "Anastasiia" };
    renderHeader({ currentUser: mockUser });
  });

  it("renders application title", () => {
    expect(
      screen.getByRole("heading", { name: "Flashcards Maker" }),
    ).toBeInTheDocument();
  });

  it("toggles hamburger menu open and closed when clicked", async () => {
    const user = userEvent.setup();
    const burgerButton = screen.getByRole("button", { name: /меню/i });
    expect(burgerButton).toHaveAttribute("aria-expanded", "false");

    await user.click(burgerButton);
    expect(burgerButton).toHaveAttribute("aria-expanded", "true");

    await user.click(burgerButton);
    expect(burgerButton).toHaveAttribute("aria-expanded", "false");
  });

  it("closes hamburger menu when a navigation link is clicked", async () => {
    const user = userEvent.setup();
    const headerElement = screen.getByRole("banner");
    const burgerButton = screen.getByRole("button", { name: /меню/i });
    expect(headerElement).toHaveAttribute("data-open", "false");

    await user.click(burgerButton);
    expect(headerElement).toHaveAttribute("data-open", "true");

    await user.click(screen.getByRole("link", { name: "Мої сети" }));

    await waitFor(() => {
      expect(headerElement).toHaveAttribute("data-open", "false");
    });
  });

  it("calls logout API when clicking logout button", async () => {
    const user = userEvent.setup();
    let apiCalled = false;

    server.use(
      http.post("*/api/auth/logout", () => {
        apiCalled = true;
        return HttpResponse.json({ message: "Вихід успішний" });
      }),
    );

    await user.click(screen.getByRole("button", { name: "Вийти" }));

    await waitFor(() => {
      expect(apiCalled).toBe(true);
    });
  });
});

describe("User Role Navigation and Profile", () => {
  it("renders links and a custom avatar for the User role", () => {
    const mockUser = {
      roles: ["User"],
      username: "Anastasiia",
      avatarUrl: "https://example.com/avatar.jpg",
    };

    renderHeader({ currentUser: mockUser });

    const nav = screen.getByRole("navigation", { name: "Основна навігація" });
    expect(
      within(nav).getByRole("link", { name: "Головна" }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("link", { name: "Мої сети" }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("link", { name: /Профіль/i }),
    ).toBeInTheDocument();
    expect(
      within(nav).getByRole("link", { name: "Налаштування" }),
    ).toBeInTheDocument();
    expect(
      within(nav).queryByRole("link", { name: "Скарги" }),
    ).not.toBeInTheDocument();

    expect(screen.getByAltText("Avatar")).toHaveAttribute(
      "src",
      mockUser.avatarUrl,
    );
  });

  it("falls back to default profile avatar if avatarUrl is missing", () => {
    renderHeader({ currentUser: { roles: ["User"], username: "Anastasiia" } });

    const nav = screen.getByRole("navigation", { name: "Основна навігація" });
    expect(within(nav).getByRole("img")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderHeader({
      currentUser: { roles: ["User"], username: "Anastasiia" },
    });

    await expectNoAxeViolations(container);
  });
});
