import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import toast from "react-hot-toast";
import ChangePasswordPage from "../../../../pages/auth/reset-password/ChangePasswordPage";

const setUrlParams = (
  params = "?email=mika.akima.22@gmail.com&token=valid-token",
) => {
  window.history.pushState({}, "Test page", `/change-password${params}`);
};

const renderPage = () =>
  render(
    <BrowserRouter>
      <ChangePasswordPage />
    </BrowserRouter>,
  );

describe("ChangePasswordPage - Form and local validation", () => {
  it("redirects (renders no submit button) if email or token is missing in URL", () => {
    setUrlParams("");
    renderPage();

    expect(
      screen.queryByRole("button", { name: "Оновити пароль" }),
    ).not.toBeInTheDocument();
  });

  describe("With valid parameters", () => {
    beforeEach(() => {
      setUrlParams();
    });

    it("loads with readonly email and empty password fields initially", () => {
      renderPage();

      const emailInput = screen.getByLabelText("Email");
      expect(emailInput).toHaveValue("mika.akima.22@gmail.com");
      expect(emailInput).toHaveAttribute("readonly");
      expect(screen.getByLabelText("Новий пароль")).toHaveValue("");
      expect(screen.getByLabelText("Підтвердження паролю")).toHaveValue("");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("displays error when passwords do not match", async () => {
      const user = userEvent.setup();
      renderPage();

      await user.type(screen.getByLabelText("Новий пароль"), "Password123!");
      await user.type(
        screen.getByLabelText("Підтвердження паролю"),
        "Different123!",
      );
      await user.click(screen.getByRole("button", { name: "Оновити пароль" }));

      const confirmInput = screen.getByLabelText("Підтвердження паролю");
      await waitFor(() => {
        expect(confirmInput).toBeInvalid();
        expect(confirmInput).toHaveAccessibleDescription(
          expect.stringContaining("не збігаються"),
        );
      });
    });

    it("displays error when password consists only of spaces", async () => {
      const user = userEvent.setup();
      renderPage();

      await user.type(screen.getByLabelText("Новий пароль"), "      ");
      await user.type(screen.getByLabelText("Підтвердження паролю"), "      ");
      await user.click(screen.getByRole("button", { name: "Оновити пароль" }));

      expect(
        await screen.findByText(/не може складатися лише з пробілів/i),
      ).toBeInTheDocument();
    });
  });
});

describe("ChangePasswordPage - API interaction (MSW)", () => {
  beforeEach(() => {
    setUrlParams();
  });

  it("displays backend toast error when token is invalid", async () => {
    const user = userEvent.setup();
    const toastSpy = vi.spyOn(toast, "error");

    server.use(
      http.post("*/api/auth/change-password", () => {
        return HttpResponse.json(
          { global: ["Invalid token."] },
          { status: 400 },
        );
      }),
    );

    renderPage();

    await user.type(screen.getByLabelText("Новий пароль"), "Password123!");
    await user.type(
      screen.getByLabelText("Підтвердження паролю"),
      "Password123!",
    );
    await user.click(screen.getByRole("button", { name: "Оновити пароль" }));

    await waitFor(() => {
      expect(toastSpy).toHaveBeenCalledWith(
        "Invalid token.",
        expect.objectContaining({ className: "toast-error" }),
      );
    });
  });

  it("displays custom backend error when password was used before", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/change-password", () => {
        return HttpResponse.json(
          { newPassword: ["Новий пароль не може бути таким самим, як старий"] },
          { status: 400 },
        );
      }),
    );

    renderPage();

    await user.type(screen.getByLabelText("Новий пароль"), "OldPassword123!");
    await user.type(
      screen.getByLabelText("Підтвердження паролю"),
      "OldPassword123!",
    );
    await user.click(screen.getByRole("button", { name: "Оновити пароль" }));

    expect(
      await screen.findByText(/таким самим, як старий/i),
    ).toBeInTheDocument();
  });
});
