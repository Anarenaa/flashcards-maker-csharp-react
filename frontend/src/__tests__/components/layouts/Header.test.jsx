import { render, fireEvent, waitFor, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import Header from "../../../components/layouts/Header";

describe("Base Interaction and API (Logout/Routing)", () => {
  beforeEach(() => {
    const mockUser = { roles: ["User"], username: "Anastasiia" };
    render(
      <BrowserRouter>
        <Header currentUser={mockUser} />
      </BrowserRouter>,
    );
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

  it("should successfully call logout API and handle window reload on submit", async () => {
    let apiCalled = false;

    server.use(
      http.post("*/api/auth/logout", () => {
        apiCalled = true;
        return HttpResponse.json({ message: "Вихід успішний" });
      }),
    );

    const fakeLocation = { href: "http://localhost:5173", assign: vi.fn() };
    vi.stubGlobal("location", fakeLocation);

    const logoutButton = screen.getByRole("button", { name: "Вийти" });
    fireEvent.submit(logoutButton.closest("form"));

    await waitFor(() => {
      expect(apiCalled).toBe(true);
      expect(fakeLocation.assign).toHaveBeenCalledWith("/");
    });

    vi.unstubAllGlobals();
  });
});

describe("User Role Navigation and Profile", () => {
  it("should render links and a custom avatar specifically for the User role", () => {
    const mockUser = {
      roles: ["User"],
      username: "Anastasiia",
      avatarUrl: "https://example.com/avatar.jpg",
    };

    render(
      <BrowserRouter>
        <Header currentUser={mockUser} />
      </BrowserRouter>,
    );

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

    const { container } = render(
      <BrowserRouter>
        <Header currentUser={userWithoutAvatar} />
      </BrowserRouter>,
    );

    const fallbackAvatar = container.querySelector("nav img");
    expect(fallbackAvatar).not.toBeNull();
  });
});
