// A 65%-style keyboard layout. Widths are in key units ("u"); every row is 15u.
// kind: "alpha" (cream), "mod" (charcoal) or "accent" (orange).
// keys: the KeyboardEvent.key values (lower-cased) that press this key.

const alpha = (label, keys = [label.toLowerCase()]) => ({
  label,
  w: 1,
  kind: "alpha",
  keys,
});
const mod = (label, w, keys) => ({ label, w, kind: "mod", keys });
const accent = (label, w, keys) => ({ label, w, kind: "accent", keys });

const ROWS = [
  [
    accent("esc", 1, ["escape"]),
    ..."1234567890-=".split("").map((c) => alpha(c)),
    mod("⌫", 2, ["backspace"]),
  ],
  [
    mod("tab", 1.5, ["tab"]),
    ..."QWERTYUIOP[]".split("").map((c) => alpha(c)),
    { ...alpha("\\"), w: 1.5 },
  ],
  [
    mod("caps", 1.75, ["capslock"]),
    ..."ASDFGHJKL;'".split("").map((c) => alpha(c)),
    accent("enter", 2.25, ["enter"]),
  ],
  [
    mod("shift", 2.25, ["shift"]),
    ..."ZXCVBNM,./".split("").map((c) => alpha(c)),
    mod("shift", 2.75, []),
  ],
  [
    mod("ctrl", 1.25, ["control"]),
    mod("alt", 1.25, ["alt"]),
    mod("⌘", 1.25, ["meta"]),
    accent("", 6.25, [" "]),
    mod("⌘", 1.25, []),
    mod("alt", 1.25, []),
    mod("fn", 1.25, []),
    mod("ctrl", 1.25, []),
  ],
];

// The D and M of "Digital Marvels" are orange.
const ORANGE_LETTERS = ["D", "M"];

// Shifted characters press the key they live on.
const SHIFTED = {
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
};

export const ROW_COUNT = ROWS.length;
export const KEYBOARD_WIDTH = 15;

// Flatten into keys with positions (x centre in u, row index).
export const KEYS = ROWS.flatMap((row, rowIndex) => {
  let cursor = 0;
  return row.map((key) => {
    const x = cursor + key.w / 2 - KEYBOARD_WIDTH / 2;
    cursor += key.w;
    const kind = ORANGE_LETTERS.includes(key.label) ? "accent" : key.kind;
    return { ...key, kind, x, row: rowIndex };
  });
}).map((key, index) => ({ ...key, index }));

const lookup = new Map();
KEYS.forEach((key) => {
  key.keys.forEach((k) => {
    if (!lookup.has(k)) lookup.set(k, key.index);
  });
});

// KeyboardEvent.key (or a single character) → key index, or undefined.
export const keyIndexFor = (eventKey) => {
  if (!eventKey) return undefined;
  const k = eventKey.length === 1 ? eventKey : eventKey.toLowerCase();
  const base = SHIFTED[k] ?? k.toLowerCase();
  return lookup.get(base);
};

// The character a key types (for clicks on the 3D keys).
export const charFor = (key) => {
  if (key.keys[0] === " ") return " ";
  if (key.kind === "mod" || key.label.length !== 1) return null;
  return key.label.toLowerCase();
};
