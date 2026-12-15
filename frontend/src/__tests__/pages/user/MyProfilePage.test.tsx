import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import { AuthContext } from "../../../providers/authContext";
import type { UserProfile } from "../../../types/models";
import MyProfilePage from "../../../pages/user/MyProfilePage";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

beforeEach(() => {
  server.use(
    http.put("*/users/me", async ({ request }) => {
      const formData = await request.formData();
      const userName = formData.get("UserName");

      if (userName === "existing_user") {
        return HttpResponse.json(
          { message: "Користувач з таким ім'ям вже існує" },
          { status: 400 },
        );
      }

      return HttpResponse.json({ success: true });
    }),
  );
});

const mockUser: UserProfile = {
  userName: "test_user",
  email: "test@example.com",
  createdAt: "2023-01-01T00:00:00",
  avatarUrl: null,
  isPublic: true,
  setsCount: 0,
  flashcardsCount: 0,
  completedSets: 0,
  masteredCards: 0,
};

const renderPage = (user: UserProfile = mockUser) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ isAuth: true, user }}>
        <MyProfilePage />
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
};

describe("MyProfilePage - Render and Actions", () => {
  it("renders user profile information initially without save button", () => {
    renderPage();

    expect(
      screen.getByRole("button", { name: "test_user" }),
    ).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /зберегти зміни/i }),
    ).not.toBeInTheDocument();
  });

  it("enables name editing, shows save/cancel buttons, and restores on cancel", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "test_user" }));

    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("test_user");

    await user.clear(input);
    await user.type(input, "new_username");

    expect(
      screen.getByRole("button", { name: /зберегти зміни/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Скасувати зміни" }));

    expect(
      screen.getByRole("button", { name: "test_user" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /зберегти зміни/i }),
    ).not.toBeInTheDocument();
  });

  it("removes avatar preview and shows save button when remove avatar is clicked", async () => {
    const user = userEvent.setup();
    renderPage({
      ...mockUser,
      avatarUrl: "https://example.com/avatar.jpg",
    });

    await user.click(
      screen.getByRole("button", { name: "Видалити зображення" }),
    );

    expect(screen.queryByAltText("Avatar")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /зберегти зміни/i }),
    ).toBeInTheDocument();
  });

  it("submits form and hides save button on success", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "test_user" }));
    const input = screen.getByRole("textbox");

    await user.clear(input);
    await user.type(input, "updated_user");
    await user.click(screen.getByRole("button", { name: /зберегти зміни/i }));

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /зберегти зміни/i }),
      ).not.toBeInTheDocument();
    });
  });
});

describe("MyProfilePage - Validation and Errors", () => {
  it("shows Zod validation error when username contains invalid characters", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "test_user" }));
    const input = screen.getByRole("textbox");

    await user.clear(input);
    await user.type(input, "invalid name!");

    expect(
      await screen.findByText(
        "Ім'я користувача може містити лише латинські літери, цифри, крапки та підкреслення",
      ),
    ).toBeInTheDocument();
  });

  it("keeps save button visible when server returns error", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "test_user" }));
    const input = screen.getByRole("textbox");

    await user.clear(input);
    await user.type(input, "existing_user");
    await user.click(screen.getByRole("button", { name: /зберегти зміни/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /зберегти зміни/i }),
      ).toBeInTheDocument();
    });
  });
});
