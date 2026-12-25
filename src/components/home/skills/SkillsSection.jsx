import SkillWheel from "./SkillWheel";
import styles from "./skillSection.module.css";

const SkillsSection = () => {
  return (
    <section className={styles.section} data-tone="dark" aria-label="Skills">
      <SkillWheel />
    </section>
  );
};

export default SkillsSection;
