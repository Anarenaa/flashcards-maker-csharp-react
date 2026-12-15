import type { ReactElement } from "react";
import { render, waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../../../setupTests";
import type { Flashcard } from "../../../types/models";
import FlashcardContextsModal from "../../../features/flashcards/FlashcardContextsModal";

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

vi.mock("../../../components/ui/PronounceButton", () => ({
  default: () => (
    <button type="button" aria-label="Прослухати вимову">
      Pronounce
    </button>
  ),
}));

const mockCard: Flashcard = {
  id: 5,
  term: "Apple",
  definition: "Яблуко",
  fromLang: "en",
};

it("auto-generates contexts when list is empty on load", async () => {
  let generateCalled = false;
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json([], { status: 200 });
    }),
    http.post("*/api/sets/10/flashcards/5/generate-context", () => {
      generateCalled = true;
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "I like <strong>apple</strong>.",
            translation: "Я люблю яблуко.",
            isGenerated: true,
          },
        ],
        { status: 200 },
      );
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={true}
    />,
  );

  expect(await screen.findByText(/I like/i)).toBeInTheDocument();
  expect(generateCalled).toBe(true);
});

it("renders fetched contexts with translation and opens add context form", async () => {
  const user = userEvent.setup();
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "Eat an <strong>apple</strong>.",
            translation: "З'їж яблуко.",
            isGenerated: false,
          },
        ],
        { status: 200 },
      );
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={true}
    />,
  );

  expect(await screen.findByText(/Eat an/i)).toBeInTheDocument();
  expect(screen.getByText("З'їж яблуко.")).toBeInTheDocument();
  expect(screen.getByRole("separator")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Додати контекст" }));

  expect(
    await screen.findByRole("heading", { name: "Додати контекст" }),
  ).toBeInTheDocument();
});

it("does not render translation separator if translation is missing", async () => {
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "Only sentence without translation.",
            translation: null,
            isGenerated: false,
          },
        ],
        { status: 200 },
      );
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={true}
    />,
  );

  expect(
    await screen.findByText("Only sentence without translation."),
  ).toBeInTheDocument();
  expect(screen.queryByRole("separator")).not.toBeInTheDocument();
});

it("opens edit form when clicking edit button on a context block", async () => {
  const user = userEvent.setup();
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "Red <strong>apple</strong>.",
            translation: "Червоне яблуко.",
            isGenerated: false,
          },
        ],
        { status: 200 },
      );
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={true}
    />,
  );

  const editBtn = await screen.findByRole("button", { name: "Редагувати" });
  await user.click(editBtn);

  expect(
    await screen.findByRole("heading", { name: "Редагувати" }),
  ).toBeInTheDocument();
});

it("hides add and action buttons when isSetMine is false", async () => {
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "Other user context.",
            translation: "Контекст іншого користувача.",
            isGenerated: false,
          },
        ],
        { status: 200 },
      );
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={false}
    />,
  );

  expect(await screen.findByText("Other user context.")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Додати контекст" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Редагувати" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Видалити" }),
  ).not.toBeInTheDocument();
});

it("opens confirmation modal and deletes context on confirmation", async () => {
  const user = userEvent.setup();
  let deleted = false;
  server.use(
    http.get("*/api/sets/10/flashcards/5/contexts", () => {
      return HttpResponse.json(
        [
          {
            id: 1,
            sentence: "Fresh <strong>apple</strong>.",
            translation: "Свіже яблуко.",
            isGenerated: false,
          },
        ],
        { status: 200 },
      );
    }),
    http.delete("*/api/sets/10/flashcards/5/contexts/1", () => {
      deleted = true;
      return new HttpResponse(null, { status: 204 });
    }),
  );

  renderWithRouterAndProviders(
    <FlashcardContextsModal
      isOpen={true}
      onClose={vi.fn()}
      card={mockCard}
      isSetMine={true}
    />,
  );

  await user.click(await screen.findByRole("button", { name: "Видалити" }));
  await user.click(await screen.findByRole("button", { name: "Так" }));

  await waitFor(() => {
    expect(deleted).toBe(true);
  });
});
