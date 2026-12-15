import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { server } from "../../../../setupTests";
import { expectNoAxeViolations } from "../../../axe";
import type { FlashcardSet } from "../../../../types/models";
import SetForm from "../../../../features/sets/forms/SetForm";

interface SetPayload {
  name: string;
  description?: string;
  isPublic: boolean;
  toLang?: string;
  fromLang?: string;
}

interface AiGeneratePayload {
  prompt: FormDataEntryValue | null;
  file: FormDataEntryValue | null;
  cardsCount: FormDataEntryValue | null;
}

const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
};

vi.mock("../../../../hooks/useSetTypes", () => ({
  useSetTypes: () => [
    { id: 0, name: "Мовні сети" },
    { id: 1, name: "Предметні сети" },
  ],
}));

describe("SetForm - Normal Mode & Language Selects", () => {
  it("renders default fields and default language values", () => {
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByLabelText(/Назва сету/i)).toHaveValue("");
    expect(screen.getByLabelText(/Опис сету/i)).toHaveValue("");
    expect(screen.getByLabelText(/Мова сету/i)).toHaveValue("uk");
  });

  it("toggles term language select visibility based on set type", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);
    const typeSelect = screen.getByLabelText(/Що вивчаємо/i);

    await user.selectOptions(typeSelect, "0");
    expect(screen.getByLabelText(/Мова термінів/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Мова означень/i)).toBeInTheDocument();

    await user.selectOptions(typeSelect, "1");
    expect(screen.queryByLabelText(/Мова термінів/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Мова сету/i)).toBeInTheDocument();
  });

  it("marks name field invalid with accessible description on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    const nameInput = screen.getByLabelText(/Назва сету/i);
    await waitFor(() => {
      expect(nameInput).toBeInvalid();
      expect(nameInput).toHaveAccessibleDescription("Введіть назву сету");
    });
  });

  it("fills all fields and sends correct payload on submit", async () => {
    const user = userEvent.setup();
    const mockOnClose = vi.fn();
    renderWithProviders(<SetForm isOpen={true} onClose={mockOnClose} />);

    let sentPayload: SetPayload | null = null;
    server.use(
      http.post("*/api/my-sets", async ({ request }) => {
        const body = (await request.json()) as SetPayload;
        sentPayload = body;
        return HttpResponse.json({ id: 1, ...body }, { status: 201 });
      }),
    );

    await user.selectOptions(screen.getByLabelText(/Що вивчаємо/i), "1");
    await user.type(
      screen.getByLabelText(/Назва сету/i),
      "Тестовий сет для перевірки",
    );
    await user.selectOptions(screen.getByLabelText(/Мова сету/i), "uk");
    await user.click(screen.getByRole("switch", { name: "Публічний" }));
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(sentPayload).toMatchObject({
        name: "Тестовий сет для перевірки",
        isPublic: true,
        toLang: "uk",
      });
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = renderWithProviders(
      <SetForm isOpen={true} onClose={vi.fn()} />,
    );

    await expectNoAxeViolations(container);
  });
});

describe("SetForm - AI Generation Mode", () => {
  it("displays AI prompt and generate button when AI mode is enabled", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    await user.click(screen.getByRole("switch", { name: "ШІ" }));

    expect(screen.getByLabelText(/Промт для генерації/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Згенерувати" }),
    ).toBeInTheDocument();
  });

  it("generates cards, populates form with generated data, and exits AI mode", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    const aiToggle = screen.getByRole("switch", { name: "ШІ" });
    await user.click(aiToggle);

    server.use(
      http.post("*/api/my-sets/generate", () => {
        return HttpResponse.json({
          setInfo: {
            type: 0,
            toLang: "uk",
            fromLang: "en",
            name: "AI Generated Set",
            description: "Generated description",
            isPublic: false,
          },
          flashcards: [{ term: "Test", definition: "Тест" }],
        });
      }),
    );

    await user.type(
      screen.getByLabelText(/Промт для генерації/i),
      "Зроби словник IT термінів",
    );
    await user.click(screen.getByRole("button", { name: "Згенерувати" }));

    await waitFor(() => {
      expect(screen.getByText("Test")).toBeInTheDocument();
      expect(screen.getByLabelText(/Назва сету/i)).toHaveValue(
        "AI Generated Set",
      );
      expect(aiToggle).not.toBeChecked();
    });
  });

  it("sends cardsCount when limit checkbox is enabled", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    await user.click(screen.getByRole("switch", { name: "ШІ" }));

    let sentAiPayload: AiGeneratePayload | null = null;
    server.use(
      http.post("*/api/my-sets/generate", async ({ request }) => {
        const formData = await request.formData();
        sentAiPayload = {
          prompt: formData.get("prompt"),
          file: formData.get("file"),
          cardsCount: formData.get("cardsCount"),
        };

        return HttpResponse.json({
          setInfo: {
            type: 0,
            toLang: "uk",
            fromLang: "en",
            name: "Set",
            description: "",
            isPublic: false,
          },
          flashcards: [{ term: "A", definition: "Б" }],
        });
      }),
    );

    await user.type(
      screen.getByLabelText(/Промт для генерації/i),
      "Промт для генерації з опціями",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Обмежити кількість карток" }),
    );
    await user.click(screen.getByRole("button", { name: "Згенерувати" }));

    await waitFor(() => {
      expect(sentAiPayload).not.toBeNull();
      expect(sentAiPayload?.prompt).toBe("Промт для генерації з опціями");
      expect(sentAiPayload?.file).toBeNull();
      expect(sentAiPayload?.cardsCount).toBe("10");
    });
  });

  it("uploads file when file checkbox is active and omits cardsCount", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SetForm isOpen={true} onClose={vi.fn()} />);

    await user.click(screen.getByRole("switch", { name: "ШІ" }));

    let sentBodyText: string | null = null;
    server.use(
      http.post("*/api/my-sets/generate", async ({ request }) => {
        sentBodyText = await request.text();

        return HttpResponse.json({
          setInfo: {
            type: 0,
            toLang: "uk",
            fromLang: "en",
            name: "File Set",
            description: "",
            isPublic: false,
          },
          flashcards: [{ term: "FileTerm", definition: "ФайлВизначення" }],
        });
      }),
    );

    await user.type(
      screen.getByLabelText(/Промт для генерації/i),
      "Згенеруй з файлу",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Додати файл для генерації" }),
    );

    const fileInput = screen.getByLabelText(/Файл не вибрано/i);
    const fakeFile = new File(["dummy content"], "test-notes.txt", {
      type: "text/plain",
    });

    await user.upload(fileInput, fakeFile);
    await user.click(screen.getByRole("button", { name: "Згенерувати" }));

    await waitFor(() => {
      expect(sentBodyText).not.toBeNull();
      expect(sentBodyText).toContain('name="prompt"');
      expect(sentBodyText).toContain("Згенеруй з файлу");
      expect(sentBodyText).toContain('name="file"');
      expect(sentBodyText).toContain("Content-Type: text/plain");
      expect(sentBodyText).not.toContain('name="cardsCount"');
    });
  });
});

describe("SetForm - Edit Mode (Full Update)", () => {
  it("prepopulates fields and sends updated payload via PUT", async () => {
    const user = userEvent.setup();
    const mockInitialSet: FlashcardSet = {
      id: 5,
      name: "Old Name",
      description: "Old Description",
      type: 0,
      toLang: "uk",
      fromLang: "en",
      isPublic: false,
      flashcardsCount: 0,
    };

    const mockOnClose = vi.fn();
    renderWithProviders(
      <SetForm
        isOpen={true}
        onClose={mockOnClose}
        initialData={mockInitialSet}
      />,
    );

    expect(
      screen.queryByRole("switch", { name: "ШІ" }),
    ).not.toBeInTheDocument();

    let sentPayload: SetPayload | null = null;
    server.use(
      http.put("*/api/my-sets/5", async ({ request }) => {
        sentPayload = (await request.json()) as SetPayload;
        return HttpResponse.json({ success: true }, { status: 200 });
      }),
    );

    const nameInput = screen.getByLabelText(/Назва сету/i);
    const descInput = screen.getByLabelText(/Опис сету/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Fully Updated Name");
    await user.clear(descInput);
    await user.type(descInput, "Fully Updated Description");
    await user.selectOptions(screen.getByLabelText(/Що вивчаємо/i), "0");
    await user.selectOptions(screen.getByLabelText(/Мова означень/i), "en");
    await user.selectOptions(screen.getByLabelText(/Мова термінів/i), "uk");
    await user.click(screen.getByRole("switch", { name: "Публічний" }));
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(sentPayload).toMatchObject({
        name: "Fully Updated Name",
        description: "Fully Updated Description",
        toLang: "en",
        fromLang: "uk",
        isPublic: true,
      });
    });
  });
});
