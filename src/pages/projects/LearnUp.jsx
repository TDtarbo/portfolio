import { useContext, useEffect, useRef, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import WelcomeScreen from "../../assets/projects/learnup/lu001.webp";
import DashboardScreen from "../../assets/projects/learnup/lu002.webp";
import WeekScreen from "../../assets/projects/learnup/lu003.webp";
import MonthScreen from "../../assets/projects/learnup/lu004.webp";
import ActivitiesScreen from "../../assets/projects/learnup/lu005.webp";
import TodoScreen from "../../assets/projects/learnup/lu006.webp";
import MapScreen from "../../assets/projects/learnup/lu007.webp";
import VoiceScreen from "../../assets/projects/learnup/lu008.webp";
import ProfileScreen from "../../assets/projects/learnup/lu009.webp";
import MorningImage from "../../assets/projects/learnup/lu010.webp";
import AfternoonImage from "../../assets/projects/learnup/lu011.webp";
import EveningImage from "../../assets/projects/learnup/lu012.webp";
import styles from "./learnUp.module.css";

const REPO_URL = "https://github.com/TDtarbo/LearnUP";

// The app's own Material icons, copied from its drawable folder.
const ICONS = {
  dashboard: "M3,13h8V3H3v10zM3,21h8v-6H3v6zM13,21h8V11h-8v10zM13,3v6h8V3h-8z",
  calendar:
    "M19,4h-1V2h-2v2H8V2H6v2H5C3.89,4 3.01,4.9 3.01,6L3,20c0,1.1 0.89,2 2,2h14c1.1,0 2,-0.9 2,-2V6C21,4.9 20.1,4 19,4zM19,20H5V10h14V20zM9,14H7v-2h2V14zM13,14h-2v-2h2V14zM17,14h-2v-2h2V14zM9,18H7v-2h2V18zM13,18h-2v-2h2V18zM17,18h-2v-2h2V18z",
  list: "M3,14h4v-4H3V14zM3,19h4v-4H3V19zM3,9h4V5H3V9zM8,14h13v-4H8V14zM8,19h13v-4H8V19zM8,5v4h13V5H8z",
  todo: "M11,7H2v2h9V7zM11,15H2v2h9V15zM16.34,11l-3.54,-3.54l1.41,-1.41l2.12,2.12l4.24,-4.24L22,5.34L16.34,11zM16.34,19l-3.54,-3.54l1.41,-1.41l2.12,2.12l4.24,-4.24L22,13.34L16.34,19z",
  map: "M20.5,3l-0.16,0.03L15,5.1 9,3 3.36,4.9c-0.21,0.07 -0.36,0.25 -0.36,0.48V20.5c0,0.28 0.22,0.5 0.5,0.5l0.16,-0.03L9,18.9l6,2.1 5.64,-1.9c0.21,-0.07 0.36,-0.25 0.36,-0.48V3.5c0,-0.28 -0.22,-0.5 -0.5,-0.5zM15,19l-6,-2.11V5l6,2.11V19z",
  mic: "M12,14c1.66,0 2.99,-1.34 2.99,-3L15,5c0,-1.66 -1.34,-3 -3,-3S9,3.34 9,5v6c0,1.66 1.34,3 3,3zM17.3,11c0,3 -2.54,5.1 -5.3,5.1S6.7,14 6.7,11L5,11c0,3.41 2.72,6.23 6,6.72L11,21h2v-3.28c3.28,-0.48 6,-3.3 6,-6.72h-1.7z",
  person:
    "M12,12c2.21,0 4,-1.79 4,-4s-1.79,-4 -4,-4 -4,1.79 -4,4 1.79,4 4,4zM12,14c-2.67,0 -8,1.34 -8,4v2h16v-2c0,-2.66 -5.33,-4 -8,-4z",
  bell: "M12,22c1.1,0 2,-0.9 2,-2h-4c0,1.1 0.89,2 2,2zM18,16v-5c0,-3.07 -1.64,-5.64 -4.5,-6.32V4c0,-0.83 -0.67,-1.5 -1.5,-1.5s-1.5,0.67 -1.5,1.5v0.68C7.63,5.36 6,7.92 6,11v5l-2,2v1h16v-1l-2,-2z",
  storage:
    "M2,20h20v-4H2v4zM4,17h2v2H4v-2zM2,4v4h20V4H2zM6,7H4V5h2v2zM2,14h20v-4H2v4zM4,11h2v2H4v-2z",
  code: "M9.4,16.6L4.8,12l4.6,-4.6L8,6l-6,6 6,6 1.4,-1.4zM14.6,16.6l4.6,-4.6 -4.6,-4.6L16,6l6,6 -6,6 -1.4,-1.4z",
  prev: "M15.41,7.41L14,6l-6,6 6,6 1.41,-1.41L10.83,12z",
  next: "M10,6L8.59,7.41 13.17,12l-4.58,4.59L10,18l6,-6z",
  add: "M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
};

// Names and colours of the seven task categories in the app.
const CATEGORIES = [
  ["Exam", "#8B0000"],
  ["Assignment", "#4CAF50"],
  ["Lab", "#9C27B0"],
  ["Workshop", "#ED9C24"],
  ["Project", "#FF5722"],
  ["Lecture", "#2196F3"],
  ["Other", "#212121"],
];

// In the order of the app's navigation drawer; "group" starts a new block.
// A screen with two images also has the app's bottom navigation, so its tabs
// work on the phone.
const SCREENS = [
  {
    name: "Dashboard",
    icon: "dashboard",
    images: [DashboardScreen],
    note: "Today's tasks come first, then the next seven days.",
    facts: [
      "The coloured strip counts down to the deadline",
      "Tick off a task without opening it",
    ],
  },
  {
    name: "Calendar",
    icon: "calendar",
    images: [WeekScreen, MonthScreen],
    tabs: ["Week", "Month"],
    note: "The same tasks by hour or by month. Tap Week or Month on the phone.",
    facts: [
      "Week view opens at the current hour",
      "Swipe to move between weeks",
      "Days with tasks stand out in the month view",
    ],
  },
  {
    name: "All activities",
    icon: "list",
    images: [ActivitiesScreen],
    note: "Every task in one list, past and upcoming.",
    facts: [
      "Filter by any of the seven categories",
      "Hide overdue tasks with one switch",
      "Open a task to edit or delete it",
    ],
  },
  {
    name: "To-Do List",
    icon: "todo",
    images: [TodoScreen],
    note: "Checklists for the smaller things that have no deadline.",
    facts: [
      "Each list shows how much of it is done",
      "Tap a list to see and tick its items",
    ],
  },
  {
    name: "Edu map",
    icon: "map",
    images: [MapScreen],
    note: "Useful places for students around Badulla.",
    facts: [
      "Schools, libraries, bookstores and restaurants",
      "Picking one hides every other place on the map",
    ],
  },
  {
    group: "Productivity",
    name: "Voice notes",
    icon: "mic",
    images: [VoiceScreen],
    note: "Record a thought or a lecture and play it back later.",
    facts: [
      "Name each recording when you stop",
      "Note capture does the same for photos of written notes",
    ],
  },
  {
    group: "Other",
    name: "My profile",
    icon: "person",
    images: [ProfileScreen],
    note: "A small summary of the account.",
    facts: ["Total tasks and finished to-dos", "Edit your details any time"],
  },
];

// The dashboard greeting: name, artwork and the hours the app uses it for.
const GREETINGS = [
  ["Morning", MorningImage, "From 5:00 until noon"],
  ["Afternoon", AfternoonImage, "From noon until 18:00"],
  ["Evening", EveningImage, "From 18:00 until 5:00"],
];

const BUILD = [
  [
    "code",
    "Java and XML layouts",
    "Native Android, with fragments behind one navigation drawer.",
  ],
  [
    "storage",
    "SQLite",
    "Users, tasks, lists and to-dos live in four tables on the phone, so planning works offline.",
  ],
  [
    "bell",
    "AlarmManager",
    "Schedules an exact alarm one hour before each task, which then posts a notification.",
  ],
  [
    "map",
    "Google Maps SDK",
    "Draws the Edu map with a custom style that hides unrelated places.",
  ],
  [
    "mic",
    "MediaRecorder and camera",
    "Recordings and photos are saved in the app's own storage.",
  ],
];

const HOUR = 60 * 60 * 1000;
const pad = (number) => String(number).padStart(2, "0");
const clock = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;
const day = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Same wording as the countdown on the app's cards.
const timeLeft = (hours) =>
  hours >= 24
    ? `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h`
    : `${Math.floor(hours)}h ${(hours % 1) * 60}min`;

// Tasks already on the planner: category index, title, hours from now.
const FIRST_TASKS = [
  [5, "Mobile Development", 20],
  [2, "Java lab", 25],
  [0, "Networking exam", 68],
  [3, "Figma workshop", 116],
];

const Icon = ({ name }) => (
  <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

Icon.propTypes = { name: PropTypes.string.isRequired };

const Phone = ({ image, alt, className = "", children }) => (
  <div className={`${styles.phone} ${className}`}>
    <div className={styles.screen}>
      <div className={styles.statusBar} aria-hidden="true">
        <span>6:30</span>
        <i />
        <svg viewBox="0 0 34 12">
          <path d="M0 12 12 0v12zM18 2h12v2h2v4h-2v2H18z" />
        </svg>
      </div>
      <div className={styles.shot}>
        <img key={image} width="720" height="1505" src={image} alt={alt} />
        {children}
      </div>
    </div>
  </div>
);

Phone.propTypes = {
  image: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
  children: PropTypes.node,
};

const Planner = ({ now, tasks, onRemove }) => (
  <div className={styles.planner}>
    <p className={styles.resultLabel}>
      Next 7 days. Select a task to remove it.
    </p>
    <ol>
      {Array.from({ length: 7 }, (_, offset) => {
        const date = new Date(now);
        date.setDate(now.getDate() + offset);
        return (
          <li key={offset}>
            <p className={offset === 0 ? styles.today : ""}>
              {date.toLocaleDateString("en", { weekday: "short" })}
              <b>{date.getDate()}</b>
            </p>
            <div>
              {tasks
                .filter((task) => day(task.due) === day(date))
                .sort((a, b) => a.due - b.due)
                .map((task) => (
                  <button
                    type="button"
                    key={task.id}
                    aria-label={`Remove ${task.label}, ${CATEGORIES[task.type][0]} at ${clock(task.due)}`}
                    style={{ borderColor: CATEGORIES[task.type][1] }}
                    onClick={() => onRemove(task.id)}
                  >
                    <time>{clock(task.due)}</time>
                    <span>{task.label}</span>
                  </button>
                ))}
            </div>
          </li>
        );
      })}
    </ol>
  </div>
);

Planner.propTypes = {
  now: PropTypes.instanceOf(Date).isRequired,
  tasks: PropTypes.arrayOf(PropTypes.object).isRequired,
  onRemove: PropTypes.func.isRequired,
};

const Checklist = () => {
  const [items, setItems] = useState([
    ["Subnetting", true],
    ["OSI model", true],
    ["Routing protocols", false],
    ["Past papers", false],
  ]);
  const [draft, setDraft] = useState("");
  const done = items.filter(([, checked]) => checked).length;
  const percent = Math.round((done / items.length) * 100);

  const addItem = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setItems([...items, [draft.trim(), false]]);
    setDraft("");
  };

  return (
    <article className={styles.checklist}>
      <h3>Exam revision</h3>
      <div className={styles.progress}>
        <span
          role="progressbar"
          aria-label="Exam revision progress"
          aria-valuenow={percent}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <i style={{ width: `${percent}%` }} />
        </span>
        {percent}%
      </div>
      <ul>
        {items.map(([label, checked], index) => (
          <li key={index}>
            <label>
              <input
                type="checkbox"
                checked={checked}
                onChange={() =>
                  setItems(
                    items.map((item, i) =>
                      i === index ? [label, !checked] : item,
                    ),
                  )
                }
              />
              {label}
            </label>
          </li>
        ))}
      </ul>
      <form onSubmit={addItem}>
        <input
          type="text"
          value={draft}
          maxLength={40}
          placeholder="New item"
          aria-label="New checklist item"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" aria-label="Add item">
          <Icon name="add" />
        </button>
      </form>
    </article>
  );
};

const Greeting = () => {
  const [active, setActive] = useState(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 0;
    return hour >= 12 && hour < 18 ? 1 : 2;
  });
  const [name, image, note] = GREETINGS[active];

  return (
    <article className={styles.greeting}>
      <img key={name} src={image} width="200" height="200" alt="" />
      <h3 aria-live="polite">Good {name.toLowerCase()}!</h3>
      <p>{note}</p>
      <div className={styles.segments}>
        {GREETINGS.map(([label], index) => (
          <button
            type="button"
            key={label}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>
    </article>
  );
};

const TaskDemo = () => {
  const [now] = useState(() => new Date());
  const [category, setCategory] = useState(1);
  const [title, setTitle] = useState("Database assignment");
  const [hours, setHours] = useState(26);
  const [tasks, setTasks] = useState(() =>
    FIRST_TASKS.map(([type, label, inHours], id) => ({
      id,
      type,
      label,
      due: new Date(now.getTime() + inHours * HOUR),
    })),
  );
  const [message, setMessage] = useState("");
  const [name, color] = CATEGORIES[category];
  const due = new Date(now.getTime() + hours * HOUR);
  const reminder = new Date(due.getTime() - HOUR);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const addTask = (event) => {
    event.preventDefault();
    const label = title.trim();
    if (!label) {
      setMessage("Please fill out all fields.");
      return;
    }
    const id = Math.max(-1, ...tasks.map((task) => task.id)) + 1;
    setTasks([...tasks, { id, type: category, label, due }]);
    setMessage("Task Added!");
  };

  return (
    <div className={styles.demo}>
      <form className={styles.form} onSubmit={addTask}>
        <fieldset>
          <legend>Task category</legend>
          <div className={styles.chips}>
            {CATEGORIES.map(([label, chipColor], index) => (
              <button
                type="button"
                key={label}
                aria-pressed={index === category}
                style={{ "--chip": chipColor }}
                onClick={() => setCategory(index)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Title
          <input
            type="text"
            value={title}
            maxLength={40}
            placeholder="Add title"
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label>
          Due in {timeLeft(hours)}
          <input
            type="range"
            min="1.5"
            max="144"
            step="0.5"
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
          />
        </label>
        <button type="submit" className={styles.submit}>
          Add task
        </button>
      </form>

      <div className={styles.result}>
        <p className={styles.resultLabel}>On the dashboard</p>
        <article className={styles.task}>
          <span className={styles.strip} style={{ background: color }}>
            {timeLeft(hours)}
          </span>
          <div>
            <p className={styles.taskTop}>
              <span>{name}</span>
              <time>
                {day(due)}
                <br />
                {clock(due)}
              </time>
            </p>
            <h3>{title || "Untitled"}</h3>
          </div>
        </article>

        <p className={styles.resultLabel}>
          One hour before, at {clock(reminder)}
        </p>
        <article className={styles.notification}>
          <span className={styles.badge}>
            <Icon name="bell" />
          </span>
          <div>
            <p className={styles.appName}>LearnUP</p>
            <h3>Reminder!</h3>
            <p>You have {name} in one hour</p>
          </div>
        </article>
      </div>

      <Planner
        now={now}
        tasks={tasks}
        onRemove={(id) => setTasks(tasks.filter((task) => task.id !== id))}
      />
      <p
        className={`${styles.toast} ${message ? styles.toastOpen : ""}`}
        role="status"
      >
        {message}
      </p>
    </div>
  );
};

const AppTour = () => {
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState(0);
  // The drawer starts open, so the menu is the first thing visitors see.
  const [menuOpen, setMenuOpen] = useState(true);
  const menuButton = useRef(null);
  const { name, images, tabs, note, facts } = SCREENS[active];
  const at = (step) => (active + step + SCREENS.length) % SCREENS.length;

  const show = (index) => {
    setActive(index);
    setTab(0);
    setMenuOpen(false);
  };
  // The drawer hides its buttons, so keyboard focus returns to the menu icon.
  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current.focus({ preventScroll: true });
  };

  return (
    <div className={styles.tour}>
      <div className={styles.tourText}>
        <h2>Open the drawer</h2>
        <p className={styles.tourIntro}>
          Use the menu on the phone, just like in the app.
        </p>
        <div className={styles.details} aria-live="polite">
          <div key={name}>
            <h3>{name}</h3>
            <p>{note}</p>
            <ul>
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            aria-label="Previous screen"
            onClick={() => show(at(-1))}
          >
            <Icon name="prev" />
          </button>
          <span>
            {active + 1} of {SCREENS.length}
          </span>
          <button
            type="button"
            aria-label="Next screen"
            onClick={() => show(at(1))}
          >
            <Icon name="next" />
          </button>
        </div>
      </div>

      <div className={styles.stage}>
        {/* Mouse shortcuts only; the arrow buttons do the same job. */}
        {[-1, 1].map((step) => (
          <div
            key={step}
            className={`${styles.side} ${step < 0 ? styles.sideLeft : styles.sideRight}`}
            aria-hidden="true"
            onClick={() => show(at(step))}
          >
            <Phone image={SCREENS[at(step)].images[0]} alt="" />
          </div>
        ))}

        <Phone
          className={styles.main}
          image={images[tab]}
          alt={`LearnUP ${name} screen${tabs ? `, ${tabs[tab]} view` : ""}`}
        >
          <button
            type="button"
            ref={menuButton}
            className={styles.menuButton}
            aria-label="Open the app menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          />
          {tabs && (
            <div className={styles.tabs}>
              {tabs.map((label, index) => (
                <button
                  type="button"
                  key={label}
                  aria-label={`${label} view`}
                  aria-pressed={index === tab}
                  onClick={() => setTab(index)}
                />
              ))}
            </div>
          )}
          <div
            className={`${styles.menu} ${menuOpen ? styles.menuOpen : ""}`}
            onKeyDown={(event) => event.key === "Escape" && closeMenu()}
          >
            <div className={styles.scrim} onClick={closeMenu} />
            <nav className={styles.drawer} aria-label="LearnUP screens">
              <p className={styles.wordmark}>
                Learn<b>UP</b>
              </p>
              {SCREENS.map((screen, index) => (
                <div key={screen.name}>
                  {screen.group && (
                    <p className={styles.group}>{screen.group}</p>
                  )}
                  <button
                    type="button"
                    aria-pressed={index === active}
                    onClick={() => {
                      show(index);
                      closeMenu();
                    }}
                  >
                    <Icon name={screen.icon} />
                    {screen.name}
                  </button>
                </div>
              ))}
            </nav>
          </div>
        </Phone>
      </div>
    </div>
  );
};

const LearnUp = () => {
  usePageTitle("LearnUP");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="learnup" />
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>
            Learn<em>UP</em>
          </h1>
          <p className={styles.lead}>
            An Android study planner that keeps lectures, assignments, exams and
            notes in one place, and reminds you before each one.
          </p>
          <p className={styles.stack}>Java, SQLite, Google Maps SDK</p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.fab}
              onClick={() =>
                document
                  .getElementById("add-task")
                  .scrollIntoView({ behavior: "smooth" })
              }
            >
              <Icon name="add" />
              Add a task
            </button>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              View on GitHub ↗
            </a>
          </div>
        </div>
        <motion.div
          className={styles.heroPhones}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <Phone
            className={styles.phoneBack}
            image={WelcomeScreen}
            alt="LearnUP welcome screen"
          />
          <Phone
            className={styles.phoneFront}
            image={DashboardScreen}
            alt="LearnUP dashboard with today's tasks"
          />
        </motion.div>
      </section>

      <div className={styles.sheet}>
        <section className={styles.idea}>
          <h2>Plan smarter, not harder.</h2>
          <div>
            <p>
              A student&apos;s week is spread over timetables, chats, notebooks
              and memory. I built LearnUP to bring it together: add a task once
              and it shows up on the dashboard, in the calendar and in the full
              activity list.
            </p>
            <p>
              Checklists, voice notes, note photos and a map of useful places
              sit in the same app, one swipe away in the drawer.
            </p>
          </div>
        </section>

        <section className={styles.section} id="add-task">
          <div className={styles.heading}>
            <h2>Add a task</h2>
            <p>
              Each category has its own colour, so you can read a busy day at a
              glance. Try it here.
            </p>
          </div>
          <TaskDemo />
        </section>
      </div>

      <section className={styles.tourSection}>
        <AppTour />
      </section>

      <section className={styles.extras}>
        <div className={styles.heading}>
          <h2>Tick it off</h2>
          <p>
            To-do lists fill up as you finish them, and the dashboard greets you
            by the time of day. Both work here too.
          </p>
        </div>
        <div className={styles.extrasGrid}>
          <Checklist />
          <Greeting />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>About this app</h2>
          <p>What runs behind the screens.</p>
        </div>
        <ul className={styles.settings}>
          {BUILD.map(([icon, title, detail]) => (
            <li key={title}>
              <Icon name={icon} />
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.idea}>
        <h2>What I learned</h2>
        <div>
          <p>
            LearnUP taught me how a native Android app fits together: activities
            and fragments, a local database, runtime permissions, and alarms
            that still fire when the app is closed.
          </p>
          <p>
            It also showed me what I would do differently. Map places are fixed
            in the code and everything stays on one phone. Live place search,
            stronger account security and syncing between devices are the next
            steps.
          </p>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>End of case study</span>
        <Link to="/mywork">Back to all work ↗</Link>
      </footer>
    </main>
  );
};

const LearnUpWithTransition = Transition(LearnUp);
export default LearnUpWithTransition;
