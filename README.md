# Villa Art · Regalo navideño 🎄

Experiencia navideña interactiva para clientes de **Villa Art** (@villaart.tejidoyarte) y un panel para enviar enlaces personalizados por WhatsApp.

Es un sitio estático: HTML, CSS y JavaScript sin dependencias ni proceso de compilación.

## Estructura

```
villa-art-navidad/
├── index.html                  # Experiencia del cliente (sobre → tarjeta → árbol → juegos)
├── admin.html                  # Panel de envío por WhatsApp
├── img/                        # Imágenes: carta (frente y reverso), logo y árbol tejido
├── css/
│   ├── base.css                # Compartido: fondo rayado, botones, sombras, confeti
│   ├── cliente.css             # Sobre, tarjeta 3D, luces del árbol, nieve
│   └── admin.css               # Formulario, historial, vista previa
└── js/
    ├── tailwind.config.js      # Tokens de marca (colores, tipografía, espaciados)
    ├── shared/                 # Utilidades usadas por ambas páginas
    │   ├── dom.js              # byId, escapeHtml, shuffle, bindActions (data-action)
    │   ├── storage.js          # localStorage seguro (loadJSON / saveJSON)
    │   ├── audio.js            # Sonidos con Web Audio API
    │   └── confetti.js         # Lluvia de confeti
    ├── cliente/
    │   ├── main.js             # Punto de entrada de index.html
    │   ├── state.js            # Estado, persistencia y lectura de ?para=&gift=&msg=
    │   ├── navigation.js       # Cambio entre pasos 1–4
    │   ├── envelope-card.js    # Sobre animado y tarjeta 3D (imágenes de la carta)
    │   ├── tree.js             # Esferas, luces, regalos e imagen PNG del árbol
    │   └── games/
    │       ├── tabs.js         # Pestañas de juegos
    │       ├── exchange.js     # Amigo secreto
    │       └── impostor.js     # Adivina el impostor (palabra y pista para el impostor)
    └── admin/
        ├── main.js             # Punto de entrada de admin.html
        ├── constants.js        # Claves, textos por defecto y estados
        ├── links.js            # Funciones puras: enlace, mensaje y URL de WhatsApp
        ├── whatsapp-api.js     # Envío con WhatsApp Cloud API
        ├── history.js          # Historial: datos, estadísticas, render y CSV
        └── ui.js               # Aviso flotante, botón de envío y copiar
```

## Convenciones

- **Sin `onclick` en el HTML.** Los botones llevan `data-action="nombre"` (y opcionalmente `data-arg`). Cada `main.js` registra un mapa `acción → función` con `bindActions()`.
- **Módulos ES** (`import` / `export`): cada archivo tiene una sola responsabilidad.
- **Datos separados de la vista.** `links.js` y la parte de datos de `history.js` no tocan el DOM.
- **Constantes con nombre** en lugar de números o textos sueltos.
- Estilos de marca en `tailwind.config.js`; CSS propio solo para lo que Tailwind no cubre (3D, animaciones).

## Cómo abrirlo en Visual Studio Code

Los módulos ES **no funcionan con doble clic** (`file://`), así que se necesita un servidor local:

1. Instala la extensión **Live Server** (Ritwick Dey).
2. Abre la carpeta `villa-art-navidad` en VS Code.
3. Clic derecho en `index.html` → **Open with Live Server**.
4. Cliente: `http://127.0.0.1:5500/index.html?para=Sofía&gift=pink`
5. Panel: `http://127.0.0.1:5500/admin.html`

Otra opción desde la terminal: `npx serve .` o `python -m http.server`.

## Parámetros del enlace del cliente

| Parámetro | Valores | Ejemplo |
|---|---|---|
| `para` | Nombre del cliente | `para=Sofía` |
| `gift` | `yellow`, `pink` o `blue` | `gift=pink` |
| `msg` | Dedicatoria de la tarjeta (opcional) | `msg=¡Felices fiestas!` |

`index.html?view=admin` redirige a `admin.html` para no romper enlaces anteriores.

## WhatsApp

- **Sin configurar nada:** el botón abre `api.whatsapp.com/send` con el número y el mensaje ya escritos.
- **Con Cloud API:** en el panel, abre "Configuración de WhatsApp Cloud API" y llena el token, el ID del número y el nombre de una plantilla aprobada por Meta. La plantilla necesita dos variables: `{{1}}` para el nombre y `{{2}}` para el enlace. Si la API falla, se abre WhatsApp normal.
- ⚠️ El token queda guardado en el navegador. Usa el panel solo en tu equipo. Para producción, mueve el envío a un backend.

## Publicación

Sube la carpeta completa a cualquier hosting estático (Netlify, Vercel, GitHub Pages, etc.). Después, en el panel, escribe tu dominio en el campo "Dirección" para que los enlaces apunten ahí.

## Datos guardados (localStorage)

| Clave | Contenido |
|---|---|
| `villaart_navidad_v1` | Árbol personalizado y participantes del cliente |
| `villaart_admin_historial_v1` | Historial de envíos |
| `villaart_admin_config_v1` | Mensaje, dominio, código de país y configuración de la API |
