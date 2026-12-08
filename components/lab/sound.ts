"use client";

/**
 * One shared AudioContext for the whole site (Mini Lab beeps + AI Bala chime).
 * It is only ever *created* during or after a user gesture, so browsers never log
 * "AudioContext was not allowed to start" warnings.
 */
let ctx: AudioContext | null = null;

type UserActivation = { hasBeenActive: boolean; isActive: boolean };

function userActivation(): UserActivation | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as Navigator & { userActivation?: UserActivation }).userActivation;
}

/** True once the visitor has interacted with the page (when the browser can tell us). */
function hasInteracted(): boolean {
  return Boolean(userActivation()?.hasBeenActive);
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

/** For sounds triggered by a click (Mini Lab). */
function audio(): AudioContext | null {
  const ac = getCtx();
  if (ac && ac.state === "suspended") ac.resume().catch(() => {});
  return ac;
}

/** Call from a click handler so browsers allow sound later in the program. */
export function unlockAudio() {
  audio();
}

/** Gentle electronic beep — soft attack and release, never harsh. */
export function beep(freq = 880, duration = 0.22, volume = 0.12) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + duration * 0.6);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function successChime() {
  [660, 880, 1175].forEach((f, i) => setTimeout(() => beep(f, 0.18, 0.1), i * 120));
}

export function bumpSound() {
  beep(220, 0.18, 0.08);
}

/* ------------------------------------------------------------------ */
/*  AI Bala notification chime                                         */
/* ------------------------------------------------------------------ */

const CHIME_FLAG = "robobala_bot_chime_played";
const MUTE_KEY = "robobala_bot_muted";

/** One sine + triangle blended note with a fast attack and exponential decay. */
function chimeNote(ac: AudioContext, start: number, freq: number, duration: number, peak: number) {
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, start);
  out.gain.exponentialRampToValueAtTime(peak, start + 0.008);
  out.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  out.connect(ac.destination);

  const blend: [OscillatorType, number][] = [
    ["sine", 0.7],
    ["triangle", 0.3],
  ];
  for (const [type, level] of blend) {
    const osc = ac.createOscillator();
    const mix = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    mix.gain.value = level; // the two levels add up to 1, so the peak never exceeds `peak`
    osc.connect(mix).connect(out);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }
}

let lastChimeAt = 0;

function renderChime(ac: AudioContext) {
  lastChimeAt = Date.now();
  const t = ac.currentTime + 0.01;
  chimeNote(ac, t, 659.25, 0.09, 0.07); // E5
  chimeNote(ac, t + 0.075, 987.77, 0.15, 0.08); // B5
}

export function isBotMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setBotMuted(muted: boolean) {
  try {
    if (muted) localStorage.setItem(MUTE_KEY, "1");
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    /* storage blocked — the toggle still works for this page view */
  }
}

/**
 * Soft two-note "incoming message" ping (E5 → B5, peak gain ≤ 0.08).
 * `fromGesture` = true when called inside a click/keypress handler.
 * Returns true if the chime was (or will be, after resume) played.
 */
export function playBotNotificationSound(fromGesture = false): boolean {
  if (isBotMuted()) return false;
  // Never stack two pings (e.g. the pending welcome chime + opening the chat on the same click).
  if (Date.now() - lastChimeAt < 800) return true;
  if (!ctx && !fromGesture && !hasInteracted()) return false; // would be blocked: don't even try
  const ac = getCtx();
  if (!ac) return false;
  if (ac.state === "suspended") {
    if (!fromGesture && !hasInteracted()) return false;
    lastChimeAt = Date.now();
    ac.resume()
      .then(() => renderChime(ac))
      .catch(() => {});
    return true;
  }
  renderChime(ac);
  return true;
}

function chimeAlreadyPlayed(): boolean {
  try {
    return sessionStorage.getItem(CHIME_FLAG) === "1";
  } catch {
    return false;
  }
}

function markChimePlayed() {
  try {
    sessionStorage.setItem(CHIME_FLAG, "1");
  } catch {
    /* ignore */
  }
}

/** True once the welcome chime has played in this browser session. */
export function botChimePlayed(): boolean {
  return chimeAlreadyPlayed();
}

/**
 * Scroll-position chime (no click needed): plays the ping once per session when the visitor
 * reaches a checkpoint. Browsers only allow sound after the visitor has interacted with the page
 * at least once (a click, tap or key press — plain scrolling does not count), so before that this
 * returns false quietly and the next checkpoint tries again. It never registers click listeners.
 */
export function tryScrollChime(): void {
  if (typeof window === "undefined" || chimeAlreadyPlayed() || isBotMuted()) return;
  if (Date.now() - lastChimeAt < 800) return;
  if (!ctx && !hasInteracted()) return; // the browser would block it — wait for the next checkpoint
  const ac = getCtx();
  if (!ac) return;
  const play = () => {
    if (chimeAlreadyPlayed()) return;
    renderChime(ac);
    markChimePlayed();
  };
  if (ac.state === "running") {
    play();
  } else if (hasInteracted()) {
    ac.resume()
      .then(() => {
        if (ac.state === "running") play();
      })
      .catch(() => {});
  }
}
