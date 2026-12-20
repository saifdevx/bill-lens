/**
 * Every sound is generated here with Web Audio (PRD §8.5); there are no audio files.
 * Nothing is created until the first tap, as browsers require.
 */
const STORAGE_KEY = "bill-lens:muted";
const MASTER = 0.15;
/** One wobble per sweep of the scan line */
const SCAN_SECONDS = 1.6;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let hasTapped = false;
let muted = readMuted();
/** When the last chime or alert ends, so the next one waits instead of talking over it */
let busyUntil = 0;

function readMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // Storage can be blocked; sound is on by default
  }
}

/** The running audio output, or null whenever nothing may be heard */
function output(): { ctx: AudioContext; out: GainNode } | null {
  if (muted || !hasTapped || document.hidden || !("AudioContext" in window)) return null;
  if (!context || !master) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = MASTER;
    master.connect(context.destination);
  }
  // Also wakes audio that the phone paused for a call or the camera
  if (context.state !== "running") context.resume().catch(() => {});
  return { ctx: context, out: master };
}

interface Note {
  hz: number;
  /** Glide to this pitch by the end */
  toHz?: number;
  /** Seconds after the sound starts */
  at?: number;
  seconds: number;
  volume: number;
  attack?: number;
  type?: OscillatorType;
}

function playNotes({ ctx, out }: { ctx: AudioContext; out: GainNode }, start: number, notes: Note[]) {
  for (const { hz, toHz, at = 0, seconds, volume, attack = 0.008, type = "sine" } of notes) {
    const from = start + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, from);
    if (toHz) osc.frequency.exponentialRampToValueAtTime(toHz, from + seconds);
    // Ramps at both ends: a sound cut off sharply makes a pop
    gain.gain.setValueAtTime(0, from);
    gain.gain.linearRampToValueAtTime(volume, from + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, from + seconds);
    osc.connect(gain).connect(out);
    osc.start(from);
    osc.stop(from + seconds);
  }
}

/** Chime and alert queue behind each other; taps and ticks play at once. */
function playQueued(delay: number, seconds: number, notes: Note[]) {
  const live = output();
  if (!live) return;
  const start = Math.max(live.ctx.currentTime + delay, busyUntil);
  busyUntil = start + seconds;
  playNotes(live, start, notes);
}

const TAP: Note[] = [{ hz: 2000, seconds: 0.03, volume: 0.22, attack: 0.002 }];
const TICK: Note[] = [{ hz: 1250, seconds: 0.022, volume: 0.35, attack: 0.002, type: "triangle" }];

function playNow(notes: Note[]) {
  const live = output();
  if (live) playNotes(live, live.ctx.currentTime, notes);
}

/** E5 then B5, each with a faint octave above for a bell-like ring */
export const playSuccess = () =>
  playQueued(0.2, 0.7, [
    { hz: 659.25, seconds: 0.45, volume: 0.5 },
    { hz: 1318.5, seconds: 0.25, volume: 0.1 },
    { hz: 987.77, at: 0.14, seconds: 0.75, volume: 0.5 },
    { hz: 1975.5, at: 0.14, seconds: 0.35, volume: 0.08 },
  ]);

/** One soft tone that sinks slightly, well below the chime */
export const playAlert = () =>
  playQueued(0.05, 0.6, [
    { hz: 370, toHz: 311, seconds: 0.6, volume: 0.65, attack: 0.03, type: "triangle" },
  ]);

// --- Scanning hum -----------------------------------------------------------

let humWanted = false;
let stopHumNow: (() => void) | null = null;

function createHum({ ctx, out }: { ctx: AudioContext; out: GainNode }): () => void {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.5);
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 700;
  soften.connect(gain).connect(out);

  const wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  wobble.frequency.value = 1 / SCAN_SECONDS;
  depth.gain.value = 22; // cents
  wobble.connect(depth);

  // 196 Hz and a fifth above. Small phone speakers can't play a deeper hum.
  const tones = [196, 294].map((hz) => {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = hz;
    depth.connect(osc.detune);
    osc.connect(soften);
    return osc;
  });
  const sources = [wobble, ...tones];
  for (const source of sources) source.start(now);

  return () => {
    const end = ctx.currentTime;
    gain.gain.cancelScheduledValues(end);
    gain.gain.setTargetAtTime(0, end, 0.05);
    for (const source of sources) source.stop(end + 0.3);
  };
}

/** Starts or stops the hum to match what is wanted and allowed right now */
function syncHum() {
  const live = humWanted ? output() : null;
  if (live && !stopHumNow) stopHumNow = createHum(live);
  else if (!live && stopHumNow) {
    stopHumNow();
    stopHumNow = null;
  }
}

export function startHum() {
  humWanted = true;
  syncHum();
}
export function stopHum() {
  humWanted = false;
  syncHum();
}

// --- Mute -------------------------------------------------------------------

const listeners = new Set<() => void>();

export const isMuted = () => muted;

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // The choice still applies to this visit
  }
  // Also silences anything already playing
  if (context && master) master.gain.setTargetAtTime(next ? 0 : MASTER, context.currentTime, 0.01);
  syncHum();
  for (const listener of listeners) listener();
}

// --- Setup ------------------------------------------------------------------

/**
 * One listener gives every button its sound. `data-sound="tick"` picks the tick.
 * Returns a cleanup function.
 */
export function listenForTaps(): () => void {
  const unlock = () => {
    hasTapped = true;
  };
  // Runs after React's handlers, so the mute button clicks when turned on and is silent when turned off
  const onClick = (event: MouseEvent) => {
    const button = event.target instanceof Element ? event.target.closest("button") : null;
    if (button) playNow(button.dataset["sound"] === "tick" ? TICK : TAP);
  };
  document.addEventListener("click", unlock, true);
  document.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", syncHum);
  return () => {
    document.removeEventListener("click", unlock, true);
    document.removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", syncHum);
  };
}
