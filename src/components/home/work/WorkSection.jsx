import styles from "./workSection.module.css";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { projects } from "../../../data/projects";

// The grid places for the featured projects; div3 holds the introduction.
const SLOTS = ["div1", "div2", "div4", "div5"];

const WorkSection = () => {
  const ref = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1000px)");
    const updateLayout = () => setIsMobile(mediaQuery.matches);

    updateLayout();
    mediaQuery.addEventListener("change", updateLayout);

    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    isMobile ? [150, -500] : [900, -2000],
  );

  return (
    <div className={styles["container"]} ref={ref}>
      <motion.h1
        className={styles["title"]}
        style={{ x: x }}
        transition={{
          ease: "linear",
          duration: 0.01,
          stiffness: 0,
          damping: 0,
        }}
      >
        My work
      </motion.h1>
      <div className={styles["parent"]}>
        <div className={styles["div3"]}>
          <h2 className={styles["container-header"]}>Latest Projects</h2>
          <p className={styles["container-paragraph"]}>
            A collection of ideas brought to life through code, creativity, and
            a little curiosity. Each project reflects my journey as a developer,
            the things I love building, and the new challenges that push me to
            grow. 🌟
          </p>
        </div>
        {SLOTS.map((slot, index) => {
          const { image, title, link, alt, meta } = projects[index];
          return (
            <div className={styles[slot]} key={link}>
              <div className={styles["project"]}>
                <div className={styles["image-container"]}>
                  <img
                    loading="lazy"
                    decoding="async"
                    src={image}
                    className={styles["project-image"]}
                    alt={alt}
                  />
                  <Link to={link} className={styles["overlay-text"]}>
                    View
                  </Link>
                </div>
                <p className={styles["project-title"]}>{title}</p>
                <p className={styles["project-meta"]}>{meta}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles["section-footer"]}>
        <div className={styles["line"]}></div>
        <Link to="/mywork" className={styles["see-all-btn"]}>
          See all work
        </Link>
      </div>
    </div>
  );
};

export default WorkSection;
