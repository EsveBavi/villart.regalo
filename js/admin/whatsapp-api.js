/**
 * Envío por WhatsApp Cloud API (Meta Graph API) con plantilla aprobada.
 * La plantilla debe tener dos variables: {{1}} nombre y {{2}} enlace.
 *
 * ⚠️ El token vive en el navegador. Para producción conviene moverlo
 *    a un backend propio y llamar a ese backend desde aquí.
 */
import { DEFAULT_API_VERSION, DEFAULT_TEMPLATE_LANG } from './constants.js';
import { firstName } from './links.js';

export function isApiReady(config) {
  return Boolean(config?.enabled && config.token && config.phoneId && config.template);
}

export async function sendTemplateMessage(config, { phone, name, link }) {
  const version = config.version || DEFAULT_API_VERSION;
  const url = `https://graph.facebook.com/${version}/${encodeURIComponent(config.phoneId)}/messages`;

  const body = {
    messaging_product: 'whatsapp',
    to: phone,
    type: 'template',
    template: {
      name: config.template,
      language: { code: config.lang || DEFAULT_TEMPLATE_LANG },
      components: [{
        type: 'body',
        parameters: [
          { type: 'text', text: firstName(name) || name },
          { type: 'text', text: link },
        ],
      }],
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error?.message || `HTTP ${response.status}`);
  }
  return data;
}
