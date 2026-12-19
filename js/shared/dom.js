/**
 * Utilidades de DOM compartidas.
 */

/** Atajo para document.getElementById. */
export const byId = (id) => document.getElementById(id);

/** Escapa texto para insertarlo de forma segura dentro de HTML. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** Elemento aleatorio de un arreglo. */
export const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

/** Mezcla un arreglo (Fisher–Yates) y devuelve una copia. */
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Delegación de eventos: cualquier elemento con data-action="nombre"
 * ejecuta handlers[nombre](data-arg, elemento, evento) al hacer clic.
 * Así el HTML no necesita atributos onclick.
 */
export function bindActions(root, handlers) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    const handler = handlers[el.dataset.action];
    if (handler) handler(el.dataset.arg, el, event);
    else console.warn(`[Villa Art] Acción sin handler: ${el.dataset.action}`);
  });
}
