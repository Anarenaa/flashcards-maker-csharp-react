import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../../../../setupTests";
import { expectNoAxeViolations } from "../../../axe";
import type { Flashcard } from "../../../../types/models";
import FlashcardForm from "../../../../features/flashcards/forms/FlashcardForm";

interface FlashcardPayload {
  term: string;
  definition: string;
}

const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

describe("FlashcardForm - Create Mode", () => {
  it("renders empty fields when creating a new card", () => {
    renderWithProviders(
      <FlashcardForm isOpen={true} onClose={vi.fn()} setId={1} />,
    );

    expect(
      screen.getByRole("heading", { name: "Нова картка" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Термін")).toHaveValue("");
    expect(screen.getByLabelText("Визначення")).toHaveValue("");
  });

  it("marks both fields invalid with accessible error descriptions on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <FlashcardForm isOpen={true} onClose={vi.fn()} setId={1} />,
    );

    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    const termInput = screen.getByLabelText("Термін");
    const defInput = screen.getByLabelText("Визначення");

    await waitFor(() => {
      expect(termInput).toBeInvalid();
      expect(termInput).toHaveAccessibleDescription("Введіть термін");
      expect(defInput).toBeInvalid();
      expect(defInput).toHaveAccessibleDescription("Введіть визначення");
    });
  });

  it("creates a new flashcard via POST request", async () => {
    const user = userEvent.setup();
    const mockOnClose = vi.fn();
    let sentPayload: FlashcardPayload | null = null;

    server.use(
      http.post("*/api/sets/1/flashcards", async ({ request }) => {
        const body = (await request.json()) as FlashcardPayload;
        sentPayload = body;
        return HttpResponse.json({ id: 100, ...body }, { status: 201 });
      }),
    );

    renderWithProviders(
      <FlashcardForm
        isOpen={true}
        onClose={mockOnClose}
        setId={1}
        totalItems={0}
        pageSize={10}
        handlePageChange={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("Термін"), "New Term");
    await user.type(screen.getByLabelText("Визначення"), "New Definition");
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(sentPayload).toEqual({
        term: "New Term",
        definition: "New Definition",
      });
    });
  });

  it("fetches and fills definition hint when clicking hint button", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("*/api/sets/1/flashcards/hint", () => {
        return HttpResponse.json("Generated Hint Definition", { status: 200 });
      }),
    );

    renderWithProviders(
      <FlashcardForm isOpen={true} onClose={vi.fn()} setId={1} />,
    );

    const hintButton = screen.getByRole("button", {
      name: "Згенерувати підказку визначення",
    });

    expect(hintButton).toBeDisabled();

    await user.type(screen.getByLabelText("Термін"), "Apple");
    expect(hintButton).toBeEnabled();

    await user.click(hintButton);

    await waitFor(() => {
      expect(screen.getByLabelText("Визначення")).toHaveValue(
        "Generated Hint Definition",
      );
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = renderWithProviders(
      <FlashcardForm isOpen={true} onClose={vi.fn()} setId={1} />,
    );

    await expectNoAxeViolations(container);
  });
});

describe("FlashcardForm - Edit Mode", () => {
  it("prepopulates fields with initialData and sends PUT request on submit", async () => {
    const user = userEvent.setup();
    const mockCard: Flashcard = {
      id: 42,
      term: "Old Term",
      definition: "Old Definition",
    };

    const mockOnClose = vi.fn();
    let sentPayload: FlashcardPayload | null = null;
    let requestedId: string | null = null;

    server.use(
      http.put("*/api/sets/1/flashcards/42", async ({ request }) => {
        requestedId = "42";
        sentPayload = (await request.json()) as FlashcardPayload;
        return HttpResponse.json({ success: true }, { status: 200 });
      }),
    );

    renderWithProviders(
      <FlashcardForm
        isOpen={true}
        onClose={mockOnClose}
        setId={1}
        initialData={mockCard}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Редагування картки" }),
    ).toBeInTheDocument();

    const termInput = screen.getByLabelText("Термін");
    const defInput = screen.getByLabelText("Визначення");

    expect(termInput).toHaveValue("Old Term");
    expect(defInput).toHaveValue("Old Definition");

    await user.clear(termInput);
    await user.type(termInput, "Updated Term");
    await user.clear(defInput);
    await user.type(defInput, "Updated Definition");
    await user.click(screen.getByRole("button", { name: "Зберегти" }));

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(requestedId).toBe("42");
      expect(sentPayload).toEqual({
        term: "Updated Term",
        definition: "Updated Definition",
      });
    });
  });
});
