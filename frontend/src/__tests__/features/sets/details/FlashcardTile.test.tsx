import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Flashcard } from "../../../../types/models";
import FlashcardTile from "../../../../features/sets/details/FlashcardTile";
import {
  SetDetailsContext,
  type SetDetailsContextValue,
} from "../../../../features/sets/details/setDetailsContext";

const renderWithProviders = (
  ui: ReactElement,
  contextValue: SetDetailsContextValue = {
    setId: 10,
    isMine: false,
    isLanguageType: false,
  },
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SetDetailsContext.Provider value={contextValue}>
        {ui}
      </SetDetailsContext.Provider>
    </QueryClientProvider>,
  );
};

vi.mock("../../../../components/ui/PronounceButton", () => ({
  default: () => (
    <button type="button" aria-label="Прослухати вимову">
      Pronounce
    </button>
  ),
}));

vi.mock("../../../../features/flashcards/FlashcardContextsModal", () => ({
  default: ({ isOpen }: { isOpen: boolean }) =>
    isOpen ? <div role="dialog">Context Modal</div> : null,
}));

vi.mock("../../../../features/flashcards/forms/FlashcardForm", () => ({
  default: ({ isOpen }: { isOpen: boolean }) =>
    isOpen ? <div role="dialog">Edit Form</div> : null,
}));

vi.mock("../../../../components/ui/ConfirmModal", () => ({
  default: ({
    onConfirm,
    onCancel,
  }: {
    onConfirm: () => void;
    onCancel: () => void;
  }) => (
    <div role="dialog">
      <button type="button" onClick={onConfirm}>
        Так
      </button>
      <button type="button" onClick={onCancel}>
        Ні
      </button>
    </div>
  ),
}));

vi.mock("../../../../components/ui/ActionsDropdown", () => ({
  default: ({
    onEdit,
    onDelete,
  }: {
    onEdit: () => void;
    onDelete: () => void;
  }) => (
    <div>
      <button type="button" onClick={onEdit}>
        Редагувати
      </button>
      <button type="button" onClick={onDelete}>
        Видалити
      </button>
    </div>
  ),
}));

const mockCard: Flashcard = {
  id: 1,
  term: "Test Term",
  definition: "Тестове визначення",
  fromLang: "en",
};

it("renders card term, definition, and pronounce button", () => {
  renderWithProviders(<FlashcardTile card={mockCard} onDelete={vi.fn()} />);

  expect(
    screen.getByRole("heading", { name: "Test Term" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Тестове визначення")).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Прослухати вимову" }),
  ).toBeInTheDocument();
});

it("shows context button only when isLanguageType is true and opens contexts modal", async () => {
  const user = userEvent.setup();
  const onDelete = vi.fn();
  const { rerender } = renderWithProviders(
    <FlashcardTile card={mockCard} onDelete={onDelete} />,
    { setId: 10, isMine: false, isLanguageType: false },
  );

  expect(
    screen.queryByRole("button", { name: "Переглянути контексти" }),
  ).not.toBeInTheDocument();

  rerender(
    <QueryClientProvider client={new QueryClient()}>
      <SetDetailsContext.Provider
        value={{ setId: 10, isMine: false, isLanguageType: true }}
      >
        <FlashcardTile card={mockCard} onDelete={onDelete} />
      </SetDetailsContext.Provider>
    </QueryClientProvider>,
  );

  await user.click(
    screen.getByRole("button", { name: "Переглянути контексти" }),
  );
  expect(screen.getByRole("dialog")).toHaveTextContent("Context Modal");
});

it("renders actions and opens edit form when isMine is true", async () => {
  const user = userEvent.setup();
  renderWithProviders(<FlashcardTile card={mockCard} onDelete={vi.fn()} />, {
    setId: 10,
    isMine: true,
    isLanguageType: false,
  });

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Редагувати" }));

  expect(screen.getByRole("dialog")).toHaveTextContent("Edit Form");
});

it("opens confirmation modal and calls onDelete on confirmation", async () => {
  const user = userEvent.setup();
  const onDelete = vi.fn();

  renderWithProviders(<FlashcardTile card={mockCard} onDelete={onDelete} />, {
    setId: 10,
    isMine: true,
    isLanguageType: false,
  });

  await user.click(screen.getByRole("button", { name: "Видалити" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Так" }));

  expect(onDelete).toHaveBeenCalledWith(1);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
