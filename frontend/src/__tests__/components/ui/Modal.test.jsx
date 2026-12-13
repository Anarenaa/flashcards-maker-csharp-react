import { render, fireEvent, screen } from "@testing-library/react";
import { Modal } from "../../../components/ui/Modal";
import { expectNoAxeViolations } from "../../axe";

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

it("should close on Escape key and link aria-labelledby with Modal.Header", () => {
  const handleClose = vi.fn();
  render(
    <Modal isOpen={true} onClose={handleClose}>
      <Modal.Header>
        <h2>Заголовок модалки</h2>
      </Modal.Header>
      <Modal.Body>Тіло</Modal.Body>
      <Modal.Footer>Футер</Modal.Footer>
    </Modal>,
  );

  const dialog = screen.getByRole("dialog", { name: "Заголовок модалки" });
  expect(dialog).toBeInTheDocument();
  expect(dialog).toHaveTextContent("Тіло");
  expect(dialog).toHaveTextContent("Футер");

  fireEvent.keyDown(document, { key: "Escape" });
  expect(handleClose).toHaveBeenCalledTimes(1);
});

it("has no accessibility violations", async () => {
  const { container } = render(
    <Modal isOpen={true} onClose={() => {}} showCloseButton={true}>
      <Modal.Header>
        <h2>Заголовок модалки</h2>
      </Modal.Header>
      <Modal.Body>
        <p>Контент модалки</p>
      </Modal.Body>
    </Modal>,
  );

  await expectNoAxeViolations(container);
});
