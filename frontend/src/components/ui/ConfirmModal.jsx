import styles from "./ConfirmModal.module.scss";

export default function ConfirmModal({
  text = "Ви точно бажаєте видалити цей елемент?",
  onConfirm,
  onCancel,
}) {
  return (
    <div className={styles.backdrop}>
      <div className={styles.modal} role="alertdialog" aria-modal="true">
        <p>{text}</p>
        <div className={styles.actions}>
          <button type="button" onClick={onConfirm}>
            Так
          </button>
          <button type="button" onClick={onCancel}>
            Ні
          </button>
        </div>
      </div>
    </div>
  );
}
