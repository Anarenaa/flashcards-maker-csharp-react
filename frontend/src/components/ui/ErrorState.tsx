import type { ReactNode } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import Button from "./Button";
import styles from "./ErrorState.module.scss";

export interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: ReactNode;
  fullHeight?: boolean;
}

export default function ErrorState({
  message = "Не вдалося завантажити дані. Спробуйте ще раз.",
  onRetry,
  retryLabel = "Спробувати знову",
  secondaryAction,
  fullHeight = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`${styles.errorState} ${fullHeight ? styles.fullHeight : ""}`}
    >
      <AlertCircle className={styles.icon} size={36} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
      {(onRetry || secondaryAction) && (
        <div className={styles.actions}>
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
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
