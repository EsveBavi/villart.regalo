/**
 * Navegación entre los 4 pasos de la experiencia:
 * 1 Sobre → 2 Tarjeta 3D → 3 Árbol → 4 Juegos
 */
import { byId } from '../shared/dom.js';
import { state } from './state.js';

const STEPS = [1, 2, 3, 4];

export function goToStep(step) {
  const target = Number(step) || 1;
  state.step = target;
  STEPS.forEach((n) => { byId(`step-${n}`).hidden = n !== target; });

  // Accesos rápidos del encabezado: visibles desde el árbol en adelante
  byId('btn-step-tree').classList.toggle('hidden', target < 3);
  byId('btn-step-games').classList.toggle('hidden', target < 3);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
