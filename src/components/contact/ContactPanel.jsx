import { useState } from "react";
import styles from "./contactPanel.module.css";
import ContactLinks, { EMAIL } from "./ContactLinks";

/*
 * Contact band, in the same look as the home page's Skills section. The site
 * is static (GitHub Pages), so the form writes the email and opens it in the
 * visitor's mail app, ready to send.
 */

const ContactPanel = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const send = (event) => {
    event.preventDefault();
    const subject = `Hello from ${form.name}`;
    const body = `${form.message}\n\n— ${form.name}\n${form.email}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className={styles.band} data-tone="dark">
      <h2 className={styles.title}>Contact</h2>
      <p className={styles.caption}>Let&apos;s make something together.</p>

      <div className={styles.grid}>
        <ContactLinks />

        <form className={styles.form} onSubmit={send}>
          <label className={styles.field}>
            <span>Your name</span>
            <input
              required
              autoComplete="name"
              value={form.name}
              onChange={update("name")}
            />
          </label>
          <label className={styles.field}>
            <span>Your email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
            />
          </label>
          <label className={styles.field}>
            <span>Message</span>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={update("message")}
            />
          </label>
          <button type="submit" className={styles.send}>
            Send message <span aria-hidden="true">↗</span>
          </button>
        </form>
      </div>
    </section>
  );
};

export default ContactPanel;
