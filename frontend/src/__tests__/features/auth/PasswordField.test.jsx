import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PasswordField from "../../../features/auth/PasswordField";

const mockRegister =
  (name, handleChange = () => {}) =>
  () => ({
    name,
    onChange: handleChange,
  });

it("renders a masked password input with placeholder and name", () => {
  render(
    <PasswordField
      placeholder="Введіть пароль"
      name="password"
      register={mockRegister("password")}
    />,
  );

  const input = screen.getByPlaceholderText("Введіть пароль");
  expect(input).toHaveAttribute("name", "password");
  expect(input).toHaveAttribute("type", "password");
});

it("toggles password visibility when clicking the eye button", async () => {
  const user = userEvent.setup();
  render(
    <PasswordField
      placeholder="Password"
      name="password"
      register={mockRegister("password")}
    />,
  );

  const input = screen.getByPlaceholderText("Password");
  const showBtn = screen.getByRole("button", { name: "Показати пароль" });

  expect(input).toHaveAttribute("type", "password");

  await user.click(showBtn);
  expect(input).toHaveAttribute("type", "text");

  const hideBtn = screen.getByRole("button", { name: "Приховати пароль" });
  await user.click(hideBtn);
  expect(input).toHaveAttribute("type", "password");
});

it("calls onChange handler when typing", async () => {
  const user = userEvent.setup();
  const handleChange = vi.fn();

  render(
    <PasswordField
      placeholder="Password"
      name="password"
      register={mockRegister("password", handleChange)}
    />,
  );

  await user.type(screen.getByPlaceholderText("Password"), "my-secret-pass");

  expect(handleChange).toHaveBeenCalled();
});
