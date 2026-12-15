import { Outlet } from "react-router";
import Header from "./Header";
import styles from "./AppLayout.module.scss";

export default function AppLayout() {
  return (
    <div className={styles.container}>
      <a href="#main-content" className={styles.skipLink}>
        Перейти до основного вмісту
      </a>
      <Header />

      <main id="main-content" className={styles.contentArea}>
        <Outlet />
      </main>
    </div>
  );
}
