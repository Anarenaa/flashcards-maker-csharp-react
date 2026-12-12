import { Outlet } from "react-router";
import Header from "./Header";
import styles from "./AppLayout.module.scss";

export default function AppLayout() {
  return (
    <div className={styles.container}>
      <Header />

      <main className={styles.contentArea}>
        <Outlet />
      </main>
    </div>
  );
}
