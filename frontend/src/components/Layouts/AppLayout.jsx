import { Outlet } from "react-router";
import Header from "./Header";
import "./AppLayout.scss";

export default function AppLayout({ currentUser, isTheOnlyUserMode }) {
  return (
    <div className="container">
      <Header currentUser={currentUser} isTheOnlyUserMode={isTheOnlyUserMode} />

      <main className="content-area">
        <Outlet />
      </main>
    </div>
  );
}
