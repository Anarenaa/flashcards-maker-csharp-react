import { render, fireEvent, screen } from "@testing-library/react";
import Stepper from "../../../components/ui/Stepper";

it("should render current value and buttons correctly", () => {
  render(<Stepper value={5} onChange={() => {}} />);

  const input = screen.getByRole("spinbutton");
  expect(input.value).toBe("5");
  expect(screen.getByRole("button", { name: "Зменшити" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Збільшити" })).toBeInTheDocument();
});

it("should call onChange with incremented value when clicking plus button", () => {
  const handleChange = vi.fn();
  render(<Stepper value={5} onChange={handleChange} min={1} max={10} />);

  fireEvent.click(screen.getByRole("button", { name: "Збільшити" }));

  expect(handleChange).toHaveBeenCalledWith(6);
});

it("should call onChange with decremented value when clicking minus button", () => {
  const handleChange = vi.fn();
  render(<Stepper value={5} onChange={handleChange} min={1} max={10} />);

  fireEvent.click(screen.getByRole("button", { name: "Зменшити" }));

  expect(handleChange).toHaveBeenCalledWith(4);
});

it("should not decrement below min value", () => {
  const handleChange = vi.fn();
  render(<Stepper value={1} onChange={handleChange} min={1} max={10} />);

  fireEvent.click(screen.getByRole("button", { name: "Зменшити" }));

  expect(handleChange).not.toHaveBeenCalled();
});

it("should handle manual typing within allowed range", () => {
  const handleChange = vi.fn();
  render(<Stepper value={5} onChange={handleChange} min={1} max={10} />);

  const input = screen.getByRole("spinbutton");
  fireEvent.change(input, { target: { value: "8" } });

  expect(handleChange).toHaveBeenCalledWith(8);
});

it("should reset to min on blur if input is empty", () => {
  const handleChange = vi.fn();
  render(<Stepper value={""} onChange={handleChange} min={1} max={10} />);

  const input = screen.getByRole("spinbutton");
  fireEvent.blur(input);

  expect(handleChange).toHaveBeenCalledWith(1);
});
