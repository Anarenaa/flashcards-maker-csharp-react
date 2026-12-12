import { useEffect, useState } from "react";
import { useLocation } from "react-router";

export function useHeaderState() {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setIsMenuOpen(false);
  }

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  return { isScrolled, isMenuOpen, toggleMenu };
}
