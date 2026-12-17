/* eslint-disable react/prop-types */
import styles from "./skillCard.module.css";

const SkillCard = ({ card }) => {
  return (
    <div key={card.id} className={styles["card"]}>
      <img
        loading="lazy"
        decoding="async"
        className={styles["card-image"]}
        src={card.url}
        alt={`${card.title} logo`}
      />
      <h3 className={styles["card-title"]}>{card.title}</h3>
    </div>
  );
};

export default SkillCard;
