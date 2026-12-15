import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PaginationMeta } from "../../../../types/models";
import PageSizeSelector from "../../../../features/sets/details/PageSizeSelector";

const basePagination: PaginationMeta = {
  currentPage: 1,
  pageSize: 10,
  startItem: 1,
  endItem: 10,
  totalItems: 50,
  hasPrev: false,
  hasNext: true,
};

it("renders select options, desktop buttons, and pagination counter", () => {
  render(
    <PageSizeSelector
      pagination={basePagination}
      options={[10, 20, "all"]}
      onChange={vi.fn()}
    />,
  );

  expect(
    screen.getByRole("combobox", { name: "Кількість карток на сторінці" }),
  ).toHaveValue("10");
  expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "20" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Усі" })).toBeInTheDocument();
  expect(screen.getByText("1–10 з 50")).toBeInTheDocument();
});

it("calls onChange with parsed number when selecting from mobile select", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();

  render(
    <PageSizeSelector
      pagination={basePagination}
      options={[10, 20]}
      onChange={handleChange}
    />,
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Кількість карток на сторінці" }),
    "20",
  );

  expect(handleChange).toHaveBeenCalledWith(20);
});

it("calls onChange with 'all' when 'all' option is selected", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();

  render(
    <PageSizeSelector
      pagination={basePagination}
      options={[10, "all"]}
      onChange={handleChange}
    />,
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Кількість карток на сторінці" }),
    "all",
  );

  expect(handleChange).toHaveBeenCalledWith("all");
});

it("calls onChange when clicking an inactive desktop button and ignores active one", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();

  render(
    <PageSizeSelector
      pagination={basePagination}
      options={[10, 20]}
      onChange={handleChange}
    />,
  );

  await user.click(screen.getByRole("button", { name: "10" }));
  expect(handleChange).not.toHaveBeenCalled();

  await user.click(screen.getByRole("button", { name: "20" }));
  expect(handleChange).toHaveBeenCalledWith(20);
});
