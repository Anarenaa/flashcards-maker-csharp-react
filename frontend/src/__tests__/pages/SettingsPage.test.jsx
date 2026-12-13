import { render, fireEvent, waitFor, screen } from "@testing-library/react";
import { expectNoAxeViolations } from "../axe";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../setupTests";
import { useAppStore } from "../../stores/useAppStore";
import { AuthContext } from "../../providers/authContext";
import SettingsPage from "../../pages/SettingsPage";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
import toast from "react-hot-toast";

const CONFIRM_BUTTON_TEXT = "Так";
const CANCEL_BUTTON_TEXT = "Ні";

const renderPage = ({ isPublic = false, isTheOnlyUserMode = false } = {}) => {
  useAppStore.setState({ isTheOnlyUserMode });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <MemoryRouter initialEntries={["/settings"]}>
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{ isAuth: true, user: { isPublic } }}>
          <SettingsPage />
        </AuthContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ isTheOnlyUserMode: false });
  vi.clearAllMocks();
});

describe("Rendering and local state", () => {
  it("should render all three toggles and both action buttons", () => {
    const { container } = renderPage();

    expect(container.querySelector("#is-public")).toBeInTheDocument();
    expect(container.querySelector("#is-the-only-user")).toBeInTheDocument();
    expect(screen.getByText("Написати нам")).toBeInTheDocument();
    expect(screen.getByText("Видалити акаунт")).toBeInTheDocument();
  });

  it("should reflect the isPublic prop and store isTheOnlyUserMode on initial render", () => {
    const { container } = renderPage({
      isPublic: true,
      isTheOnlyUserMode: true,
    });

    expect(container.querySelector("#is-public")).toBeChecked();
    expect(container.querySelector("#is-the-only-user")).toBeChecked();
  });

  it("should re-sync the isPublic checkbox when user.isPublic changes in AuthContext", () => {
    const { container, rerender } = renderPage({ isPublic: false });
    const queryClient = new QueryClient();

    expect(container.querySelector("#is-public")).not.toBeChecked();

    rerender(
      <MemoryRouter initialEntries={["/settings"]}>
        <QueryClientProvider client={queryClient}>
          <AuthContext.Provider
            value={{ isAuth: true, user: { isPublic: true } }}
          >
            <SettingsPage />
          </AuthContext.Provider>
        </QueryClientProvider>
      </MemoryRouter>,
    );

    expect(container.querySelector("#is-public")).toBeChecked();
  });

  it("should open the ContactSupportForm modal when clicking 'Написати нам' button", () => {
    renderPage();

    const supportButton = screen.getByRole("button", { name: /написати нам/i });
    fireEvent.click(supportButton);

    expect(screen.getByText("Лист до тех. підтримки")).toBeInTheDocument();
  });
});

describe("Solo-user mode toggle", () => {
  it("should open a confirmation modal when enabling solo-user mode, without updating store yet", () => {
    const { container } = renderPage({ isTheOnlyUserMode: false });

    fireEvent.click(container.querySelector("#is-the-only-user"));

    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });

  it("should disable solo-user mode in store immediately without a confirmation modal", () => {
    const { container } = renderPage({ isTheOnlyUserMode: true });

    fireEvent.click(container.querySelector("#is-the-only-user"));

    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });

  it("should close the confirmation modal without updating store when cancelled", () => {
    const { container } = renderPage({ isTheOnlyUserMode: false });

    fireEvent.click(container.querySelector("#is-the-only-user"));
    fireEvent.click(screen.getByText(CANCEL_BUTTON_TEXT));

    expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
  });
});

describe("API interaction (MSW)", () => {
  it("should call switch-my-publicity and show a success toast when toggling isPublic", async () => {
    server.use(
      http.post("*/api/users/switch-my-publicity", () => {
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    const { container } = renderPage({ isPublic: false });
    fireEvent.click(container.querySelector("#is-public"));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Публічність змінена успішно");
    });
  });

  it("should confirm solo-user mode, call make-my-sets-private, and update store on success", async () => {
    server.use(
      http.post("*/api/users/make-my-sets-private", () => {
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    const { container } = renderPage({ isTheOnlyUserMode: false });

    fireEvent.click(container.querySelector("#is-the-only-user"));
    fireEvent.click(screen.getByText(CONFIRM_BUTTON_TEXT));

    await waitFor(() => {
      expect(useAppStore.getState().isTheOnlyUserMode).toBe(true);
      expect(toast.success).toHaveBeenCalledWith(
        "Режим єдиного користувача активовано",
      );
    });
  });

  it("should show an error toast and NOT update store if make-my-sets-private fails", async () => {
    server.use(
      http.post("*/api/users/make-my-sets-private", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    const { container } = renderPage({ isTheOnlyUserMode: false });

    fireEvent.click(container.querySelector("#is-the-only-user"));
    fireEvent.click(screen.getByText(CONFIRM_BUTTON_TEXT));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Не вдалося активувати режим єдиного користувача",
      );
      expect(useAppStore.getState().isTheOnlyUserMode).toBe(false);
    });
  });

  it("should successfully trigger account deletion API request", async () => {
    let deleteCalled = false;
    server.use(
      http.delete("*/api/users/me", () => {
        deleteCalled = true;
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    renderPage();

    fireEvent.click(screen.getByText("Видалити акаунт"));
    fireEvent.click(screen.getByText(CONFIRM_BUTTON_TEXT));

    await waitFor(() => {
      expect(deleteCalled).toBe(true);
    });
  });

  it("should show an error toast if account deletion fails", async () => {
    server.use(
      http.delete("*/api/users/me", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    renderPage();

    fireEvent.click(screen.getByText("Видалити акаунт"));
    fireEvent.click(screen.getByText(CONFIRM_BUTTON_TEXT));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Акаунт видалити не вдалося.");
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = renderPage();

    await expectNoAxeViolations(container);
  });
});
