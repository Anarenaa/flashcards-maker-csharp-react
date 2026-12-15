import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "../../../components/ui/Modal";
import { expectNoAxeViolations } from "../../axe";

it("does not render dialog when isOpen is false", () => {
  render(
    <Modal isOpen={false} onClose={vi.fn()}>
      <p>Modal Content</p>
    </Modal>,
  );

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("renders content, size attribute, and close button when open", async () => {
  const user = userEvent.setup();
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

  await user.click(screen.getByRole("button", { name: "Закрити" }));
  expect(handleClose).toHaveBeenCalledTimes(1);
});

it("closes on Escape key and links accessible name with Modal.Header", async () => {
  const user = userEvent.setup();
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

  await user.keyboard("{Escape}");
  expect(handleClose).toHaveBeenCalledTimes(1);
});

it("has no accessibility violations", async () => {
  const { container } = render(
    <Modal isOpen={true} onClose={vi.fn()} showCloseButton={true}>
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
