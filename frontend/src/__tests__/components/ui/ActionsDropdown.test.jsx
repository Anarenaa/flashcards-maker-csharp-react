import { render, fireEvent, screen } from "@testing-library/react";
import ActionsDropdown from "../../../components/ui/ActionsDropdown";

it("should render trigger button and keep menu closed initially", () => {
  render(<ActionsDropdown onEdit={() => {}} onDelete={() => {}} />);

  expect(screen.getByRole("button", { name: "Дії" })).toBeInTheDocument();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("should toggle menu open and closed when clicking the trigger button", () => {
  render(<ActionsDropdown onEdit={() => {}} onDelete={() => {}} />);
  const triggerBtn = screen.getByRole("button", { name: "Дії" });

  fireEvent.click(triggerBtn);
  expect(screen.getByRole("menu")).toBeInTheDocument();

  fireEvent.click(triggerBtn);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("should call onEdit and close menu when clicking edit option", () => {
  const handleEdit = vi.fn();
  render(<ActionsDropdown onEdit={handleEdit} onDelete={() => {}} />);

  fireEvent.click(screen.getByRole("button", { name: "Дії" }));
  fireEvent.click(screen.getByRole("menuitem", { name: /Редагувати/i }));

  expect(handleEdit).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("should call onDelete and close menu when clicking delete option", () => {
  const handleDelete = vi.fn();
  render(<ActionsDropdown onEdit={() => {}} onDelete={handleDelete} />);

  fireEvent.click(screen.getByRole("button", { name: "Дії" }));
  fireEvent.click(screen.getByRole("menuitem", { name: /Видалити/i }));

  expect(handleDelete).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("should close menu when clicking outside of component", () => {
  render(
    <div>
      <div data-testid="outside">Outside</div>
      <ActionsDropdown onEdit={() => {}} onDelete={() => {}} />
    </div>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Дії" }));
  expect(screen.getByRole("menu")).toBeInTheDocument();

  fireEvent.mouseDown(screen.getByTestId("outside"));
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});
