/**
 * Constantes del panel de administración.
 */
export const HISTORY_KEY = 'villaart_admin_historial_v1';
export const CONFIG_KEY = 'villaart_admin_config_v1';

export const DEFAULT_COUNTRY_CODE = '52';
export const DEFAULT_API_VERSION = 'v23.0';
export const DEFAULT_TEMPLATE_LANG = 'es_MX';
export const FALLBACK_BASE_URL = 'https://tu-dominio.com/';

export const DEFAULT_MESSAGE = [
  '¡Hola [Nombre]! 🎄 Te enviamos este detalle navideño con mucho amor de parte de Villa Art ✨🎁',
  '',
  'Abre tu sorpresa aquí 👉 [Enlace]',
  '',
  'Gracias por elegir lo hecho a mano. ¡Felices fiestas! 💕',
  '@villaart.tejidoyarte',
].join('\n');

/** Estados de un envío, en el orden en que se recorren al tocar la etiqueta. */
export const STATUS = Object.freeze({
  PENDING: 'pendiente',
  SENT: 'enviado',
  OPENED: 'abierto',
});
export const STATUS_ORDER = [STATUS.PENDING, STATUS.SENT, STATUS.OPENED];
export const STATUS_LABEL = {
  [STATUS.PENDING]: '⏳ Pendiente',
  [STATUS.SENT]: '✅ Enviado',
  [STATUS.OPENED]: '💌 Abierto',
};

export const GIFT_EMOJI = { yellow: '💛❤️', pink: '🩷🤍', blue: '💙💚' };

export const PHONE_MIN_DIGITS = 7;
export const PHONE_MAX_DIGITS = 13;
