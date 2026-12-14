import { render, screen, fireEvent } from "@testing-library/react";
import SetsFilterPanel from "../../../features/sets/SetsFilterPanel";

vi.mock("../../../constants/languages", () => ({
  LANGUAGES: [{ code: "de", name: "Німецька" }],
}));

const defaultProps = {
  filters: {
    searchText: "",
    categoryId: "",
    setType: "",
    fromLangCode: "",
    progress: "",
  },
  categories: [{ id: 1, name: "Побутова" }],
  types: [{ id: 0, name: "Слова" }],
  pagination: { startItem: 1, endItem: 20, totalItems: 100 },
  onChange: vi.fn(),
  onClearSearch: vi.fn(),
  onSubmitSearch: vi.fn(),
};

beforeEach(() => vi.clearAllMocks());

it("clicking a tab calls onChange with the progress value", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  fireEvent.click(screen.getByText("Не початі"));
  expect(defaultProps.onChange).toHaveBeenCalledWith({
    progress: "notstarted",
  });
});

it("typing in the search input keeps draft local without calling onChange", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  const input = screen.getByPlaceholderText("Шукати сети...");

  fireEvent.change(input, { target: { value: "Німецька" } });

  expect(input).toHaveValue("Німецька");
  expect(defaultProps.onChange).not.toHaveBeenCalled();
  expect(defaultProps.onSubmitSearch).not.toHaveBeenCalled();
});

it("clearing the field to empty calls onClearSearch instead of onChange", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  const input = screen.getByPlaceholderText("Шукати сети...");

  fireEvent.change(input, { target: { value: "abc" } });
  fireEvent.change(input, { target: { value: "" } });

  expect(defaultProps.onClearSearch).toHaveBeenCalledTimes(1);
  expect(defaultProps.onChange).not.toHaveBeenCalled();
});

it("shows the clear ('X') icon only when search input is not empty", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  expect(
    screen.queryByRole("button", { name: "Очистити пошук" }),
  ).not.toBeInTheDocument();

  const input = screen.getByPlaceholderText("Шукати сети...");
  fireEvent.change(input, { target: { value: "щось" } });

  expect(
    screen.getByRole("button", { name: "Очистити пошук" }),
  ).toBeInTheDocument();
});

it("changing the category select calls onChange immediately", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  fireEvent.change(screen.getByDisplayValue("Усі категорії"), {
    target: { value: "1" },
  });
  expect(defaultProps.onChange).toHaveBeenCalledWith({ categoryId: "1" });
});

it("submitting the form calls onSubmitSearch with the current draft", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  fireEvent.change(screen.getByPlaceholderText("Шукати сети..."), {
    target: { value: "German" },
  });
  fireEvent.click(screen.getByText("Шукати"));
  expect(defaultProps.onSubmitSearch).toHaveBeenCalledWith("German");
});

it("shows the item count from pagination", () => {
  render(<SetsFilterPanel {...defaultProps} />);
  expect(screen.getByText("1–20 з 100")).toBeInTheDocument();
});
