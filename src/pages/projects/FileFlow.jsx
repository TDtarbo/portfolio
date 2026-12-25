import { useContext, useEffect, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import PropTypes from "prop-types";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import styles from "./fileFlow.module.css";

const REPO_URL = "https://github.com/TDtarbo/FileFlow";

const WORDMARK = `███████╗██╗██╗     ███████╗███████╗██╗      ██████╗ ██╗    ██╗
██╔════╝██║██║     ██╔════╝██╔════╝██║     ██╔═══██╗██║    ██║
█████╗  ██║██║     █████╗  █████╗  ██║     ██║   ██║██║ █╗ ██║
██╔══╝  ██║██║     ██╔══╝  ██╔══╝  ██║     ██║   ██║██║███╗██║
██║     ██║███████╗███████╗██║     ███████╗╚██████╔╝╚███╔███╔╝
╚═╝     ╚═╝╚══════╝╚══════╝╚═╝     ╚══════╝ ╚═════╝  ╚══╝╚══╝ `;

// The same map the tool uses, in the same order.
const RULES = [
  [
    "Documents",
    [".doc", ".docx", ".pdf", ".txt", ".rtf", ".xls", ".xlsx", ".ppt", ".pptx"],
  ],
  ["Video", [".mp4", ".avi", ".mkv", ".mov", ".wmv", ".flv", ".webm"]],
  ["Music", [".mp3", ".wav", ".ogg", ".aac", ".flac", ".wma", ".m4a"]],
  ["Code", [".js", ".java", ".py", ".cpp", ".php", ".html", ".css", ".rb"]],
  ["Archives", [".zip", ".rar", ".tar", ".gz", ".7z"]],
  [
    "Pictures",
    [".png", ".jpeg", ".jpg", ".gif", ".bmp", ".svg", ".webp", ".tiff"],
  ],
  ["Executables", [".exe", ".app", ".bat", ".sh", ".msi", ".dmg"]],
  ["Configuration Files", [".ini"]],
  ["Other", []],
];

const TOOL_FILES = ["fileOrg.js", "fileOrg.exe"];

// Works like Node's path.extname: a leading dot is not an extension.
const extensionOf = (name) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot) : "";
};

// The folder a file is moved to, or null when the tool leaves it alone.
const folderFor = (name) => {
  const extension = extensionOf(name);
  if (!extension || TOOL_FILES.includes(name)) return null;
  const rule = RULES.find(([, extensions]) => extensions.includes(extension));
  return rule ? rule[0] : "Other";
};

// A messy folder, in the order the tool reads it.
const FILES = [
  "backup.zip",
  "budget.xlsx",
  "cat.gif",
  "clip.mkv",
  "design.psd",
  "desktop.ini",
  "fileOrg.exe",
  "holiday.jpg",
  "lease.pdf",
  "notes.txt",
  "README",
  "script.py",
  "setup.exe",
  "song.mp3",
];
const STEP_MS = 280;
const BAR_WIDTH = 40;

// What the project was for: each basic, and where the code uses it.
const FUNDAMENTALS = [
  ["fs.readdirSync", "Reading what is inside a folder."],
  ["path.join", "Building file paths without gluing strings together."],
  ["new Map", "Keeping the rules as data instead of a long chain of ifs."],
  ["for...of, break", "Looping, and stopping as soon as there is a match."],
  ["try...catch", "Expecting an error: a folder that already exists is fine."],
  ["fs.rename", "Callbacks, and work that finishes later."],
  ["npm, pkg", "Using a package, then shipping a script as a program."],
];

const PROBLEMS = [
  [
    "It can overwrite files",
    "If Documents already has a notes.txt, sorting another notes.txt replaces the old one without asking.",
    "Check the destination first, and add a number to the name.",
  ],
  [
    "Uppercase extensions are missed",
    "Photo.JPG goes to Other, because the rules only list .jpg.",
    "Lowercase the extension before looking it up.",
  ],
  [
    "Failed moves are silent",
    "When a file can't be moved, the error is ignored and the progress bar still reaches 100%.",
    "Report the error, and count only the files that moved.",
  ],
];

const SNIPPET = `for (const [folder, fileExtensions] of folders) {
  if (fileExtensions.includes(extension)) {
    extensionExists = true;
    mkDir(folder);

    const fromPath = path.join(directoryPath, file);
    const moveToPath = path.join(directoryPath, folder, file);
    moveFile(fromPath, moveToPath);
    break;
  }
}`;

const Prompt = ({ children }) => (
  <>
    <span className={styles.path}>C:\FileFlow&gt;</span> {children}
  </>
);

Prompt.propTypes = { children: PropTypes.node.isRequired };

const FileName = ({ name }) => (
  <motion.span
    layoutId={`fileflow-${name}`}
    className={styles.file}
    transition={{ type: "spring", stiffness: 210, damping: 27 }}
  >
    {name}
  </motion.span>
);

FileName.propTypes = { name: PropTypes.string.isRequired };

const Demo = () => {
  const [read, setRead] = useState(0);
  const [running, setRunning] = useState(false);
  const finished = read === FILES.length;

  useEffect(() => {
    if (!running) return;
    if (finished) {
      setRunning(false);
      return;
    }
    const timer = setTimeout(() => setRead(read + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, finished, read]);

  const start = () => {
    if (finished) setRead(0);
    else setRunning(true);
  };

  const done = FILES.slice(0, read);
  const filled = Math.round((read / FILES.length) * BAR_WIDTH);
  const percent = Math.floor((read / FILES.length) * 100);
  const folders = RULES.map(([folder]) => [
    folder,
    done.filter((name) => folderFor(name) === folder),
  ]).filter(([, contents]) => contents.length);

  let label = "Run fileOrg.exe";
  if (running) label = "Running…";
  else if (finished) label = "Reset the folder";

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className={styles.window}>
          <div className={styles.titleBar}>
            <span className={styles.windowTab}>Command Prompt</span>
            <svg viewBox="0 0 88 12" aria-hidden="true">
              <path d="M1 6h10M39 1h10v10H39zM77 1l10 10M87 1 77 11" />
            </svg>
          </div>

          <div className={styles.run}>
            <button type="button" onClick={start} disabled={running}>
              {label}
            </button>
            <div>
              <p>Total files: {FILES.length}</p>
              <p className={styles.bar} aria-hidden="true">
                [<b>{"=".repeat(filled)}</b>
                {"-".repeat(BAR_WIDTH - filled)}] {percent}%
              </p>
            </div>
          </div>

          <div className={styles.panes}>
            <div className={styles.pane}>
              <h3>Before: one messy folder</h3>
              <ul className={styles.listing}>
                {FILES.map((name) => {
                  const wasRead = done.includes(name);
                  const moved = wasRead && folderFor(name);
                  return (
                    <li key={name}>
                      {!moved && <FileName name={name} />}
                      {wasRead && !moved && (
                        <span className={styles.note}>
                          {extensionOf(name)
                            ? "skipped, this is the tool"
                            : "skipped, no extension"}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className={styles.pane}>
              <h3>After: a folder for each type</h3>
              {folders.length === 0 && (
                <p className={styles.note}>No folders yet.</p>
              )}
              <ul className={styles.tree}>
                {folders.map(([folder, contents]) => (
                  <motion.li layout="position" key={folder}>
                    <b>{folder}</b>
                    <ul>
                      {contents.map((name) => (
                        <li key={name}>
                          <FileName name={name} />
                        </li>
                      ))}
                    </ul>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
          <p className={styles.report} aria-live="polite">
            {finished && "Done. 12 files moved, 2 left where they were."}
          </p>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
};

const RuleFinder = () => {
  const [name, setName] = useState("holiday-photo.jpg");
  const file = name.trim();
  const extension = extensionOf(file);
  const target = folderFor(file);

  let verdict = "Type a file name to see where it lands.";
  if (target === "Other" && folderFor(file.toLowerCase()) !== "Other") {
    verdict = `Goes to Other: the map only lists lowercase extensions, so ${extension} is not recognised.`;
  } else if (target === "Other") {
    verdict = `Goes to Other, because no folder lists ${extension}.`;
  } else if (target) {
    verdict = `Goes to ${target}.`;
  } else if (TOOL_FILES.includes(file)) {
    verdict = "Stays where it is: this is the tool itself.";
  } else if (file) {
    verdict = "Stays where it is: there is no extension to go by.";
  }

  return (
    <div className={styles.finder}>
      <div className={styles.lookup}>
        <label htmlFor="fileflow-name">Type a file name</label>
        <span className={styles.field}>
          <span aria-hidden="true">&gt;</span>
          <input
            id="fileflow-name"
            type="text"
            value={name}
            spellCheck="false"
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />
        </span>
        <p aria-live="polite">{verdict}</p>
      </div>
      <dl className={styles.rules}>
        {RULES.map(([folder, extensions]) => (
          <div key={folder} className={folder === target ? styles.match : ""}>
            <dt>{folder}</dt>
            <dd>
              {extensions.length
                ? extensions.map((item) => (
                    <span
                      key={item}
                      className={item === extension ? styles.hit : ""}
                    >
                      {item}
                    </span>
                  ))
                : "Everything else"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const FileFlow = () => {
  usePageTitle("FileFlow");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="fileflow" />
      <section className={styles.hero}>
        <h1 aria-label="FileFlow">
          <pre aria-hidden="true">{WORDMARK}</pre>
        </h1>
        <div className={styles.columns}>
          <p className={styles.lead}>
            A practice project: a small terminal app that sorts a messy folder
            by file type. I built it to learn the fundamentals of Node.js.
          </p>
          <div>
            <p>Node.js, progress, pkg. Built in 2023.</p>
            <a
              className={styles.repoLink}
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub ↗
            </a>
          </div>
        </div>
        <Demo />
      </section>

      <section className={styles.section}>
        <h2>
          <Prompt>type fundamentals.txt</Prompt>
        </h2>
        <p className={styles.intro}>
          The goal was never a finished product. I wanted a small, real problem
          that would make me use the basics together.
        </p>
        <dl className={styles.table}>
          {FUNDAMENTALS.map(([code, lesson]) => (
            <div key={code}>
              <dt>{code}</dt>
              <dd>{lesson}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section}>
        <h2>
          <Prompt>type rules.txt</Prompt>
        </h2>
        <p className={styles.intro}>
          The extension decides everything. The app knows 51 of them, and
          anything else goes to Other.
        </p>
        <RuleFinder />
      </section>

      <section className={styles.section}>
        <h2>
          <Prompt>type fileOrg.js</Prompt>
        </h2>
        <div className={styles.code}>
          <p className={styles.intro}>
            The whole app is about a hundred lines, and this loop is the heart
            of it: find the folder that lists the extension, create it if
            needed, move the file, stop looking.
          </p>
          <pre tabIndex="0" aria-label="The matching loop from fileOrg.js">
            <code>{SNIPPET}</code>
          </pre>
        </div>
      </section>

      <section className={`${styles.section} ${styles.problems}`}>
        <h2>
          <Prompt>type known-problems.txt</Prompt>
        </h2>
        <p className={styles.intro}>
          Looking back at beginner code is part of the practice. These are the
          mistakes still in it, and how I would fix them.
        </p>
        <ul>
          {PROBLEMS.map(([title, problem, fix]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{problem}</p>
              <p>
                <b>Fix:</b> {fix}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <footer className={styles.footer}>
        <p>
          <Prompt>
            exit
            <span className={styles.caret} aria-hidden="true" />
          </Prompt>
        </p>
        <Link to="/mywork">Back to all work ↗</Link>
      </footer>
    </main>
  );
};

const FileFlowWithTransition = Transition(FileFlow);
export default FileFlowWithTransition;
