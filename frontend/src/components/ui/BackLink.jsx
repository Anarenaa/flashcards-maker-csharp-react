import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import styles from "./BackLink.module.scss";

export default function BackLink({
  to,
  replace = false,
  onClick,
  className = "",
  children,
}) {
  const combinedClass = `${styles.backLink} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} replace={replace} className={combinedClass}>
        <ArrowLeft size={20} aria-hidden="true" />
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={combinedClass}>
      <ArrowLeft size={20} aria-hidden="true" />
      {children}
    </button>
  );
}
