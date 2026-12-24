# Plan Técnico — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

Plan técnico alineado con la implementación real del repositorio, `specs/001-sitio-web-garu-mvp/spec.md`, `docs/constitucion.md`, `docs/README.md`, `DESIGN.md` y `AGENTS.md`.
Stack acotado: **React + TypeScript (strict) + Vite + Tailwind CSS v4**, desplegado en **Cloudflare Pages + Cloudflare Workers (Pages Functions)** con **Google Sheets** privado como registro de contactos.

---

## 1. Arquitectura y estructura de módulos

### 1.1 Vista general de arquitectura
- **Frontend estático (Cloudflare Pages — límite duro de 25 MiB por archivo):** SPA construida con Vite + React 19 + TypeScript estricto. `HomePage` se carga de forma directa; `VillaBastiasPage`, `ElPeralPage` y `NotFoundPage` se dividen en chunks diferidos mediante `React.lazy` + `Suspense`.
- **Capa de estilos híbrida y encapsulada:** Tokens globales y utilidades Tailwind v4 en `src/styles/theme.css` (`@theme` y `@layer base`) conviviendo con hojas CSS modulares por sección/vista (`Header.css`, `HomeHeroMotion.css`, `HomeDevelopments.css`, `HomeInstitutional.css`, `HomeInfrastructure.css`, `SharedMoments.css`, `VillaBastias.css`, `DevelopmentSections.css`, `ArchitecturalLotMap.css`) estrictamente prefijadas.
- **Backend serverless (Cloudflare Pages Functions — runtime Cloudflare Workers):** Endpoint único `POST /api/contactos` en el mismo origen del sitio. Aplica lectura acotada por streaming (`8 KiB`), CORS estricto (`requestUrl.origin` + `ALLOWED_ORIGIN`), descarte silencioso de honeypot, rate-limit fail-closed en `RATE_LIMIT_KV` (`5` envíos / `10` min por IP hasheada `SHA-256`), validación estricta con `localidad` obligatoria, sanitización anti-fórmulas y escritura confirmada (`valueInputOption=RAW`) a Google Sheets API v4 vía Web Crypto JWT (`RS256`).

### 1.2 Árbol real de carpetas y archivos activos

```text
garu-desarrollos/
├── DESIGN.md
├── AGENTS.md
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.worker.json
├── vite.config.ts
├── wrangler.toml                        # Pages output dir, vars y binding RATE_LIMIT_KV
├── .env.example
├── docs/
│   ├── README.md
│   └── constitucion.md
├── specs/
│   └── 001-sitio-web-garu-mvp/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md
├── public/
│   ├── favicon.svg
│   ├── hero/                            # Videos landscape/portrait + pósters WebP (depurar > 25 MiB en T-34)
│   └── institutional/                   # Fotografías WebP de equipo y momentos compartidos
├── functions/
│   ├── api/
│   │   └── contactos.ts                 # POST /api/contactos (streaming 8 KiB, CORS, KV fail-closed, Sheets RAW)
│   └── lib/
│       ├── types.ts                     # WorkerEnv, RateLimitStore, contratos de validación y respuesta
│       ├── validate.ts                  # Validación estricta (localidad obligatoria, email opcional) + honeypot
│       ├── sanitize.ts                  # Escape anti-inyección de fórmulas (=, +, -, @)
│       ├── rateLimit.ts                 # Ventana deslizante 5 envíos / 600 s en KV (IP hasheada SHA-256)
│       └── googleSheets.ts              # Firma JWT RS256 (Web Crypto) + append RAW a Consultas!A:I
└── src/
    ├── main.tsx                         # Fuentes @fontsource locales, theme.css y BrowserRouter
    ├── App.tsx                          # Rutas SPA con React.lazy, ScrollManager y retorno a tarjetas de Home
    ├── styles/
    │   └── theme.css                    # Tokens obligatorios de DESIGN.md, :focus-visible, reduced-motion
    ├── types/
    │   ├── project.ts
    │   ├── contact.ts
    │   └── site.ts
    ├── data/
    │   ├── siteCopy.ts                  # Copy institucional y configuración de videos/pósters de HomeHero
    │   ├── whatsapp.ts                  # Número comercial oficial (5492622699693) y plantillas contextuales
    │   ├── privacyPolicy.ts             # Aviso legal Ley 25.326 (version, shortSummary y texto completo)
    │   └── projects/
    │       ├── index.ts                 # Registro de proyectos y metadata compartida
    │       ├── developmentEditorial.ts  # Tipos editoriales para DevelopmentProjectPage
    │       ├── villaBastiasEditorial.ts # Contenido, foto hero, servicios y Google Maps de Vista Alta I
    │       ├── elPeralEditorial.ts      # Contenido, foto hero, servicios y Google Maps de Vista Alta El Peral
    │       └── dimensions/
    │           ├── vista-alta-i.json        # Superficies, cotas literales y disponibilidad opcional (100 lotes)
    │           └── vista-alta-el-peral.json # Superficies, cotas literales y disponibilidad opcional (98 lotes)
    ├── lib/
    │   ├── lots.ts                      # Utilidades de etiquetas/ordenamiento de parcelas
    │   ├── whatsappUrl.ts               # Armado puro de URLs wa.me (contextual, visita, footer, error form)
    │   ├── contactValidation.ts         # Validación cliente sincronizada (localidad obligatoria, email opcional)
    │   └── contactClient.ts             # Fetch POST /api/contactos con chequeo offline y timeout 12 s
    ├── components/
    │   ├── HomeHero.tsx / HomeHeroMotion.css
    │   ├── HomeDevelopments.tsx / HomeDevelopments.css
    │   ├── HomeInstitutional.tsx / HomeInstitutional.css
    │   ├── HomeInfrastructure.tsx / HomeInfrastructure.css
    │   ├── SharedMoments.tsx / SharedMoments.css
    │   ├── development/
    │   │   ├── DevelopmentEditorialSections.tsx  # DevelopmentOverview + DevelopmentLocation (Google Maps)
    │   │   └── DevelopmentSections.css
    │   ├── villa-bastias/
    │   │   ├── VillaBastiasSections.tsx          # DevelopmentHero reutilizable
    │   │   └── VillaBastias.css
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Eyebrow.tsx
    │   │   ├── Modal.tsx                         # Modal accesible base (usado por PrivacyModal)
    │   │   └── StatusPill.tsx
    │   └── layout/
    │       ├── SiteLayout.tsx
    │       ├── Header.tsx / Header.css
    │       └── Footer.tsx
    ├── features/
    │   ├── lot-map/
    │   │   ├── ArchitecturalLotMap.tsx / ArchitecturalLotMap.css  # Plano arquitectónico + ParcelArchitecturalDrawing
    │   │   ├── sourcePlan.ts                                      # Parser y tipos SourcePlan / SourcedParcel
    │   │   ├── parcelDimensions.ts                                # Parser y posicionamiento de cotas literales
    │   │   └── source-plans/
    │   │       ├── vista-alta-i.json                              # Trazado SVG de 100 parcelas
    │   │       └── vista-alta-el-peral.json                       # Trazado SVG de 98 parcelas
    │   └── contact-form/
    │       ├── ContactSection.tsx               # Lectura de ?proyecto=&parcela=#contacto + referencia editable
    │       ├── ContactForm.tsx                  # Formulario editorial (localidad obligatoria, email opcional)
    │       └── PrivacyModal.tsx                 # Modal Ley 25.326 disparado desde Footer
    ├── pages/
    │   ├── HomePage.tsx
    │   ├── DevelopmentProjectPage.tsx           # Plantilla reutilizable para ambos loteos
    │   ├── VillaBastiasPage.tsx                 # Ruta /vista-alta-i (100 parcelas)
    │   ├── ElPeralPage.tsx                      # Ruta /vista-alta-el-peral (98 parcelas)
    │   └── NotFoundPage.tsx                     # Ruta * (404)
    └── __tests__/                               # Unitarios, componentes y Worker
```

> **Código legado identificado para limpieza en `T-34`:** `src/pages/ProjectPage.tsx`, `src/features/video-modal/` (`DriveVideoModal.tsx`, `MediaGallerySection.tsx`), `src/components/ui/MediaPlaceholder.tsx`, las versiones anteriores del mapa (`LotMapSection.tsx`, `LotMapSvg.tsx`, `LotAuxiliarySelect.tsx`, `LotDetailPanel.tsx`, `SourceLotMap.tsx`, `SourceLotMapEditorial.css`, `ProjectAerialView.tsx`, `ParcelDimensionView.tsx`, `ParcelDimensions.css`) y `public/hero/ubicaciones-15s-color-retorno.mp4` (`38.22 MB`, excede el límite de `25 MiB` de Cloudflare Pages).

### 1.3 Aislamiento modular para 2 desarrolladores en paralelo
- **Carril Dev A (Vistas de desarrollo, planimetría y catálogo documental):** `src/pages/DevelopmentProjectPage.tsx`, `VillaBastiasPage.tsx`, `ElPeralPage.tsx`, `src/features/lot-map/`, `src/components/development/`, `src/components/villa-bastias/`, `src/data/projects/`.
- **Carril Dev B (Inicio, formulario contextual, privacidad y Worker serverless):** `src/pages/HomePage.tsx`, `NotFoundPage.tsx`, `src/components/Home*.tsx`, `SharedMoments.tsx`, `src/features/contact-form/`, `src/lib/contact*.ts`, `src/data/siteCopy.ts`, `privacyPolicy.ts`, `functions/`.

---

## 2. Modelo de datos tipado y ejemplos JSON

### 2.1 Tipos activos del plano arquitectónico y dimensiones

```ts
// src/features/lot-map/sourcePlan.ts
export interface SourcedParcel {
  readonly id: string;            // Ej. "va1-a-01", "peral-b-03"
  readonly label: string;         // Ej. "Manzana A, lote 1"
  readonly d: string;             // Path SVG exacto del anteproyecto
  readonly labelPoint: { readonly x: number; readonly y: number };
}

export interface SourcePlan {
  readonly viewBox: string;
  readonly width: number;
  readonly height: number;
  readonly linework: ReadonlyArray<{ readonly d: string; readonly kind: string }>;
  readonly parcels: ReadonlyArray<SourcedParcel>;
}

// src/features/lot-map/parcelDimensions.ts
export type ParcelAvailability = 'DISPONIBLE' | 'NO DISPONIBLE';

export interface DocumentedParcelDimensions {
  readonly surfaceM2: string | null;
  readonly sides: ReadonlyArray<string | null>; // Cotas literales en metros por lado (nunca derivadas de SVG)
  readonly availability?: ParcelAvailability;   // Opcional: sin valor muestra "Sin información"
}

export interface ParcelDimensionCatalog {
  readonly parcels: Readonly<Record<string, DocumentedParcelDimensions>>;
}
```

### 2.2 Ejemplo JSON real (trazado fuente + catálogo de dimensiones)

```json
// Fragmento de src/features/lot-map/source-plans/vista-alta-i.json (100 parcelas totales)
{
  "viewBox": "0 0 1200 800",
  "width": 1200,
  "height": 800,
  "parcels": [
    {
      "id": "va1-a-01",
      "label": "Manzana A, lote 1",
      "d": "M 120 140 L 185 140 L 185 215 L 120 215 Z",
      "labelPoint": { "x": 152.5, "y": 177.5 }
    },
    {
      "id": "va1-a-02",
      "label": "Manzana A, lote 2",
      "d": "M 185 140 L 250 140 L 250 215 L 185 215 Z",
      "labelPoint": { "x": 217.5, "y": 177.5 }
    }
  ]
}
```

```json
// Fragmento de src/data/projects/dimensions/vista-alta-i.json
{
  "parcels": {
    "va1-a-01": {
      "surfaceM2": "375",
      "sides": ["12,50", "30,00", "12,50", "30,00"],
      "availability": "DISPONIBLE"
    },
    "va1-a-02": {
      "surfaceM2": "375",
      "sides": ["12,50", "30,00", "12,50", "30,00"],
      "availability": "NO DISPONIBLE"
    }
  }
}
```

### 2.3 Esquema exacto de columnas de Google Sheets (hoja privada `Consultas`)

El Worker escribe exclusivamente en **`Consultas!A:I`** (`valueInputOption=RAW`, `insertDataOption=INSERT_ROWS`). Las columnas **`I:K`** quedan reservadas al seguimiento manual de Ga/Ru.

| Col | Encabezado | Origen | Regla de escritura / formato |
| :--- | :--- | :--- | :--- |
| `A` | `idConsulta` | Sistema (Worker) | `GARU-YYYYMMDD-XXXXXX` |
| `B` | `fechaAlta` | Sistema (Worker) | Timestamp ISO 8601 UTC |
| `C` | `nombre` | Formulario (sanitizado) | Obligatorio (`2–100` caracteres) |
| `D` | `telefono` | Formulario (sanitizado) | Obligatorio (`7–25` caracteres, mín. `7` dígitos) |
| `E` | `localidad` | Formulario (sanitizado) | **Obligatorio** (`1–100` caracteres) |
| `F` | `emailOpcional` | Formulario (sanitizado) | Único opcional (`<= 150` caracteres o `""`) |
| `G` | `consulta` | Formulario (sanitizado) | Obligatorio (`10–1000` caracteres; incluye prefijo de desarrollo/parcela si aplica) |
| `H` | `consentimiento` | Formulario + versión | `"SI (<versionAviso>)"` |
| `I` | `estadoSeguimiento` | Sistema → Manual (Ga/Ru) | Inicializado en `"Pendiente"`; Ga/Ru lo cambia a `"Contactado"` |
| `J` | `fechaContacto` | Manual (Ga/Ru) | No escrita por el Worker |
| `K` | `notasInternas` | Manual (Ga/Ru) | No escrita por el Worker |

---

## 3. Flujos críticos en pseudocódigo

### 3.1 Backend: `POST /api/contactos` (`functions/api/contactos.ts`)

```text
FUNCION handleContactRequest(request, env):
  allowedOrigins = [new URL(request.url).origin, ...parseAllowedOrigins(env.ALLOWED_ORIGIN)]
  SI Origin presente Y !allowedOrigins.includes(Origin) -> RETORNAR 403 FORBIDDEN_ORIGIN
  SI method == "OPTIONS" -> RETORNAR 204 con headers CORS
  SI method != "POST" -> RETORNAR 405 METHOD_NOT_ALLOWED
  SI Content-Type no incluye "application/json" -> RETORNAR 400 INVALID_REQUEST

  // Lectura acotada por streaming a 8192 bytes incluso sin Content-Length
  rawText = readBoundedBody(request, max=8192)
  SI rawText == null -> RETORNAR 400 INVALID_REQUEST
  rawBody = JSON.parse(rawText) // en error -> 400 INVALID_JSON

  // 1. Honeypot silencioso (0 escrituras en Sheets)
  SI isHoneypotTriggered(rawBody) -> RETORNAR 200 { ok: true, idConsulta: "ACCEPTED" }

  // 2. Rate-limiting (5 envíos / 10 min en RATE_LIMIT_KV; fail-closed 503 fuera de localhost)
  SI !env.RATE_LIMIT_KV Y !esLocalhost(request.url) -> RETORNAR 503 INTERNAL_ERROR
  rateLimit = checkAndRecordRateLimit(env.RATE_LIMIT_KV, CF-Connecting-IP, max=5, windowSec=600)
  SI !rateLimit.allowed -> RETORNAR 429 RATE_LIMITED con header Retry-After

  // 3. Validación estricta (nombre, telefono, localidad OBLIGATORIA, consulta, consentimiento, versionAviso; email opcional)
  validation = validateWorkerPayload(rawBody)
  SI !validation.valid -> RETORNAR 400 VALIDATION_ERROR + fieldErrors

  // 4. Metadatos + sanitización anti-fórmulas (=, +, -, @) + append RAW a Consultas!A:I
  fila = [idConsulta, fechaAlta, sanitize(nombre), sanitize(telefono), sanitize(localidad), sanitize(email), sanitize(consulta), "SI (" + sanitize(versionAviso) + ")", "Pendiente"]
  appendContactRow(env, fila, timeout=9000ms)
  RETORNAR 201 { ok: true, idConsulta } // ante SheetsTimeoutError -> 504; SheetsUpstreamError -> 502
```

### 3.2 Frontend: Plano arquitectónico + Cotas + Consultas contextuales

```text
FUNCION ArchitecturalLotMap(project, plan, dimensionCatalog):
  // Agrupar las 100 / 98 parcelas por manzana y asignar colores de manzana (no disponibilidad)
  groups = agruparPorManzana(plan.parcels)
  estado selectedId = "" // Sin selección inicial

  CUANDO el usuario elige una parcela (clic en SVG, flechas + Enter/Space, o <select> con <optgroup>):
    selectedId = parcel.id
    notificar onParcelSelect(parcel) // sincroniza los CTAs de WhatsApp de la banda de cierre
    dimensions = dimensionCatalog.parcels[parcel.id]
    // Ficha arquitectónica muestra:
    // - Superficie documentada (m² o "Sin información")
    // - Disponibilidad: "Disponible" | "No disponible" | "Sin información"
    // - Dibujo ampliado ParcelArchitecturalDrawing con cotas literales por lado (sin derivar de SVG)
    // - Sin precio exhibido
    // - Botón WhatsApp contextual (buildContextWhatsAppUrl, 0 llamadas a /api/contactos)
    // - Enlace al formulario en Inicio: /?proyecto={project.id}&parcela={parcel.id}#contacto
```

---

## 4. Contrato de rutas y contrato de API

### 4.1 Rutas de la SPA (`src/App.tsx`)

| Ruta | Vista / Chunk | Comportamiento |
| :--- | :--- | :--- |
| `/` | `HomePage` (bundle inicial) | `HomeHero`, `HomeDevelopments`, `HomeInstitutional`, `HomeInfrastructure`, `SharedMoments`, `ContactSection` (`#contacto`). Restaura posición/foco de tarjeta al volver con botón Atrás. |
| `/?proyecto=<slug>&parcela=<id>#contacto` | `HomePage` → `ContactSection` | Desplaza a `#contacto` y muestra la referencia editable del desarrollo y la parcela elegida, anteponiéndola a `consulta` al enviar. |
| `/vista-alta-i` | `VillaBastiasPage` (`React.lazy`) | `DevelopmentProjectPage` con 100 parcelas (`#plano-vista-alta-i`, `#ubicacion-vista-alta-i`, `#consulta-villa-bastias`). |
| `/vista-alta-el-peral` | `ElPeralPage` (`React.lazy`) | `DevelopmentProjectPage` con 98 parcelas (`#plano-vista-alta-el-peral`, `#ubicacion-vista-alta-el-peral`, `#consulta-el-peral`). |
| `*` | `NotFoundPage` (`React.lazy`) | Vista sobria `404` con regreso a `/`. |

### 4.2 Contrato de `POST /api/contactos`

- **Payload JSON:** `nombre` (oblig., 2–100), `telefono` (oblig., 7–25, mín. 7 dígitos), **`localidad` (oblig., 1–100)**, `email` (opcional, ≤ 150), `consulta` (oblig., 10–1000), `consentimiento` (`true`), `versionAviso` (oblig., ≤ 40), `_hp` (opcional, vacío).
- **Códigos HTTP:** `201 Created` (fila confirmada), `200 OK` (honeypot silencioso), `400 Bad Request` (`VALIDATION_ERROR` / `INVALID_REQUEST` / `INVALID_JSON`), `403 Forbidden` (`FORBIDDEN_ORIGIN`), `405 Method Not Allowed`, `429 Too Many Requests` (`Retry-After`), `503 Service Unavailable` (sin KV en entorno no local), `500` / `502` / `504` (error interno / fallo Sheets / timeout).
- **Timeout cliente:** `12 000 ms` (`AbortController`) + chequeo previo `navigator.onLine === false`.
- **Variables y secretos Cloudflare (sin valores reales):** `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_TAB`, `ALLOWED_ORIGIN` y binding KV `RATE_LIMIT_KV`.

---

## 5. Decisiones técnicas justificadas (y alternativas descartadas)

| Área | Decisión adoptada | Alternativa descartada | Justificación técnica |
| :--- | :--- | :--- | :--- |
| **Enrutamiento y Code-Splitting** | `react-router-dom` + `React.lazy` para `VillaBastiasPage`, `ElPeralPage` y `NotFoundPage` | Bundle monolítico único | Mantiene `HomePage` liviana en el primer render mientras los planos de 100 y 98 parcelas se descargan únicamente al entrar a cada desarrollo. |
| **Hero de Inicio con video** | `<picture>` WebP (`fetchPriority="high"`) + `<video preload="none">` adaptable (`landscape`/`portrait`) pausado con `IntersectionObserver` y omitido bajo `prefers-reduced-motion` | Video con `autoplay` inmediato sin póster o iframe externo | Protege FCP/LCP (`RNF-2`), evita descargas innecesarias fuera de pantalla y garantiza experiencia limpia en conexiones lentas o con movimiento reducido. Requiere mantener cada archivo MP4 muy por debajo del límite de **25 MiB** de Cloudflare Pages (`T-34`). |
| **Plano arquitectónico** | `ArchitecturalLotMap` con SVG trazado desde anteproyecto + catálogo JSON de cotas literales (`ParcelArchitecturalDrawing`) | Mapas embebidos (Leaflet/Google Maps) o medidas derivadas de píxeles SVG | Precisión documental sin inferir dimensiones geométricas, 198 parcelas interactivas con roving `tabIndex`, cero SDKs pesados y enlace externo limpio a Google Maps en `DevelopmentLocation`. |
| **Retiro de galería Drive** | Eliminación del alcance activo de `DriveVideoModal` / `MediaGallerySection` | Mantener iframes de Google Drive en proyectos | Simplifica la narrativa comercial de los desarrollos, elimina dependencia de permisos/cookies de Google Drive y mejora la estabilidad y performance. |
| **Convivencia CSS** | Tokens globales `@theme` en `src/styles/theme.css` + hojas CSS modulares prefijadas por sección/vista | CSS global sin ámbito o librería CSS-in-JS | Permite composiciones editoriales finas (scrims, planos, diagramas y animaciones ambientales) consumiendo una sola fuente de tokens sin colisiones ni runtime extra. |
| **Auth Sheets y Rate-Limit** | Web Crypto JWT (`RS256`) + `fetch` (`RAW`) + Cloudflare KV fail-closed (`503` si falta en producción) | SDK `googleapis` o Apps Script / Map en memoria | Cero dependencias externas en Worker, baja latencia, privacidad de IP (`SHA-256`) y seguridad fail-closed en producción. |

### Dependencias registradas (cumplimiento de `docs/constitucion.md`)
- **Producción:** `react`, `react-dom`, `react-router-dom`, `@fontsource/instrument-serif`, `@fontsource/dm-sans`.
- **Desarrollo:** `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/vite`, `wrangler`, `@cloudflare/workers-types`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

---

## 6. Estrategia de tests, calidad y validación de hitos

- **Tests unitarios (`vitest`):** `contactValidation.test.ts` (incluyendo `localidad` obligatoria y `email` opcional), `sanitize.test.ts`, `lots.test.ts`, `whatsappUrl.test.ts`, más tests de `parcelDimensions` / catálogo de cotas.
- **Tests de componentes (`@testing-library/react`):** `ContactForm.test.tsx` (referencia contextual de proyecto/parcela, `localidad` obligatoria, foco en primer error, error/timeout/offline + Reintentar/WhatsApp), pruebas sobre `ArchitecturalLotMap` (selección, dibujo ampliado, cotas, WhatsApp y enlace a `#contacto`).
- **Tests de integración del Worker (`contactos.test.ts`):** escritura `201`, `localidad` obligatoria (`400`), honeypot (`200`), rate-limit (`429` + `Retry-After`), fail-closed sin KV fuera de localhost (`503`), CORS (`403`/`204`), streaming > 8 KiB (`400`) y fallos Sheets (`502`/`504`).
- **Verificación de build, deploy y límites:** `npx tsc --noEmit`, `npx tsc -p tsconfig.worker.json --noEmit`, `npm test`, `npm run build`, verificación de que ningún archivo en `dist/` supere `25 MiB` (Cloudflare Pages), responsive (`360/768/1024/1440px`), `prefers-reduced-motion` y Lighthouse `>= 85`.

---

## 7. Matriz de trazabilidad (`spec.md` ↔ `plan.md`)

| Requisito (`spec.md`) | Módulo(s) / Contrato en `plan.md` | Verificación principal |
| :--- | :--- | :--- |
| **RF-1** (3 vistas, navegación, menú móvil, retorno a tarjetas, `404`) | `src/App.tsx`, `Header.tsx`, `Footer.tsx`, `NotFoundPage.tsx` | Responsive `360–1440px`, teclado, historial |
| **RF-2** (Home: video adaptable + póster WebP, desarrollos, institucional, infraestructura, momentos) | `HomePage.tsx`, `HomeHero.tsx`, `HomeDevelopments`, `HomeInstitutional`, `HomeInfrastructure`, `SharedMoments` | Reduced-motion, LCP/FCP, límite 25 MiB |
| **RF-3** (Vistas de proyecto, infraestructura prevista, Google Maps y cierre WhatsApp) | `DevelopmentProjectPage.tsx`, `VillaBastiasPage.tsx`, `ElPeralPage.tsx`, `DevelopmentOverview`, `DevelopmentLocation` | Revisión de rutas, enlaces Google Maps y WhatsApp |
| **RF-4** (Plano 100 + 98 parcelas, cotas documentadas, disponibilidad opcional, sin precios) | `ArchitecturalLotMap.tsx`, `parcelDimensions.ts`, `sourcePlan.ts`, `source-plans/*.json`, `dimensions/*.json` | Teclado flechas, selector `<optgroup>`, cota `peral-b-03` (`T-35`) |
| **RF-5** (WhatsApp contextual + enlace formulario `/?proyecto=&parcela=#contacto` + footer sin DB) | `ArchitecturalLotMap.tsx`, `DevelopmentProjectPage.tsx`, `ContactSection.tsx`, `Footer.tsx`, `whatsappUrl.ts` | `whatsappUrl.test.ts`, 0 llamadas a `/api/contactos` |
| **RF-6** (`[RETIRADO]` galería/videos Drive) | Retirado del alcance activo; limpieza de código muerto en `T-34` | Verificación de ausencia en bundle `dist/` |
| **RF-7** (Formulario único en Inicio, `localidad` obligatoria, `email` opcional, contexto parcela) | `ContactSection.tsx`, `ContactForm.tsx`, `contactValidation.ts`, `functions/lib/validate.ts` | `contactValidation.test.ts`, `ContactForm.test.tsx` |
| **RF-8** (Persistencia confirmada, versión aviso, timeout 12 s, offline, Reintentar + WhatsApp) | `contactClient.ts`, `ContactForm.tsx`, `functions/api/contactos.ts`, `googleSheets.ts` | `contactos.test.ts`, `ContactForm.test.tsx` |
| **RF-9** (Privacidad Ley 25.326 modal en Footer, anti-fórmulas, rate-limit fail-closed KV, honeypot) | `PrivacyModal.tsx`, `privacyPolicy.ts`, `sanitize.ts`, `rateLimit.ts`, `contactos.ts` | `sanitize.test.ts`, `contactos.test.ts` |
| **RF-10** (Manejo sobrio de datos pendientes y limpieza/estabilización previa a producción) | `ArchitecturalLotMap.tsx`, `T-34`–`T-37`, `wrangler.toml` | Checklist Hito A y verificación bloqueante Hito B |
| **RNF-1** a **RNF-6** (Responsive, performance, WCAG AA + animaciones ambiente, seguridad, mantenibilidad, copy) | `theme.css`, hojas CSS modulares, `functions/*`, `src/data/*` | Tests, `tsc`, build, auditoría `360–1440px` y Lighthouse |
