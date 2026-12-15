import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActionsDropdown from "../../../components/ui/ActionsDropdown";

it("renders trigger button and keeps menu closed initially", () => {
  render(<ActionsDropdown onEdit={vi.fn()} onDelete={vi.fn()} />);

  expect(screen.getByRole("button", { name: "Дії" })).toBeInTheDocument();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("toggles menu open and closed when clicking trigger button", async () => {
  const user = userEvent.setup();
  render(<ActionsDropdown onEdit={vi.fn()} onDelete={vi.fn()} />);
  const triggerBtn = screen.getByRole("button", { name: "Дії" });

  await user.click(triggerBtn);
  expect(screen.getByRole("menu")).toBeInTheDocument();

  await user.click(triggerBtn);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("calls onEdit and closes menu when clicking edit option", async () => {
  const user = userEvent.setup();
  const handleEdit = vi.fn();
  render(<ActionsDropdown onEdit={handleEdit} onDelete={vi.fn()} />);

  await user.click(screen.getByRole("button", { name: "Дії" }));
  await user.click(screen.getByRole("menuitem", { name: /Редагувати/i }));

  expect(handleEdit).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("calls onDelete and closes menu when clicking delete option", async () => {
  const user = userEvent.setup();
  const handleDelete = vi.fn();
  render(<ActionsDropdown onEdit={vi.fn()} onDelete={handleDelete} />);

  await user.click(screen.getByRole("button", { name: "Дії" }));
  await user.click(screen.getByRole("menuitem", { name: /Видалити/i }));

  expect(handleDelete).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("closes menu when clicking outside or pressing Escape", async () => {
  const user = userEvent.setup();
  render(
    <div>
      <button type="button">Outside</button>
      <ActionsDropdown onEdit={vi.fn()} onDelete={vi.fn()} />
    </div>,
  );

  await user.click(screen.getByRole("button", { name: "Дії" }));
  expect(screen.getByRole("menu")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Outside" }));
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Дії" }));
  expect(screen.getByRole("menu")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});
