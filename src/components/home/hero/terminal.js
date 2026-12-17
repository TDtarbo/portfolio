// The little shell in the hero. runCommand returns lines to print and an
// optional action for the page to perform. A line is { text, tone?, links? };
// a link is { label, to } (inside the site) or { label, href } (outside).

export const EMAIL = "thilinadilhanw@gmail.com";
const GITHUB = "https://github.com/tdtarbo";
const LINKEDIN = "https://www.linkedin.com/in/thilina-dilhan/";

export const SUGGESTIONS = ["work", "projects", "skills", "contact"];

const PROJECTS = [
  {
    label: "Getaway Driver — Unity car-chase game",
    to: "/mywork/Getaway-Driver",
  },
  {
    label: "Ayurra Herbal — e-commerce storefront",
    to: "/mywork/Ayurra-Herbal",
  },
  { label: "React Alert — npm package", to: "/mywork/React-Alert" },
];

const SKILLS =
  "Unity · C# · Next.js · React · Android · JavaScript · Node.js · PHP · MySQL · HTML & CSS";

// Shown in `help`, offered by Tab-completion.
export const COMMANDS = [
  "work",
  "projects",
  "skills",
  "about",
  "contact",
  "github",
  "linkedin",
  "whoami",
  "theme",
  "clear",
  "help",
];

const ALIASES = {
  ls: "work",
  "?": "help",
  hire: "contact",
  email: "contact",
  cv: "about",
  resume: "about",
};

// Closest known command, for typos ("skils" → "skills").
const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const temp = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      prev = temp;
    }
  }
  return row[b.length];
};

export const suggest = (input) => {
  const cmd = input.trim().toLowerCase();
  if (!cmd) return null;
  return COMMANDS.find((c) => c.startsWith(cmd) && c !== cmd) ?? null;
};

export const runCommand = (input) => {
  const raw = input.trim();
  const [first] = raw.toLowerCase().split(/\s+/);
  const name = ALIASES[first] ?? first;

  switch (name) {
    case "":
      return { lines: [] };
    case "help":
      return {
        lines: [
          { text: `commands: ${COMMANDS.join(" · ")}` },
          {
            text: "tip: Tab completes, ↑ recalls the last command",
            tone: "dim",
          },
        ],
      };
    case "work":
      return {
        lines: [{ text: "→ opening ~/my-work …", tone: "ok" }],
        action: { type: "navigate", to: "/mywork" },
      };
    case "projects":
      return {
        lines: [
          { text: "featured projects:", tone: "ok" },
          ...PROJECTS.map((p) => ({ links: [p] })),
          { text: "type 'work' to see everything", tone: "dim" },
        ],
      };
    case "skills":
      return { lines: [{ text: SKILLS }] };
    case "about":
      return {
        lines: [{ text: "→ opening about.md …", tone: "ok" }],
        action: { type: "navigate", to: "/about" },
      };
    case "contact":
      return {
        lines: [
          { text: "→ let's build something together:", tone: "ok" },
          {
            links: [
              { label: EMAIL, href: `mailto:${EMAIL}` },
              { label: "github", href: GITHUB },
              { label: "linkedin", href: LINKEDIN },
            ],
          },
        ],
      };
    case "github":
      return {
        lines: [{ links: [{ label: "github.com/tdtarbo", href: GITHUB }] }],
        action: { type: "open", href: GITHUB },
      };
    case "linkedin":
      return {
        lines: [
          {
            links: [
              { label: "linkedin.com/in/thilina-dilhan", href: LINKEDIN },
            ],
          },
        ],
        action: { type: "open", href: LINKEDIN },
      };
    case "whoami":
      return {
        lines: [
          {
            text: "thilina — software engineering undergraduate & full-stack developer",
          },
        ],
      };
    case "theme": {
      const arg = raw.toLowerCase().split(/\s+/)[1];
      if (arg && arg !== "dark" && arg !== "light") {
        return {
          lines: [{ text: "usage: theme [dark|light]", tone: "error" }],
        };
      }
      return {
        lines: [
          {
            text: arg
              ? `→ switching to ${arg} mode`
              : "→ toggling the lights 💡",
            tone: "ok",
          },
        ],
        action: { type: "theme", value: arg },
      };
    }
    case "dark":
    case "light":
      return {
        lines: [{ text: `→ switching to ${first} mode`, tone: "ok" }],
        action: { type: "theme", value: first },
      };
    case "clear":
      return { lines: [], action: { type: "clear" } };
    case "echo":
      return { lines: [{ text: raw.slice(5) || " " }] };
    case "date":
      return { lines: [{ text: new Date().toString() }] };
    case "sudo":
      return {
        lines: [{ text: "permission denied. nice try 😄", tone: "error" }],
      };
    case "rm":
      return {
        lines: [
          { text: "whoa. let's not delete the portfolio 🙃", tone: "error" },
        ],
      };
    case "exit":
      return { lines: [{ text: "there's no escape. try 'work' instead 🙂" }] };
    case "vim":
    case "vi":
      return { lines: [{ text: "you're stuck now. (just kidding — :q)" }] };
    case "hello":
    case "hi":
    case "hey":
      return { lines: [{ text: "hey there 👋  type 'help' to look around" }] };
    case "coffee":
      return {
        lines: [{ text: "☕ brewing… it's always coffee o'clock here" }],
      };
    default: {
      const near = COMMANDS.filter((c) => distance(first, c) <= 2).sort(
        (a, b) => distance(first, a) - distance(first, b),
      )[0];
      return {
        lines: [
          {
            text: near
              ? `command not found: ${first}. did you mean '${near}'?`
              : `command not found: ${first}. try 'help'`,
            tone: "error",
          },
        ],
      };
    }
  }
};
