/**
 * Juego 2: Adivina el Impostor (local, pasando el teléfono).
 * Los inocentes ven la palabra; el impostor no la ve, solo recibe una pista.
 */
import { byId, pickRandom, shuffle } from '../../shared/dom.js';
import { playChime } from '../../shared/audio.js';
import { launchConfetti } from '../../shared/confetti.js';

/** Palabras navideñas con su pista: la pista es lo único que ve el impostor. */
const SECRET_WORDS = [
  { word: 'Buñuelos', hint: 'Es un postre navideño frito' },
  { word: 'Piñata', hint: 'Se rompe en las posadas' },
  { word: 'Reno', hint: 'Acompaña a Papá Noel en su trineo' },
  { word: 'Esfera', hint: 'Adorna el árbol de Navidad' },
  { word: 'Ponche', hint: 'Es una bebida caliente de diciembre' },
  { word: 'Estambre', hint: 'Material para tejer' },
  { word: 'Villancico', hint: 'Se canta en Navidad' },
];
const DEFAULT_WORD = SECRET_WORDS[0];

/** Si se mantiene presionado más que esto, al soltar se vuelve a ocultar. */
const HOLD_THRESHOLD_MS = 300;

let game = {
  players: 6,
  impostors: [],
  word: DEFAULT_WORD.word,
  hint: DEFAULT_WORD.hint,
  current: 0,
  revealed: false,
};
let pressStart = 0;

/** Sugerencia al azar: pone la palabra y su pista. */
export function randomSecretWord() {
  const { word, hint } = pickRandom(SECRET_WORDS);
  byId('secret-word-input').value = word;
  byId('impostor-hint-input').value = hint;
}

export function toggleSecretVisibility() {
  const input = byId('secret-word-input');
  const hidden = input.type === 'password';
  input.type = hidden ? 'text' : 'password';
  byId('secret-eye-icon').textContent = hidden ? 'visibility_off' : 'visibility';
}

/** Elige al azar qué jugadores (1..players) son impostores. */
export function pickImpostors(players, count) {
  const safeCount = Math.max(1, Math.min(count, players - 1));
  const numbers = Array.from({ length: players }, (_, i) => i + 1);
  return shuffle(numbers).slice(0, safeCount);
}

function showSection(id) {
  ['impostor-setup', 'impostor-turn', 'impostor-vote'].forEach((s) => { byId(s).hidden = s !== id; });
}

export function startImpostorGame() {
  const players = parseInt(byId('impostor-players').value, 10);
  const count = parseInt(byId('impostor-count').value, 10);
  const word = byId('secret-word-input').value.trim();
  game = {
    players,
    impostors: pickImpostors(players, count),
    word: word || DEFAULT_WORD.word,
    hint: word ? byId('impostor-hint-input').value.trim() : DEFAULT_WORD.hint,
    current: 1,
    revealed: false,
  };
  showSection('impostor-turn');
  updateTurn();
}

function updateTurn() {
  byId('impostor-turn-badge').textContent = `Jugador ${game.current} de ${game.players}`;
  setRoleVisible(false);
}

function setRoleVisible(show) {
  game.revealed = show;
  const title = byId('impostor-role-title');
  const desc = byId('impostor-role-desc');

  if (!show) {
    title.textContent = 'Mantén presionado';
    desc.textContent = 'o toca para revelar tu rol secreto';
    title.className = 'font-headline text-headline-md text-light-on-surface';
  } else if (game.impostors.includes(game.current)) {
    title.textContent = '¡Eres el IMPOSTOR!';
    desc.textContent = game.hint ? `Pista: ${game.hint}` : 'Sin pista: disimula e intenta adivinar la palabra.';
    title.className = 'font-headline text-headline-md text-light-tertiary';
  } else {
    title.textContent = game.word;
    desc.textContent = 'Eres inocente. Da una pista sutil.';
    title.className = 'font-headline text-headline-lg text-light-secondary';
  }
}

export function nextImpostorTurn() {
  if (game.current < game.players) {
    game.current++;
    updateTurn();
    return;
  }
  showSection('impostor-vote');
  byId('impostor-final-reveal').hidden = true;
  byId('btn-reveal-impostor').hidden = false;
}

export function showFinalImpostor() {
  const names = game.impostors.map((n) => `Jugador ${n}`).join(' y ');
  const label = game.impostors.length > 1 ? 'Los impostores eran' : 'El impostor era';
  const hint = game.hint ? ` · Pista: ${game.hint}` : '';
  byId('impostor-final-text').textContent = `🕵️ ${label}: ${names} (Palabra: ${game.word}${hint})`;
  byId('impostor-final-reveal').hidden = false;
  byId('btn-reveal-impostor').hidden = true;
  launchConfetti();
  playChime();
}

export function resetImpostor() {
  showSection('impostor-setup');
}

/**
 * Tarjeta de rol: mantener presionado muestra el rol mientras se presiona;
 * un toque corto alterna mostrar/ocultar.
 */
export function initImpostor() {
  const card = byId('impostor-hold-card');
  card.addEventListener('pointerdown', () => {
    pressStart = Date.now();
    if (!game.revealed) setRoleVisible(true);
    else pressStart = -1; // toque sobre rol visible: ocultar al soltar
  });
  card.addEventListener('pointerup', () => {
    const wasHold = pressStart > 0 && Date.now() - pressStart > HOLD_THRESHOLD_MS;
    if (wasHold || pressStart === -1) setRoleVisible(false);
    pressStart = 0;
  });
  card.addEventListener('pointerleave', () => {
    if (pressStart > 0) setRoleVisible(false);
    pressStart = 0;
  });
}
