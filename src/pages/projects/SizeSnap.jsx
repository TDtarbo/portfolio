import { useContext, useEffect, useRef, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import SampleImage from "../../assets/projects/sizesnap/ss002.webp";
import styles from "./sizeSnap.module.css";

const REPO_URL = "https://github.com/TDtarbo/SizeSnap";

const SAMPLE = {
  name: "getaway-car.png",
  src: SampleImage,
  width: 1200,
  height: 800,
};
const FORMATS = ["png", "jpg", "bmp"];
const MAX_SIDE = 4000;
const MIN_SIDE = 120;

// The app's own naming rule: everything before the first dot, then the size.
const outputName = (name, width, height, format) =>
  `${name.split(".")[0]}-${width}x${height}-resized.${format}`;

// Browsers can't write BMP, so this builds a 24-bit file by hand:
// a 54-byte header, then rows from the bottom up, padded to 4 bytes.
const encodeBmp = ({ data, width, height }) => {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const size = 54 + rowSize * height;
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  view.setUint16(0, 0x424d);
  view.setUint32(2, size, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, rowSize * height, true);
  for (let y = 0; y < height; y++) {
    let to = 54 + (height - 1 - y) * rowSize;
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * 4;
      bytes[to++] = data[from + 2];
      bytes[to++] = data[from + 1];
      bytes[to++] = data[from];
    }
  }
  return new Blob([bytes], { type: "image/bmp" });
};

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const resize = async (src, width, height, format) => {
  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (format !== "png") {
    // JPG and BMP have no transparency.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  if (format === "bmp") {
    return encodeBmp(context.getImageData(0, 0, width, height));
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No output"))),
      format === "jpg" ? "image/jpeg" : "image/png",
      0.92,
    ),
  );
};

const fileSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const AppWindow = () => {
  const [picture, setPicture] = useState(SAMPLE);
  const [step, setStep] = useState(0);
  const [width, setWidth] = useState(String(SAMPLE.width));
  const [height, setHeight] = useState(String(SAMPLE.height));
  const [format, setFormat] = useState("png");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  // Free each file the browser holds once it is replaced.
  useEffect(() => {
    if (picture === SAMPLE) return;
    return () => URL.revokeObjectURL(picture.src);
  }, [picture]);
  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const choose = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const src = URL.createObjectURL(file);
    try {
      const image = await loadImage(src);
      setPicture({
        name: file.name,
        src,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
      setWidth(String(image.naturalWidth));
      setHeight(String(image.naturalHeight));
      setResult(null);
      setMessage("");
    } catch {
      URL.revokeObjectURL(src);
      setMessage("That file could not be opened as an image.");
    }
  };

  // Any new option makes the last result out of date.
  const change = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setMessage("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const w = parseInt(width, 10);
    const h = parseInt(height, 10);
    if (!(w > 0 && h > 0 && w <= MAX_SIDE && h <= MAX_SIDE)) {
      setMessage(`Enter a width and height from 1 to ${MAX_SIDE}.`);
      return;
    }
    setBusy(true);
    setResult(null);
    setMessage("");
    try {
      const blob = await resize(picture.src, w, h, format);
      setResult({
        url: URL.createObjectURL(blob),
        name: outputName(picture.name, w, h, format),
        size: fileSize(blob.size),
      });
      setMessage("Image resize finished.");
    } catch {
      setMessage("Image resize failed.");
    }
    setBusy(false);
  };

  return (
    <div className={styles.window}>
      <div className={styles.titleBar} aria-hidden="true">
        <span>SizeSnap</span>
        <svg viewBox="0 0 88 12">
          <path d="M1 6h10M39 1h10v10H39zM77 1l10 10M87 1 77 11" />
        </svg>
      </div>

      <div className={styles.viewport}>
        <div className={`${styles.panels} ${step ? styles.second : ""}`}>
          <div className={styles.panel} aria-hidden={step === 1}>
            <h2>Image Resizer</h2>
            <p>Easily resize images.</p>
            <label className={styles.dropzone}>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.bmp"
                aria-label="Select an image"
                onChange={choose}
              />
              <img src={picture.src} alt="The selected picture" />
              <span>Select Image</span>
            </label>
            <button
              type="button"
              className={styles.primary}
              onClick={() => setStep(1)}
            >
              Next
            </button>
          </div>

          <form
            className={styles.panel}
            aria-hidden={step === 0}
            onSubmit={submit}
            noValidate
          >
            <h2>Image Options</h2>
            <fieldset>
              <legend>Size</legend>
              <div className={styles.pair}>
                <input
                  type="number"
                  placeholder="Width"
                  aria-label="Width in pixels"
                  value={width}
                  onChange={change(setWidth)}
                />
                <input
                  type="number"
                  placeholder="Height"
                  aria-label="Height in pixels"
                  value={height}
                  onChange={change(setHeight)}
                />
              </div>
            </fieldset>
            <fieldset>
              <legend>Output Format</legend>
              {FORMATS.map((item) => (
                <label key={item} className={styles.radio}>
                  <input
                    type="radio"
                    name="sizesnap-format"
                    value={item}
                    checked={item === format}
                    onChange={change(setFormat)}
                  />
                  {item}
                </label>
              ))}
            </fieldset>
            <div className={styles.pair}>
              <button
                type="button"
                className={styles.secondary}
                disabled={busy}
                onClick={() => setStep(0)}
              >
                Go Back
              </button>
              <button type="submit" className={styles.primary} disabled={busy}>
                {busy ? "Processing..." : "Resize"}
              </button>
            </div>
            {result && (
              <a
                className={styles.result}
                href={result.url}
                download={result.name}
              >
                <b>{result.name}</b>
                <span>Save, {result.size}</span>
              </a>
            )}
          </form>
        </div>
      </div>
      <p className={styles.alert} role="status">
        {message}
      </p>
    </div>
  );
};

const clamp = (value, max) =>
  Math.round(Math.min(Math.max(value, MIN_SIDE), max));

const Stretcher = () => {
  const stage = useRef(null);
  const [size, setSize] = useState({ width: 780, height: 520 });
  const { width, height } = size;
  // How far the picture is from its original proportions.
  const stretch = width / height / (SAMPLE.width / SAMPLE.height);
  const percent = Math.round(Math.abs(stretch - 1) * 100);

  const update = (w, h) =>
    setSize({ width: clamp(w, SAMPLE.width), height: clamp(h, SAMPLE.height) });

  const drag = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = stage.current.getBoundingClientRect();
    update(
      ((event.clientX - box.left) / box.width) * SAMPLE.width,
      ((event.clientY - box.top) / box.height) * SAMPLE.height,
    );
  };

  const nudge = (event) => {
    const by = event.shiftKey ? 50 : 10;
    const move = {
      ArrowLeft: [-by, 0],
      ArrowRight: [by, 0],
      ArrowUp: [0, -by],
      ArrowDown: [0, by],
    }[event.key];
    if (!move) return;
    event.preventDefault();
    update(width + move[0], height + move[1]);
  };

  let verdict = "Same proportions as the original.";
  if (percent > 0) {
    verdict =
      stretch > 1
        ? `${percent}% wider than the original proportions.`
        : `${percent}% narrower than the original proportions.`;
  }

  return (
    <div>
      <div className={styles.stage} ref={stage}>
        <div
          className={styles.frame}
          style={{
            width: `${(width / SAMPLE.width) * 100}%`,
            height: `${(height / SAMPLE.height) * 100}%`,
          }}
        >
          <img src={SampleImage} alt="Orange getaway car in a garage" />
          <button
            type="button"
            className={styles.handle}
            aria-label={`Resize the picture, now ${width} by ${height} pixels. Use the arrow keys.`}
            onPointerDown={(event) =>
              event.currentTarget.setPointerCapture(event.pointerId)
            }
            onPointerMove={drag}
            onKeyDown={nudge}
          />
        </div>
      </div>
      <div className={styles.readout}>
        <p>{verdict}</p>
        <button
          type="button"
          disabled={percent === 0}
          onClick={() =>
            update(width, (width * SAMPLE.height) / SAMPLE.width)
          }
        >
          Fix the proportions
        </button>
      </div>
      <dl className={styles.fileName}>
        <div>
          <dt>getaway-car</dt>
          <dd>Original name</dd>
        </div>
        <div className={styles.live}>
          <dt>
            -{width}x{height}
          </dt>
          <dd>New size</dd>
        </div>
        <div>
          <dt>-resized</dt>
          <dd>Marks it as a copy</dd>
        </div>
        <div>
          <dt>.png</dt>
          <dd>Chosen format</dd>
        </div>
      </dl>
    </div>
  );
};

// The packages in package.json, and what each one does here.
const PACKAGES = [
  ["electron", "Turns HTML, CSS and JavaScript into a desktop app."],
  ["resize-img", "Does the resizing, and writes the PNG, JPG or BMP."],
  ["electron-packager", "Bundles everything into a Windows program."],
  ["electronmon", "Restarts the app when the code changes."],
];

// Everything preload.js exposes to the page, and what main.js does with it.
const BRIDGE = [
  ["openFilePicker", "Opens the system dialog and returns the image's path."],
  ["openDirPicker", "Returns the folder chosen for the result."],
  ["defaultOutputDir", "Suggests the Downloads folder."],
  ["resizeImage", "Reads, resizes and saves the file, then opens its folder."],
  ["windowMinimize", "Minimises the window."],
  ["windowMaximize", "Maximises or restores the window."],
  ["windowClose", "Quits the app."],
];

const NEXT = [
  [
    "Lock the proportions",
    "Width and height are independent, so it is easy to stretch a picture by accident. A lock would fill in the second number.",
  ],
  [
    "Real drag and drop",
    "The dashed area looks like a drop zone, but for now it only opens the file dialog when you click it.",
  ],
  [
    "Keep the full file name",
    "The name is cut at the first dot, so trip.day1.png loses its day1. Only the extension should go.",
  ],
];

const SizeSnap = () => {
  usePageTitle("SizeSnap");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="sizesnap" />
      <section className={styles.hero}>
        <div>
          <h1>SizeSnap</h1>
          <p className={styles.lead}>
            A practice project: a small desktop app that resizes images. I
            built it to learn Electron and how to use npm packages inside a
            real project.
          </p>
          <p className={styles.stack}>
            Electron, JavaScript, resize-img. Built in 2025.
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
        <div>
          <AppWindow />
          <p className={styles.caption}>
            Try it. This is the app&apos;s window rebuilt for the browser, and
            your picture never leaves your device.
          </p>
        </div>
      </section>

      <section className={styles.why}>
        <div className={styles.heading}>
          <h2>Built to learn</h2>
          <p>
            I wanted to know how a web page becomes a desktop app, and how to
            put npm packages to work instead of writing everything myself. An
            image resizer was a good size for that: it needs a window, access
            to files, and one hard job that a package already does well.
          </p>
        </div>
        <dl>
          {PACKAGES.map(([name, job]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{job}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>The exact size you ask for</h2>
          <p>
            SizeSnap fits the picture to the numbers you type, even when that
            stretches it. Drag the corner to see the effect, and the file name
            you would get.
          </p>
        </div>
        <Stretcher />
      </section>

      <section className={styles.bridge}>
        <div className={styles.heading}>
          <h2>Seven doors, nothing else</h2>
          <p>
            The main Electron lesson was that the window is a web page, and a
            web page should not have free access to your files. So Node.js
            stays out of the window, which gets seven functions instead. The
            main process does the rest.
          </p>
        </div>
        <dl>
          {BRIDGE.map(([name, job]) => (
            <div key={name}>
              <dt>api.{name}()</dt>
              <dd>{job}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>What I would resize next</h2>
        </div>
        <ul className={styles.next}>
          {NEXT.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className={styles.footer}>
        <span>End of case study</span>
        <Link to="/mywork">Back to all work ↗</Link>
      </footer>
    </main>
  );
};

const SizeSnapWithTransition = Transition(SizeSnap);
export default SizeSnapWithTransition;
