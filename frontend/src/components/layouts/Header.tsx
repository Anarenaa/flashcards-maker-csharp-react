import type { FormEvent } from "react";
import { Link, NavLink } from "react-router";
import { Menu, X } from "lucide-react";
import DefaultAvatar from "../../features/profile/DefaultAvatar";
import { useAppStore } from "../../stores/useAppStore";
import { useAuth } from "../../providers/authContext";
import { useAuthActions } from "../../hooks/useAuthActions";
import { useHeaderState } from "../../hooks/useHeaderState";
import type { UserProfile } from "../../types/models";
import Button from "../ui/Button";
import styles from "./Header.module.scss";

type CurrentUser = UserProfile & { roles?: string[] };

export default function Header() {
  const { user } = useAuth();
  const currentUser: CurrentUser | null = user;
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const { logout } = useAuthActions();
  const { headerRef, isMenuOpen, toggleMenu } = useHeaderState(styles.scrolled);

  const handleLogout = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const getLinkClassName = (
    { isActive }: { isActive: boolean },
    extraClass = "",
  ): string =>
    `${styles.link} ${extraClass} ${isActive ? styles.active : ""}`.trim();

  const isAdmin = currentUser?.roles?.includes("Admin");
  const isUser = currentUser?.roles?.includes("User");
  const homePath = isAdmin
    ? "/admin/complaints"
    : isTheOnlyUserMode
      ? "/my-sets"
      : "/main";

  return (
    <header
      ref={headerRef}
      data-open={isMenuOpen ? "true" : "false"}
      className={`${styles.header} ${isMenuOpen ? styles.open : ""}`}
    >
      <div className={styles.flexContainer}>
        <h1 className={styles.title}>
          <Link to={homePath}>Flashcards Maker</Link>
        </h1>
        <button
          type="button"
          aria-label={isMenuOpen ? "Закрити меню" : "Відкрити меню"}
          aria-expanded={isMenuOpen}
          className={styles.hamburgerMenu}
          onClick={toggleMenu}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <div className={styles.line}></div>
      <nav className={styles.nav} aria-label="Основна навігація">
        <ul className={styles.menuList}>
          {isAdmin && (
            <>
              <li className={styles.navBtn}>
                <NavLink to="/admin/complaints" className={getLinkClassName}>
                  Скарги
                </NavLink>
              </li>
              <li className={styles.navBtn}>
                <NavLink to="/admin/users" className={getLinkClassName}>
                  Користувачі
                </NavLink>
              </li>
              <li className={styles.navBtn}>
                <NavLink to="/admin/categories" className={getLinkClassName}>
                  Категорії
                </NavLink>
              </li>
              <li className={styles.navBtn}>
                <NavLink to="/admin/settings" className={getLinkClassName}>
                  Налаштування
                </NavLink>
              </li>
            </>
          )}

          {isUser && (
            <>
              {!isTheOnlyUserMode && (
                <li className={styles.navBtn}>
                  <NavLink to="/main" className={getLinkClassName}>
                    Головна
                  </NavLink>
                </li>
              )}

              <li className={styles.navBtn}>
                <NavLink to="/my-sets" className={getLinkClassName}>
                  {isTheOnlyUserMode ? "Сети" : "Мої сети"}
                </NavLink>
              </li>
              <li className={styles.navBtn}>
                <NavLink
                  to="/my-profile"
                  className={(navState) =>
                    getLinkClassName(navState, styles.linkProfile)
                  }
                >
                  <div className={styles.avatarMini}>
                    {currentUser?.avatarUrl ? (
                      <img src={currentUser.avatarUrl} alt="Avatar" />
                    ) : (
                      <DefaultAvatar />
                    )}
                  </div>
                  Профіль
                </NavLink>
              </li>
              <li className={styles.navBtn}>
                <NavLink to="/settings" className={getLinkClassName}>
                  Налаштування
                </NavLink>
              </li>
            </>
          )}
        </ul>

        {currentUser && (
          <form className={styles.logoutForm} onSubmit={handleLogout}>
            <Button type="submit" variant="danger">
              Вийти
            </Button>
          </form>
        )}
      </nav>
    </header>
  );
}
