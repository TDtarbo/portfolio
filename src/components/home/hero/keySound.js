// Synthesized mechanical-key "thock": no audio files to download.
let ctx = null;
let noise = null;

const getNoise = (context) => {
  if (noise) return noise;
  const length = Math.floor(context.sampleRate * 0.05);
  noise = context.createBuffer(1, length, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  return noise;
};

// Must be called from a click / keypress (browsers block audio otherwise).
export const unlockSound = () => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return true;
};

export const playKey = (variant = "alpha") => {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const deep = variant === "space" || variant === "enter";
  const out = ctx.createGain();
  out.gain.value = 0.35;
  out.connect(ctx.destination);

  // click: a short band-passed noise burst
  const click = ctx.createBufferSource();
  click.buffer = getNoise(ctx);
  click.playbackRate.value = 0.9 + Math.random() * 0.25;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = deep ? 1800 : 3200 + Math.random() * 600;
  band.Q.value = 0.9;
  click.connect(band).connect(out);
  click.start(now);

  // thock: a quick low sine drop as the key bottoms out
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.frequency.setValueAtTime(deep ? 170 : 260, now);
  body.frequency.exponentialRampToValueAtTime(deep ? 70 : 110, now + 0.06);
  bodyGain.gain.setValueAtTime(deep ? 0.55 : 0.35, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  body.connect(bodyGain).connect(out);
  body.start(now);
  body.stop(now + 0.09);
};
