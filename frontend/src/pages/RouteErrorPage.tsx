import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AlertTriangle, Home, RotateCw } from "lucide-react";
import { useAuth } from "../providers/authContext";
import PageTitle from "../components/ui/PageTitle";
import styles from "./StatusPage.module.scss";

export default function RouteErrorPage() {
  const error = useRouteError();
  const { isAuth } = useAuth();

  const statusCode = isRouteErrorResponse(error) ? String(error.status) : "500";
  const description = isRouteErrorResponse(error)
    ? error.statusText || "Сталася помилка під час завантаження сторінки."
    : "Сталася непередбачена помилка. Спробуйте оновити сторінку або повернутися на головну.";

  return (
    <main className={styles.statusPage}>
      <PageTitle title={`Помилка ${statusCode}`} />
      <section className={styles.card} role="alert">
        <div
          className={`${styles.iconBadge} ${styles.iconBadgeDanger}`}
          aria-hidden="true"
        >
          <AlertTriangle size={30} />
        </div>
        <p className={`${styles.code} ${styles.codeDanger}`}>{statusCode}</p>
        <h1 className={styles.title}>Щось пішло не так</h1>
        <p className={styles.description}>{description}</p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryAction}
            onClick={() => window.location.reload()}
          >
            <RotateCw size={18} aria-hidden="true" />
            Оновити сторінку
          </button>
          <Link to={isAuth ? "/main" : "/"} className={styles.secondaryAction}>
            <Home size={18} aria-hidden="true" />
            {isAuth ? "На головну" : "На стартову"}
          </Link>
        </div>
      </section>
    </main>
  );
}
