import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, X } from "lucide-react";
import DefaultAvatar from "../../features/profile/DefaultAvatar";
import { authApi } from "../../api/authApi";
import { useAppStore } from "../../stores/useAppStore";
import { useAuth } from "../../providers/authContext";
import styles from "./Header.module.scss";

export default function Header() {
  const { user: currentUser } = useAuth();
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const location = useLocation();
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  const [isHamburgerMenuActive, setIsHamburgerMenuActive] = useState(false);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setIsHamburgerMenuActive(false);
  }

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      await authApi.logout();
      await queryClient.cancelQueries();
      navigate("/", { replace: true, state: { loggedOut: true } });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  function handleHamburgerMenuToggle() {
    setIsHamburgerMenuActive((prev) => !prev);
  }

  const getLinkClassName = ({ isActive }, extraClass = "") =>
    `${styles.link} ${extraClass} ${isActive ? styles.active : ""}`.trim();

  return (
    <header
      data-open={isHamburgerMenuActive ? "true" : "false"}
      className={`${styles.header} ${isHamburgerMenuActive ? styles.open : ""} ${isScrolled ? styles.scrolled : ""}`}
    >
      <div className={styles.flexContainer}>
        <h1 className={styles.title}>Flashcards Maker</h1>
        <button
          type="button"
          aria-label={isHamburgerMenuActive ? "Закрити меню" : "Відкрити меню"}
          aria-expanded={isHamburgerMenuActive}
          className={styles.hamburgerMenu}
          onClick={handleHamburgerMenuToggle}
        >
          {isHamburgerMenuActive ? <X /> : <Menu />}
        </button>
      </div>
      <div className={styles.line}></div>
      <nav className={styles.nav}>
        <ul className={styles.menuList}>
          {currentUser?.roles?.includes("Admin") && (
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

          {currentUser?.roles?.includes("User") && (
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
                      <img src={currentUser?.avatarUrl} alt="Avatar" />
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
            <button type="submit" className="danger-button">
              Вийти
            </button>
          </form>
        )}
      </nav>
    </header>
  );
}
