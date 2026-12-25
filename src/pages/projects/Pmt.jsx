import { useContext, useEffect, useRef, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import BacklogImage from "../../assets/projects/pmt/pm002.webp";
import TableImage from "../../assets/projects/pmt/pm003.webp";
import GanttImage from "../../assets/projects/pmt/pm004.webp";
import TaskImage from "../../assets/projects/pmt/pm005.webp";
import styles from "./pmt.module.css";

// The columns every new PMT project starts with, in the app's own colours.
const COLUMNS = [
  { name: "To do", tone: "gray", icon: "todo" },
  { name: "In progress", tone: "blue", icon: "doing" },
  { name: "In review", tone: "purple", icon: "doing" },
  { name: "Done", tone: "green", icon: "done" },
];
const DONE = COLUMNS.length - 1;

const LETTERS = [
  ["P", "Project"],
  ["M", "Management"],
  ["T", "Tool"],
];

const PEOPLE = {
  MR: "Maya Reed",
  AS: "Ana Silva",
  BC: "Ben Carter",
  NH: "Noor Haddad",
};

// Sample sprint. `start` and `days` place a task on the 14-day timeline.
const TASKS = [
  { id: 1, title: "Agree the project scope", who: "MR", column: 3, start: 0, days: 2 },
  { id: 2, title: "Submit the ethics form", who: "NH", column: 3, start: 0, days: 4 },
  { id: 3, title: "Design the database schema", who: "BC", column: 2, start: 3, days: 4 },
  { id: 4, title: "Write the interim report", who: "NH", column: 1, start: 4, days: 7 },
  { id: 5, title: "Build the login screen", who: "AS", column: 1, start: 5, days: 4 },
  { id: 6, title: "Prepare the supervisor demo", who: "MR", column: 0, start: 9, days: 4 },
  { id: 7, title: "Connect the prototype to the API", who: "BC", column: 0, start: 8, days: 6 },
];
const SPRINT_DAYS = Array.from({ length: 14 }, (_, index) => index + 1);
const VIEWS = ["Board", "Table", "Gantt"];

// The repository's commits, split by the night in between.
const EVENING = [
  ["21:47", "First commit"],
  ["22:42", "Private project management app"],
  ["23:11", "Email removed"],
];
const AFTERNOON = [
  ["13:34", "Avatar and column colours, email updates"],
  ["13:44", "Each member gets their own email"],
  ["14:30", "Richer emails, full task form"],
  ["14:41", "Show password button"],
  ["15:49", "Refresh button"],
];

const SCREENS = [
  ["Backlog", BacklogImage, "Sprints on top, everything still unplanned below."],
  ["Table", TableImage, "Every task in rows, with fields you can edit in place."],
  ["Gantt", GanttImage, "The same tasks on a timeline, grouped by sprint."],
  ["Task", TaskImage, "One task, with its subtasks and its discussion."],
];

const StatusIcon = ({ kind }) => (
  <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" strokeDasharray={kind === "todo" ? "4 3" : undefined} />
    {kind === "doing" && <circle cx="12" cy="12" r="1.5" />}
    {kind === "done" && <path d="m8 12 3 3 5-6" />}
  </svg>
);
StatusIcon.propTypes = { kind: PropTypes.string.isRequired };

const ColumnHeader = ({ column, count }) => (
  <div className={`${styles.columnHeader} ${styles[column.tone]}`}>
    <StatusIcon kind={column.icon} />
    <span>{column.name}</span>
    {count !== undefined && <span className={styles.count}>{count}</span>}
  </div>
);
ColumnHeader.propTypes = {
  column: PropTypes.object.isRequired,
  count: PropTypes.number,
};

const Avatar = ({ who }) => (
  <span
    className={`${styles.avatar} ${styles[who]}`}
    role="img"
    aria-label={PEOPLE[who]}
    title={PEOPLE[who]}
  >
    {who}
  </span>
);
Avatar.propTypes = { who: PropTypes.string.isRequired };

const taskList = PropTypes.arrayOf(PropTypes.object).isRequired;

const Board = ({ tasks, onMove }) => {
  const [dragged, setDragged] = useState(null);
  const [over, setOver] = useState(null);
  const cards = useRef({});
  const focusNext = useRef(null);

  // A moved card is drawn again in its new column, so give it the focus back.
  useEffect(() => {
    cards.current[focusNext.current]?.focus();
    focusNext.current = null;
  }, [tasks]);

  const step = (task, by) => {
    focusNext.current = task.id;
    onMove(task.id, task.column + by);
  };
  const endDrag = () => {
    setDragged(null);
    setOver(null);
  };

  return (
    <div className={styles.board}>
      {COLUMNS.map((column, index) => {
        const items = tasks.filter((task) => task.column === index);
        return (
          <section
            key={column.name}
            aria-label={column.name}
            className={`${styles.column} ${over === index ? styles.over : ""}`}
            onDragOver={(event) => {
              if (dragged === null) return;
              event.preventDefault();
              setOver(index);
            }}
            onDrop={(event) => {
              if (dragged === null) return;
              event.preventDefault();
              onMove(dragged, index);
              endDrag();
            }}
          >
            <ColumnHeader column={column} count={items.length} />
            <ul>
              {items.map((task) => (
                <li
                  key={task.id}
                  ref={(node) => (cards.current[task.id] = node)}
                  tabIndex={-1}
                  draggable
                  className={`${styles.card} ${dragged === task.id ? styles.dragging : ""}`}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", task.title);
                    setDragged(task.id);
                  }}
                  onDragEnd={endDrag}
                >
                  <p>{task.title}</p>
                  <div className={styles.cardFoot}>
                    <code>FYP-{task.id}</code>
                    <span className={styles.arrows}>
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label={`Move “${task.title}” back`}
                        onClick={() => step(task, -1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={index === DONE}
                        aria-label={`Move “${task.title}” forward`}
                        onClick={() => step(task, 1)}
                      >
                        →
                      </button>
                    </span>
                    <Avatar who={task.who} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
Board.propTypes = { tasks: taskList, onMove: PropTypes.func.isRequired };

const TaskTable = ({ tasks, onMove }) => (
  <table className={styles.table}>
    <thead>
      <tr>
        <th scope="col">Key</th>
        <th scope="col">Title</th>
        <th scope="col">Status</th>
        <th scope="col">Assignee</th>
      </tr>
    </thead>
    <tbody>
      {tasks.map((task) => (
        <tr key={task.id}>
          <td>
            <code>FYP-{task.id}</code>
          </td>
          <td className={task.column === DONE ? styles.finished : ""}>
            {task.title}
          </td>
          <td>
            <select
              aria-label={`Status of ${task.title}`}
              className={styles[COLUMNS[task.column].tone]}
              value={task.column}
              onChange={(event) => onMove(task.id, Number(event.target.value))}
            >
              {COLUMNS.map((column, index) => (
                <option key={column.name} value={index}>
                  {column.name}
                </option>
              ))}
            </select>
          </td>
          <td>
            <span className={styles.person}>
              <Avatar who={task.who} />
              {PEOPLE[task.who]}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
TaskTable.propTypes = { tasks: taskList, onMove: PropTypes.func.isRequired };

const Gantt = ({ tasks }) => (
  <div className={styles.gantt}>
    <div className={styles.ganttRow}>
      <b>Sprint day</b>
      <div className={styles.days}>
        {SPRINT_DAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </div>
    {tasks.map((task) => (
      <div className={styles.ganttRow} key={task.id}>
        <span>{task.title}</span>
        <div className={styles.track}>
          <span
            role="img"
            aria-label={`Day ${task.start + 1} to ${task.start + task.days}, ${COLUMNS[task.column].name}`}
            className={`${styles.bar} ${styles[COLUMNS[task.column].tone]}`}
            style={{
              left: `${(task.start / SPRINT_DAYS.length) * 100}%`,
              width: `${(task.days / SPRINT_DAYS.length) * 100}%`,
            }}
          >
            {COLUMNS[task.column].name}
          </span>
        </div>
      </div>
    ))}
  </div>
);
Gantt.propTypes = { tasks: taskList };

const Demo = () => {
  const [tasks, setTasks] = useState(TASKS);
  const [view, setView] = useState("Board");
  const done = tasks.filter((task) => task.column === DONE).length;

  const move = (id, column) =>
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, column } : task)),
    );

  return (
    <div className={styles.app}>
      <div className={styles.appBar}>
        <div className={styles.tabs} role="group" aria-label="View">
          {VIEWS.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === view}
              onClick={() => setView(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <p role="status">
          {done} of {tasks.length} done
        </p>
      </div>
      <div className={styles.appBody}>
        {view === "Board" && <Board tasks={tasks} onMove={move} />}
        {view === "Table" && <TaskTable tasks={tasks} onMove={move} />}
        {view === "Gantt" && <Gantt tasks={tasks} />}
      </div>
    </div>
  );
};

const Commits = ({ items }) => (
  <ol className={styles.commits}>
    {items.map(([time, name]) => (
      <li key={time}>
        <time>{time}</time>
        <span>{name}</span>
      </li>
    ))}
  </ol>
);
Commits.propTypes = { items: PropTypes.array.isRequired };

const Pmt = () => {
  usePageTitle("PMT");
  const { isOpen } = useContext(MenuBtnContext);
  const demo = useRef(null);
  const [screen, setScreen] = useState(0);
  const [screenName, screenImage, screenNote] = SCREENS[screen];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="pmt" />

      <section className={styles.hero}>
        <h1 aria-label="PMT">
          {LETTERS.map(([letter, word], index) => (
            <span className={styles.lane} key={letter} aria-hidden="true">
              <ColumnHeader column={COLUMNS[index]} />
              <span className={styles.letterCard}>
                <span className={styles.letter}>{letter}</span>
                <span className={styles.word}>{word}</span>
              </span>
            </span>
          ))}
        </h1>
        <div className={styles.lane}>
          <ColumnHeader column={COLUMNS[DONE]} />
          <div className={styles.leadCard}>
            <p className={styles.lead}>
              The project management tool I made for our final year group
              project.
            </p>
            <p>My first vibe coded full-stack app.</p>
            <button
              type="button"
              onClick={() =>
                demo.current.scrollIntoView({ behavior: "smooth" })
              }
            >
              Try the board
            </button>
          </div>
        </div>
      </section>

      {/* A checklist: two options crossed off, one ticked. */}
      <section className={styles.story}>
        <h2 aria-label="Not Trello, not Jira. We made our own.">
          <span className={styles.option} aria-hidden="true">
            <i />
            <s>Trello</s>
          </span>
          <span className={styles.option} aria-hidden="true">
            <i />
            <s>Jira</s>
          </span>
          <span className={styles.option} aria-hidden="true">
            <i className={styles.ticked}>
              <svg viewBox="0 0 24 24">
                <path d="m5 12.5 4.5 4.5L19 7" />
              </svg>
            </i>
            Our own
          </span>
        </h2>
        <p>
          My undergraduate final year project is a group project, and we needed
          one place to plan it. The existing tools, like Trello and Jira,
          didn&apos;t give us the simple set of features we were looking for.
          We also needed it fast, so I vibe coded one.
        </p>
      </section>

      {/* The demo: centred, with the window nearly as wide as the screen. */}
      <section className={styles.demoBand} ref={demo}>
        <h2>Go on, move a task</h2>
        <p>
          Drag a card or use its arrows, then switch to the table or the Gantt
          chart. This is a small version of the app with sample tasks.
        </p>
        <Demo />
      </section>

      {/* A mosaic: each tile shows a piece of the feature it describes. */}
      <section className={styles.mosaic}>
        <h2>Only what the group needed</h2>

        <article className={`${styles.tile} ${styles.sprintTile} ${styles.blue}`}>
          <div className={styles.sprints} aria-hidden="true">
            <span>Sprint 1</span>
            <span>Sprint 2</span>
            <span>Backlog</span>
          </div>
          <h3>Backlog and sprints</h3>
          <p>
            Run one sprint at a time. Unfinished tasks go back to the backlog
            or into the next sprint.
          </p>
        </article>

        <article className={`${styles.tile} ${styles.chatTile} ${styles.gray}`}>
          <h3>Discussion in every task</h3>
          <p>Questions stay beside the work they are about.</p>
          <div className={styles.chat} aria-hidden="true">
            <span>Can you check the last two pages?</span>
            <span>Reading it now.</span>
            <span>Great, I&apos;ll fix the references tonight.</span>
          </div>
        </article>

        <article className={`${styles.tile} ${styles.green}`}>
          <div className={styles.subtasks} aria-hidden="true">
            <span>Literature review</span>
            <span>Method chapter</span>
          </div>
          <h3>Subtasks</h3>
          <p>Each with its own person and dates.</p>
        </article>

        <article className={`${styles.tile} ${styles.purple}`}>
          <div className={styles.mail} aria-hidden="true">
            <svg viewBox="0 0 80 52">
              <path d="M2 2h76v48H2zM2 4l38 28L78 4" />
            </svg>
          </div>
          <h3>Email updates</h3>
          <p>When a task moves, changes hands or gets a comment.</p>
        </article>

        <article className={`${styles.tile} ${styles.lockTile}`}>
          <h3>No public sign-up</h3>
          <p>
            An administrator creates each account, and only members can open a
            project.
          </p>
        </article>
      </section>

      {/* One night, split down the middle. */}
      <section className={styles.night} aria-labelledby="pmt-hours">
        <h2 id="pmt-hours">
          <span>18</span> <span>hours</span>
        </h2>
        <div className={styles.evening}>
          <h3>Saturday evening</h3>
          <Commits items={EVENING} />
          <p>
            Vibe coding means describing what you want and letting AI write the
            code. This is the whole commit history up to this version.
          </p>
        </div>
        <div className={styles.afternoon}>
          <h3>Sunday afternoon</h3>
          <Commits items={AFTERNOON} />
          <p>
            The last change replaced automatic updates with a Refresh button, so
            open pages no longer keep the database awake and use up hosting
            credits.
          </p>
        </div>
      </section>

      {/* Like the app itself: a sidebar, and a screen that runs off the edge. */}
      <section className={styles.screens}>
        <div className={styles.sidebar}>
          <h2>The real app</h2>
          <div role="group" aria-label="Screenshot">
            {SCREENS.map(([name], index) => (
              <button
                type="button"
                key={name}
                aria-pressed={index === screen}
                onClick={() => setScreen(index)}
              >
                {name}
              </button>
            ))}
          </div>
          <p aria-live="polite">{screenNote}</p>
          <p>Shown with sample data.</p>
        </div>
        <div className={styles.shot}>
          <img
            loading="lazy"
            decoding="async"
            width="2160"
            height="1290"
            src={screenImage}
            alt={`PMT, ${screenName.toLowerCase()} screen`}
          />
        </div>
      </section>

      {/* The stack, as one sentence. */}
      <section className={styles.stack}>
        <h2>
          <b>Next.js</b> runs it, <b>shadcn/ui</b> dresses it, <b>Prisma</b>{" "}
          talks to the database, <b>Better Auth</b> guards the door,{" "}
          <b>Zod</b> checks every form and <b>Netlify</b> hosts it all.
        </h2>
      </section>

      <footer className={styles.footer}>
        <span>End of case study</span>
        <Link to="/mywork">Back to all work ↗</Link>
      </footer>
    </main>
  );
};

const PmtWithTransition = Transition(Pmt);
export default PmtWithTransition;
