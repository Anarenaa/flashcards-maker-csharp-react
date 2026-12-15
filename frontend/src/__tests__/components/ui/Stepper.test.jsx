import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Stepper from "../../../components/ui/Stepper";

it("renders current value and increment/decrement buttons", () => {
  render(<Stepper value={5} onChange={vi.fn()} />);

  expect(screen.getByRole("spinbutton")).toHaveValue(5);
  expect(screen.getByRole("button", { name: "Зменшити" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Збільшити" })).toBeInTheDocument();
});

it("calls onChange with incremented value when clicking plus button", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(<Stepper value={5} onChange={handleChange} min={1} max={10} />);

  await user.click(screen.getByRole("button", { name: "Збільшити" }));

  expect(handleChange).toHaveBeenCalledWith(6);
});

it("calls onChange with decremented value when clicking minus button", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(<Stepper value={5} onChange={handleChange} min={1} max={10} />);

  await user.click(screen.getByRole("button", { name: "Зменшити" }));

  expect(handleChange).toHaveBeenCalledWith(4);
});

it("does not decrement below min value", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(<Stepper value={1} onChange={handleChange} min={1} max={10} />);

  await user.click(screen.getByRole("button", { name: "Зменшити" }));

  expect(handleChange).not.toHaveBeenCalled();
});

it("handles manual typing within allowed range", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(<Stepper value={""} onChange={handleChange} min={1} max={10} />);

  await user.type(screen.getByRole("spinbutton"), "8");

  expect(handleChange).toHaveBeenCalledWith(8);
});

it("resets to min on blur if input is empty", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(<Stepper value={""} onChange={handleChange} min={1} max={10} />);

  const input = screen.getByRole("spinbutton");
  await user.click(input);
  await user.tab();

  expect(handleChange).toHaveBeenCalledWith(1);
});
