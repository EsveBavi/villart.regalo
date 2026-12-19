/**
 * Juego 1: Sorteo de intercambio (Amigo Secreto).
 * Cada persona ve en privado a quién le regala, pasando el teléfono.
 */
import { byId, escapeHtml, shuffle } from '../../shared/dom.js';
import { playChime, playSparkle } from '../../shared/audio.js';
import { state, saveState } from '../state.js';

const MIN_PARTICIPANTS = 3;

const game = {
  pairs: null,      // { dador: receptor }
  viewed: {},       // { dador: true }
  currentGiver: null,
};

const CHIP_CLASS = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface';
const TURN_SEEN = 'py-2.5 px-3 rounded-md bg-light-secondary-container text-light-on-secondary-container border border-light-secondary font-label text-label-lg';
const TURN_PENDING = 'py-2.5 px-3 rounded-md bg-light-surface-container-low text-light-on-surface border border-dashed border-rosa-vibrante font-label text-label-lg';

/**
 * Asigna a cada persona alguien distinto de sí misma (desarreglo).
 * Rota una lista mezclada: el i-ésimo le regala al (i+1)-ésimo.
 * Garantiza que nadie se toque a sí mismo sin reintentos.
 */
export function drawPairs(participants) {
  const order = shuffle(participants);
  return Object.fromEntries(order.map((giver, i) => [giver, order[(i + 1) % order.length]]));
}

export function renderParticipants() {
  const list = byId('participants-list');
  list.innerHTML = state.participants.map((name, idx) => `
    <span class="${CHIP_CLASS}">
      <span>${escapeHtml(name)}</span>
      <button type="button" data-action="remove-participant" data-arg="${idx}"
        aria-label="Quitar ${escapeHtml(name)}" class="text-light-tertiary font-bold">✕</button>
    </span>`).join('');
  byId('exchange-count').textContent = `${state.participants.length} personas`;
}

export function addParticipant() {
  const input = byId('participant-input');
  const name = input.value.trim();
  if (!name || state.participants.includes(name)) return;
  state.participants.push(name);
  input.value = '';
  saveState();
  renderParticipants();
}

export function removeParticipant(index) {
  state.participants.splice(Number(index), 1);
  saveState();
  renderParticipants();
}

export function runExchangeDraw() {
  if (state.participants.length < MIN_PARTICIPANTS) {
    alert(`Agrega al menos ${MIN_PARTICIPANTS} participantes para el intercambio.`);
    return;
  }
  game.pairs = drawPairs(state.participants);
  game.viewed = {};
  byId('exchange-setup').hidden = true;
  byId('exchange-reveal').hidden = false;
  renderTurns();
  playChime();
}

function renderTurns() {
  const container = byId('exchange-turn-list');
  container.innerHTML = '';
  state.participants.forEach((name) => {
    const seen = Boolean(game.viewed[name]);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = seen ? TURN_SEEN : TURN_PENDING;
    btn.textContent = seen ? `${name} ✓` : name;
    btn.addEventListener('click', () => selectTurn(name));
    container.appendChild(btn);
  });
}

function selectTurn(name) {
  game.currentGiver = name;
  byId('exchange-secret-title').textContent = `Turno de ${name}`;
  byId('exchange-confirm-step').hidden = false;
  byId('exchange-result-step').hidden = true;
  byId('exchange-secret-box').hidden = false;
}

export function confirmSeeSecret() {
  byId('exchange-target-name').textContent = game.pairs[game.currentGiver];
  byId('exchange-confirm-step').hidden = true;
  byId('exchange-result-step').hidden = false;
  playSparkle();
}

export function hideAndPassExchange() {
  game.viewed[game.currentGiver] = true;
  byId('exchange-secret-box').hidden = true;
  renderTurns();
}

export function resetExchange() {
  byId('exchange-setup').hidden = false;
  byId('exchange-reveal').hidden = true;
  byId('exchange-secret-box').hidden = true;
}

export function initExchange() {
  byId('participant-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addParticipant();
  });
  renderParticipants();
}
