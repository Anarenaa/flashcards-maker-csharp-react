import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PaginationMeta } from "../../../types/models";
import PaginationFooter from "../../../features/sets/PaginationFooter";

const basePagination: PaginationMeta = {
  currentPage: 2,
  pageSize: 20,
  totalItems: 100,
  startItem: 21,
  endItem: 40,
  hasPrev: true,
  hasNext: true,
};

it("does not render navigation when totalItems <= pageSize", () => {
  render(
    <PaginationFooter
      pagination={{ ...basePagination, totalItems: 15 }}
      onPageChange={vi.fn()}
    />,
  );

  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("shows the current page number", () => {
  render(
    <PaginationFooter pagination={basePagination} onPageChange={vi.fn()} />,
  );
  expect(screen.getByText("Сторінка 2")).toBeInTheDocument();
});

it("disables the 'prev' button when hasPrev is false", () => {
  render(
    <PaginationFooter
      pagination={{ ...basePagination, hasPrev: false }}
      onPageChange={vi.fn()}
    />,
  );
  const buttons = screen.getAllByRole("button");
  expect(buttons[0]).toBeDisabled();
  expect(buttons[1]).toBeEnabled();
});

it("calls onPageChange with the correct direction", async () => {
  const user = userEvent.setup();
  const onPageChange = vi.fn();
  render(
    <PaginationFooter
      pagination={basePagination}
      onPageChange={onPageChange}
    />,
  );

  const buttons = screen.getAllByRole("button");
  await user.click(buttons[0]);
  expect(onPageChange).toHaveBeenCalledWith("prev");

  await user.click(buttons[1]);
  expect(onPageChange).toHaveBeenCalledWith("next");
});
