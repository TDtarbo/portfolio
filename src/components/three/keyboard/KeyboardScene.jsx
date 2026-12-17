import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  MathUtils,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import PropTypes from "prop-types";
import { KEYBOARD_WIDTH, KEYS, ROW_COUNT, keyIndexFor } from "./layout";

/*
 * A chunky 3D mechanical keyboard with an orange "RGB" backlight. The page
 * drives it through an API handed to `onReady`:
 *   press(keyOrChar)  taps a key (down, then back up)
 *   down / up(keyOrChar)  hold a key while a real key is held
 *   pointFor(keyOrChar)  where the key is on screen (client pixels), so
 *                        letters can fly out of it
 * Every press sends a ripple of light across the board. Clicking a 3D key
 * calls onKeyClick(key).
 */

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = {
  alpha: { cap: "#f3eee6", legend: "#2a2a2c" },
  mod: { cap: "#2b2b2e", legend: "#e9e3da" },
  accent: { cap: "#ff6600", legend: "#ffffff" },
};

const KEY_PITCH = 1; // distance between key centres
const CAP_HEIGHT = 0.55;
const ROW_LIFT = [0.14, 0.07, 0, 0.04, 0.1]; // sculpted rows
const PRESS_DEPTH = 0.2;
const HOLD_SECONDS = 0.1;
const GLOW = new Color("#ff6a00");
const GLOW_LEGEND = new Color("#ff7a1a");
const WHITE = new Color("#ffffff");
const RIPPLE_SPEED = 11; // key units per second
const RIPPLE_WIDTH = 0.9;
const MAX_RIPPLES = 14;
const IDLE_RIPPLE_SECONDS = 2.6; // a gentle pulse while nobody types

const rowZ = (row) => (row - (ROW_COUNT - 1) / 2) * KEY_PITCH;

/* --------------------------------- legends -------------------------------- */

const legendSize = (key) => ({ w: key.w * KEY_PITCH - 0.34, h: 0.62 });

const drawLegend = (texture, key) => {
  const canvas = texture.image;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = COLORS[key.kind].legend;
  ctx.textAlign = key.label.length > 1 ? "left" : "center";
  ctx.textBaseline = "middle";
  if (key.label.length === 1) {
    ctx.font = `${height * 0.62}px Biotif-Bold, sans-serif`;
    ctx.fillText(key.label, width / 2, height / 2 + height * 0.03);
  } else {
    ctx.font = `500 ${height * 0.3}px "Source Code Pro", monospace`;
    ctx.fillText(key.label, height * 0.12, height * 0.32);
  }
  texture.needsUpdate = true;
};

const makeLegendTexture = (key) => {
  const { w, h } = legendSize(key);
  const canvas = document.createElement("canvas");
  canvas.height = 128;
  canvas.width = Math.round(128 * (w / h));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

// A soft rounded square that fades out at the edges: light leaking from
// under a keycap.
const makeGlowTexture = () => {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.filter = "blur(14px)";
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(26, 26, size - 52, size - 52, 18);
  ctx.fill();
  const texture = new CanvasTexture(canvas);
  return texture;
};

/* -------------------------------- keyboard -------------------------------- */

const Keyboard = ({ onReady, onKeyClick, idleTyping, scroll, entrance }) => {
  const { camera, gl } = useThree();
  const caps = useRef([]);
  const tilt = useRef();
  const intro = useRef();
  const entered = useRef(entrance && !prefersReducedMotion ? 0 : 1);
  const ripples = useRef([]);
  const lastActivity = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  // Per-key animation state.
  const anim = useMemo(
    () =>
      KEYS.map(() => ({
        value: 0,
        target: 0,
        hover: 0,
        releaseAt: 0,
        held: false,
        glow: 0,
      })),
    [],
  );

  // One material per key so each cap can light up on its own.
  const materials = useMemo(
    () =>
      KEYS.map(
        (key) =>
          new MeshStandardMaterial({
            color: COLORS[key.kind].cap,
            roughness: 0.55,
            emissive: GLOW,
            emissiveIntensity: 0,
          }),
      ),
    [],
  );
  const glowTexture = useMemo(makeGlowTexture, []);
  const glows = useRef([]);
  const legendMats = useRef([]);
  const legends = useMemo(() => KEYS.map(makeLegendTexture), []);

  // Draw legends once the fonts are ready.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      document.fonts.load("60px Biotif-Bold"),
      document.fonts.load('500 30px "Source Code Pro"'),
    ])
      .catch(() => {})
      .finally(() => {
        if (cancelled) return;
        KEYS.forEach((key, i) => drawLegend(legends[i], key));
      });
    return () => {
      cancelled = true;
    };
  }, [legends]);

  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Push a key down and send a ripple of light out from it.
  const hit = (i, strength = 1) => {
    anim[i].target = 1;
    const key = KEYS[i];
    const list = ripples.current;
    list.push({
      x: key.x * KEY_PITCH,
      z: rowZ(key.row),
      t: performance.now() / 1000,
      strength,
    });
    if (list.length > MAX_RIPPLES) list.shift();
    lastActivity.current = performance.now() / 1000;
  };

  // The API the page uses to drive the keyboard.
  useEffect(() => {
    const indexOf = (keyOrChar) =>
      typeof keyOrChar === "number" ? keyOrChar : keyIndexFor(keyOrChar);
    const world = new Vector3();
    const api = {
      press(keyOrChar) {
        const i = indexOf(keyOrChar);
        if (i === undefined) return;
        hit(i);
        anim[i].releaseAt = performance.now() / 1000 + HOLD_SECONDS;
      },
      down(keyOrChar) {
        const i = indexOf(keyOrChar);
        if (i === undefined || anim[i].held) return;
        if (anim[i].target !== 1) hit(i); // already tapped by press()
        anim[i].held = true;
      },
      up(keyOrChar) {
        const i = indexOf(keyOrChar);
        if (i === undefined) return;
        anim[i].held = false;
        anim[i].releaseAt = 0;
      },
      pointFor(keyOrChar) {
        const i = indexOf(keyOrChar);
        const cap = caps.current[i];
        if (!cap) return null;
        cap.getWorldPosition(world);
        world.y += CAP_HEIGHT / 2;
        world.project(camera);
        const rect = gl.domElement.getBoundingClientRect();
        return {
          x: rect.left + ((world.x + 1) / 2) * rect.width,
          y: rect.top + ((1 - world.y) / 2) * rect.height,
        };
      },
    };
    onReady?.(api);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim, camera, gl, onReady]);

  const nextGhostKey = useRef(0);

  useFrame(({ clock }, delta) => {
    const now = performance.now() / 1000;

    // Menu version: keys press by themselves, like someone typing.
    if (idleTyping && clock.getElapsedTime() > nextGhostKey.current) {
      const i = Math.floor(Math.random() * KEYS.length);
      hit(i, 0.35);
      anim[i].releaseAt = now + HOLD_SECONDS;
      nextGhostKey.current =
        clock.getElapsedTime() + 0.08 + Math.random() * 0.3;
    }

    // Nobody typing for a while: a soft pulse from a random key, as an
    // invitation to try it.
    if (
      !idleTyping &&
      !prefersReducedMotion &&
      entered.current >= 1 &&
      now - lastActivity.current > IDLE_RIPPLE_SECONDS
    ) {
      const i = Math.floor(Math.random() * KEYS.length);
      const key = KEYS[i];
      ripples.current.push({
        x: key.x * KEY_PITCH,
        z: rowZ(key.row),
        t: now,
        strength: 0.45,
      });
      lastActivity.current = now;
    }
    ripples.current = ripples.current.filter((r) => now - r.t < 2);

    KEYS.forEach((key, i) => {
      const a = anim[i];
      if (a.target === 1 && !a.held && now > a.releaseAt) a.target = 0;
      // fast down, springy up
      const speed = a.target > a.value ? 0.6 : 0.22;
      a.value += (a.target - a.value) * speed;
      const cap = caps.current[i];
      if (cap) {
        cap.position.y =
          ROW_LIFT[key.row] - Math.max(a.value, a.hover * 0.35) * PRESS_DEPTH;
      }

      // Light: the pressed key itself, plus every ripple passing under it.
      const kx = key.x * KEY_PITCH;
      const kz = rowZ(key.row);
      let light = a.value;
      for (const r of ripples.current) {
        const age = now - r.t;
        const d = Math.hypot(kx - r.x, kz - r.z);
        const front = d - age * RIPPLE_SPEED;
        light +=
          r.strength *
          Math.exp(-(front * front) / (2 * RIPPLE_WIDTH * RIPPLE_WIDTH)) *
          Math.exp(-age * 1.8) *
          Math.exp(-d * 0.06);
      }
      light = Math.min(light, 1.2);
      a.glow += (light - a.glow) * Math.min(1, delta * 18);
      // Backlight: dark caps keep their colour and their legend lights up
      // (tinting a dark cap just makes it look brown); light caps warm up.
      if (key.kind === "mod") {
        legendMats.current[i]?.color.lerpColors(
          WHITE,
          GLOW_LEGEND,
          Math.min(1, a.glow * 1.6),
        );
      } else {
        materials[i].emissiveIntensity =
          a.glow * (key.kind === "accent" ? 0.3 : 0.55);
      }
      const glow = glows.current[i];
      if (glow) glow.material.opacity = Math.min(1, 0.04 + a.glow * 1.3);
    });

    // Rise into place on first load.
    if (entered.current < 1) {
      entered.current = Math.min(1, entered.current + delta / 1.3);
      const e = 1 - (1 - entered.current) ** 3;
      intro.current.position.y = (1 - e) * -6;
      intro.current.rotation.x = (1 - e) * 0.7;
    }

    // Follow the mouse: the side nearest the cursor lifts toward the viewer
    // and the board drifts a little after it. Tip back as the page scrolls.
    const s = scroll?.current ?? 0;
    const lean = prefersReducedMotion ? 0 : 1;
    tilt.current.rotation.x = MathUtils.lerp(
      tilt.current.rotation.x,
      (pointer.current.y * 0.07 + s * 0.5) * lean,
      0.08,
    );
    tilt.current.rotation.y = MathUtils.lerp(
      tilt.current.rotation.y,
      -pointer.current.x * 0.08 * lean,
      0.08,
    );
    tilt.current.rotation.z = MathUtils.lerp(
      tilt.current.rotation.z,
      pointer.current.x * 0.05 * lean,
      0.08,
    );
    tilt.current.position.x = MathUtils.lerp(
      tilt.current.position.x,
      pointer.current.x * 0.5 * lean,
      0.06,
    );
    tilt.current.position.y = MathUtils.lerp(
      tilt.current.position.y,
      s * 2.5 * lean,
      0.1,
    );
  });

  const setCursor = (value) => () => (gl.domElement.style.cursor = value);

  return (
    <group ref={intro}>
      <group ref={tilt}>
        {/* case */}
        <RoundedBox
          args={[KEYBOARD_WIDTH + 0.9, 0.8, ROW_COUNT + 0.9]}
          radius={0.32}
          smoothness={4}
          position={[0, -0.55, 0]}
        >
          <meshStandardMaterial color="#232325" roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, -0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[KEYBOARD_WIDTH + 0.1, ROW_COUNT + 0.1]} />
          <meshStandardMaterial color="#141415" />
        </mesh>

        {KEYS.map((key, i) => {
          const legend = legendSize(key);
          return (
            <group key={i}>
              {/* backlight leaking out from under the cap */}
              <mesh
                ref={(el) => (glows.current[i] = el)}
                position={[key.x * KEY_PITCH, -0.13, rowZ(key.row)]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry
                  args={[key.w * KEY_PITCH + 0.95, KEY_PITCH + 0.95]}
                />
                <meshBasicMaterial
                  map={glowTexture}
                  color={GLOW}
                  transparent
                  opacity={0}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              <group
                ref={(el) => (caps.current[i] = el)}
                position={[key.x * KEY_PITCH, ROW_LIFT[key.row], rowZ(key.row)]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  anim[i].hover = 1;
                  setCursor("pointer")();
                }}
                onPointerOut={() => {
                  anim[i].hover = 0;
                  setCursor("auto")();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  hit(i);
                  anim[i].releaseAt = performance.now() / 1000 + HOLD_SECONDS;
                  onKeyClick?.(key);
                }}
              >
                <RoundedBox
                  args={[
                    key.w * KEY_PITCH - 0.12,
                    CAP_HEIGHT,
                    KEY_PITCH - 0.12,
                  ]}
                  radius={0.12}
                  smoothness={3}
                  material={materials[i]}
                />
                <mesh
                  position={[0, CAP_HEIGHT / 2 + 0.002, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[legend.w, legend.h]} />
                  <meshBasicMaterial
                    ref={(m) => (legendMats.current[i] = m)}
                    map={legends[i]}
                    transparent
                    toneMapped={false}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

Keyboard.propTypes = {
  onReady: PropTypes.func,
  onKeyClick: PropTypes.func,
  idleTyping: PropTypes.bool,
  scroll: PropTypes.object,
  entrance: PropTypes.bool,
};

/* --------------------------------- framing -------------------------------- */

// Where the keyboard sits: `fill` = share of the width it spans,
// `centerY` = its vertical centre as a share of the canvas height.
const FRAMING = {
  hero: (aspect) =>
    aspect >= 1 ? { fill: 0.56, centerY: 0.8 } : { fill: 0.98, centerY: 0.81 },
  menu: () => ({ fill: 0.95, centerY: 0.5 }),
};

const VIEW_DIR = new Vector3(0, 1.25, 1).normalize();

const CameraRig = ({ layout }) => {
  const { camera, size } = useThree();
  useEffect(() => {
    const { width, height } = size;
    const aspect = width / height;
    const { fill, centerY } = FRAMING[layout](aspect);
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const distance = (KEYBOARD_WIDTH + 1.2) / (fill * 2 * t * aspect);
    camera.position.copy(VIEW_DIR).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(
      width,
      height,
      0,
      height / 2 - centerY * height,
      width,
      height,
    );
    camera.updateProjectionMatrix();
  }, [camera, size, layout]);
  return null;
};

CameraRig.propTypes = { layout: PropTypes.oneOf(["hero", "menu"]) };

/* ---------------------------------- canvas -------------------------------- */

const KeyboardScene = ({
  active,
  layout = "hero",
  onReady,
  onKeyClick,
  scroll,
  theme = "light",
  ...props
}) => {
  // The menu is always dark; the hero follows the site theme.
  const dark = layout === "menu" || theme === "dark";
  return (
    <Canvas
      camera={{ fov: 30, position: [0, 20, 16] }}
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      {...props}
    >
      <CameraRig layout={layout} />
      <hemisphereLight
        args={["#ffffff", dark ? "#2a2622" : "#cfc6ba", dark ? 0.8 : 1.1]}
      />
      {/* a warm rim from behind, so the dark case doesn't vanish on a dark page */}
      {dark && (
        <directionalLight
          position={[0, 6, -14]}
          intensity={1.4}
          color="#ff9a55"
        />
      )}
      <directionalLight position={[-6, 12, 8]} intensity={1.8} />
      <directionalLight position={[8, 4, -6]} intensity={0.5} color="#ffd2b0" />
      <Keyboard
        onReady={onReady}
        onKeyClick={onKeyClick}
        idleTyping={layout === "menu"}
        entrance={layout === "hero"}
        scroll={scroll}
      />
      <ContactShadows
        position={[0, -0.96, 0]}
        scale={[24, 12]}
        blur={2.6}
        far={3}
        opacity={dark ? 0.6 : 0.3}
        frames={1}
      />
    </Canvas>
  );
};

KeyboardScene.propTypes = {
  active: PropTypes.bool.isRequired,
  layout: PropTypes.oneOf(["hero", "menu"]),
  onReady: PropTypes.func,
  onKeyClick: PropTypes.func,
  // a ref whose .current is how far the hero has scrolled away, 0..1
  scroll: PropTypes.object,
  theme: PropTypes.oneOf(["light", "dark"]),
};

export default KeyboardScene;
