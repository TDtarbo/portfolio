import styles from "./workSection.module.css";
import { projects } from "../../data/projects";
import { Link } from "react-router-dom";

const WorkSection = () => (
  <div className={styles.container}>
    <div className={styles.header}>My Work</div>
    <div className={styles.headerParagraph}>
      Discover my latest projects, where creativity meets innovation. Each piece
      reflects a unique blend of design and technical skill, crafted to push
      boundaries and deliver meaningful results.
    </div>

    <div className={styles.parent}>
      {projects.map((project) => (
        <article className={styles.projectCard} key={project.title}>
          <div className={styles.project}>
            <div className={styles.imageContainer}>
              <img
                loading="lazy"
                decoding="async"
                src={project.image}
                className={styles.projectImage}
                alt={project.title}
              />
              {project.link ? (
                <Link to={project.link} className={styles.overlayText}>
                  View
                </Link>
              ) : (
                <span className={styles.overlayText}>Available soon</span>
              )}
            </div>
            <p className={styles.projectTitle}>{project.title}</p>
          </div>
        </article>
      ))}
    </div>

    <div className={styles.sectionFooter}>
      <div className={styles.line}></div>
    </div>
  </div>
);

export default WorkSection;
