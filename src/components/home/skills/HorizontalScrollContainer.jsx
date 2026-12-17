import { useRef } from "react";
import SkillCard from "./SkillCard";
import { motion, useScroll, useTransform } from "framer-motion";

import styles from "./horizontalScrollCarousel.module.css";

import react from "../../../assets/technologies/react-logo.png";
import html from "../../../assets/technologies/css-logo.png";
import node from "../../../assets/technologies/node-logo.png";
import android from "../../../assets/technologies/android-logo.png";
import mysql from "../../../assets/technologies/mysql-logo.webp";
import javascript from "../../../assets/technologies/javascript-logo.png";
import php from "../../../assets/technologies/php-logo.png";
import nextjs from "../../../assets/technologies/nextjs-logo.png";
import unity from "../../../assets/technologies/unity-logo.png";
import csharp from "../../../assets/technologies/csharp-logo.webp";

const cards = [
  {
    url: unity,
    title: "Unity",
    id: 1,
  },
  {
    url: csharp,
    title: "C#",
    id: 2,
  },
  {
    url: nextjs,
    title: "Next.js",
    id: 3,
  },
  {
    url: react,
    title: "React",
    id: 4,
  },
  {
    url: android,
    title: "Android",
    id: 5,
  },
  {
    url: html,
    title: "HTML & CSS",
    id: 6,
  },
  {
    url: javascript,
    title: "JavaScript",
    id: 7,
  },
  {
    url: node,
    title: "Node.js",
    id: 8,
  },
  {
    url: php,
    title: "PHP",
    id: 9,
  },
  {
    url: mysql,
    title: "MySQL",
    id: 10,
  },
];

const fadeInBottom = {
  initial: {
    opacity: 0,
    y: 100,
  },
  animate: () => ({
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      duration: 2,
      delay: 0.3,
    },
  }),
};

const HorizontalScrollCarousel = () => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ["1%", "-95%"]);

  return (
    <>
      <section
        ref={targetRef}
        className={`${styles["card-container-section"]} ${styles["desktop-section"]}`}
      >
        <div className={styles["card-container-outer"]}>
          <motion.h2
            className={styles["title"]}
            variants={fadeInBottom}
            initial="initial"
            whileInView="animate"
            viewport={{
              once: true,
            }}
          >
            Skills
          </motion.h2>
          <motion.p
            className={styles["paragraph"]}
            variants={fadeInBottom}
            initial="initial"
            whileInView="animate"
            viewport={{
              once: true,
            }}
          >
            The Palette of Possibilities
          </motion.p>
          <motion.div style={{ x }} className={styles["card-container-inner"]}>
            {cards.map((card) => {
              return <SkillCard card={card} key={card.id} />;
            })}
          </motion.div>
        </div>
      </section>
      <section className={styles["mobile-section"]}>
        <h2 className={styles["mobile-title"]}>Skills</h2>
        <p className={styles["mobile-paragraph"]}>
          The Palette of Possibilities
        </p>
        <div className={styles["mobile-card-grid"]}>
          {cards.map((card) => (
            <SkillCard card={card} key={card.id} />
          ))}
        </div>
      </section>
    </>
  );
};

export default HorizontalScrollCarousel;
