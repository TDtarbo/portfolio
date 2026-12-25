import { motion } from "framer-motion";
import usePageTitle from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { useContext, useEffect } from "react";
import Transition from "../components/utils/Transitions";
import { MenuBtnContext } from "../contexts/MenuBtnContext";
import profilePhoto from "../assets/profile/prof_v6.webp";
import styles from "./about.module.css";
import ContactPanel from "../components/contact/ContactPanel";
import { SKILLS } from "../components/home/skills/skills";

const strengths = [
  [
    "Curious",
    "I like understanding how things work and finding better ways to build them.",
  ],
  [
    "Thoughtful",
    "I care about the small details that make an experience feel clear and natural.",
  ],
  [
    "Always learning",
    "Every project is a chance to improve my skills and try something new.",
  ],
];

// Tile sizes for the tools grid (anything not listed is a small square).
// The cells add up to fill the grid exactly: 24 cells = 6 columns x 4 rows.
const TOOL_SIZES = {
  "Next.js": "big",
  React: "wide",
  MySQL: "tall",
  PostgreSQL: "wide",
  Unity: "big",
  JavaScript: "wide",
  Android: "wide",
};

// A mixed-size gallery of tool cards on a dark band, like the Contact section.
const ToolsSection = () => (
  <section className={styles.toolsSection} data-tone="dark">
    <p className={styles.eyebrow}>Tools I use</p>
    <ul className={styles.toolGrid}>
      {SKILLS.map(({ title, url, icon }, index) => (
        <motion.li
          key={title}
          className={styles.toolCard}
          data-size={TOOL_SIZES[title] ?? "small"}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, delay: (index % 7) * 0.05 }}
        >
          <img
            className={`${styles.toolLogo} ${icon ? styles.toolIcon : ""}`}
            src={url}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span className={styles.toolName}>{title}</span>
        </motion.li>
      ))}
    </ul>
  </section>
);

const About = () => {
  usePageTitle("About");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${styles.page} ${isOpen ? styles.shrink : ""}`}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>About me</p>
        <h1>
          More than code.
          <br />I build with purpose.
        </h1>
        <p className={styles.intro}>
          I&apos;m Thilina, a software engineering undergraduate and full-stack
          developer who enjoys turning ideas into useful digital experiences.
        </p>
      </section>

      <section className={styles.profileSection}>
        <div className={styles.photoFrame}>
          <img
            loading="lazy"
            decoding="async"
            src={profilePhoto}
            alt="Thilina"
          />
        </div>
        <div className={styles.profileCopy}>
          <p className={styles.eyebrow}>A little context</p>
          <h2>Technology is my tool. Curiosity is my approach.</h2>
          <p>
            I enjoy working across the full journey of a digital product—from
            understanding the problem and shaping the experience to writing the
            code that brings it to life.
          </p>
          <p>
            My goal is simple: make things that are useful, considered, and
            enjoyable to use.
          </p>
          <Link to="/mywork" className={styles.workLink}>
            Explore my work <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className={styles.valuesSection}>
        <p className={styles.eyebrow}>What matters to me</p>
        <ul className={styles.values}>
          {strengths.map(([title, description]) => (
            <motion.li
              className={styles.value}
              key={title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className={styles.valueTitle}>{title}.</h2>
              <p className={styles.valueText}>{description}</p>
            </motion.li>
          ))}
        </ul>
      </section>

      <ToolsSection />

      <ContactPanel />
    </main>
  );
};

const AboutWithTransition = Transition(About);
export default AboutWithTransition;
