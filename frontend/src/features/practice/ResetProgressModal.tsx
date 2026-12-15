import { Trash2 } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import styles from "./ResetProgressModal.module.scss";

export interface ResetProgressModalProps {
  isOpen: boolean;
  onConfirmBatch: () => void;
  onConfirmAll: () => void;
  onClose: () => void;
}

export default function ResetProgressModal({
  isOpen,
  onConfirmBatch,
  onConfirmAll,
  onClose,
}: ResetProgressModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={true}
      isCentered={true}
      size="md"
    >
      <div className={styles.wrapper}>
        <div className={styles.iconBadge} aria-hidden="true">
          <Trash2 size={24} />
        </div>
        <Modal.Header className={styles.header}>
          <h2 className={styles.title}>Скидання прогресу</h2>
        </Modal.Header>
        <p className={styles.question}>
          Бажаєте скинути прогрес лише для даних карток чи для всього сету?
        </p>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            className={styles.actionBtn}
            onClick={onConfirmBatch}
          >
            Тільки для цих карток
          </Button>
          <Button
            variant="danger"
            className={styles.actionBtn}
            onClick={onConfirmAll}
          >
            Для всього сету
          </Button>
        </div>
      </div>
    </Modal>
  );
}
