import { Outlet } from "react-router";
import Header from "./Header";
import styles from "./AppLayout.module.scss";

export default function AppLayout({ currentUser, isTheOnlyUserMode }) {
  return (
    <div className={styles.container}>
      <Header currentUser={currentUser} isTheOnlyUserMode={isTheOnlyUserMode} />

      <main className={styles.contentArea}>
        <Outlet />
      </main>
    </div>
  );
}
