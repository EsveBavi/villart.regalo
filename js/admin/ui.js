/**
 * Piezas de interfaz del panel: aviso flotante, botón de envío,
 * mensajes de error y copiado al portapapeles.
 */
import { byId } from '../shared/dom.js';

const TOAST_MS = 2600;
let toastTimer = null;

export function showToast(text) {
  const toast = byId('adm-toast');
  toast.textContent = text;
  toast.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.opacity = '0'; }, TOAST_MS);
}

export function showFormError(message = '') {
  const el = byId('adm-form-error');
  el.textContent = message;
  el.hidden = !message;
}

const SEND_STATES = {
  idle:    { disabled: false, ok: false, icon: '🚀', label: 'Enviar Regalo por WhatsApp' },
  loading: { disabled: true,  ok: false, icon: '<span class="adm-spin">🎀</span>', label: 'Enviando regalo…' },
  ok:      { disabled: true,  ok: true,  icon: '<span class="adm-pop">✅</span>', label: '¡Regalo enviado!' },
};

/** Cambia el botón principal entre 'idle', 'loading' y 'ok'. */
export function setSendButton(stateName) {
  const s = SEND_STATES[stateName] || SEND_STATES.idle;
  const btn = byId('adm-send');
  btn.disabled = s.disabled;
  btn.classList.toggle('adm-send-ok', s.ok);
  byId('adm-send-icon').innerHTML = s.icon;
  byId('adm-send-label').textContent = s.label;
}

/** Copia texto; usa un respaldo si el navegador no permite clipboard API. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* sin soporte */ }
    ta.remove();
    return ok;
  }
}
