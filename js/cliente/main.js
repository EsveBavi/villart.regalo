/**
 * Punto de entrada de la experiencia del cliente (index.html).
 * Une los módulos y conecta las acciones del HTML (data-action).
 */
import { bindActions, byId } from '../shared/dom.js';
import { isAudioEnabled, setAudioEnabled, playChime } from '../shared/audio.js';
import { state, loadState, readUrlParams } from './state.js';
import { goToStep } from './navigation.js';
import {
  initEnvelopeCard, setRecipientName, setDedication, hideManualName,
  openEnvelope, toggleFlipCard, openGiftTree,
} from './envelope-card.js';
import { renderTree, setBaubles, setLights, setGifts, openTreeSave, closeTreeSave, shareTreeImage } from './tree.js';
import { switchGameTab } from './games/tabs.js';
import {
  initExchange, addParticipant, removeParticipant, runExchangeDraw,
  confirmSeeSecret, hideAndPassExchange, resetExchange,
} from './games/exchange.js';
import {
  initImpostor, randomSecretWord, toggleSecretVisibility, startImpostorGame,
  nextImpostorTurn, showFinalImpostor, resetImpostor,
} from './games/impostor.js';

/** Imágenes que se usan en pasos siguientes; se cargan cuando la carta frontal ya llegó. */
const NEXT_IMAGES = ['img/cartatrasera.png', 'img/arbolfondo.png'];

function preloadNextImages() {
  NEXT_IMAGES.forEach((src) => { const img = new Image(); img.src = src; });
}

/** Evita competir por el ancho de banda con la carta frontal, que es la primera que se ve. */
function scheduleNextImages() {
  const front = document.querySelector('#card-front-art img');
  if (!front) return;
  if (front.complete && front.naturalWidth) preloadNextImages();
  else {
    front.addEventListener('load', preloadNextImages, { once: true });
    front.addEventListener('error', preloadNextImages, { once: true });
  }
}

// Compatibilidad: los enlaces antiguos ?view=admin llevan al panel
if (new URLSearchParams(location.search).get('view') === 'admin') {
  location.replace('admin.html');
}

function toggleAudio() {
  setAudioEnabled(!isAudioEnabled());
  byId('audio-icon').textContent = isAudioEnabled() ? 'volume_up' : 'volume_off';
  playChime();
}

const actions = {
  'go-to-step': goToStep,
  'toggle-audio': toggleAudio,
  // Sobre y tarjeta
  'open-envelope': openEnvelope,
  'toggle-flip-card': toggleFlipCard,
  'open-gift-tree': openGiftTree,
  // Árbol
  'set-baubles': (key) => setBaubles(key),
  'set-lights': (mode) => setLights(mode),
  'set-gifts': (preset) => setGifts(preset),
  'open-tree-save': openTreeSave,
  'close-tree-save': closeTreeSave,
  'share-tree-image': shareTreeImage,
  // Juegos
  'switch-game-tab': switchGameTab,
  'add-participant': addParticipant,
  'remove-participant': removeParticipant,
  'run-exchange-draw': runExchangeDraw,
  'confirm-see-secret': confirmSeeSecret,
  'hide-and-pass-exchange': hideAndPassExchange,
  'reset-exchange': resetExchange,
  'random-secret-word': randomSecretWord,
  'toggle-secret-visibility': toggleSecretVisibility,
  'start-impostor-game': startImpostorGame,
  'next-impostor-turn': nextImpostorTurn,
  'show-final-impostor': showFinalImpostor,
  'reset-impostor': resetImpostor,
};

function init() {
  loadState();

  const params = readUrlParams();
  if (params.recipient) {
    state.recipient = params.recipient;
    hideManualName();
  }
  if (params.gift) state.gifts = params.gift;

  initEnvelopeCard(); // crea la carta del sobre antes de escribir nombre y dedicatoria
  setRecipientName(state.recipient);
  setDedication(params.dedication || state.dedication);
  renderTree();
  scheduleNextImages();

  initExchange();
  initImpostor();
  bindActions(document.body, actions);

  // Cerrar la imagen del árbol con Escape o tocando fuera de la tarjeta
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTreeSave(); });
  byId('tree-save-modal').addEventListener('click', (e) => { if (e.target.id === 'tree-save-modal') closeTreeSave(); });
}

init();
