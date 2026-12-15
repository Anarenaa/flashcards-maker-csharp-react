import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmModal from "../../../components/ui/ConfirmModal";
import { expectNoAxeViolations } from "../../axe";

it("renders confirmation dialog with text and action buttons", () => {
  render(<ConfirmModal onConfirm={vi.fn()} onCancel={vi.fn()} />);

  expect(
    screen.getByRole("alertdialog", {
      name: /Ви точно бажаєте видалити цей елемент/i,
    }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Так" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Ні" })).toBeInTheDocument();
});

it("calls onConfirm when clicking 'Так' button", async () => {
  const user = userEvent.setup();
  const handleConfirm = vi.fn();
  render(<ConfirmModal onConfirm={handleConfirm} onCancel={vi.fn()} />);

  await user.click(screen.getByRole("button", { name: "Так" }));

  expect(handleConfirm).toHaveBeenCalledTimes(1);
});

it("calls onCancel when clicking 'Ні' button", async () => {
  const user = userEvent.setup();
  const handleCancel = vi.fn();
  render(<ConfirmModal onConfirm={vi.fn()} onCancel={handleCancel} />);

  await user.click(screen.getByRole("button", { name: "Ні" }));

  expect(handleCancel).toHaveBeenCalledTimes(1);
});

it("has no accessibility violations", async () => {
  render(<ConfirmModal onConfirm={vi.fn()} onCancel={vi.fn()} />);

  await expectNoAxeViolations(document.body);
});
