import { useState, useEffect, useContext } from "react";
import { useLocation } from "react-router-dom";
import styles from "../../styles/modules/Header.module.css";
import logo from "../../assets/brand/logo-small.svg";
import Navigation from "./Navigation";
import { CursorContext } from "../../contexts/CursorContext";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";

// Project pages that recolour the header to match their design.
const PAGE_THEMES = {
  "/mywork/Ayurra-Herbal": "header-wrapper-ayurra",
  "/mywork/Getaway-Driver": "header-wrapper-getaway",
  "/mywork/React-Alert": "header-wrapper-react-alert",
  "/mywork/PMT": "header-wrapper-pmt",
  "/mywork/Iris": "header-wrapper-iris",
  "/mywork/LearnUP": "header-wrapper-learnup",
  "/mywork/SizeSnap": "header-wrapper-sizesnap",
  "/mywork/VidCatch": "header-wrapper-vidcatch",
  "/mywork/FileFlow": "header-wrapper-fileflow",
};

const Header = () => {
  const { cursorVariant, setCursorVariant } = useContext(CursorContext);
  const { isOpen, setIsOpen } = useContext(MenuBtnContext);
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

  // Match the band of the page under the header: dark over dark sections.
  // The page can move under the header without any scroll (the menu slides
  // it aside, routes swap in after a transition, sections load late), so the
  // check also runs when the DOM changes and when a CSS transition or
  // animation ends, not only on scroll and resize.
  const [overDark, setOverDark] = useState(false);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const y = 40; // about the middle of the header bar
      const dark = [...document.querySelectorAll('[data-tone="dark"]')].some(
        (el) => {
          const { top, bottom } = el.getBoundingClientRect();
          return top <= y && bottom >= y;
        },
      );
      setOverDark(dark);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    const observer = new MutationObserver(schedule);
    observer.observe(document.getElementById("root") ?? document.body, {
      childList: true,
      subtree: true,
    });
    const events = ["scroll", "resize", "transitionend", "animationend"];
    events.forEach((name) =>
      window.addEventListener(name, schedule, { passive: true }),
    );
    check();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.forEach((name) => window.removeEventListener(name, schedule));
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
      <header
        className={`
          ${styles["header-wrapper"]} 
          ${pageTheme ? styles[pageTheme] : ""}
          ${overDark && !pageTheme ? styles["header-dark"] : ""}
          ${isOpen ? styles.open : ""}
          ${
            scrollDirection === "down" && !isOpen
              ? styles["header-wrapper-scroll-down"]
              : ""
          }
          `}
      >
        {/* The menu panel lives inside the header, under the bar's content,
            so one dark surface slides across both the bar and the page. */}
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
      </header>
    </>
  );
};

export default Header;
