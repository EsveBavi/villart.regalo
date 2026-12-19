/**
 * Historial de envíos: datos (localStorage), estadísticas, render y CSV.
 */
import { byId, escapeHtml } from '../shared/dom.js';
import { loadJSON, saveJSON } from '../shared/storage.js';
import { HISTORY_KEY, STATUS, STATUS_ORDER, STATUS_LABEL, GIFT_EMOJI } from './constants.js';

let entries = loadJSON(HISTORY_KEY, []);

const persist = () => saveJSON(HISTORY_KEY, entries);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- Datos ---------- */

export const getEntry = (id) => entries.find((e) => e.id === id);

export function addEntry(data) {
  const entry = { id: newId(), date: new Date().toISOString(), ...data };
  entries.unshift(entry);
  persist();
  return entry;
}

export function updateEntry(id, changes) {
  const entry = getEntry(id);
  if (!entry) return null;
  Object.assign(entry, changes);
  persist();
  return entry;
}

export function removeEntry(id) {
  entries = entries.filter((e) => e.id !== id);
  persist();
}

export function nextStatus(current) {
  return STATUS_ORDER[(STATUS_ORDER.indexOf(current) + 1) % STATUS_ORDER.length];
}

export function getStats() {
  const pending = entries.filter((e) => e.status === STATUS.PENDING).length;
  return { total: entries.length, sent: entries.length - pending, pending };
}

/* ---------- Vista ---------- */

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('es-MX', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function iconButton(action, id, icon, label, extra = '') {
  return `<button type="button" class="adm-mini ${extra}" title="${label}" aria-label="${label}"
    data-action="${action}" data-arg="${id}"><span class="material-symbols-outlined">${icon}</span></button>`;
}

function entryTemplate(e) {
  const meta = [`+${e.phone}`, formatDate(e.date), e.via].filter(Boolean).map(escapeHtml).join(' · ');
  return `
    <article class="rounded-lg border-2 border-dashed border-light-outline-variant bg-light-surface-container-low p-gutter-sm sm:p-gutter-md flex flex-col gap-1.5">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="font-headline text-label-lg truncate">${escapeHtml(e.name)} <span class="text-label-sm">${GIFT_EMOJI[e.gift] || ''}</span></p>
          <p class="font-body text-label-sm text-light-on-surface-variant">${meta}</p>
        </div>
        <button type="button" data-action="cycle-status" data-arg="${e.id}" title="Cambiar estado"
          class="adm-badge ${e.status} shrink-0">${STATUS_LABEL[e.status] || escapeHtml(e.status)}</button>
      </div>
      <a href="${escapeHtml(e.link)}" target="_blank" rel="noopener" class="font-mono text-[11px] text-light-primary break-all hover:underline">${escapeHtml(e.link)}</a>
      <div class="flex gap-1.5 pt-0.5">
        ${iconButton('resend-entry', e.id, 'send', 'Enviar / reenviar por WhatsApp')}
        ${iconButton('copy-entry', e.id, 'content_copy', 'Copiar enlace')}
        ${iconButton('edit-entry', e.id, 'edit', 'Cargar en el formulario')}
        ${iconButton('delete-entry', e.id, 'delete', 'Eliminar', 'ml-auto')}
      </div>
    </article>`;
}

const EMPTY_STATE = `
  <div class="text-center py-gutter-lg font-body text-body-md text-light-on-surface-variant">
    🧶 Aún no hay envíos.<br>Prepara el primero con el formulario.
  </div>`;

export function renderHistory() {
  const { total, sent, pending } = getStats();
  byId('stat-total').textContent = total;
  byId('stat-sent').textContent = sent;
  byId('stat-pending').textContent = pending;
  byId('adm-history').innerHTML = entries.length ? entries.map(entryTemplate).join('') : EMPTY_STATE;
}

/* ---------- Exportación ---------- */

export function exportCsv() {
  if (!entries.length) return false;
  const quote = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Nombre', 'WhatsApp', 'Regalo', 'Estado', 'Vía', 'Fecha', 'Enlace'],
    ...entries.map((e) => [e.name, `+${e.phone}`, e.gift, e.status, e.via, e.date, e.link]),
  ];
  const csv = '\ufeff' + rows.map((r) => r.map(quote).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'villa-art-envios.csv' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
