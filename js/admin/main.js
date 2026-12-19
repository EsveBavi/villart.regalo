/**
 * Punto de entrada del panel de administración (admin.html).
 * Formulario → enlace + mensaje → envío (Cloud API o WhatsApp) → historial.
 */
import { bindActions, byId } from '../shared/dom.js';
import { loadJSON, saveJSON } from '../shared/storage.js';
import { playChime } from '../shared/audio.js';
import { launchConfetti } from '../shared/confetti.js';
import {
  CONFIG_KEY, DEFAULT_MESSAGE, DEFAULT_API_VERSION, DEFAULT_TEMPLATE_LANG,
  DEFAULT_COUNTRY_CODE, STATUS, PHONE_MIN_DIGITS, PHONE_MAX_DIGITS,
} from './constants.js';
import { currentPageBase, buildClientLink, buildMessage, whatsappUrl, onlyDigits } from './links.js';
import { isApiReady, sendTemplateMessage } from './whatsapp-api.js';
import {
  addEntry, updateEntry, removeEntry, getEntry, nextStatus, renderHistory, exportCsv,
} from './history.js';
import { showToast, showFormError, setSendButton, copyText } from './ui.js';

const SEND_FEEDBACK_MS = 700;
const RESET_AFTER_SEND_MS = 2000;

let config = loadJSON(CONFIG_KEY, {});
let selectedGift = 'yellow';

const saveConfig = () => saveJSON(CONFIG_KEY, config);

/* ---------- Lectura del formulario ---------- */

function readForm() {
  const name = byId('adm-name').value.trim();
  const cc = byId('adm-cc').value;
  const local = onlyDigits(byId('adm-phone').value);
  const link = buildClientLink(byId('adm-base').value, name, selectedGift);
  const message = buildMessage(byId('adm-msg').value || DEFAULT_MESSAGE, name, link);
  return { name, cc, local, phone: cc + local, gift: selectedGift, link, message };
}

function validateForm({ name, local }) {
  showFormError('');
  byId('adm-name').classList.toggle('is-invalid', !name);
  const phoneOk = local.length >= PHONE_MIN_DIGITS && local.length <= PHONE_MAX_DIGITS;
  byId('adm-phone').classList.toggle('is-invalid', Boolean(name) && !phoneOk);

  if (!name) {
    showFormError('Falta el nombre del cliente.');
    byId('adm-name').focus();
    return false;
  }
  if (!phoneOk) {
    showFormError('Revisa el número de WhatsApp (solo dígitos, sin código de país).');
    byId('adm-phone').focus();
    return false;
  }
  return true;
}

/* ---------- Vista previa ---------- */

function refreshPreview() {
  const { link, message } = readForm();
  byId('adm-link').value = link;
  byId('adm-preview').textContent = message;
  byId('adm-preview-link').href = link;
  byId('adm-base-warn').hidden = !(location.protocol === 'file:' && !byId('adm-base').value.trim());
  document.querySelectorAll('.adm-gift').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.arg === selectedGift);
  });
}

function clearForm() {
  byId('adm-name').value = '';
  byId('adm-phone').value = '';
  refreshPreview();
}

/* ---------- Envío ---------- */

async function send() {
  const form = readForm();
  if (!validateForm(form)) return;

  const useApi = isApiReady(config);
  const waLink = whatsappUrl(form.phone, form.message);
  // Abrir la pestaña dentro del clic para que el navegador no la bloquee
  const popup = useApi ? null : window.open(waLink, '_blank', 'noopener');

  setSendButton('loading');
  playChime();
  try {
    if (useApi) {
      await sendTemplateMessage(config, form);
    } else {
      await new Promise((r) => setTimeout(r, SEND_FEEDBACK_MS));
      if (!popup) location.href = waLink;
    }
    addEntry({ ...form, status: STATUS.SENT, via: useApi ? 'API' : 'WhatsApp' });
    renderHistory();
    setSendButton('ok');
    launchConfetti();
    showToast(useApi ? '¡Enviado con la API de WhatsApp! 🎉' : 'WhatsApp abierto con tu mensaje listo 💌');
    setTimeout(() => { setSendButton('idle'); clearForm(); }, RESET_AFTER_SEND_MS);
  } catch (err) {
    setSendButton('idle');
    addEntry({ ...form, status: STATUS.PENDING, via: 'API falló' });
    renderHistory();
    showFormError(`La API respondió: ${err.message}. Te abrimos WhatsApp normal para no perder el envío.`);
    window.open(waLink, '_blank', 'noopener');
  }
}

function savePending() {
  const form = readForm();
  if (!validateForm(form)) return;
  addEntry({ ...form, status: STATUS.PENDING, via: '' });
  renderHistory();
  showToast('Guardado como pendiente ⏳');
  clearForm();
}

async function copyLink() {
  if (!byId('adm-name').value.trim()) {
    showFormError('Escribe el nombre del cliente para generar su enlace.');
    return;
  }
  const ok = await copyText(byId('adm-link').value);
  const label = byId('adm-copy-label');
  label.textContent = ok ? '¡Copiado! ✓' : 'No se pudo copiar';
  showToast(ok ? 'Enlace copiado, listo para pegar 💕' : 'Copia el enlace manualmente');
  setTimeout(() => { label.textContent = 'Copiar enlace'; }, 1800);
}

/* ---------- Acciones del historial ---------- */

function resendEntry(id) {
  const entry = getEntry(id);
  if (!entry) return;
  window.open(whatsappUrl(entry.phone, entry.message), '_blank', 'noopener');
  if (entry.status === STATUS.PENDING) updateEntry(id, { status: STATUS.SENT, via: 'WhatsApp' });
  renderHistory();
}

async function copyEntry(id) {
  const entry = getEntry(id);
  if (entry) showToast((await copyText(entry.link)) ? 'Enlace copiado 💕' : 'No se pudo copiar');
}

function editEntry(id) {
  const entry = getEntry(id);
  if (!entry) return;
  byId('adm-name').value = entry.name;
  byId('adm-cc').value = entry.cc || DEFAULT_COUNTRY_CODE;
  byId('adm-phone').value = entry.local || '';
  selectedGift = entry.gift || 'yellow';
  refreshPreview();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteEntry(id) {
  const entry = getEntry(id);
  if (entry && confirm(`¿Eliminar el envío de ${entry.name} del historial?`)) {
    removeEntry(id);
    renderHistory();
  }
}

function cycleStatus(id) {
  const entry = getEntry(id);
  if (entry) updateEntry(id, { status: nextStatus(entry.status) });
  renderHistory();
}

/* ---------- Configuración de la API ---------- */

const API_FIELDS = {
  token: 'api-token',
  phoneId: 'api-phone-id',
  version: 'api-version',
  template: 'api-template',
  lang: 'api-lang',
};
const API_DEFAULTS = { version: DEFAULT_API_VERSION, lang: DEFAULT_TEMPLATE_LANG };

function fillApiForm() {
  byId('api-enabled').checked = Boolean(config.enabled);
  Object.entries(API_FIELDS).forEach(([key, id]) => {
    byId(id).value = config[key] || API_DEFAULTS[key] || '';
  });
}

function saveApiConfig() {
  config.enabled = byId('api-enabled').checked;
  Object.entries(API_FIELDS).forEach(([key, id]) => {
    config[key] = byId(id).value.trim() || API_DEFAULTS[key] || '';
  });
  saveConfig();
  updateConnectionStatus();
  showToast(config.enabled && !isApiReady(config)
    ? 'Faltan datos: token, ID de teléfono y plantilla'
    : 'Configuración guardada ⚙️');
}

function updateConnectionStatus() {
  const online = navigator.onLine;
  const api = isApiReady(config);
  byId('adm-conn-text').textContent = !online ? 'Sin conexión' : api ? 'En línea · Cloud API' : 'En línea · modo enlace';
  byId('adm-conn-dot').style.background = !online ? '#BA1A1A' : api ? '#316946' : '#F4C95D';
}

/* ---------- Arranque ---------- */

const actions = {
  'set-gift': (gift) => { selectedGift = gift; refreshPreview(); },
  'reset-message': () => { byId('adm-msg').value = DEFAULT_MESSAGE; config.message = DEFAULT_MESSAGE; saveConfig(); refreshPreview(); },
  'copy-link': copyLink,
  'save-api': saveApiConfig,
  send,
  'save-pending': savePending,
  'export-csv': () => { if (!exportCsv()) showToast('No hay envíos para exportar'); },
  'cycle-status': cycleStatus,
  'resend-entry': resendEntry,
  'copy-entry': copyEntry,
  'edit-entry': editEntry,
  'delete-entry': deleteEntry,
};

function bindInputs() {
  ['adm-name', 'adm-phone'].forEach((id) => {
    byId(id).addEventListener('input', () => {
      byId(id).classList.remove('is-invalid');
      showFormError('');
      refreshPreview();
    });
  });
  byId('adm-msg').addEventListener('input', (e) => { config.message = e.target.value; saveConfig(); refreshPreview(); });
  byId('adm-base').addEventListener('input', (e) => { config.base = e.target.value.trim(); saveConfig(); refreshPreview(); });
  byId('adm-cc').addEventListener('change', (e) => { config.cc = e.target.value; saveConfig(); });
  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
}

function init() {
  byId('adm-msg').value = config.message || DEFAULT_MESSAGE;
  byId('adm-base').value = config.base || currentPageBase();
  byId('adm-cc').value = config.cc || DEFAULT_COUNTRY_CODE;
  fillApiForm();
  updateConnectionStatus();
  bindInputs();
  bindActions(document.body, actions);
  refreshPreview();
  renderHistory();
}

init();
