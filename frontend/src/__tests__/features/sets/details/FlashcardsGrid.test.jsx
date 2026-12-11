import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FlashcardsGrid from "../../../../features/sets/details/FlashcardsGrid";
import styles from "../../../../features/sets/details/FlashcardsGrid.module.scss";

// Mock child components for isolation
vi.mock("../../../../features/sets/details/FlashcardTile", () => ({
  default: ({ card }) => <div data-testid="card-tile">{card.term}</div>,
}));

vi.mock("../../../../components/ui/Loader", () => ({
  default: ({ loadingText }) => <div data-testid="loader">{loadingText}</div>,
}));

const renderWithProviders = (ui) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

it("should show loader when loading and flashcardsCount > 0", () => {
  const { container } = renderWithProviders(
    <FlashcardsGrid
      isLoading={true}
      flashcardsCount={5}
      loadingText="Custom loading..."
    />,
  );

  expect(container.querySelector('[data-testid="loader"]')).not.toBeNull();
  expect(container.querySelector('[data-testid="loader"]').textContent).toBe(
    "Custom loading...",
  );
});

it("should show empty state message when cards list is empty", () => {
  const { container } = renderWithProviders(
    <FlashcardsGrid
      isLoading={false}
      flashcardsCount={0}
      cards={[]}
      emptyText="Немає карток"
    />,
  );

  expect(container.querySelector(`.${styles.emptyState}`)).not.toBeNull();
  expect(container.querySelector("p").textContent).toBe("Немає карток");
});

it("should render list of cards when data is present", () => {
  const mockCards = [
    { id: 1, term: "Apple", definition: "Яблуко" },
    { id: 2, term: "Car", definition: "Машина" },
  ];

  const { container } = renderWithProviders(
    <FlashcardsGrid isLoading={false} flashcardsCount={2} cards={mockCards} />,
  );

  const tiles = container.querySelectorAll('[data-testid="card-tile"]');
  expect(tiles.length).toBe(2);
  expect(tiles[0].textContent).toBe("Apple");
  expect(tiles[1].textContent).toBe("Car");
});
