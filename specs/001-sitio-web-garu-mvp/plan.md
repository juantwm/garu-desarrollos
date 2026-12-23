# Plan Técnico — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

Plan de implementación para `specs/001-sitio-web-garu-mvp/spec.md`, alineado con `docs/constitucion.md`, `docs/README.md`, `DESIGN.md` y `AGENTS.md`.
Stack acotado: **React + TypeScript (strict) + Vite + Tailwind CSS**, desplegado en **Cloudflare Pages + Cloudflare Workers (Pages Functions)** con **Google Sheets** privado como registro de contactos.

---

## 1. Arquitectura y estructura de módulos

### 1.1 Vista general de arquitectura
- **Frontend estático (Cloudflare Pages):** SPA construida con Vite + React + TypeScript en modo estricto. Toda la información comercial, loteos (~60 parcelas), enlaces de WhatsApp, referencias de videos de Drive y textos legales vive en `src/data/`, totalmente desacoplada del JSX.
- **Backend serverless (Cloudflare Pages Functions — runtime Cloudflare Workers):** Endpoint único `POST /api/contactos` ejecutado en el mismo dominio que el frontend. Valida, filtra spam, aplica rate-limit por origen, neutraliza inyección de fórmulas y escribe una fila nueva en la hoja privada de Google Sheets mediante REST API v4 + Service Account (JWT firmado con Web Crypto API).
- **Aislamiento de credenciales:** Las claves de Google Sheets viven exclusivamente como *Secrets* en Cloudflare. El bundle del navegador nunca contiene credenciales ni lógica directa de Google Sheets.

### 1.2 Árbol completo de carpetas y archivos

```text
garu-desarrollos/
├── DESIGN.md
├── AGENTS.md
├── index.html                           # Carga de fuentes / metadatos SEO básicos y contenedor #root
├── package.json
├── tsconfig.json                        # Strict mode (strict: true, noUncheckedIndexedAccess: true)
├── tsconfig.worker.json                 # Tipado estricto para Cloudflare Workers
├── vite.config.ts                       # Vite + React + Tailwind CSS
├── wrangler.toml                        # Configuración de Cloudflare Pages Functions y bindings (KV)
├── .env.example                         # Plantilla sin secretos para desarrollo local
├── docs/
│   ├── README.md
│   └── constitucion.md
├── specs/
│   └── 001-sitio-web-garu-mvp/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md                     # (Siguiente fase SDD)
├── public/
│   ├── favicon.svg                      # Monograma tipográfico g/r
│   └── images/                          # Activos fotográficos definitivos (Hito B)
├── functions/                           # Backend serverless (Cloudflare Workers via Pages Functions)
│   ├── api/
│   │   └── contactos.ts                 # Handler HTTP POST /api/contactos + CORS preflight
│   └── lib/
│       ├── types.ts                     # Tipos Env, payload entrante, respuestas de API
│       ├── validate.ts                  # Trimming y validación estricta compartida con reglas RF-7
│       ├── sanitize.ts                  # Escape anti-inyección de fórmulas (=, +, -, @)
│       ├── rateLimit.ts                 # Control de máx. 5 envíos / 10 min en KV (IP hasheada SHA-256)
│       └── googleSheets.ts              # Firma JWT RS256 (Web Crypto) + append RAW a Google Sheets API v4
└── src/
    ├── main.tsx                         # Punto de entrada React + Router
    ├── App.tsx                          # Definición de rutas SPA y manejo de scroll a #contacto
    ├── styles/
    │   └── theme.css                    # Tokens obligatorios de DESIGN.md (@theme Tailwind, focus-visible, reduced-motion)
    ├── types/
    │   ├── project.ts                   # Tipos de desarrollos, parcelas, geometría SVG y videos
    │   ├── contact.ts                   # Contrato de formulario, payload y respuestas /api/contactos
    │   └── site.ts                      # Tipos de WhatsApp, aviso legal Ley 25.326 y copy institucional
    ├── data/
    │   ├── siteCopy.ts                  # Textos institucionales (Historia, Misión, Visión, pasos, 404, footer)
    │   ├── whatsapp.ts                  # Configuración de número y plantillas de mensajes contextuales
    │   ├── privacyPolicy.ts             # Aviso legal Ley 25.326 con versión (resumen + texto completo)
    │   └── projects/
    │       ├── index.ts                 # Registro tipado de ambos desarrollos y helpers de lookup
    │       ├── vista-alta-i.json        # Datos y parcelas de Vista Alta I (Villa Bastías)
    │       └── vista-alta-el-peral.json # Datos y parcelas de Vista Alta El Peral (El Peral)
    ├── lib/
    │   ├── lots.ts                      # Ordenamiento ascendente y preselección inicial de parcelas
    │   ├── whatsappUrl.ts               # Construcción pura de URLs wa.me según contexto
    │   ├── contactValidation.ts         # Validación/trimming cliente sincronizada con el Worker
    │   └── contactClient.ts             # Cliente fetch hacia POST /api/contactos con timeout 12 s y chequeo offline
    ├── components/
    │   ├── ui/                          # Primitivos editoriales congelados (0px radius, tokens DESIGN.md)
    │   │   ├── Button.tsx
    │   │   ├── Eyebrow.tsx
    │   │   ├── StatusPill.tsx           # Única excepción rounded-full (Disponible / No disponible)
    │   │   ├── MediaPlaceholder.tsx     # Marcador visual inerte para Hito A (no clickeable)
    │   │   └── Modal.tsx                # Modal accesible base (focus trap, scroll lock, Escape, foco de retorno)
    │   └── layout/
    │       ├── SiteLayout.tsx           # Enlace "Saltar al contenido", Header, <main>, Footer
    │       ├── Header.tsx               # Monograma g/r + navegación desktop y menú móvil autocerrable
    │       └── Footer.tsx               # Footer #25352c + enlace WhatsApp general + trigger modal privacidad
    ├── features/
    │   ├── lot-map/                     # Módulo autocontenido del plano interactivo
    │   │   ├── LotMapSection.tsx        # Orquestador de estado selectedLotId + leyenda binaria
    │   │   ├── LotMapSvg.tsx            # Plano SVG responsivo con hover/selección y teclado
    │   │   ├── LotAuxiliarySelect.tsx   # Selector auxiliar sincronizado para pantallas angostas (360px) y teclado
    │   │   └── LotDetailPanel.tsx       # Panel lateral aria-live con ficha y botón WhatsApp contextual
    │   ├── video-modal/                 # Módulo autocontenido de galería y videos bajo demanda
    │   │   ├── MediaGallerySection.tsx  # Miniaturas ligeras o placeholder inerte (Hito A)
    │   │   └── DriveVideoModal.tsx      # Montaje lazy de iframe Drive, estado carga, timeout 8 s y fallback
    │   └── contact-form/                # Módulo autocontenido del formulario y privacidad
    │       ├── ContactSection.tsx       # Sección #contacto en Inicio
    │       ├── ContactForm.tsx          # Campos editoriales, honeypot oculto, timeout 12 s, error + Reintentar/WhatsApp
    │       └── PrivacyModal.tsx         # Modal accesible con texto completo Ley 25.326 sin perder datos del form
    ├── pages/
    │   ├── HomePage.tsx                 # Hero, Historia/Misión/Visión, tarjetas de desarrollos, proceso, ContactSection
    │   ├── ProjectPage.tsx              # Vista parametrizada (Vista Alta I / Vista Alta El Peral) + banda cierre
    │   └── NotFoundPage.tsx             # Vista sobria 404 con regreso a Inicio
    └── __tests__/
        ├── unit/
        │   ├── lots.test.ts
        │   ├── whatsappUrl.test.ts
        │   ├── contactValidation.test.ts
        │   └── sanitize.test.ts
        ├── components/
        │   ├── LotMapSection.test.tsx
        │   ├── DriveVideoModal.test.tsx
        │   └── ContactForm.test.tsx
        └── worker/
            └── contactos.test.ts
```

### 1.3 Aislamiento modular para trabajo en paralelo (2 desarrolladores)
Para evitar conflictos de merge, el trabajo se organiza tras un **bloque fundacional breve** (setup Vite/Tailwind, `src/styles/theme.css`, `src/types/*`, `src/components/ui/*` y `SiteLayout`):

| Carril | Responsabilidad exclusiva | Carpetas asignadas | Frontera de integración |
| :--- | :--- | :--- | :--- |
| **Dev A** | Vistas de proyectos, plano SVG interactivo, selector auxiliar móvil y modal de videos de Drive | `src/features/lot-map/`, `src/features/video-modal/`, `src/pages/ProjectPage.tsx`, `src/data/projects/`, `src/lib/lots.ts` | Consume `src/types/project.ts`, `src/components/ui/*` y `src/lib/whatsappUrl.ts` |
| **Dev B** | Vista Inicio, formulario de contacto, modal de privacidad, vista 404 y Worker `/api/contactos` | `src/pages/HomePage.tsx`, `src/pages/NotFoundPage.tsx`, `src/features/contact-form/`, `src/data/siteCopy.ts`, `src/data/privacyPolicy.ts`, `src/lib/contact*.ts`, `functions/` | Consume `src/types/contact.ts`, `src/types/site.ts` y `src/components/ui/*` |

- Ningún módulo define CSS global fuera de `src/styles/theme.css`.
- La comunicación entre módulos ocurre únicamente mediante tipos en `src/types/` y funciones puras en `src/lib/`.

---

## 2. Modelo de datos tipado y ejemplos JSON

### 2.1 Interfaces y tipos TypeScript (modo estricto)

```ts
// src/types/project.ts
export type ProjectSlug = 'vista-alta-i' | 'vista-alta-el-peral';

/** Estados estrictamente binarios (regla inquebrantable de negocio) */
export type LotStatus = 'DISPONIBLE' | 'NO_DISPONIBLE';

/** Precio literal fijo: impide compilar valores numéricos por error */
export type FixedPriceLabel = 'A consultar';

export type MediaAssetStatus = 'ready' | 'pending';

export interface MediaPhoto {
  readonly id: string;
  readonly status: MediaAssetStatus;
  readonly alt: string;
  readonly src?: string;
  readonly placeholderLabel: string;
}

export interface ProjectVideo {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: MediaAssetStatus;
  readonly driveFileId?: string;
  readonly thumbnailSrc?: string;
  readonly placeholderLabel: string;
}

export type LotSvgGeometry =
  | { readonly kind: 'polygon'; readonly points: string }
  | { readonly kind: 'path'; readonly d: string };

export interface LotParcel {
  readonly id: string;                // Ej. "VA1-04"
  readonly order: number;             // Clave numérica ascendente para preselección RF-4.3
  readonly label: string;             // Ej. "Lote 04" o "Manzana A — Lote 04"
  readonly surfaceLabel: string;      // Ej. "350 m²" o "Por confirmar"
  readonly status: LotStatus;
  readonly price: FixedPriceLabel;    // Siempre "A consultar"
  readonly geometry: LotSvgGeometry;
  readonly labelPoint: { readonly x: number; readonly y: number };
}

export interface ProjectData {
  readonly id: ProjectSlug;
  readonly name: string;
  readonly location: string;          // Ej. "Villa Bastías, Tupungato, Mendoza"
  readonly eyebrow: string;
  readonly headline: string;
  readonly headlineEmphasis: string;
  readonly summary: string;
  readonly highlights: ReadonlyArray<{ readonly label: string; readonly value: string }>;
  readonly heroPhoto: MediaPhoto;
  readonly mapConfig: {
    readonly viewBox: string;         // Ej. "0 0 1000 640"
    readonly ariaLabel: string;
    readonly backgroundPhoto: MediaPhoto;
  };
  readonly lots: ReadonlyArray<LotParcel>;
  readonly galleryPhotos: ReadonlyArray<MediaPhoto>;
  readonly videos: ReadonlyArray<ProjectVideo>;
  readonly closingBand: {
    readonly eyebrow: string;
    readonly title: string;
    readonly ctaLabel: 'Dejar una consulta';
  };
}
```

```ts
// src/types/site.ts
export interface WhatsAppConfig {
  readonly phoneE164: string;               // Sin "+" para wa.me, ej. "5492622000000" (pendiente Hito B)
  readonly isPlaceholderNumber: boolean;    // Validado en check de Hito B
  readonly templates: {
    readonly availableLot: string;          // Con placeholders {{proyecto}} y {{lote}}
    readonly unavailableLotAlternative: string;
    readonly footerGeneral: string;
    readonly formErrorFallback: string;     // Mensaje genérico sin datos personales
  };
}

export interface PrivacyPolicyData {
  readonly version: string;                 // Ej. "v1.0-2026"
  readonly isFinalLegalText: boolean;       // Validado en check de Hito B
  readonly shortSummary: string;
  readonly linkLabel: string;
  readonly modalTitle: string;
  readonly sections: ReadonlyArray<{
    readonly heading: string;
    readonly paragraphs: ReadonlyArray<string>;
  }>;
}

export interface ProcessStep {
  readonly number: string;                  // "01", "02", "03", "04"
  readonly title: string;
  readonly description: string;
}

export interface SiteCopyData {
  readonly brandName: 'Ga/Ru Desarrollos S.A.S.';
  readonly monogram: 'g/r';
  readonly locationShort: string;
  readonly homeHero: {
    readonly eyebrow: string;
    readonly titlePrefix: string;
    readonly titleEmphasis: string;
    readonly titleSuffix: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly video: {
      readonly landscape: { readonly src: string; readonly poster: string };
      readonly portrait: { readonly src: string; readonly poster: string };
      readonly pauseLabel: string;
      readonly playLabel: string;
    };
  };
  readonly institutional: {
    readonly eyebrow: string;
    readonly title: string;
    readonly history: { readonly title: string; readonly body: string };
    readonly mission: { readonly title: string; readonly body: string };
    readonly vision: { readonly title: string; readonly body: string };
  };
  readonly process: {
    readonly eyebrow: string;
    readonly title: string;
    readonly steps: ReadonlyArray<ProcessStep>;
  };
  readonly notFound: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly backCta: string;
  };
}
```

### 2.2 Ejemplo JSON real de un desarrollo (2 parcelas y 1 video bajo demanda)

```json
{
  "id": "vista-alta-i",
  "name": "Vista Alta I",
  "location": "Villa Bastías, Tupungato, Mendoza",
  "eyebrow": "Desarrollo residencial · Villa Bastías",
  "headline": "Lotes pensados para vivir con vista a la",
  "headlineEmphasis": "cordillera",
  "summary": "Un loteo residencial planificado en Villa Bastías con entorno tranquilo, accesos claros y parcelas de distintas superficies orientadas al Valle de Uco.",
  "highlights": [
    { "label": "Ubicación", "value": "Villa Bastías, Tupungato" },
    { "label": "Parcelas", "value": "Por confirmar" },
    { "label": "Condiciones", "value": "A consultar" }
  ],
  "heroPhoto": {
    "id": "va1-hero",
    "status": "pending",
    "alt": "Vista general del desarrollo Vista Alta I en Villa Bastías",
    "placeholderLabel": "Fotografía principal de Vista Alta I pendiente de entrega del cliente"
  },
  "mapConfig": {
    "viewBox": "0 0 1000 640",
    "ariaLabel": "Plano interactivo de parcelas de Vista Alta I",
    "backgroundPhoto": {
      "id": "va1-aerial",
      "status": "pending",
      "alt": "Imagen aérea base del loteo Vista Alta I",
      "placeholderLabel": "Vista aérea base de Vista Alta I pendiente de entrega"
    }
  },
  "lots": [
    {
      "id": "VA1-01",
      "order": 1,
      "label": "Lote 01",
      "surfaceLabel": "350 m²",
      "status": "DISPONIBLE",
      "price": "A consultar",
      "geometry": {
        "kind": "polygon",
        "points": "120,180 240,180 240,290 120,290"
      },
      "labelPoint": { "x": 180, "y": 235 }
    },
    {
      "id": "VA1-02",
      "order": 2,
      "label": "Lote 02",
      "surfaceLabel": "Por confirmar",
      "status": "NO_DISPONIBLE",
      "price": "A consultar",
      "geometry": {
        "kind": "polygon",
        "points": "250,180 370,180 370,290 250,290"
      },
      "labelPoint": { "x": 310, "y": 235 }
    }
  ],
  "galleryPhotos": [
    {
      "id": "va1-gal-1",
      "status": "pending",
      "alt": "Entorno natural de Vista Alta I",
      "placeholderLabel": "Fotografía de entorno de Vista Alta I pendiente de entrega"
    }
  ],
  "videos": [
    {
      "id": "va1-vid-avance",
      "title": "Recorrido aéreo y avance de obra — Vista Alta I",
      "description": "Vista general del predio y su entorno en Villa Bastías.",
      "status": "ready",
      "driveFileId": "DRIVE_FILE_ID_EJEMPLO_VA1",
      "placeholderLabel": "Video aéreo de Vista Alta I pendiente de entrega del cliente"
    }
  ],
  "closingBand": {
    "eyebrow": "Asesoramiento personalizado",
    "title": "¿Querés recibir más información sobre Vista Alta I?",
    "ctaLabel": "Dejar una consulta"
  }
}
```

### 2.3 Esquema exacto de columnas de Google Sheets (hoja privada `Consultas`)

El Worker escribe exclusivamente en el rango **`Consultas!A:I`** en modo `append` (`valueInputOption=RAW`). Las columnas **`I`, `J` y `K`** son de seguimiento manual posterior por parte del equipo comercial de Ga/Ru; nunca se sobrescriben las columnas **`A:H`**.

| Col | Encabezado | Origen | Regla de escritura / formato |
| :--- | :--- | :--- | :--- |
| `A` | `idConsulta` | Sistema (Worker) | Identificador único (ej. `GARU-20261214-8F3A1C`) |
| `B` | `fechaAlta` | Sistema (Worker) | Timestamp ISO 8601 UTC (`2026-12-14T05:30:00.000Z`) |
| `C` | `nombre` | Formulario (sanitizado) | Obligatorio, 2–100 caracteres, texto plano escapado |
| `D` | `telefono` | Formulario (sanitizado) | Obligatorio, 7–25 caracteres, texto plano escapado (`'+54...` si empieza con `+`) |
| `E` | `localidad` | Formulario (sanitizado) | Obligatorio, 1-100 caracteres, texto plano escapado |
| `F` | `emailOpcional` | Formulario (sanitizado) | Opcional, máx. 150 caracteres o `""` |
| `G` | `consulta` | Formulario (sanitizado) | Obligatorio, 10–1000 caracteres, preserva saltos de línea, acentos y emojis |
| `H` | `consentimiento` | Formulario + versión | Cadena auditable: `"SI (v1.0-2026)"` |
| `I` | `estadoSeguimiento` | Sistema → Manual (Ga/Ru) | Inicializado por Worker en `"Pendiente"`. Ga/Ru cambia manualmente a `"Contactado"` |
| `J` | `fechaContacto` | Manual (Ga/Ru) | No escrita por el Worker; edición libre del equipo comercial |
| `K` | `notasInternas` | Manual (Ga/Ru) | No escrita por el Worker; edición libre del equipo comercial |

---

## 3. Flujos críticos en pseudocódigo

### 3.1 Backend: `POST /api/contactos`

```text
FUNCION handleContactos(request, env):
  SI request.method == "OPTIONS":
    RETORNAR respuestaCorsPreflight(request, env.ALLOWED_ORIGIN)

  SI request.method != "POST":
    RETORNAR json(405, { ok: false, code: "METHOD_NOT_ALLOWED", message: "Método no permitido." })

  SI origenNoPermitido(request.headers.Origin, env.ALLOWED_ORIGIN):
    RETORNAR json(403, { ok: false, code: "FORBIDDEN_ORIGIN", message: "Origen no autorizado." })

  SI Content-Length > 8192 bytes O Content-Type no incluye "application/json":
    RETORNAR json(400, { ok: false, code: "INVALID_REQUEST", message: "Solicitud inválida." })

  rawBody = intentarParsearJson(request)
  SI error de parseo:
    RETORNAR json(400, { ok: false, code: "INVALID_JSON", message: "Formato de datos inválido." })

  // 1. Honeypot: descarte silencioso sin escribir en Google Sheets (RF-9.3)
  SI typeof rawBody._hp == "string" Y rawBody._hp.trim() != "":
    RETORNAR json(200, { ok: true, idConsulta: "ACCEPTED" })

  // 2. Rate-limiting: máximo 5 envíos cada 10 minutos por IP hasheada (RF-9.3)
  ip = request.headers.get("CF-Connecting-IP") ?? "unknown"
  ipHash = sha256Hex(ip)
  rateCheck = verificarYRegistrarVentanaKV(env.RATE_LIMIT_KV, key="rl:" + ipHash, max=5, windowSec=600)
  SI rateCheck.exceeded:
    RETORNAR json(429, {
      ok: false,
      code: "RATE_LIMITED",
      message: "Superaste el límite temporal de envíos. Intentá nuevamente en unos minutos o escribinos por WhatsApp."
    }, headers={ "Retry-After": String(rateCheck.retryAfterSec) })

  // 3. Trimming y validación estricta de negocio (RF-7.2, RF-7.3, RF-7.4)
  { valid, cleaned, fieldErrors } = validarPayloadContacto(rawBody)
  // Reglas:
  // - nombre: trim, 2..100 chars
  // - telefono: trim, 7..25 chars, regex /^[0-9+\-\s()]+$/, dígitos >= 7
  // - consulta: trim, 10..1000 chars (conserva saltos internos, acentos y emojis)
  // - localidad: trim, obligatorio, 1..100 chars
  // - email: trim, opcional, <= 150 chars, formato email válido si no vacío
  // - consentimiento === true
  // - versionAviso: string no vacío (<= 40 chars)
  SI !valid:
    RETORNAR json(400, {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Revisá los campos señalados antes de enviar.",
      fieldErrors
    })

  // 4. Sanitización anti-inyección de fórmulas (RF-9.2)
  sanitizarFormula(texto):
    SI texto coincide con /^[\t\r\n]*[=+\-@]/ :
      RETORNAR "'" + texto
    RETORNAR texto

  // 5. Generación automática de metadatos por el sistema (RF-8.1)
  fechaAlta = new Date().toISOString()
  idConsulta = "GARU-" + fechaYYYYMMDD(fechaAlta) + "-" + randomHex(6)

  fila = [
    idConsulta,
    fechaAlta,
    sanitizarFormula(cleaned.nombre),
    sanitizarFormula(cleaned.telefono),
    sanitizarFormula(cleaned.localidad),
    sanitizarFormula(cleaned.email),
    sanitizarFormula(cleaned.consulta),
    "SI (" + sanitizarFormula(cleaned.versionAviso) + ")",
    "Pendiente"
  ]

  // 6. Autenticación JWT RS256 (Web Crypto) y escritura en Google Sheets API v4
  INTENTAR (con timeout interno de 9 s):
    accessToken = obtenerAccessTokenGoogle(env.GOOGLE_SERVICE_ACCOUNT_EMAIL, env.GOOGLE_PRIVATE_KEY)
    respuestaSheets = POST https://sheets.googleapis.com/v4/spreadsheets/{GOOGLE_SHEET_ID}/values/Consultas!A:I:append
      ?valueInputOption=RAW&insertDataOption=INSERT_ROWS
      Authorization: "Bearer " + accessToken
      Body: { values: [fila] }

    SI !respuestaSheets.ok:
      registrarErrorTecnicoSinDatosPersonales(respuestaSheets.status)
      RETORNAR json(502, {
        ok: false,
        code: "STORAGE_UNAVAILABLE",
        message: "No pudimos registrar tu consulta en este momento. Podés reintentar o escribirnos por WhatsApp."
      })

    // Solo devolver 2xx tras confirmación real de Sheets (RF-8.4)
    RETORNAR json(201, { ok: true, idConsulta })

  CAPTURAR error:
    SI error es AbortError:
      RETORNAR json(504, {
        ok: false,
        code: "UPSTREAM_TIMEOUT",
        message: "La conexión demoró demasiado. Podés reintentar o escribirnos por WhatsApp."
      })
    RETORNAR json(500, {
      ok: false,
      code: "INTERNAL_ERROR",
      message: "Ocurrió un inconveniente al enviar tu consulta. Podés reintentar o escribirnos por WhatsApp."
    })
```

### 3.2 Frontend: Plano interactivo + Selector auxiliar móvil + WhatsApp

```text
FUNCION inicializarPlanoProyecto(projectData, whatsappConfig):
  // 1. Ordenamiento numérico ascendente garantizado (RF-4.3)
  orderedLots = ordenar(projectData.lots, (a, b) => a.order - b.order)

  // 2. Preselección inicial (primer DISPONIBLE; si 100% NO_DISPONIBLE, el primero en orden ascendente)
  initialLot = buscarPrimero(orderedLots, lot => lot.status == "DISPONIBLE") ?? orderedLots[0]
  estado selectedLotId = initialLot.id
  allUnavailable = orderedLots.every(lot => lot.status == "NO_DISPONIBLE")

  FUNCION onSelectLot(lotId):
    selectedLotId = lotId
    // React actualiza de forma sincronizada:
    // - Polígono activo en LotMapSvg (stroke #25352c, aria-pressed="true")
    // - Valor seleccionado en LotAuxiliarySelect (móvil 360px y acceso rápido teclado)
    // - Ficha en LotDetailPanel (región aria-live="polite")

  selectedLot = buscarPorId(orderedLots, selectedLotId)

  // 3. Armado puro del enlace de WhatsApp según estado binario (RF-5.1, RF-5.2, RF-5.3)
  SI selectedLot.status == "DISPONIBLE":
    textoMensaje = interpolar(whatsappConfig.templates.availableLot, {
      proyecto: projectData.name,
      lote: selectedLot.label
    })
    ctaLabel = "Consultar este lote por WhatsApp"
  SINO:
    textoMensaje = interpolar(whatsappConfig.templates.unavailableLotAlternative, {
      proyecto: projectData.name,
      lote: selectedLot.label
    })
    ctaLabel = "Consultar otros lotes disponibles por WhatsApp"

  whatsappHref = "https://wa.me/" + whatsappConfig.phoneE164 + "?text=" + encodeURIComponent(textoMensaje)

  // 4. Renderizado:
  // - Enlace externo <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
  // - Cero peticiones a /api/contactos y preservación completa de la pestaña actual
```

---

## 4. Contrato de rutas y contrato de API

### 4.1 Rutas de la SPA

| Ruta | Vista | Comportamiento |
| :--- | :--- | :--- |
| `/` | `HomePage` | `HomeHero` con póster y un MP4 local según el formato de pantalla, reproducción en línea solo si se permite movimiento y control de pausa, institucional (Historia/Misión/Visión), tarjetas de desarrollos, pasos del proceso y sección `#contacto` con `ContactForm`. |
| `/#contacto` | `HomePage` (ancla) | Desplaza hasta `#contacto` (suave si el usuario permite movimiento; instantáneo bajo `prefers-reduced-motion: reduce`) y mueve el foco de forma accesible a la sección. |
| `/vista-alta-i` | `ProjectPage` (`vista-alta-i`) | Hero dividido, plano interactivo + selector auxiliar + panel, galería/videos a pedido y banda de cierre con CTA `"Dejar una consulta"` → `/#contacto`. |
| `/vista-alta-el-peral` | `ProjectPage` (`vista-alta-el-peral`) | Idéntica estructura alimentada por `vista-alta-el-peral.json` y banda de cierre con CTA `"Dejar una consulta"` → `/#contacto`. |
| `*` | `NotFoundPage` | Vista sobria `404` con mensaje claro y enlace a `/` (`RF-1.5`). |

- **Navegación desde enlaces `"Contacto"` (Header/Footer) y `"Dejar una consulta"` (Banda de cierre):** si el usuario ya está en `/`, desplaza a `#contacto` y cierra el menú móvil si estaba abierto; si está en `/vista-alta-i` o `/vista-alta-el-peral`, navega a `/#contacto` y ejecuta el scroll al montarse `HomePage`.

### 4.2 Contrato de `POST /api/contactos`

- **Método y ruta:** `POST /api/contactos`
- **Headers requeridos:** `Content-Type: application/json`, `Accept: application/json`
- **Timeout en frontend:** `12 000 ms` mediante `AbortController` + detección previa de `navigator.onLine === false` (muestra error inmediato sin esperar timeout).

#### Payload JSON de entrada

```json
{
  "nombre": "María Gómez",
  "telefono": "+54 9 2622 123456",
  "localidad": "Tupungato",
  "email": "maria@ejemplo.com",
  "consulta": "Hola, quisiera recibir información sobre los lotes disponibles en Vista Alta I.",
  "consentimiento": true,
  "versionAviso": "v1.0-2026",
  "_hp": ""
}
```

| Campo | Tipo | Obligatorio | Restricciones |
| :--- | :--- | :--- | :--- |
| `nombre` | `string` | Sí | Trim; `2–100` caracteres; no solo espacios |
| `telefono` | `string` | Sí | Trim; `7–25` caracteres (`0-9`, `+`, `-`, espacios, `()`); mínimo `7` dígitos |
| `consulta` | `string` | Sí | Trim; `10–1000` caracteres; preserva saltos de línea, acentos y emojis |
| `localidad` | `string` | No | Trim; `0–100` caracteres |
| `email` | `string` | No | Trim; `0–150` caracteres; formato de correo válido si no está vacío |
| `consentimiento` | `boolean` | Sí | Debe ser estrictamente `true` |
| `versionAviso` | `string` | Sí | Identificador de versión del aviso Ley 25.326 aceptado |
| `_hp` | `string` | No | Campo honeypot oculto (debe llegar vacío) |

#### Códigos HTTP y respuestas JSON

| Código HTTP | Escenario | Cuerpo JSON de respuesta |
| :--- | :--- | :--- |
| `201 Created` | Fila confirmada en Google Sheets | `{ "ok": true, "idConsulta": "GARU-20261214-8F3A1C" }` |
| `200 OK` | Descarte silencioso por honeypot | `{ "ok": true, "idConsulta": "ACCEPTED" }` |
| `400 Bad Request` | Error de validación o JSON inválido | `{ "ok": false, "code": "VALIDATION_ERROR", "message": "...", "fieldErrors": { "telefono": "..." } }` |
| `403 Forbidden` | Origen no incluido en `ALLOWED_ORIGIN` | `{ "ok": false, "code": "FORBIDDEN_ORIGIN", "message": "Origen no autorizado." }` |
| `405 Method Not Allowed` | Método distinto de `POST`/`OPTIONS` | `{ "ok": false, "code": "METHOD_NOT_ALLOWED", "message": "Método no permitido." }` |
| `429 Too Many Requests` | Supera 5 envíos / 10 min (`Retry-After`) | `{ "ok": false, "code": "RATE_LIMITED", "message": "Superaste el límite temporal de envíos..." }` |
| `500` / `502` / `504` | Error interno, fallo de Sheets o timeout | `{ "ok": false, "code": "STORAGE_UNAVAILABLE" \| "UPSTREAM_TIMEOUT" \| "INTERNAL_ERROR", "message": "..." }` |

#### Política CORS
- En producción, el frontend y `/api/contactos` comparten el mismo dominio en Cloudflare Pages.
- El Worker valida el header `Origin` contra la lista explícita en `ALLOWED_ORIGIN` (sin usar `*`), respondiendo `Access-Control-Allow-Origin: <origin_valido>`, `Access-Control-Allow-Methods: POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type` y `Vary: Origin`.

#### Variables de entorno y secretos en Cloudflare (sin valores reales)

| Nombre | Tipo en Cloudflare | Propósito |
| :--- | :--- | :--- |
| `GOOGLE_SHEET_ID` | Secret | ID de la planilla privada de Google Sheets |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Secret | Correo de la Service Account con permiso de editor sobre la planilla |
| `GOOGLE_PRIVATE_KEY` | Secret | Clave privada PEM PKCS#8 de la Service Account |
| `GOOGLE_SHEET_TAB` | Variable (opcional) | Nombre de pestaña destino (por defecto `Consultas`) |
| `ALLOWED_ORIGIN` | Variable | Origen(es) permitidos para CORS (separados por coma si hay staging) |
| `RATE_LIMIT_KV` | KV Namespace Binding | Almacenamiento de ventana deslizante para límite de 5 envíos / 10 min |

---

## 5. Decisiones técnicas justificadas (y alternativas descartadas)

| Área | Decisión adoptada | Alternativa descartada | Justificación técnica |
| :--- | :--- | :--- | :--- |
| **Enrutamiento SPA** | `react-router-dom` | Router manual sobre `History API` o framework SSR (Next.js/Astro) | Maneja rutas declarativas, `404` (`*`) y navegación con hash `#contacto` entre vistas de forma predecible y ligera sin salirse del stack acotado Vite + React SPA. |
| **Plano interactivo** | SVG inline/componentizado alimentado por JSON tipado + `<LotAuxiliarySelect>` | Leaflet/Mapbox/Google Maps o `<canvas>` | Cero peso de SDKs cartográficos externos, nitidez vectorial en cualquier densidad de pantalla, colores controlados por tokens de `DESIGN.md`, acceso por teclado/ARIA nativo y estricto respeto al fuera de alcance (sin mapas externos). |
| **Auth y escritura a Google Sheets** | REST API v4 con `fetch` + firma JWT `RS256` vía **Web Crypto API** nativa del Worker (`valueInputOption=RAW`) | SDK `googleapis` (Node.js) o Google Apps Script | `googleapis` pesa varios megabytes y exige polyfills de Node en Workers; Apps Script introduce cold starts altos, bloqueos menos predecibles y control HTTP/CORS limitado. Web Crypto + `fetch` usa **0 librerías externas**, responde rápido y suma `RAW` como segunda barrera contra fórmulas. |
| **Rate-limiting (5 / 10 min)** | Cloudflare **KV Namespace** con clave `rl:<sha256(ip)>` y TTL `600 s` | `Map` en memoria del Worker o CAPTCHA visual de terceros | Un `Map` en memoria se pierde entre PoPs/isolates en Cloudflare; un CAPTCHA visual rompe la sobriedad editorial. KV con IP hasheada (sin almacenar IPs en claro, alineado con Ley 25.326) es consistente, económico y fácilmente testeable con mocks. |
| **Modales (Video Drive y Ley 25.326)** | Componente `<Modal>` propio accesible + montaje lazy del `<iframe>` de Drive con timer de **8 s** | Librerías de UI completas (MUI/Chakra) o iframes precargados ocultos | Evita descargar scripts pesados de Google Drive al cargar la página (`RNF-2`), garantiza control total del *focus trap*, `overflow: hidden` en fondo, estética `0px` sin sombras de `DESIGN.md` y desmontaje limpio del `<iframe>` al cerrar. |
| **Fuentes tipográficas** | `@fontsource/instrument-serif` y `@fontsource/dm-sans` (auto-hospedadas en el bundle estático de Cloudflare Pages) | Enlace externo a `fonts.googleapis.com` | Elimina peticiones a terceros en el camino crítico de renderizado (mejor FCP `< 2 s` y privacidad sin fugas de IP hacia terceros) y asegura disponibilidad exacta de `Instrument Serif` (400 regular + italic) y `DM Sans` (400–700). |
| **Íconos UI** | Componentes SVG inline mínimos (~6 íconos: menú, cierre, play, flecha, enlace externo, WhatsApp) | Instalar paquete completo de iconos (`lucide-react` / `heroicons`) | Evita añadir una librería innecesaria para menos de diez trazos editoriales simples y mantiene control total de `strokeWidth` y accesibilidad. |

### Registro formal de librerías propuestas (cumplimiento de `docs/constitucion.md`)

- **Dependencias de producción (6 paquetes totales):**
  1. `react` y `react-dom` — Base del stack acordado.
  2. `react-router-dom` — Enrutamiento SPA (`/`, `/vista-alta-i`, `/vista-alta-el-peral`, `*` 404 y `#contacto`).
  3. `@fontsource/instrument-serif` y `@fontsource/dm-sans` — Tipografías obligatorias de `DESIGN.md` auto-hospedadas para rendimiento y privacidad.
- **Dependencias de desarrollo (cero impacto en bundle de producción):**
  1. `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom` — Compilación, tipado de React y chequeo estricto.
  2. `tailwindcss`, `@tailwindcss/vite` — Tokens y utilidades de `DESIGN.md`.
  3. `wrangler`, `@cloudflare/workers-types` — Desarrollo local de Pages Functions y tipado estricto del Worker.
  4. `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` — Suite automatizada de pruebas unitarias, de componentes y del Worker.

---

## 6. Estrategia de tests, calidad y validación de hitos

### 6.1 Tests unitarios (`vitest`)
- **`contactValidation.test.ts`:** recorte de espacios (`trim`), rechazo de campos vacíos o de solo espacios, límites exactos (`nombre` 2–100, `telefono` 7–25 con mínimo 7 dígitos y símbolos permitidos, `consulta` 10–1000, `localidad` obligatorio ≤ 100, `email` opcional válido ≤ 150), consentimiento obligatorio y preservación de acentos, saltos de línea y emojis.
- **`sanitize.test.ts`:** escape con prefijo `'` para valores que inician con `=`, `+`, `-`, `@` (incluyendo `+54 9 2622...` y variantes con salto/tabulación inicial), manteniendo intacto texto común y emojis.
- **`lots.test.ts`:** ordenamiento numérico ascendente (`order: 2` antes que `order: 10`), preselección del primer `DISPONIBLE` y respaldo al primer lote en orden ascendente cuando el 100% está `NO_DISPONIBLE`.
- **`whatsappUrl.test.ts`:** armado correcto con `encodeURIComponent` para lote `DISPONIBLE`, lote `NO_DISPONIBLE` (mensaje alternativo), enlace general de footer y respaldo de error de formulario verificando ausencia total de datos personales del visitante.

### 6.2 Tests de integración del Worker (`/api/contactos`)
Ejecutados en `vitest` con mock de `fetch` (Google OAuth/Sheets) y mock en memoria de `KVNamespace`:
1. Envío válido → genera `idConsulta` + `fechaAlta`, llama a Sheets con `valueInputOption=RAW`, `estadoSeguimiento="Pendiente"` y `consentimiento="SI (v1.0-2026)"`, devuelve `201`.
2. Fallo de Google Sheets (`500`/`503`) o timeout → devuelve `502`/`504` y nunca `2xx`.
3. Honeypot `_hp` con contenido → devuelve `200` silencioso y realiza **0** llamadas a Google Sheets.
4. Rate-limit → permite 5 envíos en 10 min desde la misma IP y rechaza el 6.º con `429` + header `Retry-After`.
5. Payload inválido / campos faltantes → devuelve `400` con `fieldErrors` y **0** llamadas a Sheets.
6. Origen no autorizado → devuelve `403`.

### 6.3 Tests de componentes críticos (`@testing-library/react`)
- **`LotMapSection.test.tsx`:** preselección inicial, sincronización bidireccional plano SVG ↔ `<LotAuxiliarySelect>` ↔ `<LotDetailPanel>`, precio fijo `"A consultar"`, leyenda exclusivamente binaria y URLs de WhatsApp según estado.
- **`DriveVideoModal.test.tsx`:** ausencia total de `<iframe>` antes de hacer clic, indicador de carga inicial, disparo de error + Reintentar + enlace externo tras 8 s (con *fake timers*), cierre con `Escape` desmontando `<iframe>` y devolviendo foco al botón origen.
- **`ContactForm.test.tsx`:** preservación de datos al abrir/cerrar `PrivacyModal`, conservación de datos y aparición de botones **Reintentar** + **WhatsApp genérico** ante error HTTP, timeout de 12 s o estado offline, y bloqueo de doble envío mientras está en curso.

### 6.4 Verificación técnica, a11y, performance y validación de hitos
- **Puerta de cierre por cada tarea (`AGENTS.md` Regla 8):** `npx tsc --noEmit` (frontend + worker), `npm test` y `npm run build` sin errores ni warnings críticos.
- **Revisión responsive y táctil:** inspección en viewports `360px`, `768px`, `1024px` y `1440px` verificando `0px` de desborde horizontal, targets `>= 44×44 px` y cierre automático del menú móvil.
- **Accesibilidad:** recorrido íntegro por teclado (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), anillo `:focus-visible` `#a98b58` (`3px solid`, `offset 4px`), *focus trap* y bloqueo de scroll en modales, verificación de contraste WCAG 2.1 AA y prueba con `prefers-reduced-motion: reduce`.
- **Performance:** auditoría Lighthouse en build de producción (`Performance >= 85`, `Accessibility >= 90`, `FCP < 2 s` en simulación 4G estándar, `0` peticiones a Google Drive en carga inicial).
- **Validación de Hito A vs. Hito B:**
  - **Hito A (Revisión interna):** permitido que `MediaPhoto.status === 'pending'` y `ProjectVideo.status === 'pending'` rendericen `<MediaPlaceholder />` inerte (no clickeable, 1 por proyecto por defecto en bloque audiovisual) y textos por defecto realistas.
  - **Hito B (Publicación en producción):** verificación automatizada previa al deploy (`verify-release` en tests/script de chequeo) que falla si existe cualquier activo con `status === 'pending'`, `isPlaceholderNumber === true`, `isFinalLegalText === false`, o rastros de textos de prototipo.

---

## 7. Matriz de trazabilidad (`spec.md` ↔ `plan.md`)

Todo el plan respeta `docs/constitucion.md`, `AGENTS.md` y `DESIGN.md`, manteniendo fuera de alcance precios numéricos, financiación, PDFs descargables, notificaciones por e-mail, paneles administrativos y cualquier alcance de Fase 2.

| Requisito (`spec.md`) | Módulo(s) / Contrato en `plan.md` | Verificación principal |
| :--- | :--- | :--- |
| **RF-1** (3 vistas, navegación, menú móvil, `404`) | `src/App.tsx`, `Header.tsx`, `Footer.tsx`, `NotFoundPage.tsx` | Pruebas responsive `360–1440px`, teclado, ruta `*` |
| **RF-2** (Inicio institucional, tarjetas, proceso) | `HomePage.tsx`, `src/data/siteCopy.ts`, `src/data/projects/` | Revisión visual `DESIGN.md`, build y a11y |
| **RF-3** (Vistas de proyecto y banda cierre `"Dejar una consulta"`) | `ProjectPage.tsx`, `src/data/projects/*.json`, navegación a `/#contacto` | Prueba de navegación y desplazamiento a `#contacto` |
| **RF-4** (Plano binario, preselección ascendente, selector auxiliar, `"A consultar"`) | `src/features/lot-map/*`, `src/lib/lots.ts`, `StatusPill.tsx`, `src/types/project.ts` | `lots.test.ts`, `LotMapSection.test.tsx`, prueba `360px` |
| **RF-5** (WhatsApp contextual lote disponible/no disponible, footer, sin DB) | `src/lib/whatsappUrl.ts`, `LotDetailPanel.tsx`, `Footer.tsx`, `src/data/whatsapp.ts` | `whatsappUrl.test.ts`, verificación 0 llamadas a `/api/contactos` |
| **RF-6** (Videos Drive bajo demanda en modal, carga, timeout 8 s, fallback) | `src/features/video-modal/*`, `Modal.tsx` | `DriveVideoModal.test.tsx`, Network tab (0 iframes al inicio) |
| **RF-7** (Formulario único en Inicio, validaciones, `Localidad` obligatoria, `E-mail` opcional, sin emails) | `src/features/contact-form/*`, `src/lib/contactValidation.ts`, `functions/lib/validate.ts` | `contactValidation.test.ts`, `ContactForm.test.tsx` |
| **RF-8** (Persistencia confirmada, versión aviso, timeout 12 s, offline, Reintentar + WhatsApp) | `src/lib/contactClient.ts`, `ContactForm.tsx`, `functions/api/contactos.ts`, `googleSheets.ts` | `contactos.test.ts`, `ContactForm.test.tsx` |
| **RF-9** (Privacidad Ley 25.326 modal, anti-fórmulas, rate-limit 5/10 min, honeypot) | `PrivacyModal.tsx`, `src/data/privacyPolicy.ts`, `functions/lib/sanitize.ts`, `rateLimit.ts` | `sanitize.test.ts`, `contactos.test.ts`, `ContactForm.test.tsx` |
| **RF-10** (Hito A revisión interna con placeholders inertes vs. Hito B producción) | `MediaPlaceholder.tsx`, campos `status`/`isPlaceholderNumber`/`isFinalLegalText` | Check de Hito A y verificación bloqueante de Hito B |
| **RNF-1** (Responsive `360–1440px`, targets `>= 44×44 px`) | `src/styles/theme.css`, `SiteLayout.tsx`, `LotAuxiliarySelect.tsx` | Auditoría responsive en los 4 viewports |
| **RNF-2** (Rendimiento `< 2 s` 4G, puntaje `>= 85`, sin iframes precargados) | `@fontsource/*`, `DriveVideoModal.tsx` (lazy), SVG inline ligero | Lighthouse >= 85, FCP < 2 s, `npm run build` |
| **RNF-3** (WCAG 2.1 AA, teclado, foco `#a98b58`, *focus trap*, `prefers-reduced-motion`) | `src/styles/theme.css`, `Modal.tsx`, `LotMapSvg.tsx`, `ContactForm.tsx` | Test de teclado, contraste AA y reduced-motion |
| **RNF-4** (Seguridad, secretos Cloudflare, Ley 25.326) | `functions/*`, `wrangler.toml`, CORS estricto, KV con IP hasheada | `contactos.test.ts` + auditoría de bundle sin secretos |
| **RNF-5** (Mantenibilidad por datos estructurados sin tocar vistas) | `src/data/projects/*.json`, `src/data/*.ts` | Edición de estado de lote sin tocar componentes `.tsx` |
| **RNF-6** (Español rioplatense/argentino consistente) | `src/data/siteCopy.ts`, `src/data/privacyPolicy.ts`, mensajes de validación/API | Revisión editorial completa en Hito A |

## Revisión editorial local de Villa Bastías — Plan RVB

1. Aisolar la ruta existente mediante lazy import de VillaBastiasPage y CSS scoped; no tocar Home, El Peral ni layout global.
2. Componer secciones reutilizables con datos editoriales tipados y recursos reales locales. La animación inicia visible, se reduce respetando preferencias y no usa recorridos de scroll adicionales.
3. Exportar parser puro del plano fuente y cargar directamente solo el JSON de Villa en su chunk. Reutilizar SourceLotMap con variante editorial y callback opcional; no alterar su comportamiento por defecto. Los datos orientativos del MVP no son datos comerciales.
4. Integrar anclas directas y foco, CTA contextual por WhatsApp y formularios según contrato vigente; mapa diferido de la localidad sin coordenadas inventadas.
5. Validar typecheck frontend/worker, tests y build local; visitar las rutas, verificar plano/lista, navegación, zoom, teclado, orientación y movimiento reducido. Validación física Safari y datos definitivos quedan pendientes.

### Iteración 2 — compactación y variedad de Villa Bastías

Fusionar presentación y entorno en VillaTerritory, conservando su ancla y fotografías verificadas; compactar únicamente CSS editorial de Villa, mantener el mapa fuente y sus interacciones, integración lazy, cierre contextual y ubicaciones sin inventar. Revisar dimensiones y proporciones en desktop/mobile frente a la iteración anterior, y repetir pruebas locales y build temporal.

### Iteración 3 — simplificación del recorrido

Extraer los componentes reutilizables de información/servicios, galería y ubicación en un módulo de desarrollo; recibir contenido tipado desde datos, conservar el hero y cierre aprobados, colocar el mapa existente antes de la galería y mantener las anclas. Validar orden, imágenes únicas, tamaños responsive, interacciones del plano, pruebas y compilación local.

### RVB-11 — Cotas documentadas

Separar catálogo dimensional tipado y procedencia del PDF de la representación SVG. Validar ID, número de aristas y formato de medidas; orientar/posicionar etiquetas solo mediante geometría de pantalla (sin calcular longitudes comerciales), adaptar tamaño al zoom, resolver colisiones. Ficha con medidas literales, pendientes y estado a confirmar; respetar fuentes y no montar datos fuera de Villa Bastías. QA de selección, zoom, 100 IDs, irregularidad, responsive y build.

RVB-12: generar derivados WebP responsive sin ampliar ni modificar la imagen original; actualizar solo los datos editoriales del hero de Villa Bastias y verificar encuadre y carga.


### RVB-13 — Presentación e infraestructura prevista

Actualizar datos editoriales tipados y eliminar detalle por servicio del contrato (solo nombre/diagrama, más aviso común). Preservar los tres SVG originales. En DevelopmentOverview, conservar alineaciones y grilla editorial; equilibrar servicios horizontales con separadores y adaptar a pantallas estrechas. Sustituir borde de introducción por filete de idéntica huella que se dibuja con scaleX. Un IntersectionObserver desconectado tras primera aparición inicia la coreografía declarativa CSS de 920 ms como máximo: filete y luego cada ilustración/nombre escalonados con opacity/transform sin cambiar layout, sin RAF ni manipular scroll. El estado por defecto es visible; con movimiento reducido o sin soporte permanece estático. Añadir prueba de copy, ausencia de fotos/detalles y preferencia reducida; validar tamaño previo/posterior, animación única, regresiones, tipos frontend/Worker, Vitest y build temporal.

RVB-14: retirar instancia y ancla de galeria, conservar archivos y componente; QA del recorrido. RVB-15: mantener ubicacion compacta con enlace directo a localidad y ajustar estilos scoped del cierre. Sin API, deps ni publicacion.

RVB-16: mantener layout y animacion original, ajuste CSS scoped del foco de imagen, pseudo-elemento de sombra neutra bajo el copy solo desktop; mobile imagen independiente sin sombra y copy intacto. Quitar figcaption del hero.

RVB-16 ajuste final aprobado: retirar tambien la sombra localizada y el text-shadow. Mantener posicion, composicion y foto sin capas ni filtros.

RVB-17: nueva indicacion del usuario: recuperar cielo y cordillera, priorizar equilibrio con el predio; leve aumento de altura desktop si hace falta, degradado negro neutro 45-55% a la izquierda y transparente cerca del centro. Mobile conserva foto y bloque de texto separados.

RVB-17 detalle: header reserva 77/65px pero barra compacta usa 68/58px. Ajustar altura del wrapper al alto real exclusivamente en ruta Villa Bastias mediante selector :has, mantener navbar y demas rutas sin cambios.

RVB-18: retirar solo leyenda introductoria del plano editorial Villa Bastias, conservar datos del anteproyecto, cotas y disponibilidad a confirmar; vista no editorial intacta.

RVB-19: integrar A+B simplificado en ruta Villa Bastias; plano completo sin zoom/pan/filtros, selector y limpieza, ficha aislada con cotas literales, datos de fuente y disponibilidad, contexto WA/formulario validado por ID. Componente reusable, resto intacto. QA responsive y capturas.

RVB-20: titular principal de portadas individuales Villa Bastias y El Peral sin prefijo Vista Alta; nombres comerciales de datos, Home, SEO, rutas y contacto intactos.

RVB-21: refinar A+B aprobado; aumentar encuadre completo y contraste de manzanas, ampliar dibujo de lote entre 30-40%, cotas accesibles, retirar tabla visual si son legibles, restaurar observaciones plegadas y explicitar aristas pendientes, mantener seleccion verde y contactos. No cambios en datos ni otras secciones.

REP-01: implementar El Peral reutilizando la pagina individual, contenido y fotografia propios, plano fuente cotejado con PDF 5-Proyecto (98 referencias dibujadas, nota de 97 pendiente), cotas y superficies solo literales, consultas contextuales, sin galerias ni publicacion. Mantener Villa y Home visualmente intactos.


REF-23: Aplicar cambios aislados en plano/ficha, galeria Home, hero/ubicacion y recursos responsive. Comparar con version publicada 8810cc9; verificar 1920,1440,1024,768,393,360, teclado, reduced motion, pruebas y build. Evaluacion independiente de antes/despues.
