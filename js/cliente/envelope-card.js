/**
 * Paso 1 (sobre) y paso 2 (tarjeta con volteo 3D).
 */
import { byId } from '../shared/dom.js';
import { playChime, playSparkle } from '../shared/audio.js';
import { launchConfetti } from '../shared/confetti.js';
import { state, DEFAULT_RECIPIENT, DEFAULT_DEDICATION } from './state.js';
import { goToStep } from './navigation.js';

/** Subida de la carta fuera del sobre (coincide con `.envelope-card` en cliente.css). */
const CARD_RISE_MS = 700;
/** Crecimiento de la carta hasta su tamaño final. */
const CARD_MORPH_MS = 620;
const GIFT_TRANSITION_MS = 420;

let opening = false;

/** Tamaño del nombre en la carta (px del viewBox) según su longitud, para que quepa en el renglón "Para:". */
function cardNameSize(name) {
  if (name.length <= 13) return 56;
  if (name.length <= 18) return 48;
  if (name.length <= 24) return 40;
  if (name.length <= 32) return 30;
  return 26;
}

export function setRecipientName(value) {
  const name = (value || '').trim() || DEFAULT_RECIPIENT;
  state.recipient = name;

  // Frente del sobre: "Para: Nombre ✨"
  const label = `Para: ${name} ✨`;
  const envelopeName = byId('envelope-recipient');
  envelopeName.textContent = label;
  envelopeName.setAttribute('font-size', String(label.length <= 19 ? 17 : label.length <= 26 ? 13 : 10));

  // Renglón "Para:" de la carta (la del sobre y la grande)
  document.querySelectorAll('[data-recipient-name]').forEach((el) => {
    el.textContent = name;
    el.setAttribute('font-size', String(cardNameSize(name)));
  });
}

/**
 * Dedicatoria de la carta. La imagen ya trae el texto por defecto; solo cuando
 * es distinto se tapa y se escribe la nueva encima.
 */
export function setDedication(text) {
  const custom = Boolean(text) && text !== DEFAULT_DEDICATION;
  state.dedication = text;
  // Son elementos SVG: se usa toggleAttribute porque la propiedad `.hidden` no les quita el atributo
  document.querySelectorAll('[data-dedication]').forEach((el) => {
    el.textContent = text;
    el.closest('[data-dedication-box]').toggleAttribute('hidden', !custom);
  });
  document.querySelectorAll('[data-dedication-patch]').forEach((el) => { el.toggleAttribute('hidden', !custom); });
}

/** Oculta el campo manual cuando el nombre ya viene en el enlace. */
export function hideManualName() {
  byId('manual-name-box').hidden = true;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Abre el sobre: la carta sube, el resto del paso 1 se desvanece y la carta
 * crece hasta convertirse en la tarjeta grande del paso 2.
 */
export function openEnvelope() {
  if (opening) return; // evita un doble toque mientras corre la animación
  playChime();
  if (prefersReducedMotion()) {
    goToStep(2);
    return;
  }

  opening = true;
  byId('envelope-wrapper').classList.add('envelope-open');
  byId('step-1').classList.add('is-opening');

  setTimeout(() => {
    const letter = byId('envelope-card').querySelector('.card-art');
    const from = letter.getBoundingClientRect();

    byId('step-2').classList.add('is-entering');
    goToStep(2);
    window.scrollTo(0, 0); // sin desplazamiento suave: se mide la posición final
    morphCardFrom(from);
    setTimeout(resetEnvelope, CARD_MORPH_MS);
  }, CARD_RISE_MS);
}

/** FLIP: parte del rectángulo de la carta del sobre y anima hacia su lugar final. */
function morphCardFrom(from) {
  const stage = byId('card-stage');
  const to = stage.getBoundingClientRect();
  if (!from.width || !to.width) return;

  const scale = from.width / to.width;
  const dx = (from.left + from.width / 2) - (to.left + to.width / 2);
  const dy = (from.top + from.height / 2) - (to.top + to.height / 2);

  stage.style.transition = 'none';
  stage.style.transformOrigin = '50% 50%';
  stage.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  void stage.offsetWidth; // aplica el estado inicial antes de animar

  stage.style.transition = `transform ${CARD_MORPH_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
  stage.style.transform = '';

  const step2 = byId('step-2');
  void step2.offsetWidth;
  step2.classList.remove('is-entering'); // los botones entran mientras la carta crece
}

/** Deja el sobre listo para si se vuelve al paso 1. */
function resetEnvelope() {
  const stage = byId('card-stage');
  stage.style.transition = '';
  stage.style.transform = '';
  stage.style.transformOrigin = '';
  byId('step-2').classList.remove('is-entering');
  byId('step-1').classList.remove('is-opening');
  byId('envelope-wrapper').classList.remove('envelope-open');
  opening = false;
}

export function toggleFlipCard() {
  state.flipped = !state.flipped;
  byId('card-flip-inner').classList.toggle('is-flipped', state.flipped);
  playSparkle();
}

export function openGiftTree() {
  playChime();
  launchConfetti();
  setTimeout(() => goToStep(3), GIFT_TRANSITION_MS);
}

/**
 * Debe llamarse antes de setRecipientName / setDedication: copia la carta del
 * paso 2 dentro del sobre, así siempre muestran lo mismo.
 */
export function initEnvelopeCard() {
  const letter = byId('card-front-art').cloneNode(true);
  letter.removeAttribute('id');
  byId('envelope-card').appendChild(letter);

  byId('manual-name-input').addEventListener('input', (e) => setRecipientName(e.target.value));
}
