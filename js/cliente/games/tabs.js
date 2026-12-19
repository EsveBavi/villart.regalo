/**
 * Pestañas del centro de juegos (Amigo Secreto / Impostor).
 */
import { byId } from '../../shared/dom.js';

const TAB_BASE = 'flex items-center justify-center gap-gutter-xs py-2.5 px-gutter-md rounded-full font-label text-label-lg';
const TAB_ACTIVE = `${TAB_BASE} bg-light-surface text-light-on-surface shadow-sm`;
const TAB_INACTIVE = `${TAB_BASE} text-light-on-surface-variant hover:text-light-on-surface`;
const TABS = ['intercambio', 'impostor'];

export function switchGameTab(active) {
  TABS.forEach((name) => {
    const isActive = name === active;
    const tab = byId(`tab-${name}`);
    byId(`panel-${name}`).hidden = !isActive;
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    tab.className = isActive ? TAB_ACTIVE : TAB_INACTIVE;
  });
}
