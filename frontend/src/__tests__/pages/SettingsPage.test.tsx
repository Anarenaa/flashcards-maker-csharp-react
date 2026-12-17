import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../axe";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../setupTests";
import { useAppStore } from "../../stores/useAppStore";
import { AuthContext } from "../../providers/authContext";
import type { UserProfile } from "../../types/models";
import SettingsPage from "../../pages/SettingsPage";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
import toast from "react-hot-toast";

interface RenderPageOptions {
  isPublic?: boolean;
  isTheOnlyUserMode?: boolean;
}

const makeUser = (isPublic: boolean): UserProfile => ({
  userName: "test_user",
  email: "test@example.com",
  isPublic,
  setsCount: 0,
  flashcardsCount: 0,
  completedSets: 0,
  masteredCards: 0,
});

const renderPage = ({
  isPublic = false,
  isTheOnlyUserMode = false,
}: RenderPageOptions = {}) => {
  useAppStore.setState({ isTheOnlyUserMode });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <MemoryRouter initialEntries={["/settings"]}>
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider
          value={{ isAuth: true, user: makeUser(isPublic) }}
        >
          <SettingsPage />
        </AuthContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({
    isTheOnlyUserMode: false,
    activeUserKey: null,
    soloModeByUser: {},
  });
  vi.clearAllMocks();
});

describe("SettingsPage - Rendering and local state", () => {
  it("renders both switches and both action buttons", () => {
    renderPage();

    expect(
      screen.getByRole("switch", { name: "Приватний профіль" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Написати нам" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Видалити акаунт" }),
    ).toBeInTheDocument();
  });

  it("reflects private profile state and store isTheOnlyUserMode on initial render", () => {
    renderPage({ isPublic: false, isTheOnlyUserMode: true });

    expect(
      screen.getByRole("switch", { name: "Приватний профіль" }),
    ).toBeChecked();
    expect(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    ).toBeChecked();
  });

  it("re-syncs the private profile switch when user.isPublic changes in AuthContext", () => {
    const { rerender } = renderPage({ isPublic: false });
    const queryClient = new QueryClient();

    const pubSwitch = screen.getByRole("switch", { name: "Приватний профіль" });
    expect(pubSwitch).toBeChecked();

    rerender(
      <MemoryRouter initialEntries={["/settings"]}>
        <QueryClientProvider client={queryClient}>
          <AuthContext.Provider value={{ isAuth: true, user: makeUser(true) }}>
            <SettingsPage />
          </AuthContext.Provider>
        </QueryClientProvider>
      </MemoryRouter>,
    );

    expect(pubSwitch).not.toBeChecked();
  });

  it("isolates solo-user mode per user account when switching users", () => {
    useAppStore.getState().syncUser("user-1");
    useAppStore.getState().setTheOnlyUserMode(true);
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(true);

    useAppStore.getState().syncUser("user-2");
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);

    useAppStore.getState().syncUser("user-1");
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(true);
  });

  it("opens ContactSupportForm modal when clicking 'Написати нам'", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "Написати нам" }));

    expect(
      screen.getByRole("heading", { name: "Лист до тех. підтримки" }),
    ).toBeInTheDocument();
  });
});

describe("SettingsPage - Solo-user mode toggle", () => {
  it("opens a confirmation modal when enabling solo-user mode without updating store yet", async () => {
    const user = userEvent.setup();
    renderPage({ isTheOnlyUserMode: false });

    await user.click(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    );

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });

  it("disables solo-user mode immediately without a confirmation modal", async () => {
    const user = userEvent.setup();
    renderPage({ isTheOnlyUserMode: true });

    await user.click(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    );

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });

  it("closes the confirmation modal without updating store when cancelled", async () => {
    const user = userEvent.setup();
    renderPage({ isTheOnlyUserMode: false });

    await user.click(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    );
    await user.click(screen.getByRole("button", { name: "Ні" }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });
});

describe("SettingsPage - API interaction (MSW)", () => {
  it("calls switch-my-publicity and shows success toast when toggling isPublic", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/users/switch-my-publicity", () => {
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    renderPage({ isPublic: false });
    await user.click(screen.getByRole("switch", { name: "Приватний профіль" }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Публічність змінена успішно");
    });
  });

  it("confirms solo-user mode, calls make-my-sets-private, and updates store", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/users/make-my-sets-private", () => {
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    renderPage({ isTheOnlyUserMode: false });

    await user.click(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    );
    await user.click(screen.getByRole("button", { name: "Так" }));

    await waitFor(() => {
      expect(useAppStore.getState().isTheOnlyUserMode).toBe(true);
      expect(toast.success).toHaveBeenCalledWith(
        "Режим єдиного користувача активовано",
      );
    });
  });

  it("shows error toast and does NOT update store if make-my-sets-private fails", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/users/make-my-sets-private", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    renderPage({ isTheOnlyUserMode: false });

    await user.click(
      screen.getByRole("switch", { name: "Режим єдиного користувача" }),
    );
    await user.click(screen.getByRole("button", { name: "Так" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Не вдалося активувати режим єдиного користувача",
      );
      expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
    });
  });

  it("triggers account deletion API request on confirmation", async () => {
    const user = userEvent.setup();
    let deleteCalled = false;
    server.use(
      http.delete("*/api/users/me", () => {
        deleteCalled = true;
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    renderPage();

    await user.click(screen.getByRole("button", { name: "Видалити акаунт" }));
    await user.click(screen.getByRole("button", { name: "Так" }));

    await waitFor(() => {
      expect(deleteCalled).toBe(true);
    });
  });

  it("shows error toast if account deletion fails", async () => {
    const user = userEvent.setup();
    server.use(
      http.delete("*/api/users/me", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    renderPage();

    await user.click(screen.getByRole("button", { name: "Видалити акаунт" }));
    await user.click(screen.getByRole("button", { name: "Так" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Акаунт видалити не вдалося.");
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = renderPage();
    await expectNoAxeViolations(container);
  });
});
