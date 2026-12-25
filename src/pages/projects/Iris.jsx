import { useContext, useEffect, useRef, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import FindImage from "../../assets/projects/iris/ir002.webp";
import MeaningImage from "../../assets/projects/iris/ir003.webp";
import IndexImage from "../../assets/projects/iris/ir004.webp";
import SetupImage from "../../assets/projects/iris/ir005.webp";
import styles from "./iris.module.css";

const REPO_URL = "https://github.com/TDtarbo/Iris";

// Pixel wordmark: seven rows per letter, "#" is a lit cell.
const WORDMARK = [
  "##### ####  #####  ####",
  "  #   #   #   #   #    ",
  "  #   #   #   #   #    ",
  "  #   ####    #    ### ",
  "  #   # #     #       #",
  "  #   #  #    #       #",
  "##### #   # ##### #### ",
];

// The sample notes IRIS indexed for the recorded searches below.
const FILES = {
  "lease.pdf":
    "Apartment lease summary\n\nThe monthly rent is due on the first day of each month. The tenant pays a security deposit equal to two months of rent, returned within thirty days of moving out.",
  "ml-project.md":
    "# Leaf disease classifier\n\nTrained a convolutional neural network on 12,000 leaf photos. Augmentation with random flips and crops reduced overfitting.",
  "pasta.txt":
    "Weeknight tomato pasta\n\nFry garlic in olive oil, add crushed tomatoes and simmer for twenty minutes.",
  "standup.md":
    "# Team standup\n\nLogin page is blocked on the session cookie bug. Users are signed out after a refresh.",
  "trip-to-ella.md":
    "# Ella weekend\n\nTake the morning train from Kandy, sit on the right side for the tea country views.",
};

// Distances copied from real `iris find` runs over those files.
const SEARCHES = [
  {
    query: "how do I get my deposit back",
    results: [
      ["lease.pdf", 1.166],
      ["standup.md", 1.336],
      ["trip-to-ella.md", 1.371],
      ["ml-project.md", 1.389],
      ["pasta.txt", 1.405],
    ],
  },
  {
    query: "why do people keep getting logged out",
    results: [
      ["standup.md", 1.02],
      ["lease.pdf", 1.371],
      ["trip-to-ella.md", 1.415],
      ["ml-project.md", 1.456],
      ["pasta.txt", 1.468],
    ],
  },
  {
    query: "training an image recognition model",
    results: [
      ["ml-project.md", 1.022],
      ["lease.pdf", 1.386],
      ["trip-to-ella.md", 1.403],
      ["pasta.txt", 1.418],
      ["standup.md", 1.462],
    ],
  },
];

const INDEX_STEPS = [
  ["walk", "Scan the folder and skip excluded directories and extensions."],
  ["read", "Read UTF-8 text, or extract the text of each PDF page."],
  ["chunk", "Split into 200-token pieces that overlap by 30 tokens."],
  ["embed", "Turn each piece into a 384-number vector with MiniLM."],
  ["store", "Save paths, text and vectors in one SQLite file."],
];

const FIND_STEPS = [
  ["embed", "Turn the question into a vector with the same model."],
  ["match", "Ask sqlite-vec for the nearest stored vectors."],
  ["group", "Keep the closest piece per file and print the paths."],
];

const SCREENS = [
  ["find", FindImage, "Asking about a deposit finds the lease PDF first."],
  [
    "meaning",
    MeaningImage,
    "“Logged out” finds a note that only says “signed out”.",
  ],
  ["index", IndexImage, "The second run skips every file that has not changed."],
  ["setup", SetupImage, "First-time setup, then the database totals."],
];

const COMMANDS = [
  ["iris init", "Create the database and default config"],
  ["iris index <dir>", "Index a folder, or refresh changed files"],
  ["iris find <query>", "List up to five related files"],
  ["iris status", "Count files, chunks and embeddings"],
];

// A desktop terminal window: title bar with buttons, content below.
const TerminalWindow = ({ title, children }) => (
  <div className={styles.window}>
    <div className={styles.titleBar}>
      <span className={styles.windowButtons} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={styles.windowTitle}>{title}</span>
    </div>
    {children}
  </div>
);

TerminalWindow.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

const Finder = () => {
  const [search, setSearch] = useState(0);
  const [selected, setSelected] = useState(0);
  const rows = useRef([]);
  const { query, results } = SEARCHES[search];
  const file = results[selected][0];

  const moveSelection = (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + results.length) % results.length;
    setSelected(next);
    rows.current[next]?.focus();
  };

  return (
    <div>
      <div className={styles.queries}>
        {SEARCHES.map((item, index) => (
          <button
            type="button"
            key={item.query}
            aria-pressed={index === search}
            onClick={() => {
              setSearch(index);
              setSelected(0);
            }}
          >
            {item.query}
          </button>
        ))}
      </div>

      <TerminalWindow title="iris find — ~/notes">
        <div className={styles.panes}>
          <div className={styles.pane}>
            <h3 className={styles.paneTitle}>Results</h3>
            <p className={styles.prompt}>
              <i>❯</i> iris find <q>{query}</q>
              <span className={styles.caret} aria-hidden="true" />
            </p>
            <div className={styles.results} key={query} onKeyDown={moveSelection}>
              {results.map(([name, distance], index) => (
                <button
                  type="button"
                  key={name}
                  ref={(node) => (rows.current[index] = node)}
                  aria-pressed={index === selected}
                  className={styles.result}
                  onClick={() => setSelected(index)}
                >
                  <span>{name}</span>
                  {/* Unit vectors are at most 2 apart, so 2 is an empty bar. */}
                  <span className={styles.meter} aria-hidden="true">
                    <span style={{ width: `${(1 - distance / 2) * 100}%` }} />
                  </span>
                  <span className={styles.distance}>{distance.toFixed(3)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.pane} ${styles.previewPane}`}>
            <h3 className={styles.paneTitle}>{file}</h3>
            <p className={styles.preview} aria-live="polite">
              {FILES[file]}
            </p>
          </div>
        </div>
      </TerminalWindow>
    </div>
  );
};

const Iris = () => {
  usePageTitle("IRIS");
  const { isOpen } = useContext(MenuBtnContext);
  const [screen, setScreen] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [screenName, screenImage, screenNote] = SCREENS[screen];

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="iris" />
      <section className={styles.hero}>
        <h1 aria-label="IRIS">
          <svg viewBox="0 0 22.9 6.9" aria-hidden="true">
            {WORDMARK.flatMap((row, y) =>
              [...row].map((cell, x) =>
                cell === "#" ? (
                  <rect key={`${x}-${y}`} x={x} y={y} width="0.9" height="0.9" />
                ) : null,
              ),
            )}
          </svg>
        </h1>
        <div className={styles.heroText}>
          <p className={styles.lead}>
            A command-line tool that finds your files by what they mean, so you
            don&apos;t have to remember what you named them.
          </p>
          <p className={styles.stack}>
            Node.js, SQLite, sqlite-vec, Transformers.js
          </p>
          <a
            className={styles.repoLink}
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub ↗
          </a>
        </div>
      </section>

      <section className={styles.split}>
        <h2>
          I remember what a file was about. <em>Rarely what I called it.</em>
        </h2>
        <div>
          <p>
            Normal file search needs the right filename or the exact words
            inside. IRIS takes a plain question and compares its meaning with
            the text of the files you have indexed.
          </p>
        </div>
      </section>

      <section className={`${styles.band} ${styles.raised}`}>
        <div className={styles.heading}>
          <h2>Try a search</h2>
          <p>
            Real results from five sample notes. A lower distance means a closer
            match.
          </p>
        </div>
        <Finder />
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>First, it reads your files</h2>
          <p>
            <code>iris index</code> goes through a folder and prepares each file
            for searching.
          </p>
        </div>
        <ol className={styles.tree}>
          {INDEX_STEPS.map(([name, detail]) => (
            <li key={name}>
              <b>{name}</b>
              <span>{detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.band} ${styles.inverted}`}>
        <div className={styles.heading}>
          <h2>Then you ask</h2>
          <p>
            <code>iris find</code> compares your question with everything it has
            read.
          </p>
        </div>
        <ol className={styles.findSteps}>
          {FIND_STEPS.map(([name, detail]) => (
            <li key={name}>
              <b>{name}</b>
              <span>{detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>In the terminal</h2>
          <p>{screenNote}</p>
        </div>
        <TerminalWindow title="iris — ~">
          <div className={styles.windowBar}>
            {SCREENS.map(([name], index) => (
              <button
                type="button"
                key={name}
                aria-pressed={index === screen}
                onClick={() => setScreen(index)}
              >
                {index}:{name}
              </button>
            ))}
          </div>
          <div className={styles.shot}>
            <img
              loading="lazy"
              decoding="async"
              width="2200"
              height="1120"
              src={screenImage}
              alt={`Terminal output of IRIS, ${screenName} window`}
            />
          </div>
        </TerminalWindow>
      </section>

      <section className={`${styles.band} ${styles.raised}`}>
        <div className={styles.heading}>
          <h2>Four commands</h2>
          <p>Set it up once, index a folder, then search it.</p>
        </div>
        <dl className={styles.commands}>
          {COMMANDS.map(([command, detail]) => (
            <div key={command}>
              <dt>{command}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.split}>
        <h2>
          Your files <em>stay with you.</em>
        </h2>
        <div>
          <p>
            The model, the index and the search all run on your own machine. The
            internet is only needed once, to download the model.
          </p>
          <TerminalWindow title="~/.local/share/iris">
            <pre>{`~/.local/share/iris/
├── iris.db
├── iris.config
└── models/`}</pre>
          </TerminalWindow>
        </div>
      </section>

      <section className={styles.split}>
        <h2>What I learned</h2>
        <div>
          <p>
            Building IRIS showed me how semantic search works underneath: how
            text becomes tokens, why chunks need to overlap, and how a vector
            distance turns into a ranked list.
          </p>
          <p>
            Re-indexing needed as much care as searching. Unchanged files are
            skipped, and a changed file has its chunks and vectors replaced in
            one transaction, so the index is never left half updated.
          </p>
          <p>
            It reads PDFs and plain text today. Clearing out entries for deleted
            files and supporting more formats are the next steps.
          </p>
        </div>
      </section>

      <footer className={styles.statusLine}>
        <span>iris</span>
        <span>End of case study</span>
        <Link to="/mywork">Back to all work ↗</Link>
      </footer>
    </main>
  );
};

const IrisWithTransition = Transition(Iris);
export default IrisWithTransition;
