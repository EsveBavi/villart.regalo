/**
 * Estado de la experiencia del cliente y su persistencia.
 * Solo se guardan las preferencias del árbol y la lista de participantes.
 */
import { loadJSON, saveJSON } from '../shared/storage.js';

const STORAGE_KEY = 'villaart_navidad_v1';
const PERSISTED_KEYS = ['baubles', 'lights', 'gifts', 'participants'];

export const GIFT_PRESETS = ['yellow', 'pink', 'blue'];
export const DEFAULT_RECIPIENT = 'Sofía';
/** Es el texto que ya trae impreso la imagen de la carta (img/cartafrente.png). */
export const DEFAULT_DEDICATION = 'Que la alegría y la magia de la Navidad siempre te acompañen.';

export const state = {
  step: 1,
  recipient: DEFAULT_RECIPIENT,
  dedication: DEFAULT_DEDICATION,
  baubles: 'red',
  lights: 'warm',
  gifts: 'yellow',
  flipped: false,
  participants: ['Sofía', 'Carlos', 'Mamá', 'Tío Juan'],
};

/** Carga lo guardado en localStorage sobre el estado por defecto. */
export function loadState() {
  const saved = loadJSON(STORAGE_KEY, null);
  if (!saved || typeof saved !== 'object') return;
  PERSISTED_KEYS.forEach((key) => {
    if (key in saved) state[key] = saved[key];
  });
}

export function saveState() {
  const data = Object.fromEntries(PERSISTED_KEYS.map((key) => [key, state[key]]));
  saveJSON(STORAGE_KEY, data);
}

/**
 * Lee los parámetros del enlace personalizado:
 * ?para=Nombre&gift=yellow|pink|blue&msg=Dedicatoria
 */
export function readUrlParams(search = window.location.search) {
  const params = new URLSearchParams(search);
  const para = params.get('para')?.trim();
  const gift = params.get('gift');
  const msg = params.get('msg')?.trim();
  return {
    recipient: para || null,
    gift: GIFT_PRESETS.includes(gift) ? gift : null,
    dedication: msg || null,
  };
}
