import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "../../axe";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import LoginPage from "../../../pages/auth/LoginPage";

const renderLoginPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <LoginPage />
      </QueryClientProvider>
    </BrowserRouter>,
  );
};

describe("LoginPage - Form and local validation", () => {
  it("loads with empty inputs and no alerts initially", () => {
    renderLoginPage();

    expect(screen.getByLabelText("Нікнейм або email")).toHaveValue("");
    expect(screen.getByLabelText("Пароль")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("allows the user to fill out the form fields", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const usernameInput = screen.getByLabelText("Нікнейм або email");
    const passwordInput = screen.getByLabelText("Пароль");

    await user.type(usernameInput, "ananas");
    await user.type(passwordInput, "super-password-123");

    expect(usernameInput).toHaveValue("ananas");
    expect(passwordInput).toHaveValue("super-password-123");
  });

  it("marks fields invalid with accessible descriptions when submitting empty form", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole("button", { name: "Увійти" }));

    const usernameInput = screen.getByLabelText("Нікнейм або email");
    const passwordInput = screen.getByLabelText("Пароль");

    await waitFor(() => {
      expect(usernameInput).toBeInvalid();
      expect(usernameInput).toHaveAccessibleDescription(
        expect.stringContaining("ім'я"),
      );
      expect(passwordInput).toBeInvalid();
      expect(passwordInput).toHaveAccessibleDescription(
        expect.stringContaining("пароль"),
      );
    });
  });
});

describe("LoginPage - API interaction (MSW)", () => {
  it("logs in and navigates to /main on 200 OK", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/login", () => {
        return HttpResponse.json({
          message: "Вхід успішний",
          user: "mika.akima.22@gmail.com",
          userToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          redirectTo: "/",
        });
      }),
    );

    renderLoginPage();

    await user.type(
      screen.getByLabelText("Нікнейм або email"),
      "mika.akima.22@gmail.com",
    );
    await user.type(screen.getByLabelText("Пароль"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Увійти" }));

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(window.location.pathname).toBe("/main");
    });
  });

  it("displays error message when username or email is not found", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/login", () => {
        return HttpResponse.json(
          {
            UserNameOrEmail: [
              "Користувача з таким логіном або email не знайдено",
            ],
          },
          { status: 400 },
        );
      }),
    );

    renderLoginPage();

    await user.type(
      screen.getByLabelText("Нікнейм або email"),
      "unknown@gmail.com",
    );
    await user.type(screen.getByLabelText("Пароль"), "some-password");
    await user.click(screen.getByRole("button", { name: "Увійти" }));

    expect(
      await screen.findByText(
        "Користувача з таким логіном або email не знайдено",
      ),
    ).toBeInTheDocument();
  });

  it("displays custom backend error when password is incorrect", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/login", () => {
        return HttpResponse.json(
          { Password: ["Неправильний пароль"] },
          { status: 400 },
        );
      }),
    );

    renderLoginPage();

    await user.type(
      screen.getByLabelText("Нікнейм або email"),
      "mika.akima.22@gmail.com",
    );
    await user.type(screen.getByLabelText("Пароль"), "wrong-password-123");
    await user.click(screen.getByRole("button", { name: "Увійти" }));

    expect(await screen.findByText("Неправильний пароль")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderLoginPage();
    await expectNoAxeViolations(container);
  });
});
