import PropTypes from "prop-types";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "../../styles/modules/BackButton.module.css";

// Floating button that returns to the page the visitor came from. On a direct
// visit there is no earlier page of this site (the key is "default"), so it
// opens My Work. It renders in <body> because the page is moved with a
// transform when the menu opens, which would drag a fixed child along.
const BackButton = ({ theme }) => {
  const navigate = useNavigate();
  const { key } = useLocation();

  return createPortal(
    <button
      type="button"
      className={`${styles.back} ${styles[theme]}`}
      onClick={() => (key === "default" ? navigate("/mywork") : navigate(-1))}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 12H4m7-7-7 7 7 7" />
      </svg>
      Back
    </button>,
    document.body,
  );
};

BackButton.propTypes = {
  theme: PropTypes.oneOf([
    "ayurra",
    "getaway",
    "reactAlert",
    "pmt",
    "iris",
    "learnup",
    "sizesnap",
    "vidcatch",
    "fileflow",
  ]).isRequired,
};

export default BackButton;
