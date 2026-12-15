import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Flashcard } from "../../../../types/models";
import FlashcardsGrid from "../../../../features/sets/details/FlashcardsGrid";

vi.mock("../../../../features/sets/details/FlashcardTile", () => ({
  default: ({ card }: { card: Flashcard }) => <article>{card.term}</article>,
}));

vi.mock("../../../../components/ui/Loader", () => ({
  default: ({ loadingText }: { loadingText?: string }) => (
    <div role="status">{loadingText}</div>
  ),
}));

const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

it("shows loader when loading and flashcardsCount > 0", () => {
  renderWithProviders(
    <FlashcardsGrid
      isLoading={true}
      flashcardsCount={5}
      loadingText="Custom loading..."
      page={1}
    />,
  );

  expect(screen.getByRole("status")).toHaveTextContent("Custom loading...");
});

it("shows empty state message when cards list is empty", () => {
  renderWithProviders(
    <FlashcardsGrid
      isLoading={false}
      flashcardsCount={0}
      cards={[]}
      emptyText="Немає карток"
      page={1}
    />,
  );

  expect(screen.getByText("Немає карток")).toBeInTheDocument();
});

it("renders list of cards when data is present", () => {
  const mockCards: Flashcard[] = [
    { id: 1, term: "Apple", definition: "Яблуко" },
    { id: 2, term: "Car", definition: "Машина" },
  ];

  renderWithProviders(
    <FlashcardsGrid
      isLoading={false}
      flashcardsCount={2}
      cards={mockCards}
      page={1}
    />,
  );

  const tiles = screen.getAllByRole("article");
  expect(tiles).toHaveLength(2);
  expect(tiles[0]).toHaveTextContent("Apple");
  expect(tiles[1]).toHaveTextContent("Car");
});
