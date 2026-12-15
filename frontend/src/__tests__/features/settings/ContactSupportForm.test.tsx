import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import { expectNoAxeViolations } from "../../axe";
import ContactSupportForm, {
  type ContactSupportFormProps,
} from "../../../features/settings/ContactSupportForm";

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
import toast from "react-hot-toast";

const renderForm = (props: Partial<ContactSupportFormProps> = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const defaultProps: ContactSupportFormProps = {
    isOpen: true,
    onClose: vi.fn(),
  };

  const utils = render(
    <QueryClientProvider client={queryClient}>
      <ContactSupportForm {...defaultProps} {...props} />
    </QueryClientProvider>,
  );

  return {
    ...utils,
    onClose: props.onClose ?? defaultProps.onClose,
  };
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ContactSupportForm - Rendering and Validation", () => {
  it("does not render dialog when isOpen is false", () => {
    renderForm({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders title, inputs, and submit button when open", () => {
    renderForm();

    expect(
      screen.getByRole("heading", { name: "Лист до тех. підтримки" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Тема")).toBeInTheDocument();
    expect(screen.getByLabelText("Текст")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Відправити" }),
    ).toBeInTheDocument();
  });

  it("marks empty fields invalid with accessible descriptions on submit", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Відправити" }));

    const subjectInput = screen.getByLabelText("Тема");
    const messageInput = screen.getByLabelText("Текст");

    await waitFor(() => {
      expect(subjectInput).toBeInvalid();
      expect(subjectInput).toHaveAccessibleDescription("Введіть тему листа");
      expect(messageInput).toBeInvalid();
      expect(messageInput).toHaveAccessibleDescription(
        "Введіть текст-звернення",
      );
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = renderForm();

    await expectNoAxeViolations(container);
  });
});

describe("ContactSupportForm - API interaction (MSW)", () => {
  it("sends the form, closes modal, and shows success toast", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/emails/to-support", () => {
        return HttpResponse.json({}, { status: 200 });
      }),
    );

    const onClose = vi.fn();
    renderForm({ onClose });

    await user.type(screen.getByLabelText("Тема"), "Проблема з входом");
    await user.type(
      screen.getByLabelText("Текст"),
      "Не можу зайти в аккаунт після оновлення.",
    );
    await user.click(screen.getByRole("button", { name: "Відправити" }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Ваш лист успішно надіслано.");
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("shows error toast if request fails", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/emails/to-support", () => {
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    renderForm();

    await user.type(screen.getByLabelText("Тема"), "Тест помилки");
    await user.type(
      screen.getByLabelText("Текст"),
      "Текст тестового повідомлення.",
    );
    await user.click(screen.getByRole("button", { name: "Відправити" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Лист не вдалося надіслати");
    });
  });
});
