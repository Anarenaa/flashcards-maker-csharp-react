import { render, screen } from "@testing-library/react";
import FormField from "../../../components/ui/FormField";
import { expectNoAxeViolations } from "../../axe";

describe("FormField compound component", () => {
  it("links label and control with a generated id", () => {
    render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <FormField.Control>
          <input type="email" />
        </FormField.Control>
        <FormField.Error />
      </FormField>,
    );

    const input = screen.getByLabelText(/Email/);
    expect(input).toBeInTheDocument();
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("sets aria-invalid, aria-describedby, and renders error alert when error is present", () => {
    render(
      <FormField error="Невірний формат email">
        <FormField.Label required>Email</FormField.Label>
        <FormField.Control>
          <input type="email" />
        </FormField.Control>
        <FormField.Error />
      </FormField>,
    );

    const input = screen.getByLabelText(/Email/);
    const alert = screen.getByRole("alert");

    expect(alert).toHaveTextContent("Невірний формат email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", alert.id);
    expect(input).toHaveClass("error-input");
  });

  it("has no accessibility violations when error is shown", async () => {
    const { container } = render(
      <FormField error="Невірний формат email">
        <FormField.Label required>Email</FormField.Label>
        <FormField.Control>
          <input type="email" />
        </FormField.Control>
        <FormField.Error />
      </FormField>,
    );

    await expectNoAxeViolations(container);
  });
});
