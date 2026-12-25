import { useContext, useEffect, useState } from "react";
import usePageTitle from "../../hooks/usePageTitle";
import { Link } from "react-router-dom";
import Transition from "../../components/utils/Transitions";
import BackButton from "../../components/utils/BackButton";
import { MenuBtnContext } from "../../contexts/MenuBtnContext";
import HomeScreen from "../../assets/projects/vidcatch/vc001.webp";
import LoadingScreen from "../../assets/projects/vidcatch/vc002.webp";
import ResultScreen from "../../assets/projects/vidcatch/vc003.webp";
import InvalidScreen from "../../assets/projects/vidcatch/vc004.webp";
import Logo from "../../assets/projects/vidcatch/vc006.webp";
import styles from "./vidCatch.module.css";

const REPO_URL = "https://github.com/TDtarbo/VidCatch";

// The walkthrough plays like a video: one screenshot per chapter.
const CHAPTER_SECONDS = 4;
const CHAPTERS = [
  ["Paste", HomeScreen, "One field on the page. Pasting a link starts the search."],
  ["Fetch", LoadingScreen, "A spinner runs while the server looks the video up."],
  ["Pick", ResultScreen, "The video appears with one button for each quality."],
  ["Wrong link", InvalidScreen, "Anything that is not a video link is turned away."],
];
const DURATION = CHAPTERS.length * CHAPTER_SECONDS;

const SAMPLES = [
  ["Watch link", "https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=42s"],
  ["Short link", "https://youtu.be/aqz-KE-bpKQ?t=42"],
  ["Shorts link", "https://www.youtube.com/shorts/aqz-KE-bpKQ"],
];

// The same two patterns the app uses to read a link.
const PATTERNS = [
  ["?v=", /[?&]v=([^&]+)/],
  ["youtu.be/", /youtu\.be\/([^?&]+)/],
];

const catchId = (url) => {
  for (const [name, pattern] of PATTERNS) {
    const match = url.match(pattern);
    if (match) {
      const end = match.index + match[0].length;
      const start = end - match[1].length;
      return {
        name,
        before: url.slice(0, start),
        id: match[1],
        after: url.slice(end),
      };
    }
  }
  return null;
};

const REQUESTS = [
  {
    title: "Find the video",
    trigger: "When you paste a link",
    steps: [
      ["React", "reads the video ID and sends it to the server."],
      ["YouTube Data API", "returns the title, channel and thumbnail."],
      ["ytdl-core", "lists the formats the video is available in."],
      ["Express", "combines both into one JSON answer for the page."],
    ],
  },
  {
    title: "Send the file",
    trigger: "When you pick a quality",
    steps: [
      ["The button", "links to the server with the video ID and format number."],
      ["ytdl-core", "opens a stream for exactly that format."],
      ["Express", "marks the response as an attachment, named after the video."],
      ["The browser", "saves it as it arrives, like any other download."],
    ],
  },
];

// Typical YouTube formats: label, has picture, has sound.
const FORMATS = [
  ["1080p.mp4", true, false],
  ["720p.mp4", true, true],
  ["360p.mp4", true, true],
  ["Audio.m4a", false, true],
];

const clock = (seconds) =>
  `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

const Player = () => {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const chapter = Math.min(
    Math.floor(time / CHAPTER_SECONDS),
    CHAPTERS.length - 1,
  );
  // Before the first play, the finished result is the poster image.
  const [name, image, note] = CHAPTERS[started ? chapter : 2];
  const ended = time >= DURATION;

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // The first frame can be stamped slightly before the click.
      const passed = Math.max(now - last, 0) / 1000;
      last = now;
      setTime((current) => Math.min(current + passed, DURATION));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    if (ended) setPlaying(false);
  }, [ended]);

  const toggle = () => {
    if (ended) setTime(0);
    setStarted(true);
    setPlaying(!playing);
  };

  const seek = (index) => {
    setStarted(true);
    setTime(index * CHAPTER_SECONDS);
  };

  return (
    <div className={styles.player}>
      <div className={styles.screen}>
        <img
          key={image}
          src={image}
          width="1800"
          height="1125"
          alt={`VidCatch, ${name.toLowerCase()} step`}
        />
        {!started && (
          <button
            type="button"
            className={styles.bigPlay}
            aria-label="Play the walkthrough"
            onClick={toggle}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.toggle}
          aria-label={playing ? "Pause" : ended ? "Replay" : "Play"}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
        <span className={styles.time}>
          {clock(time)} / {clock(DURATION)}
        </span>
        <p className={styles.caption}>
          {started ? note : "Press play for a short tour of the app."}
        </p>
      </div>
      <div className={styles.chapters}>
        {CHAPTERS.map(([label], index) => {
          const filled = Math.min(
            Math.max(time / CHAPTER_SECONDS - index, 0),
            1,
          );
          return (
            <button
              type="button"
              key={label}
              aria-pressed={started && index === chapter}
              onClick={() => seek(index)}
            >
              <span className={styles.track} aria-hidden="true">
                <i style={{ transform: `scaleX(${filled})` }} />
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const LinkCatcher = () => {
  const [url, setUrl] = useState(SAMPLES[0][1]);
  const caught = catchId(url.trim());

  return (
    <div className={styles.catcher}>
      <div className={styles.samples}>
        {SAMPLES.map(([label, sample]) => (
          <button
            type="button"
            key={label}
            aria-pressed={sample === url}
            onClick={() => setUrl(sample)}
          >
            {label}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={url}
        placeholder="Paste link here"
        aria-label="YouTube link"
        spellCheck="false"
        autoComplete="off"
        onChange={(event) => setUrl(event.target.value)}
      />
      <div className={styles.verdict} aria-live="polite">
        {caught && (
          <>
            <p className={styles.link}>
              {caught.before}
              <mark>{caught.id}</mark>
              {caught.after}
            </p>
            <p>
              Caught by the <b>{caught.name}</b> pattern. Only the highlighted
              part goes to the server.
            </p>
          </>
        )}
        {!caught && url.trim() && (
          <>
            <p className={styles.invalid}>invalid url</p>
            <p>Neither pattern matches, so no request is sent.</p>
          </>
        )}
        {!url.trim() && <p>Paste a link, or choose one of the examples.</p>}
      </div>
    </div>
  );
};

const VidCatch = () => {
  usePageTitle("VidCatch");
  const { isOpen } = useContext(MenuBtnContext);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className={`${isOpen ? styles.shrink : ""} ${styles.page}`}>
      <BackButton theme="vidcatch" />
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>
            <img src={Logo} width="216" height="217" alt="" />
            VidCatch
          </h1>
          <div>
            <p className={styles.lead}>
              A web app that turns a YouTube link into a file you can keep.
              Paste the link, pick a quality, download.
            </p>
            <p className={styles.stack}>React, Node.js, Express, ytdl-core</p>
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
        <Player />
      </section>

      <section className={styles.split}>
        <h2>One field, no extra steps.</h2>
        <div>
          <p>
            Saving a video for offline viewing should not need an account or a
            page full of settings. VidCatch starts with an empty field and
            shows the next thing only when you need it.
          </p>
          <p>
            I built it in 2023 as a learning project, for videos you have the
            right to download.
          </p>
        </div>
      </section>

      <section className={styles.band}>
        <div className={styles.heading}>
          <h2>Catch the ID</h2>
          <p>
            Every YouTube video has a short ID hidden in its link. This is the
            app&apos;s own matching code, so try a link of yours.
          </p>
        </div>
        <LinkCatcher />
      </section>

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>Behind the spinner</h2>
          <p>
            A browser can&apos;t fetch these files by itself, so a small Express
            server does the work in two requests.
          </p>
        </div>
        <div className={styles.requests}>
          {REQUESTS.map(({ title, trigger, steps }) => (
            <article key={title}>
              <p className={styles.trigger}>{trigger}</p>
              <h3>{title}</h3>
              <ol>
                {steps.map(([who, what]) => (
                  <li key={who}>
                    <b>{who}</b> {what}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.split} ${styles.formatSection}`}>
        <div>
          <h2>Picture and sound, together</h2>
          <p>
            YouTube stores many formats with only the picture or only the sound.
            The server drops those, so every button gives you a video that
            plays properly.
          </p>
          <p>
            The cost is resolution: the sharpest formats usually come without
            sound, so they are not offered.
          </p>
        </div>
        <ul className={styles.formats}>
          {FORMATS.map(([label, picture, sound]) => {
            const kept = picture && sound;
            return (
              <li key={label} className={kept ? styles.kept : ""}>
                <span>{label}</span>
                <span>
                  {kept
                    ? "Picture and sound"
                    : picture
                      ? "Picture only"
                      : "Sound only"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${styles.split} ${styles.learned}`}>
        <h2>What I learned</h2>
        <div>
          <p>
            VidCatch taught me how a React page and its own server work
            together: handling loading and error states, combining two sources
            into one answer, and streaming a file instead of storing it first.
          </p>
          <p>
            It runs locally for now. Reading Shorts links, joining separate
            picture and sound for higher resolutions, and replacing ytdl-core,
            which is no longer maintained, are the next steps.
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

const VidCatchWithTransition = Transition(VidCatch);
export default VidCatchWithTransition;
