import { Link, useNavigate } from "react-router";
import { ArrowLeft, Compass, Home } from "lucide-react";
import { useAuth } from "../providers/authContext";
import PageTitle from "../components/ui/PageTitle";
import styles from "./StatusPage.module.scss";

export default function NotFoundPage() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();

  return (
    <main className={styles.statusPage}>
      <PageTitle title="404 — Сторінку не знайдено" />
      <section className={styles.card}>
        <div className={styles.iconBadge} aria-hidden="true">
          <Compass size={30} />
        </div>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Сторінку не знайдено</h1>
        <p className={styles.description}>
          Схоже, цієї картки в нашій колоді немає — посилання застаріло або
          сторінку перемістили.
        </p>
        <div className={styles.actions}>
          <Link to={isAuth ? "/main" : "/"} className={styles.primaryAction}>
            <Home size={18} aria-hidden="true" />
            {isAuth ? "На головну" : "На стартову"}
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
