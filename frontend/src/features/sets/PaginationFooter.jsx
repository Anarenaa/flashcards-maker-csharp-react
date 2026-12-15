import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./PaginationFooter.module.scss";

function PaginationFooter({ pagination, onPageChange }) {
  if (
    pagination.pageSize === "all" ||
    pagination.totalItems <= pagination.pageSize
  )
    return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.pagination}>
        <button
          className={styles.button}
          type="button"
          disabled={!pagination.hasPrev}
          onClick={() => onPageChange("prev")}
        >
          <ChevronLeft size={24} />
        </button>
        <span className={styles.currentLabel}>
          Сторінка {pagination.currentPage}
        </span>
        <button
          className={styles.button}
          type="button"
          disabled={!pagination.hasNext}
          onClick={() => onPageChange("next")}
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </footer>
  );
}

export default React.memo(PaginationFooter);
