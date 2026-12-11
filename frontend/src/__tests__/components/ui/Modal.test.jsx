import { render, fireEvent, screen } from "@testing-library/react";
import { Modal } from "../../../components/ui/Modal";

it("should not render anything when isOpen is false", () => {
  const { container } = render(
    <Modal isOpen={false} onClose={() => {}}>
      <p>Modal Content</p>
    </Modal>,
  );

  expect(container.firstChild).toBeNull();
});

it("should render content, correct size, and close button when isOpen is true", () => {
  const handleClose = vi.fn();
  render(
    <Modal
      isOpen={true}
      onClose={handleClose}
      showCloseButton={true}
      size="sm"
      isCentered={true}
    >
      <p>Modal Content</p>
    </Modal>,
  );

  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveTextContent("Modal Content");
  expect(dialog).toHaveAttribute("data-size", "sm");

  const closeBtn = screen.getByRole("button", { name: "Закрити" });
  fireEvent.click(closeBtn);
  expect(handleClose).toHaveBeenCalledTimes(1);
});
