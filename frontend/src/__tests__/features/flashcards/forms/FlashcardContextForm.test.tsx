import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import type { Flashcard, FlashcardContext } from "../../../../types/models";
import FlashcardContextForm from "../../../../features/flashcards/forms/FlashcardContextForm";

interface ContextPayload {
  sentence: string;
  translation: string;
}

const renderWithRouterAndProviders = (
  ui: ReactElement,
  { route = "/sets/10/cards" }: { route?: string } = {},
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/sets/:id/cards" element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

describe("FlashcardContextForm - Create Mode", () => {
  const mockCard: Flashcard = { id: 5, term: "Apple", definition: "Яблуко" };

  it("renders empty fields and placeholder with term", () => {
    renderWithRouterAndProviders(
      <FlashcardContextForm isOpen={true} onClose={vi.fn()} card={mockCard} />,
    );

    expect(
      screen.getByRole("heading", { name: "Додати контекст" }),
    ).toBeInTheDocument();

    const sentenceInput = screen.getByLabelText("Речення");
    expect(sentenceInput).toHaveValue("");
    expect(sentenceInput).toHaveAttribute(
      "placeholder",
      expect.stringContaining("Apple"),
    );
    expect(screen.getByLabelText("Переклад")).toHaveValue("");
  });

  it("marks both fields invalid with error descriptions on empty submit", async () => {
    const user = userEvent.setup();
    renderWithRouterAndProviders(
      <FlashcardContextForm isOpen={true} onClose={vi.fn()} card={mockCard} />,
    );

    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    const sentenceInput = screen.getByLabelText("Речення");
    const translationInput = screen.getByLabelText("Переклад");

    await waitFor(() => {
      expect(sentenceInput).toBeInvalid();
      expect(sentenceInput).toHaveAccessibleDescription(
        "Введіть приклад речення",
      );
      expect(translationInput).toBeInvalid();
      expect(translationInput).toHaveAccessibleDescription(
        "Переклад речення обов'язковий",
      );
    });
  });

  it("creates context via POST request", async () => {
    const user = userEvent.setup();
    const mockOnClose = vi.fn();
    let sentPayload: ContextPayload | null = null;

    server.use(
      http.post("*/api/sets/10/flashcards/5/contexts", async ({ request }) => {
        const body = (await request.json()) as ContextPayload;
        sentPayload = body;
        return HttpResponse.json({ id: 100, ...body }, { status: 201 });
      }),
    );

    renderWithRouterAndProviders(
      <FlashcardContextForm
        isOpen={true}
        onClose={mockOnClose}
        card={mockCard}
      />,
    );

    await user.type(screen.getByLabelText("Речення"), "I ate an apple.");
    await user.type(screen.getByLabelText("Переклад"), "Я зїв яблуко.");
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(sentPayload).toEqual({
        sentence: "I ate an apple.",
        translation: "Я зїв яблуко.",
      });
    });
  });
});

describe("FlashcardContextForm - Edit Mode", () => {
  const mockCard: Flashcard = { id: 5, term: "Apple", definition: "Яблуко" };
  const mockInitialContext: FlashcardContext = {
    id: 42,
    sentence: "Old sentence",
    translation: "Старий переклад",
  };

  it("prepopulates fields and sends PUT request on submit", async () => {
    const user = userEvent.setup();
    const mockOnClose = vi.fn();
    let sentPayload: ContextPayload | null = null;
    let requestedContextId: string | null = null;

    server.use(
      http.put(
        "*/api/sets/10/flashcards/5/contexts/42",
        async ({ request }) => {
          requestedContextId = "42";
          sentPayload = (await request.json()) as ContextPayload;
          return HttpResponse.json({ success: true }, { status: 200 });
        },
      ),
    );

    renderWithRouterAndProviders(
      <FlashcardContextForm
        isOpen={true}
        onClose={mockOnClose}
        card={mockCard}
        initialData={mockInitialContext}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Редагувати" }),
    ).toBeInTheDocument();

    const sentenceInput = screen.getByLabelText("Речення");
    const translationInput = screen.getByLabelText("Переклад");

    expect(sentenceInput).toHaveValue("Old sentence");
    expect(translationInput).toHaveValue("Старий переклад");

    await user.clear(sentenceInput);
    await user.type(sentenceInput, "Updated sentence");
    await user.clear(translationInput);
    await user.type(translationInput, "Оновлений переклад");
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(requestedContextId).toBe("42");
      expect(sentPayload).toEqual({
        sentence: "Updated sentence",
        translation: "Оновлений переклад",
      });
    });
  });
});
