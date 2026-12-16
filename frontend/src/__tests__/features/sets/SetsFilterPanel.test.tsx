import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SetsFilterPanel from "../../../features/sets/SetsFilterPanel";
import SetsProgressTabs from "../../../features/sets/filters/SetsProgressTabs";
import SetsSearchBar from "../../../features/sets/filters/SetsSearchBar";
import SetsFilters from "../../../features/sets/filters/SetsFilters";
import type { PaginationMeta, SetsFiltersState } from "../../../types/models";

vi.mock("../../../constants/languages", () => ({
  LANGUAGES: [{ code: "de", name: "Німецька" }],
}));

vi.mock("../../../hooks/useCategories", () => ({
  useCategories: () => [{ id: 1, name: "Побутова" }],
}));

vi.mock("../../../hooks/useSetTypes", () => ({
  useSetTypes: () => [{ id: 0, name: "Слова" }],
}));

interface FilterHarnessProps {
  filters: SetsFiltersState;
  pagination: PaginationMeta;
  onChange: (patch: Partial<SetsFiltersState>) => void;
  onClearSearch: () => void;
  onSubmitSearch: (searchText: string) => void;
  onResetFilters: () => void;
}

const defaultProps: FilterHarnessProps = {
  filters: {
    searchText: "",
    categoryId: "",
    setType: "",
    fromLangCode: "",
    progress: "",
  },
  pagination: {
    currentPage: 1,
    startItem: 1,
    endItem: 20,
    totalItems: 100,
    hasPrev: false,
    hasNext: true,
  },
  onChange: vi.fn(),
  onClearSearch: vi.fn(),
  onSubmitSearch: vi.fn(),
  onResetFilters: vi.fn(),
};

function FilterHarness({
  filters,
  pagination,
  onChange,
  onClearSearch,
  onSubmitSearch,
  onResetFilters,
}: FilterHarnessProps) {
  return (
    <>
      <SetsProgressTabs
        activeProgress={filters.progress}
        onChange={(progress) => onChange({ progress })}
      />
      <SetsFilterPanel>
        <SetsSearchBar
          startItem={pagination.startItem}
          endItem={pagination.endItem}
          totalItems={pagination.totalItems}
          onSubmitSearch={onSubmitSearch}
          onClearSearch={onClearSearch}
        />
        <SetsFilters
          categoryId={filters.categoryId}
          setType={filters.setType}
          fromLangCode={filters.fromLangCode}
          onChange={onChange}
          onResetFilters={onResetFilters}
        />
      </SetsFilterPanel>
    </>
  );
}

beforeEach(() => vi.clearAllMocks());

it("clicking an inactive tab calls onChange with the progress value", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);

  await user.click(screen.getByRole("tab", { name: "Не початі" }));
  expect(defaultProps.onChange).toHaveBeenCalledWith({
    progress: "notstarted",
  });
});

it("clicking the already active tab does not call onChange", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);

  await user.click(screen.getByRole("tab", { name: "Усі сети" }));
  expect(defaultProps.onChange).not.toHaveBeenCalled();
});

it("typing in the search input keeps draft local without calling onChange", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);
  const input = screen.getByPlaceholderText("Шукати сети...");

  await user.type(input, "Німецька");

  expect(input).toHaveValue("Німецька");
  expect(defaultProps.onChange).not.toHaveBeenCalled();
  expect(defaultProps.onSubmitSearch).not.toHaveBeenCalled();
});

it("clearing the field to empty calls onClearSearch instead of onChange", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);
  const input = screen.getByPlaceholderText("Шукати сети...");

  await user.type(input, "abc");
  await user.clear(input);

  expect(defaultProps.onClearSearch).toHaveBeenCalledTimes(1);
  expect(defaultProps.onChange).not.toHaveBeenCalled();
});

it("shows the clear ('X') icon only when search input is not empty", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);
  expect(
    screen.queryByRole("button", { name: "Очистити пошук" }),
  ).not.toBeInTheDocument();

  await user.type(screen.getByPlaceholderText("Шукати сети..."), "щось");

  expect(
    screen.getByRole("button", { name: "Очистити пошук" }),
  ).toBeInTheDocument();
});

it("changing the category select calls onChange immediately", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Категорія" }),
    "1",
  );
  expect(defaultProps.onChange).toHaveBeenCalledWith({ categoryId: "1" });
});

it("submitting the form calls onSubmitSearch with the current draft", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);

  await user.type(screen.getByPlaceholderText("Шукати сети..."), "German");
  await user.click(screen.getByRole("button", { name: "Шукати" }));

  expect(defaultProps.onSubmitSearch).toHaveBeenCalledWith("German");
});

it("focuses the search input without submitting when empty", async () => {
  const user = userEvent.setup();
  render(<FilterHarness {...defaultProps} />);

  await user.click(screen.getByRole("button", { name: "Шукати" }));

  expect(screen.getByPlaceholderText("Шукати сети...")).toHaveFocus();
  expect(defaultProps.onSubmitSearch).not.toHaveBeenCalled();
});

it("shows the item count from pagination", () => {
  render(<FilterHarness {...defaultProps} />);
  expect(screen.getByText("1–20 з 100")).toBeInTheDocument();
});

it("enables reset button only for non-progress filters and calls onResetFilters", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <FilterHarness
      {...defaultProps}
      filters={{ ...defaultProps.filters, progress: "inprogress" }}
    />,
  );

  const resetBtn = screen.getByRole("button", { name: "Скинути фільтри" });
  expect(resetBtn).toBeDisabled();

  rerender(
    <FilterHarness
      {...defaultProps}
      filters={{
        ...defaultProps.filters,
        progress: "inprogress",
        categoryId: "1",
      }}
    />,
  );

  expect(resetBtn).toBeEnabled();
  await user.click(resetBtn);
  expect(defaultProps.onResetFilters).toHaveBeenCalledTimes(1);
});
