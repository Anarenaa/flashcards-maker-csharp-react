import { render, waitFor, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import { expectNoAxeViolations } from "../../axe";
import RegisterPage from "../../../pages/auth/RegisterPage";

interface RegisterFormValues {
  userName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const renderRegisterPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <RegisterPage />
      </QueryClientProvider>
    </BrowserRouter>,
  );
};

async function fillRegisterForm(
  user: UserEvent,
  {
    userName = "ananas",
    email = "ananas@gmail.com",
    password = "Password123!",
    confirmPassword = "Password123!",
  }: RegisterFormValues = {},
) {
  if (userName) await user.type(screen.getByLabelText("Нікнейм"), userName);
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password) await user.type(screen.getByLabelText("Пароль"), password);
  if (confirmPassword) {
    await user.type(
      screen.getByLabelText("Підтвердження паролю"),
      confirmPassword,
    );
  }
}

describe("RegisterPage - Form and local validation", () => {
  it("loads with empty inputs and no alerts initially", () => {
    renderRegisterPage();

    expect(screen.getByLabelText("Нікнейм")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Пароль")).toHaveValue("");
    expect(screen.getByLabelText("Підтвердження паролю")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("displays errors for all empty fields on submit", async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Нікнейм")).toHaveAccessibleDescription(
        "Введіть ім'я користувача",
      );
      expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(
        "Введіть email",
      );
      expect(screen.getByLabelText("Пароль")).toHaveAccessibleDescription(
        "Введіть пароль",
      );
      expect(
        screen.getByLabelText("Підтвердження паролю"),
      ).toHaveAccessibleDescription("Підтвердіть пароль");
    });
  });

  it("displays error when username contains invalid characters", async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await fillRegisterForm(user, { userName: "ананас" });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText(
        "Ім'я користувача може містити лише латинські літери, цифри, крапки та підкреслення",
      ),
    ).toBeInTheDocument();
  });

  it("displays invalid email format error", async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await fillRegisterForm(user, { email: "invalid-email-format" });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText("Невірний формат email"),
    ).toBeInTheDocument();
  });

  it("displays error when passwords do not match", async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await fillRegisterForm(user, { confirmPassword: "Different123!" });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(await screen.findByText("Паролі не збігаються")).toBeInTheDocument();
  });

  it("displays error when password consists only of spaces", async () => {
    const user = userEvent.setup();
    renderRegisterPage();

    await fillRegisterForm(user, {
      password: "      ",
      confirmPassword: "      ",
    });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText("Пароль не може складатися лише з пробілів"),
    ).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderRegisterPage();
    await expectNoAxeViolations(container);
  });
});

describe("RegisterPage - API interaction (MSW)", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/register");
  });

  it("registers and navigates to /main on 200 OK", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/register", () => {
        return HttpResponse.json({ message: "Реєстрація та вхід успішні" });
      }),
    );

    renderRegisterPage();
    await fillRegisterForm(user);
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    await waitFor(() => {
      expect(window.location.pathname).toBe("/main");
    });
  });

  it("displays error when username already exists", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/register", () => {
        return HttpResponse.json(
          { UserName: ["Користувач з таким іменем вже існує"] },
          { status: 400 },
        );
      }),
    );

    renderRegisterPage();
    await fillRegisterForm(user, {
      userName: "existing_user",
      email: "new_email@gmail.com",
    });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText("Користувач з таким іменем вже існує"),
    ).toBeInTheDocument();
  });

  it("displays error when email already exists", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/register", () => {
        return HttpResponse.json(
          { Email: ["Користувач з таким email вже існує"] },
          { status: 400 },
        );
      }),
    );

    renderRegisterPage();
    await fillRegisterForm(user, { email: "existing@gmail.com" });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText("Користувач з таким email вже існує"),
    ).toBeInTheDocument();
  });

  it("displays error when password lacks a digit", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/auth/register", () => {
        return HttpResponse.json(
          {
            status: 400,
            errors: {
              Password: ["Пароль має містити хоча б одну цифру"],
            },
          },
          { status: 400 },
        );
      }),
    );

    renderRegisterPage();
    await fillRegisterForm(user, {
      password: "abcdef",
      confirmPassword: "abcdef",
    });
    await user.click(screen.getByRole("button", { name: "Зареєструватися" }));

    expect(
      await screen.findByText("Пароль має містити хоча б одну цифру"),
    ).toBeInTheDocument();
  });
});
