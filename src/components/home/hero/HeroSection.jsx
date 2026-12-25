import {
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import styles from "./HeroSection.module.css";
import { MenuBtnContext } from "../../../contexts/MenuBtnContext";
import { SUGGESTIONS, runCommand, suggest } from "./terminal";
import { playKey, unlockSound } from "./keySound";

const KeyboardScene = lazy(() => import("../../three/keyboard/KeyboardScene"));

/*
 * The hero is a 3D mechanical keyboard. It types the headline itself —
 * each letter flies out of its key into place — then hands over to a tiny
 * terminal: visitors type (on their own keyboard or by tapping the 3D keys)
 * and run commands like `work`, `projects` and `contact`. Tab completes,
 * ↑/↓ walk through earlier commands.
 */

const TITLE = "Crafting Digital Marvels.";
const ACCENT_INDEXES = new Set([9, 17, 24]); // D, M and the full stop
const MAX_INPUT = 28;
const TYPE_GAP_MS = 85;
const SHOWN_ENTRIES = 20; // commands kept in the terminal's scrollback
const SOUND_KEY = "hero-key-sound";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Split the title into words of { char, index } so words never break.
const TITLE_WORDS = TITLE.split(" ").reduce((words, word) => {
  const start = words.length ? words.at(-1).at(-1).index + 2 : 0;
  words.push(Array.from(word).map((char, i) => ({ char, index: start + i })));
  return words;
}, []);

const HeroSection = () => {
  const heroRef = useRef(null);
  const flyLayer = useRef(null);
  const caretRef = useRef(null);
  const screenRef = useRef(null);
  const letterRefs = useRef([]);
  const navigate = useNavigate();
  const { isOpen } = useContext(MenuBtnContext);

  const [api, setApi] = useState(null);
  const apiRef = useRef(null);
  const [phase, setPhase] = useState("intro");
  const [typed, setTyped] = useState("");
  const typedRef = useRef("");
  const pendingRef = useRef(""); // letters still flying toward the prompt
  const [entries, setEntries] = useState([]); // [{ prompt, lines }]
  const commandLog = useRef([]); // everything typed, for ↑/↓
  const logIndex = useRef(null);
  const [inView, setInView] = useState(true);
  const [sound, setSound] = useState(
    () =>
      typeof window !== "undefined" && localStorage.getItem(SOUND_KEY) === "on",
  );
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const toggleSound = () => {
    const next = !sound;
    if (next) unlockSound();
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    setSound(next);
    if (next) playKey();
  };
  const click = (variant) => soundRef.current && playKey(variant);

  const handleReady = useCallback((keyboardApi) => {
    apiRef.current = keyboardApi;
    setApi(keyboardApi);
  }, []);

  // How far the hero has scrolled away (tilts the keyboard back).
  const scrollRef = useRef(0);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    scrollRef.current = v;
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);

  /* ------------------------------ flying letters ------------------------------ */

  const fly = useCallback((char, from, to, { size, color, duration }, done) => {
    const layer = flyLayer.current;
    const box = heroRef.current?.getBoundingClientRect();
    if (!layer || !box || !from || !to) {
      done?.();
      return;
    }
    const fx = from.x - box.left;
    const fy = from.y - box.top;
    const tx = to.x - box.left;
    const ty = to.y - box.top;
    const mx = (fx + tx) / 2;
    const my = Math.min(fy, ty) - 60;

    const el = document.createElement("span");
    el.className = styles.flyer;
    el.textContent = char;
    el.style.fontSize = `${size}px`;
    el.style.color = color;
    layer.appendChild(el);

    const at = (x, y, scale) =>
      `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    const animation = el.animate(
      [
        { transform: at(fx, fy, 0.15), opacity: 0 },
        { transform: at(mx, my, 0.6), opacity: 1, offset: 0.45 },
        { transform: at(tx, ty, 1), opacity: 1 },
      ],
      {
        duration,
        easing: "cubic-bezier(0.3, 0.7, 0.25, 1)",
        fill: "forwards",
      },
    );
    animation.onfinish = () => {
      done?.();
      // Hold the flyer in place until the real letter has been painted
      // under it, so there is never a frame with neither (that flickered).
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setTimeout(() => el.remove(), 50)),
      );
    };
  }, []);

  // Kept in React state (not added to the DOM by hand) so a re-render or a
  // hot reload can never hide the title again.
  const [shownLetters, setShownLetters] = useState(() => new Set());
  const reveal = (index) => setShownLetters((set) => new Set(set).add(index));

  /* --------------------------- intro: type the title -------------------------- */

  useEffect(() => {
    if (phase !== "intro") return undefined;
    const timers = [];

    // No 3D (slow load, no WebGL) or reduced motion: just show the title.
    const fallback = setTimeout(() => {
      setPhase("ready");
    }, 3500);
    timers.push(fallback);
    if (prefersReducedMotion) {
      setPhase("ready");
      return () => timers.forEach(clearTimeout);
    }
    if (!api) return () => timers.forEach(clearTimeout);
    clearTimeout(fallback);

    const start = 500;
    Array.from(TITLE).forEach((char, index) => {
      timers.push(
        setTimeout(
          () => {
            api.press(char);
            click(char === " " ? "space" : "alpha");
            if (char === " ") return;
            const target = letterRefs.current[index];
            const rect = target?.getBoundingClientRect();
            fly(
              char,
              api.pointFor(char),
              rect && {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              },
              {
                size: rect ? parseFloat(getComputedStyle(target).fontSize) : 64,
                // the letter's own colour, so it matches the section it lands in
                color: target ? getComputedStyle(target).color : "#ff6600",
                duration: 700,
              },
              () => reveal(index),
            );
          },
          start + index * TYPE_GAP_MS,
        ),
      );
    });
    timers.push(
      setTimeout(
        () => setPhase("ready"),
        start + TITLE.length * TYPE_GAP_MS + 800,
      ),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, phase]);

  /* --------------------------------- terminal --------------------------------- */

  const setTypedValue = (value) => {
    typedRef.current = value;
    setTyped(value);
  };

  const submit = useCallback(() => {
    const value = typedRef.current + pendingRef.current;
    pendingRef.current = "";
    setTypedValue("");
    logIndex.current = null;
    if (value.trim()) commandLog.current.push(value.trim());
    const { lines, action } = runCommand(value);
    if (action?.type === "clear") {
      setEntries([]);
      return;
    }
    setEntries((list) =>
      [...list, { id: Date.now(), prompt: value, lines }].slice(-SHOWN_ENTRIES),
    );
    if (action?.type === "navigate") {
      setTimeout(() => navigate(action.to), 700);
    } else if (action?.type === "open") {
      window.open(action.href, "_blank", "noopener,noreferrer");
    }
  }, [navigate]);

  // Fill the prompt in one go (completion, history), pressing each new key.
  const replaceTyped = useCallback((value) => {
    pendingRef.current = "";
    setTypedValue(value);
  }, []);

  const handleKey = useCallback(
    (key) => {
      const keyboard = apiRef.current;
      const full = typedRef.current + pendingRef.current;
      if (key === "Enter") {
        keyboard?.press("enter");
        click("enter");
        submit();
        return;
      }
      if (key === "Tab" || key === "ArrowRight") {
        const completion = suggest(full);
        if (!completion) return false; // nothing to complete: not ours
        keyboard?.press("tab");
        click();
        replaceTyped(completion);
        return true;
      }
      if (key === "ArrowUp" || key === "ArrowDown") {
        const log = commandLog.current;
        if (!log.length) return false;
        if (key === "ArrowDown" && logIndex.current === null) return false;
        click();
        let index = logIndex.current ?? log.length;
        index += key === "ArrowUp" ? -1 : 1;
        if (index >= log.length) {
          logIndex.current = null;
          replaceTyped("");
        } else {
          logIndex.current = Math.max(0, index);
          replaceTyped(log[logIndex.current]);
        }
        return true;
      }
      click(key === " " ? "space" : "alpha");
      if (key === "Backspace") {
        keyboard?.press("backspace");
        if (pendingRef.current)
          pendingRef.current = pendingRef.current.slice(0, -1);
        else setTypedValue(typedRef.current.slice(0, -1));
        return;
      }
      if (key === "Escape") {
        keyboard?.press("escape");
        pendingRef.current = "";
        setTypedValue("");
        return;
      }
      if (key.length !== 1) {
        keyboard?.press(key);
        return;
      }
      if ((typedRef.current + pendingRef.current).length >= MAX_INPUT) return;

      keyboard?.press(key);
      pendingRef.current += key;
      const caret = caretRef.current?.getBoundingClientRect();
      const land = () => {
        if (!pendingRef.current) return;
        setTypedValue(typedRef.current + pendingRef.current[0]);
        pendingRef.current = pendingRef.current.slice(1);
      };
      if (prefersReducedMotion || key === " ") {
        land();
        return;
      }
      fly(
        key,
        keyboard?.pointFor(key),
        caret && { x: caret.left + 6, y: caret.top + caret.height / 2 },
        { size: 20, color: "#ff6600", duration: 420 },
        land,
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fly, submit, replaceTyped],
  );

  // Clicking a suggestion types it on the 3D keyboard, then presses Enter.
  const autoType = (command) => {
    if (phase !== "ready") return;
    pendingRef.current = "";
    setTypedValue("");
    Array.from(command).forEach((char, i) =>
      setTimeout(() => handleKey(char), i * 90),
    );
    setTimeout(() => handleKey("Enter"), command.length * 90 + 500);
  };

  // Clicks / taps on the 3D keys.
  const handleKeyClick = useCallback(
    (key) => {
      if (phase !== "ready") return;
      const special = {
        enter: "Enter",
        backspace: "Backspace",
        escape: "Escape",
        tab: "Tab",
      };
      const action = special[key.keys[0]];
      if (action) handleKey(action);
      else if (key.keys[0] === " ") handleKey(" ");
      else if (key.kind !== "mod" && key.label.length === 1)
        handleKey(key.label.toLowerCase());
    },
    [handleKey, phase],
  );

  // The visitor's real keyboard.
  useEffect(() => {
    if (phase !== "ready" || !inView || isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      // Leave Enter/Space to a button or link the visitor tabbed to.
      const activating = event.key === "Enter" || event.key === " ";
      const keyboardFocused =
        (tag === "BUTTON" || tag === "A") &&
        document.activeElement.matches(":focus-visible");
      if (keyboardFocused && activating) return;
      // After a mouse click, focus lingers on the clicked button: drop it so
      // Enter runs the command instead of clicking that button again.
      if (tag === "BUTTON" || tag === "A") document.activeElement.blur();
      if (["Tab", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        // Only take these over when there's something to complete/recall;
        // otherwise Tab moves focus and the arrows scroll, as usual.
        if (!event.shiftKey && handleKey(event.key)) event.preventDefault();
        return;
      }
      if (
        event.key.length === 1 ||
        ["Enter", "Backspace", "Escape"].includes(event.key)
      ) {
        event.preventDefault();
        if (!event.repeat || event.key === "Backspace") handleKey(event.key);
      }
      // The 3D key stays down for as long as the real one is held.
      apiRef.current?.down(event.key);
    };
    const onKeyUp = (event) => apiRef.current?.up(event.key);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [phase, inView, isOpen, handleKey]);

  // Keep the terminal scrolled to the prompt, like a real one.
  useEffect(() => {
    const screen = screenRef.current;
    if (screen) screen.scrollTop = screen.scrollHeight;
  }, [entries, typed]);

  /* ---------------------------------- render ---------------------------------- */

  const ghost = suggest(typed);

  return (
    <section ref={heroRef} className={styles.hero} aria-label="Introduction">
      <div className={styles.canvas}>
        <Suspense fallback={null}>
          <KeyboardScene
            active={inView && !isOpen}
            onReady={handleReady}
            onKeyClick={handleKeyClick}
            scroll={scrollRef}
          />
        </Suspense>
      </div>

      <div className={styles.content}>
        <h1 className={styles.title}>
          {TITLE_WORDS.map((word, w) => (
            <Fragment key={w}>
              <span className={styles.word}>
                {word.map(({ char, index }) => (
                  <span
                    key={index}
                    ref={(el) => (letterRefs.current[index] = el)}
                    className={[
                      styles.letter,
                      ACCENT_INDEXES.has(index) && styles.accent,
                      // landed by a flying letter: appear in place, no motion
                      shownLetters.has(index) && styles.shown,
                      // no 3D: fade the whole title in instead
                      phase === "ready" &&
                        !shownLetters.has(index) &&
                        styles.fadeIn,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {char}
                  </span>
                ))}
              </span>{" "}
            </Fragment>
          ))}
        </h1>

        <div
          className={`${styles.terminal} ${phase === "ready" ? styles.ready : ""}`}
        >
          <div className={styles.window}>
            <div className={styles.titlebar}>
              <span className={styles.lights} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className={styles.windowTitle} aria-hidden="true">
                visitor@devthilina: ~
              </span>
              <button
                type="button"
                className={styles.sound}
                aria-pressed={sound}
                onClick={toggleSound}
                title="Keyboard sound"
              >
                {sound ? "♪ on" : "♪ off"}
              </button>
            </div>
            {/* data-lenis-prevent: scroll this box, not the page */}
            <div ref={screenRef} className={styles.screen} data-lenis-prevent>
              <p className={`${styles.comment} ${styles.intro}`}>
                {
                  "// hello, I'm Thilina — software engineering undergraduate & full-stack developer"
                }
              </p>
              <p className={`${styles.comment} ${styles.tryLine}`}>
                {"// try: "}
                {SUGGESTIONS.map((command, i) => (
                  <Fragment key={command}>
                    {i > 0 && <span className={styles.sep}> · </span>}
                    <button
                      type="button"
                      className={styles.suggestion}
                      onClick={() => autoType(command)}
                    >
                      {command}
                    </button>
                  </Fragment>
                ))}
                {" — or type 'help'"}
              </p>
              <div className={styles.history} aria-live="polite">
                {entries.map((entry) => (
                  <div key={entry.id} className={styles.entry}>
                    <p className={styles.echo}>
                      <span className={styles.dollar}>$</span> {entry.prompt}
                    </p>
                    {entry.lines.map((line, i) => (
                      <p key={i} className={styles[line.tone] ?? ""}>
                        {line.text}
                        {line.links?.map((link) =>
                          link.to ? (
                            <Link
                              key={link.label}
                              to={link.to}
                              className={styles.link}
                            >
                              {link.label} →
                            </Link>
                          ) : (
                            <a
                              key={link.label}
                              href={link.href}
                              className={styles.link}
                              {...(link.href.startsWith("http") && {
                                target: "_blank",
                                rel: "noreferrer",
                              })}
                            >
                              {link.label} ↗
                            </a>
                          ),
                        )}
                      </p>
                    ))}
                  </div>
                ))}
              </div>

              <p className={styles.prompt}>
                <span className={styles.user}>visitor@devthilina</span>
                <span className={styles.path}>:~$</span>{" "}
                <span className={styles.typed}>{typed}</span>
                <span
                  ref={caretRef}
                  className={styles.caret}
                  aria-hidden="true"
                />
                {ghost && (
                  <span className={styles.ghost} aria-hidden="true">
                    {ghost.slice(typed.length)}
                    <kbd className={styles.tabKey}>tab</kbd>
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div ref={flyLayer} className={styles.flyLayer} aria-hidden="true" />
    </section>
  );
};

export default HeroSection;
