import { render, screen } from "@testing-library/react";
import type { FlashcardSet } from "../../../types/models";
import SetsGrid from "../../../features/sets/SetsGrid";

vi.mock("../../../features/sets/SetCard", () => ({
  default: ({ set }: { set: FlashcardSet }) => <article>{set.name}</article>,
}));

const sampleSets: FlashcardSet[] = [
  { id: 1, name: "German A1", isPublic: true, type: 0, flashcardsCount: 0 },
  { id: 2, name: "Spanish B2", isPublic: true, type: 0, flashcardsCount: 0 },
];

it("shows loadingText while loading", () => {
  render(<SetsGrid sets={[]} isLoading loadingText="Loading..." />);

  expect(screen.getByText("Loading...")).toBeInTheDocument();
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
});

it("renders cards when data is present", () => {
  render(<SetsGrid sets={sampleSets} isLoading={false} />);

  expect(screen.getAllByRole("article")).toHaveLength(2);
  expect(screen.getByText("German A1")).toBeInTheDocument();
});

it("shows emptyText when the list is empty", () => {
  render(<SetsGrid sets={[]} isLoading={false} emptyText="Nothing found" />);

  expect(screen.getByText("Nothing found")).toBeInTheDocument();
});

it("hides the empty message when emptyText is null", () => {
  render(<SetsGrid sets={[]} isLoading={false} emptyText={null} />);

  expect(
    screen.queryByText(/Сетів із такими параметрами не знайдено/i),
  ).not.toBeInTheDocument();
});

it("renders extraCard even when the list is empty", () => {
  render(
    <SetsGrid
      sets={[]}
      isLoading={false}
      emptyText={null}
      extraCard={<button type="button">Створити новий сет</button>}
    />,
  );

  expect(
    screen.getByRole("button", { name: "Створити новий сет" }),
  ).toBeInTheDocument();
});
