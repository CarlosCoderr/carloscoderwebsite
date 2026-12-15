# carloscoder.com

Sitio estático (HTML + CSS + JS, sin build). Cada proyecto es una carpeta; todos comparten el mismo sistema de diseño.

```
carloscoder.com/
├── index.html              ← portada: lista de proyectos
├── assets/                 ← COMPARTIDO por todos los proyectos
│   ├── css/
│   │   ├── main.css        ← entrada única (importa lo de abajo en capas)
│   │   ├── tokens.css      ← colores, tipografía, espacios, radios (cambiar marca aquí)
│   │   ├── base.css        ← reset y tipografía
│   │   ├── components.css  ← .btn .card .chk .tab .faq .badge …
│   │   ├── layout.css      ← .container .section .grid .site-header .site-footer
│   │   └── deck.css        ← presentaciones 16:9 (solo si la página es un deck)
│   ├── js/
│   │   ├── core.js         ← WhatsApp (data-wa) y tabs
│   │   └── deck.js         ← motor de presentaciones
│   └── img/                ← logo y fotos de marca
├── _plantilla/index.html   ← copia esta carpeta para crear un proyecto nuevo
└── presentacion de venta/               ← un proyecto = una carpeta
    ├── index.html
    ├── brochure.css        ← solo lo exclusivo del proyecto (dentro de @layer page)
    └── brochure.js
```

## Crear un proyecto nuevo
1. Copia `_plantilla/` y renómbrala (`mi-proyecto/`). Se publica en `carloscoder.com/mi-proyecto/`.
2. Edita `index.html`. Si necesitas estilos propios, crea `mi-proyecto.css` envuelto en `@layer page { … }`.
3. Añade la tarjeta en `index.html` de la raíz.

## Reglas
- **Colores, fuentes y espacios solo vía variables** de `tokens.css` (`var(--sage)`, `var(--radius-m)`…). Nunca valores sueltos.
- Si algo se usa en 2 proyectos, se sube a `components.css`; si es de uno solo, se queda en su carpeta.
- Rutas **relativas** (`../assets/...`), así funciona igual con doble clic en local y en el dominio.
- Capas CSS: `tokens < base < components < layout < deck < page`. Lo del proyecto siempre gana.
- WhatsApp: `<a data-wa>`; el mensaje va en `<body data-wa-message="…">` o en el propio enlace. Número en `core.js`.
- Un proyecto con presentación horizontal usa `<body class="deck">` + `deck.css` + `deck.js` (ver `presentacion de venta/`).

## Lead magnets y captura de datos (`/calificador/`, `/mensajes-whatsapp/` y `/test-de-fugas/`)
> **Estado:** `/calificador/` y `/mensajes-whatsapp/` están descartados por ahora (para más adelante): siguen en la carpeta pero **no están enlazados** desde la portada. Solo `/test-de-fugas/` y la calculadora están activos.

La captura compartida vive en `assets/js/lead.js` (JS) y `assets/css/captura.css` (la brecha + caja de WhatsApp). Cada página llama `CC.lead.send(evento, recurso, extra)`; la columna `recurso` de la hoja dice de cuál viene.
Las páginas mandan eventos (`resultado` o `uso`, `lead`, `escalo`) a `/api/lead` (función de Vercel en `api/lead.js`): `resultado`, `lead` (WhatsApp) y `escalo` (escribió a Carlos). Todos llevan el mismo `session_id`.
`api/lead.js` los reenvía a la hoja de cálculo y al webhook. Variables de entorno en Vercel (Settings → Environment Variables):

| Variable | Qué es |
|---|---|
| `SHEETS_URL` | URL `/exec` de la web app de Apps Script (`_integraciones/google-sheets.gs`) |
| `SHEETS_SECRET` | La misma clave que `SECRET` en las propiedades del script |
| `WEBHOOK_URL` | URL del webhook de la Coder App / CRM (opcional hasta que exista) |
| `WEBHOOK_SECRET` | Se envía en el header `x-cc-secret` (opcional) |

Si una variable falta, ese destino se omite. En local (doble clic) la página funciona, pero no envía datos.
