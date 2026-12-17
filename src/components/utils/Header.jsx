import { useState, useEffect, useContext } from "react";
import { useLocation } from "react-router-dom";
import styles from "../../styles/modules/Header.module.css";
import logo from "../../assets/brand/logo-small.svg";
import Navigation from "./Navigation";
import { CursorContext } from "../../contexts/CursorContext";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import { ThemeContext } from "../../contexts/ThemeContext";

const SunIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" />
  </svg>
);

// Project pages that recolour the header to match their design.
const PAGE_THEMES = {
  "/mywork/Ayurra-Herbal": "header-wrapper-ayurra",
  "/mywork/Getaway-Driver": "header-wrapper-getaway",
  "/mywork/React-Alert": "header-wrapper-react-alert",
};

const Header = () => {
  const { cursorVariant, setCursorVariant } = useContext(CursorContext);
  const { isOpen, setIsOpen } = useContext(MenuBtnContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const pageTheme = PAGE_THEMES[location.pathname];
  const [scrollDirection, setScrollDirection] = useState("top");

  useEffect(() => {
    let lastScroll = 0;

    const scrollActivatedNavigation = () => {
      let currentScroll = window.pageYOffset;

      if (currentScroll <= 0) {
        setScrollDirection("top");
      } else if (currentScroll > lastScroll) {
        setScrollDirection("down");
      } else if (currentScroll < lastScroll) {
        setScrollDirection("up");
      }

      lastScroll = currentScroll;
    };

    window.addEventListener("scroll", scrollActivatedNavigation);

    return () => {
      window.removeEventListener("scroll", scrollActivatedNavigation);
    };
  }, []);

  const mouseEnter = () => {
    cursorVariant == "default"
      ? setCursorVariant("menu")
      : setCursorVariant("close");
  };

  const mouseLeave = () => {
    cursorVariant == "close"
      ? setCursorVariant("open")
      : setCursorVariant("default");
  };

  const mouseClick = () => {
    cursorVariant == "menu"
      ? setCursorVariant("close")
      : setCursorVariant("menu");
  };

  const headerTitle = "< DevThilina />";

  const handleToggle = () => {
    mouseClick();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setCursorVariant("default");
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, setIsOpen, setCursorVariant]);

  return (
    <>
      <div
        className={`
          ${styles.overlay} 
          ${isOpen ? styles["overlay-open"] : ""}`}
      >
        <Navigation
          mouseClick={handleToggle}
          mouseLeave={mouseLeave}
          isOpen={isOpen}
        />
      </div>

      <header
        className={`
          ${styles["header-wrapper"]} 
          ${pageTheme ? styles[pageTheme] : ""}
          ${isOpen ? styles.open : ""}
          ${
            scrollDirection === "down"
              ? styles["header-wrapper-scroll-down"]
              : ""
          }
          `}
      >
        <div
          className={`
            ${styles["header-container"]} 
            ${isOpen ? styles.open : ""}
            ${
              scrollDirection === "up"
                ? styles["header-container-scroll"]
                : scrollDirection === "down"
                  ? styles["header-container-scroll"]
                  : ""
            }
            `}
        >
          <div className={styles["logo-container"]}>
            <img
              src={logo}
              alt=""
              className={`
                ${styles.logo} 
                ${isOpen ? styles["logo-open"] : ""}
                ${scrollDirection === "top" ? styles["logo-animation"] : ""}
                `}
            />

            <span
              data-text={headerTitle}
              className={`
              ${styles["header-title"]} 
              ${isOpen ? styles["header-title-open"] : ""}
              ${
                scrollDirection === "up"
                  ? styles["header-title-scroll-up"]
                  : scrollDirection === "down"
                    ? styles["header-title-scroll-up"]
                    : ""
              }
              `}
            >
              {headerTitle}
            </span>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles["theme-toggle"]} ${
                isOpen ? styles["theme-toggle-open"] : ""
              }`}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              onClick={toggleTheme}
            >
              <span key={theme} className={styles["theme-icon"]}>
                {theme === "dark" ? <SunIcon /> : <MoonIcon />}
              </span>
            </button>
            <button
              type="button"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              onMouseEnter={mouseEnter}
              onMouseLeave={mouseLeave}
              onClick={handleToggle}
              className={`
            ${styles["hamburger-toggle"]} 
            ${isOpen ? styles["hamburger-toggle-open"] : ""}`}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
