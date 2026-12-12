import { AlertCircle, RotateCw } from "lucide-react";
import Button from "./Button";
import styles from "./ErrorState.module.scss";

export default function ErrorState({
  message = "Не вдалося завантажити дані. Спробуйте ще раз.",
  onRetry,
  retryLabel = "Спробувати знову",
  fullHeight = false,
}) {
  return (
    <div
      role="alert"
      className={`${styles.errorState} ${fullHeight ? styles.fullHeight : ""}`}
    >
      <AlertCircle className={styles.icon} size={36} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          className={styles.retryBtn}
          onClick={onRetry}
        >
          <RotateCw size={16} aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
