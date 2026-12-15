import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

export function useHeaderState(scrolledClassName: string) {
  const headerRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = (): void => {
      headerRef.current?.classList.toggle(
        scrolledClassName,
        window.scrollY > 0,
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolledClassName]);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isMenuOpen]);

  const toggleMenu = (): void => setIsMenuOpen((prev) => !prev);

  return { headerRef, isMenuOpen, toggleMenu };
}
