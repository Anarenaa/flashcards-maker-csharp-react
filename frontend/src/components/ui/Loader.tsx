import { Loader2 } from "lucide-react";
import styles from "./Loader.module.scss";

export interface LoaderProps {
  loadingText?: string;
  scale?: number;
  fullHeight?: boolean;
}

export default function Loader({
  loadingText = "Завантаження...",
  scale = 1.0,
  fullHeight = false,
}: LoaderProps) {
  return (
    <div
      role="status"
      className={`${styles.container} ${fullHeight ? styles.fullHeight : ""}`}
    >
      <Loader2 className="spinner-icon" size={34 * scale} />
      <p className={styles.text} style={{ fontSize: 1.1 * scale + "rem" }}>
        {loadingText}
      </p>
    </div>
  );
}
