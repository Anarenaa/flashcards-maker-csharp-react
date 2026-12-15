import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { server } from "../../../setupTests";
import type { FlashcardSet } from "../../../types/models";
import SetCard from "../../../features/sets/SetCard";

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

vi.mock("../../../components/ui/ActionsDropdown", () => ({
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

vi.mock("../../../features/sets/forms/SetForm", () => ({
  default: ({ isOpen }: { isOpen: boolean }) =>
    isOpen ? <div role="dialog">Edit Form Modal</div> : null,
}));

vi.mock("../../../components/ui/ConfirmModal", () => ({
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

const mockMineSet: FlashcardSet = {
  id: 1,
  name: "Мій тестовий сет",
  description: "Опис мого сету",
  isPublic: true,
  type: 0,
  isGenerated: false,
  progress: 50,
  flashcardsCount: 10,
  createdAt: "2026-08-01T10:00:00Z",
};

const mockPublicSet: FlashcardSet & { avatarUrl: string | null } = {
  id: 2,
  name: "Чужий публічний сет",
  description: "Опис чужого сету",
  isPublic: true,
  type: 0,
  userName: "ivan",
  avatarUrl: null,
  progress: 20,
  flashcardsCount: 5,
  createdAt: "2026-08-02T10:00:00Z",
};

it("renders user's own set with privacy status, actions, progress, and link", () => {
  renderWithProviders(<SetCard set={mockMineSet} isMine={true} />);

  expect(screen.getByText("Мій тестовий сет")).toBeInTheDocument();
  expect(screen.getByText("Опис мого сету")).toBeInTheDocument();
  expect(screen.getByText(/Публічний/i)).toBeInTheDocument();
  expect(screen.getByText("50%")).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Редагувати" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    "/my-sets/1?page=1&pageSize=10",
  );
});

it("renders another user's public set with author info instead of actions", () => {
  renderWithProviders(<SetCard set={mockPublicSet} isMine={false} />);

  expect(screen.getByText("Чужий публічний сет")).toBeInTheDocument();
  expect(screen.getByText("ivan")).toBeInTheDocument();
  expect(screen.getByText("20%")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Редагувати" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /Чужий публічний сет/i }),
  ).toHaveAttribute("href", "/sets/2?page=1&pageSize=10");
});

it("renders sparkle indicator when set is AI-generated", () => {
  renderWithProviders(
    <SetCard set={{ ...mockMineSet, isGenerated: true }} isMine={true} />,
  );

  expect(screen.getByText(/✨/)).toBeInTheDocument();
});

it("opens edit modal when clicking edit action", async () => {
  const user = userEvent.setup();
  renderWithProviders(<SetCard set={mockMineSet} isMine={true} />);

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Редагувати" }));

  expect(screen.getByRole("dialog")).toHaveTextContent("Edit Form Modal");
});

it("opens confirmation modal and deletes set on confirmation", async () => {
  const user = userEvent.setup();
  let deleted = false;
  server.use(
    http.delete("*/api/my-sets/1", () => {
      deleted = true;
      return new HttpResponse(null, { status: 204 });
    }),
  );

  renderWithProviders(<SetCard set={mockMineSet} isMine={true} />);

  await user.click(screen.getByRole("button", { name: "Видалити" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Так" }));

  await waitFor(() => {
    expect(deleted).toBe(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
