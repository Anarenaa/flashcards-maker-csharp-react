import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ResetProgressModal from "../../../features/practice/ResetProgressModal";
import { expectNoAxeViolations } from "../../axe";

describe("ResetProgressModal", () => {
  it("renders title, question, and both reset actions when open", () => {
    render(
      <ResetProgressModal
        isOpen={true}
        onConfirmBatch={vi.fn()}
        onConfirmAll={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Скидання прогресу" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Бажаєте скинути прогрес лише для даних карток чи для всього сету?",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Тільки для цих карток" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Для всього сету" }),
    ).toBeInTheDocument();
  });

  it("does not render dialog when isOpen is false", () => {
    render(
      <ResetProgressModal
        isOpen={false}
        onConfirmBatch={vi.fn()}
        onConfirmAll={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("calls onConfirmBatch when clicking batch reset button", async () => {
    const user = userEvent.setup();
    const handleConfirmBatch = vi.fn();
    render(
      <ResetProgressModal
        isOpen={true}
        onConfirmBatch={handleConfirmBatch}
        onConfirmAll={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Тільки для цих карток" }),
    );

    expect(handleConfirmBatch).toHaveBeenCalledTimes(1);
  });

  it("calls onConfirmAll when clicking full-set reset button", async () => {
    const user = userEvent.setup();
    const handleConfirmAll = vi.fn();
    render(
      <ResetProgressModal
        isOpen={true}
        onConfirmBatch={vi.fn()}
        onConfirmAll={handleConfirmAll}
        onClose={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Для всього сету" }));

    expect(handleConfirmAll).toHaveBeenCalledTimes(1);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <ResetProgressModal
        isOpen={true}
        onConfirmBatch={vi.fn()}
        onConfirmAll={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    await expectNoAxeViolations(container);
  });
});
