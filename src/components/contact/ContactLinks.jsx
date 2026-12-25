import { useState } from "react";
import PropTypes from "prop-types";
import styles from "./contactLinks.module.css";

/*
 * Email (with a copy button), LinkedIn, GitHub, phone and location, each under an orange
 * label. Used in the About page's Contact band (stacked) and on the home
 * page (in a row). Colours follow the section, light or dark.
 */

export const EMAIL = "thilinadilhanw@gmail.com";
const PHONE = "(+94) 76 620 3335";
const LOCATION = "Badulla, Sri Lanka";
const LINKS = [
  {
    label: "LinkedIn",
    value: "Thilina Dilhan",
    href: "https://www.linkedin.com/in/thilina-dilhan/",
  },
  {
    label: "GitHub",
    value: "tdtarbo",
    href: "https://github.com/tdtarbo",
  },
];

const ContactLinks = ({ layout = "stack", id }) => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <ul id={id} className={`${styles.list} ${styles[layout]}`}>
      <li className={styles.item}>
        <span className={styles.label}>Email</span>
        <div className={styles.emailRow}>
          <a className={styles.value} href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <button
            type="button"
            className={styles.copy}
            onClick={copyEmail}
            aria-live="polite"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </li>
      {LINKS.map(({ label, value, href }) => (
        <li key={label} className={styles.item}>
          <span className={styles.label}>{label}</span>
          <a
            className={styles.value}
            href={href}
            target="_blank"
            rel="noreferrer"
          >
            {value} <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
      <li className={styles.item}>
        <span className={styles.label}>Phone</span>
        <a
          className={styles.value}
          href={`tel:${PHONE.replace(/[^+\d]/g, "")}`}
        >
          {PHONE}
        </a>
      </li>
      <li className={styles.item}>
        <span className={styles.label}>Location</span>
        <p className={styles.value}>{LOCATION}</p>
      </li>
    </ul>
  );
};

ContactLinks.propTypes = {
  layout: PropTypes.oneOf(["stack", "row"]),
  id: PropTypes.string,
};

export default ContactLinks;
