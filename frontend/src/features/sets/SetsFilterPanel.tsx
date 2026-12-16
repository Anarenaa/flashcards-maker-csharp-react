import type { ReactNode } from "react";
import styles from "./SetsFilterPanel.module.scss";

export interface SetsFilterPanelProps {
  children: ReactNode;
}

export default function SetsFilterPanel({ children }: SetsFilterPanelProps) {
  return (
    <div className={styles.searchContainer}>
      <div className={styles.searchBarForm}>{children}</div>
    </div>
  );
}
