import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import styles from "./skillWheel.module.css";
import { SKILLS } from "./skills";

/*
 * The section pins while you scroll through it, and the skills turn past on
 * a wheel whose centre sits off the right edge of the screen, like a dial.
 * The card at the front of the wheel is the current one: it pops out, and
 * its name shows in big type on the left.
 */

const LAST = SKILLS.length - 1;
const STEP = 22; // degrees between cards on the wheel

const SkillWheel = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const geometry = useRef({ cx: 0, cy: 0, r: 0 });
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const place = (progress) => {
    const { cx, cy, r } = geometry.current;
    const turn = progress * LAST; // how many cards have gone by
    cardRefs.current.forEach((el, i) => {
      const deg = (i - turn) * STEP;
      const rad = (deg * Math.PI) / 180;
      const x = cx - r * Math.cos(rad);
      const y = cy + r * Math.sin(rad);
      const near = Math.max(0, 1 - Math.abs(i - turn)); // 1 at the front
      const fade = Math.max(0, 1 - Math.abs(deg) / 80);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${deg}deg) scale(${0.8 + near * 0.3})`;
      el.style.opacity = fade.toFixed(3);
      el.style.zIndex = String(100 - Math.round(Math.abs(deg)));
      el.dataset.front = near > 0.5 ? "true" : "false";
    });
    setActive(Math.min(LAST, Math.max(0, Math.round(turn))));
  };

  // The wheel's size follows the stage: centre off the right edge.
  useEffect(() => {
    const measure = () => {
      const { width, height } = stageRef.current.getBoundingClientRect();
      const r = Math.max(height * 0.78, 400);
      geometry.current = {
        r,
        cy: height / 2,
        // the front of the wheel lands about 70% across
        cx: width * (width < 700 ? 0.68 : 0.7) + r,
      };
      place(scrollYProgress.get());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stageRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(scrollYProgress, "change", place);

  const skill = SKILLS[active];

  return (
    <div ref={sectionRef} className={styles.track}>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.copy}>
          <h2 className={styles.title}>Skills</h2>
          <p className={styles.caption}>The Palette of Possibilities</p>

          <div className={styles.current} aria-live="polite">
            <span key={skill.title} className={styles.name}>
              {skill.title}
            </span>
          </div>
        </div>

        <ul className={styles.wheel} aria-label="Skills">
          {SKILLS.map((item, i) => (
            <li
              key={item.title}
              ref={(el) => (cardRefs.current[i] = el)}
              className={styles.card}
            >
              <img
                className={`${styles.logo} ${item.icon ? styles.icon : ""}`}
                src={item.url}
                alt=""
                decoding="async"
              />
              <span className={styles.cardName}>{item.title}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SkillWheel;
