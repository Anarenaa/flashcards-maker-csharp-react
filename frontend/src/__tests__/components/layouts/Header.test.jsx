import { render, fireEvent, waitFor, screen } from "@testing-library/react";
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

  it("should successfully render application title", () => {
    expect(
      screen.getByRole("heading", { name: "Flashcards Maker" }),
    ).toBeInTheDocument();
  });

  it("should toggle active state on hamburger menu when clicked", () => {
    const burgerButton = screen.getByRole("button", { name: /меню/i });
    expect(burgerButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(burgerButton);
    expect(burgerButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(burgerButton);
    expect(burgerButton).toHaveAttribute("aria-expanded", "false");
  });

  it("should automatically close the hamburger menu when a navigation link is clicked", async () => {
    const headerElement = screen.getByRole("banner");
    const burgerButton = screen.getByRole("button", { name: /меню/i });
    expect(headerElement).toHaveAttribute("data-open", "false");

    fireEvent.click(burgerButton);
    expect(headerElement).toHaveAttribute("data-open", "true");

    fireEvent.click(screen.getByRole("link", { name: "Мої сети" }));

    await waitFor(() => {
      expect(headerElement).toHaveAttribute("data-open", "false");
    });
  });

  it("should successfully call logout API on submit", async () => {
    let apiCalled = false;

    server.use(
      http.post("*/api/auth/logout", () => {
        apiCalled = true;
        return HttpResponse.json({ message: "Вихід успішний" });
      }),
    );

    const logoutButton = screen.getByRole("button", { name: "Вийти" });
    fireEvent.submit(logoutButton.closest("form"));

    await waitFor(() => {
      expect(apiCalled).toBe(true);
    });
  });
});

describe("User Role Navigation and Profile", () => {
  it("should render links and a custom avatar specifically for the User role", () => {
    const mockUser = {
      roles: ["User"],
      username: "Anastasiia",
      avatarUrl: "https://example.com/avatar.jpg",
    };

    renderHeader({ currentUser: mockUser });

    const linksText = screen
      .getAllByRole("link")
      .map((link) => link.textContent.trim());

    expect(linksText).toContain("Головна");
    expect(linksText).toContain("Мої сети");
    expect(linksText).toContain("Профіль");
    expect(linksText).toContain("Налаштування");
    expect(linksText).not.toContain("Скарги");

    const avatarImg = screen.getByAltText("Avatar");
    expect(avatarImg).toHaveAttribute("src", mockUser.avatarUrl);
  });

  it("should fall back to default profile icon if avatarUrl is missing", () => {
    const userWithoutAvatar = { roles: ["User"], username: "Anastasiia" };

    const { container } = renderHeader({ currentUser: userWithoutAvatar });

    const fallbackAvatar = container.querySelector("nav img");
    expect(fallbackAvatar).not.toBeNull();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderHeader({
      currentUser: { roles: ["User"], username: "Anastasiia" },
    });

    await expectNoAxeViolations(container);
  });
});
