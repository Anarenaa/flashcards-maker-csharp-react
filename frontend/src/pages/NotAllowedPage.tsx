import { Link, useNavigate } from "react-router";
import { ArrowLeft, Home, LogIn, ShieldAlert } from "lucide-react";
import { useAuth } from "../providers/authContext";
import PageTitle from "../components/ui/PageTitle";
import styles from "./StatusPage.module.scss";

export default function NotAllowedPage() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();

  return (
    <main className={styles.statusPage}>
      <PageTitle title="403 — Доступ заборонено" />
      <section className={styles.card}>
        <div
          className={`${styles.iconBadge} ${styles.iconBadgeDanger}`}
          aria-hidden="true"
        >
          <ShieldAlert size={30} />
        </div>
        <p className={`${styles.code} ${styles.codeDanger}`}>403</p>
        <h1 className={styles.title}>Доступ заборонено</h1>
        <p className={styles.description}>
          У вас немає прав для перегляду цієї сторінки. Спробуйте повернутися
          назад або перейти на головну.
        </p>
        <div className={styles.actions}>
          <Link
            to={isAuth ? "/main" : "/login"}
            className={styles.primaryAction}
          >
            {isAuth ? (
              <Home size={18} aria-hidden="true" />
            ) : (
              <LogIn size={18} aria-hidden="true" />
            )}
            {isAuth ? "На головну" : "Увійти"}
          </Link>
          <button
            type="button"
            className={styles.secondaryAction}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Назад
          </button>
        </div>
      </section>
    </main>
  );
}
