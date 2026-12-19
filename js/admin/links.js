/**
 * Funciones puras para construir enlaces y mensajes.
 * No tocan el DOM: fáciles de probar.
 */
import { FALLBACK_BASE_URL } from './constants.js';

/** URL de la página actual sin parámetros, o '' si se abrió como archivo local. */
export function currentPageBase(loc = window.location) {
  if (loc.protocol === 'file:') return '';
  // El enlace del cliente apunta a index.html en la misma carpeta que admin.html
  return loc.origin + loc.pathname.replace(/admin\.html$/, '');
}

/** Limpia la URL base: sin query ni hash. */
export function normalizeBase(base) {
  const clean = (base || '').trim() || FALLBACK_BASE_URL;
  return clean.split('?')[0].split('#')[0];
}

/** Enlace personalizado del cliente: base?para=Nombre&gift=color */
export function buildClientLink(base, name, gift) {
  const params = new URLSearchParams({
    para: (name || '').trim() || 'Cliente',
    gift,
  });
  return `${normalizeBase(base)}?${params}`;
}

/**
 * Reemplaza [Nombre] y [Enlace] en la plantilla.
 * Si la plantilla no incluye [Enlace], el enlace se agrega al final.
 */
export function buildMessage(template, name, link) {
  const clientName = (name || '').trim() || 'Cliente';
  let text = template.replace(/\[Nombre\]/gi, clientName);
  if (/\[Enlace\]/i.test(text)) return text.replace(/\[Enlace\]/gi, link);
  return `${text.trimEnd()}\n\n${link}`;
}

/** Enlace de WhatsApp con el mensaje precargado (no requiere API). */
export function whatsappUrl(phone, text) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
}

export const onlyDigits = (value) => (value || '').replace(/\D/g, '');
export const firstName = (fullName) => (fullName || '').trim().split(/\s+/)[0] || '';
