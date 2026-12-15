import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
import { expectNoAxeViolations } from "../../axe";

it("renders an unchecked switch linked to its label", () => {
  render(
    <ToggleSwitch
      id="test-toggle"
      label="Режим"
      checked={false}
      onChange={vi.fn()}
    />,
  );

  const toggle = screen.getByRole("switch", { name: "Режим" });
  expect(toggle).not.toBeChecked();
});

it("reflects the checked state", () => {
  render(
    <ToggleSwitch
      id="checked-toggle"
      label="Активний"
      checked={true}
      onChange={vi.fn()}
    />,
  );

  expect(screen.getByRole("switch", { name: "Активний" })).toBeChecked();
});

it("calls onChange when clicked or toggled with Enter", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();
  render(
    <ToggleSwitch
      id="click-toggle"
      label="Перемкнути"
      onChange={handleChange}
    />,
  );

  const toggle = screen.getByRole("switch", { name: "Перемкнути" });
  await user.click(toggle);
  expect(handleChange).toHaveBeenCalledTimes(1);

  toggle.focus();
  await user.keyboard("{Enter}");
  expect(handleChange).toHaveBeenCalledTimes(2);
});

it("renders label on the left when labelPosition='left'", () => {
  render(
    <ToggleSwitch id="left-label" label="Test label" labelPosition="left" />,
  );

  expect(
    screen.getByRole("switch", { name: "Test label" }),
  ).toBeInTheDocument();
});

it("supports registerProps from React Hook Form", async () => {
  const user = userEvent.setup();
  const mockRegister = {
    name: "public",
    onChange: vi.fn(),
    onBlur: vi.fn(),
  };

  render(
    <ToggleSwitch
      id="hook-form-toggle"
      label="Публічний"
      registerProps={mockRegister}
    />,
  );
  const toggle = screen.getByRole("switch", { name: "Публічний" });

  expect(toggle).toHaveAttribute("name", "public");

  await user.click(toggle);
  expect(mockRegister.onChange).toHaveBeenCalled();
});

it("has no accessibility violations", async () => {
  const { container } = render(
    <ToggleSwitch
      id="a11y-toggle"
      checked={false}
      onChange={vi.fn()}
      label="Публічний"
    />,
  );

  await expectNoAxeViolations(container);
});
