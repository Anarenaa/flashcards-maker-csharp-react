import { Modal } from "../../components/ui/Modal";
import styles from "./ResetProgressModal.module.scss";

export default function ResetProgressModal({
  isOpen,
  onConfirmBatch,
  onConfirmAll,
  onClose,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={true}
      isCentered={true}
    >
      <h3 className="title">Скидання прогресу</h3>
      <p className={styles.question}>
        Бажаєте скинути прогрес лише для даних карток чи для всього сету?
      </p>

      <div className="modal-actions">
        <button onClick={onConfirmBatch} className="primary-button">
          Тільки для цих карток
        </button>
        <button onClick={onConfirmAll} className="primary-button">
          Для всього сету
        </button>
      </div>
    </Modal>
  );
}
