/**
 * Efectos de sonido festivos con Web Audio API (sin archivos externos).
 * El sonido arranca apagado; el usuario lo activa con setAudioEnabled(true).
 */

let ctx = null;
let enabled = false;

function getContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!ctx && Ctx) ctx = new Ctx();
  return ctx;
}

function playTone(freq, delay, duration) {
  if (!enabled) return;
  const audio = getContext();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();

  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export const isAudioEnabled = () => enabled;

export function setAudioEnabled(value) {
  enabled = Boolean(value);
}

/** Campanitas (acorde Do mayor ascendente). */
export function playChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, i * 0.08, 0.35));
}

/** Destello corto. */
export function playSparkle() {
  [783.99, 1046.5].forEach((f, i) => playTone(f, i * 0.06, 0.25));
}
