/**
 * Paso 3: árbol crochet interactivo (esferas, luces, regalos) e imagen para guardarlo.
 */
import { byId } from '../shared/dom.js';
import { playSparkle } from '../shared/audio.js';
import { state, saveState } from './state.js';

const BAUBLE_PALETTES = {
  red: ['#D94E5A'],
  pink: ['#F06BA8'],
  gold: ['#F4C95D'],
  blue: ['#8AB4E8'],
  multi: ['#D94E5A', '#F4C95D', '#F06BA8', '#8AB4E8', '#FFFDF9'],
};

const LIGHT_COLORS = {
  warm: ['#FFE082'],
  pink: ['#F06BA8'],
  multi: ['#FFE082', '#F06BA8', '#8AB4E8', '#98C9A3'],
};
const LIGHT_OFF_COLOR = '#E6C7D1';

/** Colores por regalo: b = caja, r = listón. */
const GIFT_PRESETS = {
  yellow: { b1: '#FFFDF9', r1: '#D94E5A', b2: '#F8BBD0', r2: '#76B087', b3: '#F4C95D', r3: '#D94E5A' },
  pink:   { b1: '#F06BA8', r1: '#FFFDF9', b2: '#FFFDF9', r2: '#F06BA8', b3: '#F8BBD0', r3: '#FFFDF9' },
  blue:   { b1: '#8AB4E8', r1: '#76B087', b2: '#98C9A3', r2: '#FFFDF9', b3: '#8AB4E8', r3: '#F4C95D' },
};

/** Imagen para guardar el árbol: ancho en px, márgenes, franjas y nombre del archivo. */
const SAVE_IMAGE = {
  width: 1080,
  sideMargin: 0.12,
  topBottomMargin: 0.08,
  stripe: 60,
  fileName: 'mi-arbol-villa-art.png',
};
const STRIPE_COLORS = ['#FCE4EC', '#F8BBD0'];
/** Recorte de la foto que se ve en pantalla (el viewBox de .tree-overlay). */
const TREE_CROP = { x: 97, y: 294, width: 1337, height: 2207 };

/** Marca como activo el botón cuyo data-[attr] coincide con value. */
function markActive(selector, attr, value, classes) {
  document.querySelectorAll(selector).forEach((btn) => {
    const active = btn.dataset[attr] === value;
    classes.forEach((c) => btn.classList.toggle(c, active));
  });
}

export function setBaubles(key, persist = true) {
  const colors = BAUBLE_PALETTES[key] || BAUBLE_PALETTES.red;
  state.baubles = key;
  document.querySelectorAll('.tree-bauble').forEach((el, i) => {
    el.setAttribute('fill', colors[i % colors.length]);
  });
  markActive('.bauble-btn', 'bauble', key, ['ring-2', 'ring-light-primary']);
  if (persist) saveState();
}

export function setLights(mode, persist = true) {
  state.lights = mode;
  const off = mode === 'off';
  const colors = LIGHT_COLORS[mode] || LIGHT_COLORS.warm;
  document.querySelectorAll('.tree-light').forEach((el, i) => {
    el.classList.toggle('is-off', off);
    el.setAttribute('opacity', off ? '0.18' : '1');
    el.setAttribute('fill', off ? LIGHT_OFF_COLOR : colors[i % colors.length]);
  });
  markActive('.light-btn', 'light', mode, ['bg-light-primary-container', 'border-light-primary']);
  if (persist) saveState();
}

export function setGifts(preset, persist = true) {
  const p = GIFT_PRESETS[preset] || GIFT_PRESETS.yellow;
  state.gifts = preset;
  [1, 2, 3].forEach((n) => {
    document.querySelectorAll(`.gift-box-${n}`).forEach((el) => el.setAttribute('fill', p[`b${n}`]));
    document.querySelectorAll(`.gift-ribbon-${n}`).forEach((el) => {
      // Los moños son <path> con trazo; los listones son <rect> con relleno
      el.setAttribute(el.tagName === 'path' ? 'stroke' : 'fill', p[`r${n}`]);
    });
  });
  markActive('.gift-btn', 'gift', preset, ['bg-light-primary-container', 'border-light-primary']);
  if (persist) saveState();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

/** Esferas, luces y regalos como imagen independiente, con los colores elegidos. */
function loadOverlayImage() {
  const svg = document.querySelector('.tree-overlay').cloneNode(true);
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', TREE_CROP.width);
  svg.setAttribute('height', TREE_CROP.height);
  const source = new XMLSerializer().serializeToString(svg);
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`);
}

/** Dibuja en un canvas la foto del árbol con su decoración, sobre el fondo rayado. */
function drawTreeCanvas(photo, overlay) {
  const scale = (SAVE_IMAGE.width * (1 - 2 * SAVE_IMAGE.sideMargin)) / TREE_CROP.width;
  const canvas = document.createElement('canvas');
  canvas.width = SAVE_IMAGE.width;
  canvas.height = Math.round(TREE_CROP.height * scale * (1 + 2 * SAVE_IMAGE.topBottomMargin));

  const ctx = canvas.getContext('2d');
  for (let x = 0, i = 0; x < canvas.width; x += SAVE_IMAGE.stripe, i++) {
    ctx.fillStyle = STRIPE_COLORS[i % 2];
    ctx.fillRect(x, 0, SAVE_IMAGE.stripe, canvas.height);
  }

  const dx = (canvas.width - TREE_CROP.width * scale) / 2;
  const dy = (canvas.height - TREE_CROP.height * scale) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(74, 53, 59, 0.3)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 16;
  ctx.drawImage(
    photo,
    TREE_CROP.x, TREE_CROP.y, TREE_CROP.width, TREE_CROP.height,
    dx, dy, TREE_CROP.width * scale, TREE_CROP.height * scale,
  );
  ctx.restore();
  ctx.drawImage(overlay, dx, dy, TREE_CROP.width * scale, TREE_CROP.height * scale);
  return canvas;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

let treeImageFile = null;

function canShareFiles() {
  return Boolean(navigator.share && treeImageFile && navigator.canShare?.({ files: [treeImageFile] }));
}

/** Abre la imagen PNG del árbol decorado, lista para guardar o compartir. */
export async function openTreeSave() {
  playSparkle();
  const status = byId('tree-save-status');
  byId('tree-save-preview').hidden = true;
  byId('tree-save-download').hidden = true;
  byId('btn-share-tree').hidden = true;
  status.hidden = false;
  status.textContent = 'Preparando tu imagen…';
  byId('tree-save-modal').hidden = false;

  try {
    const photo = document.querySelector('.tree-photo');
    const [tree, overlay] = await Promise.all([
      photo.complete && photo.naturalWidth ? photo : loadImage(photo.getAttribute('src')),
      loadOverlayImage(),
    ]);
    const blob = await new Promise((resolve) => drawTreeCanvas(tree, overlay).toBlob(resolve, 'image/png'));
    const dataUrl = await blobToDataUrl(blob);

    treeImageFile = new File([blob], SAVE_IMAGE.fileName, { type: 'image/png' });
    byId('tree-save-preview').src = dataUrl;
    byId('tree-save-download').href = dataUrl;
    status.hidden = true;
    byId('tree-save-preview').hidden = false;
    byId('tree-save-download').hidden = false;
    byId('btn-share-tree').hidden = !canShareFiles();
  } catch (error) {
    status.textContent = 'No se pudo crear la imagen. Revisa tu conexión e inténtalo otra vez.';
    console.warn('[Villa Art] No se pudo crear la imagen del árbol:', error);
  }
}

/** Comparte el PNG por WhatsApp u otra app, donde el navegador lo permite. */
export async function shareTreeImage() {
  if (!canShareFiles()) return;
  try {
    await navigator.share({ files: [treeImageFile], title: 'Mi árbol Villa Art' });
  } catch (error) {
    if (error?.name !== 'AbortError') console.warn('[Villa Art] No se pudo compartir:', error); // AbortError = canceló
  }
}

export function closeTreeSave() {
  byId('tree-save-modal').hidden = true;
  byId('tree-save-preview').removeAttribute('src'); // libera la imagen de memoria
  byId('tree-save-download').removeAttribute('href');
  treeImageFile = null;
}

/** Pinta el árbol con el estado actual sin volver a guardar. */
export function renderTree() {
  setBaubles(state.baubles, false);
  setLights(state.lights, false);
  setGifts(state.gifts, false);
}
