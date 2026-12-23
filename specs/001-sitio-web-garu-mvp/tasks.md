# Tasks — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

Plan de ejecución atómico derivado de `specs/001-sitio-web-garu-mvp/spec.md` y `specs/001-sitio-web-garu-mvp/plan.md`, subordinado a `DESIGN.md`, `docs/constitucion.md` y `AGENTS.md`.

> **Regla de ejecución (`AGENTS.md` Regla 8):** ejecutar **una sola tarea a la vez**, validar `npx tsc --noEmit`, `npm test` (cuando aplique) y `npm run build`, marcar `[x]` y detenerse.

---

## Mapa de dependencias y paralelismo (2 desarrolladores)

1. **Fase 1 (`T-01` a `T-07`) — Secuencial (Fundación compartida):** setup base, tokens de `DESIGN.md`, contratos de tipos, utilidades compartidas, primitivos UI y shell de navegación/rutas.
2. **Fase 2 — En paralelo sin conflictos de archivos (una vez cerrada `T-07`):**
   - **Carril Dev A (`T-08` a `T-15`):** datasets de proyectos (~60 parcelas), plano SVG interactivo, selector auxiliar móvil/teclado, panel lateral WhatsApp, galería/modal lazy de videos Drive y `ProjectPage`.
   - **Carril Dev B (`T-16` a `T-23`):** copy institucional y legal, `HomePage`, `NotFoundPage`, validación/cliente de contacto, `PrivacyModal`, `ContactForm` y Worker serverless `POST /api/contactos` con tests de integración.
3. **Fase 3 (`T-24` a `T-26`) — Secuencial (Integración y calidad):** cableado final en `App.tsx`/`Footer.tsx`, auditoría y pulido UI/a11y subordinado a `DESIGN.md` y verificación de rendimiento/seguridad.
4. **Fase 4 (`T-27`) — Cierre Hito A (Revisión interna con cliente).**
5. **Fase 5 (`T-28` a `T-33`) — Cierre Hito B (Publicación en producción · bloqueado por insumos definitivos de Ga/Ru).**

---

## Fase 1 — Fundación compartida (Secuencial)

- [x] **T-01 — Inicializar proyecto base, TypeScript strict, Tailwind CSS, Vitest y Wrangler**
  - **Cubre:** `RNF-2`, `RNF-4`
  - **Archivos:** `package.json`, `tsconfig.json`, `tsconfig.worker.json`, `vite.config.ts`, `wrangler.toml`, `.env.example`, `index.html`, `public/favicon.svg`
  - **Hecho cuando:** están instaladas únicamente las dependencias justificadas en `plan.md`, `strict: true` y `noUncheckedIndexedAccess: true` están activos en ambos `tsconfig`, `.env.example` lista las variables sin valores reales, y `npx tsc --noEmit` + `npm run build` terminan con código `0`.

- [x] **T-02 — Configurar tokens de `DESIGN.md`, tipografías locales, `:focus-visible` y `prefers-reduced-motion`**
  - **Cubre:** `RNF-1`, `RNF-2`, `RNF-3`
  - **Archivos:** `src/styles/theme.css`, `src/main.tsx`
  - **Hecho cuando:** todos los colores hex de `DESIGN.md` (`ink`, `green`, `green-hover`, `green-close`, `green-footer`, `muted`, `cream`, `sand`, `sage-soft`, `hero-project`, `map-canvas`, `paper`, `clay`, `line`, `input-line`, `focus`, estados binarios de lote), fuentes `@fontsource/instrument-serif` (400 normal/italic) y `@fontsource/dm-sans` (400–700), anillo `:focus-visible` (`3px solid #a98b58`, `offset 4px`) y `@media (prefers-reduced-motion: reduce)` están definidos y compilando con `npm run build`.

- [x] **T-03 — Definir contratos de tipos TypeScript estrictos (sin `any`)**
  - **Cubre:** `RF-4.1`, `RF-4.5`, `RF-8.1`, `RNF-5`
  - **Archivos:** `src/types/project.ts`, `src/types/contact.ts`, `src/types/site.ts`
  - **Hecho cuando:** `LotStatus` admite únicamente `'DISPONIBLE' | 'NO_DISPONIBLE'`, `FixedPriceLabel` admite únicamente `'A consultar'`, los tipos de `MediaPhoto`, `ProjectVideo`, `PrivacyPolicyData`, `WhatsAppConfig` y contratos de `/api/contactos` compilan con `npx tsc --noEmit` sin ningún `any`.

- [x] **T-04 — Crear configuración base de WhatsApp, semilla mínima de proyectos y utilidades puras con tests unitarios**
  - **Cubre:** `RF-4.3`, `RF-5.1`, `RF-5.2`, `RF-5.3`, `RF-5.4`, `RNF-5`
  - **Archivos:** `src/data/whatsapp.ts`, `src/data/projects/vista-alta-i.json`, `src/data/projects/vista-alta-el-peral.json`, `src/data/projects/index.ts`, `src/lib/lots.ts`, `src/lib/whatsappUrl.ts`, `src/__tests__/unit/lots.test.ts`, `src/__tests__/unit/whatsappUrl.test.ts`
  - **Hecho cuando:** `lots.ts` ordena por `order` ascendente y selecciona el primer `DISPONIBLE` (o el primero ascendente si el 100% está `NO_DISPONIBLE`), `whatsappUrl.ts` arma las 4 variantes de URL (verificando 0 datos personales en el fallback de error), existen semillas válidas de ambos JSON (2 parcelas c/u) para destrabar ambos carriles y `npm test` pasa todos los tests unitarios + `npx tsc --noEmit`.

- [x] **T-05 — Implementar primitivos UI editoriales congelados (`0px` radius y pill binario)**
  - **Cubre:** `RF-4.1`, `RF-10.1`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/components/ui/Button.tsx`, `src/components/ui/Eyebrow.tsx`, `src/components/ui/StatusPill.tsx`, `src/components/ui/MediaPlaceholder.tsx`
  - **Hecho cuando:** `Button` (primario `#42584a`/hover `#2a4033`, secundario outlined), `Eyebrow` (`10px`, bold, tracking `0.21em`, línea `23px × 1px`), `StatusPill` (único `rounded-full`, `#dce9d8`/`#2e6138` y `#f4dcd7`/`#964d3e`) y `MediaPlaceholder` (inerte, no clickeable, borde `1px` en `#dadcd3`, `rounded-none`) cumplen `DESIGN.md`, garantizan altura táctil `>= 44px` en botones y pasan `npx tsc --noEmit` + `npm run build`.

- [x] **T-06 — Implementar componente `<Modal>` base accesible**
  - **Cubre:** `RF-6.2`, `RF-6.3`, `RF-9.4`, `RNF-3`
  - **Archivos:** `src/components/ui/Modal.tsx`
  - **Hecho cuando:** el modal aplica `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, encierro de foco (*focus trap* con `Tab`/`Shift+Tab`), bloqueo de scroll vertical en `document.body`, cierre por botón (`>= 44×44px`), tecla `Escape` y clic en overlay plano `rgba(35, 45, 41, 0.80)` (sin `backdrop-blur`), devuelve el foco al disparador al cerrar y pasa `npx tsc --noEmit` + `npm run build`.

- [x] **T-07 — Implementar Shell (`SiteLayout`, `Header`, `Footer`) y enrutador SPA base con manejo de `#contacto`**
  - **Cubre:** `RF-1.1`, `RF-1.2`, `RF-1.3`, `RF-1.4`, `RF-1.5`, `RF-5.4`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/components/layout/SiteLayout.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`, `src/App.tsx`
  - **Hecho cuando:** existen rutas `/`, `/vista-alta-i`, `/vista-alta-el-peral` y `*` (404), enlace `"Saltar al contenido principal"`, monograma `g/r` hacia `/`, indicador de ruta activa (`aria-current="page"`), menú móvil que cierra automáticamente al navegar (incluso a `#contacto`), presionar `Escape` o pasar a `lg+`, footer `#25352c` con enlace de WhatsApp general (`target="_blank" rel="noopener noreferrer"`) y pasa `npx tsc --noEmit` + `npm run build`.

---

## Fase 2A — Carril Paralelo Dev A (Proyectos, Plano SVG, Selector Móvil y Videos Drive)
*Puede ejecutarse en paralelo con la Fase 2B una vez cerrada `T-07`.*

- [x] **T-08 `[Paralelo — Dev A]` — Completar datasets tipados de *Vista Alta I* y *Vista Alta El Peral* (~60 parcelas totales)**
  - **Cubre:** `RF-3.1`, `RF-4.1`, `RF-4.3`, `RF-4.5`, `RF-10.1`, `RNF-5`
  - **Archivos:** `src/data/projects/vista-alta-i.json`, `src/data/projects/vista-alta-el-peral.json`, `src/data/projects/index.ts`
  - **Hecho cuando:** ambos JSON modelan ~60 parcelas en total con `order` numérico único ascendente, estados estrictamente `DISPONIBLE` / `NO_DISPONIBLE`, `price: "A consultar"`, superficies de muestra o `"Por confirmar"`, geometrías SVG válidas dentro de su `viewBox`, textos por defecto realistas y 1 marcador `status: "pending"` de video por proyecto para Hito A; pasan `npx tsc --noEmit` y `npm run build`.

- [x] **T-09 `[Paralelo — Dev A]` — Implementar plano SVG interactivo responsivo (`LotMapSvg`)**
  - **Cubre:** `RF-4.1`, `RF-4.4`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/features/lot-map/LotMapSvg.tsx`
  - **Hecho cuando:** el lienzo usa fondo `map-canvas` (`#e2e7db`), borde `1px` en `line` (`#dadcd3`), relleno `#87aa88` (`DISPONIBLE`) / `#c58b7b` (`NO_DISPONIBLE`), hover `#19291e`, selección activa `#25352c`, cada parcela tiene `role="button"`, `tabIndex={0}`, `aria-pressed`, `aria-label` descriptivo (lote, superficie, estado) y activa selección con clic, `Enter` y `Space`, sin desborde en `360px`; pasan `npx tsc --noEmit` y `npm run build`.

- [x] **T-10 `[Paralelo — Dev A]` — Implementar selector auxiliar de parcelas para móvil (`360px`) y teclado (`LotAuxiliarySelect`)**
  - **Cubre:** `RF-4.4`, `RF-4.5`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/features/lot-map/LotAuxiliarySelect.tsx`
  - **Hecho cuando:** renderiza un control etiquetado (`<label>` asociado) con estética editorial (`rounded-none`, fondo `paper`, borde `1px` en `line` o borde inferior `input-line`, altura `>= 44px`), lista todas las parcelas en orden ascendente mostrando identificación y estado (`Disponible` / `No disponible`), sincroniza bidireccionalmente con `selectedLotId` y permite saltar al detalle sin tabular las ~30 parcelas; pasan `npx tsc --noEmit` y `npm run build`.

- [x] **T-11 `[Paralelo — Dev A]` — Implementar panel lateral de detalle de parcela (`LotDetailPanel`) con WhatsApp contextual**
  - **Cubre:** `RF-4.4`, `RF-4.5`, `RF-5.1`, `RF-5.2`, `RF-5.3`, `RNF-3`
  - **Archivos:** `src/features/lot-map/LotDetailPanel.tsx`
  - **Hecho cuando:** usa superficie `paper`, borde `line`, `rounded-none`, región `aria-live="polite"`, muestra identificación, `StatusPill` binario, superficie y precio fijo `"A consultar"`; muestra botón WhatsApp contextual para `DISPONIBLE` y botón WhatsApp de consulta de alternativas para `NO_DISPONIBLE` (`target="_blank" rel="noopener noreferrer"`, cero llamadas de red internas); avisa claramente cuando el 100% de las parcelas está `NO_DISPONIBLE`; pasan `npx tsc --noEmit` y `npm run build`.

- [x] **T-12 `[Paralelo — Dev A]` — Ensamblar `LotMapSection` (leyenda binaria y sincronización) + tests de componente**
  - **Cubre:** `RF-4.1`, `RF-4.2`, `RF-4.3`, `RF-4.4`, `RF-4.5`, `RF-5.1`, `RF-5.2`, `RF-5.3`
  - **Archivos:** `src/features/lot-map/LotMapSection.tsx`, `src/__tests__/components/LotMapSection.test.tsx`
  - **Hecho cuando:** la sección muestra leyenda binaria únicamente con `Disponible` (`#87aa88`) y `No disponible` (`#c58b7b`), preselecciona el primer `DISPONIBLE` en orden ascendente (y cubre el caso 100% `NO_DISPONIBLE`), sincroniza SVG ↔ selector auxiliar ↔ panel lateral y `npm test` pasa todos los tests de `LotMapSection.test.tsx` + `npx tsc --noEmit`.

- [x] **T-13 `[Paralelo — Dev A]` — Implementar modal lazy de videos de Google Drive (`DriveVideoModal`) + tests de componente**
  - **Cubre:** `RF-6.1`, `RF-6.2`, `RF-6.3`, `RF-6.4`, `RNF-2`, `RNF-3`
  - **Archivos:** `src/features/video-modal/DriveVideoModal.tsx`, `src/__tests__/components/DriveVideoModal.test.tsx`
  - **Hecho cuando:** no existe ningún `<iframe>` en el DOM cuando está cerrado, al abrir muestra indicador de carga inicial mientras monta `drive.google.com/file/d/{id}/preview`, dispara estado de error si falla o supera `8000 ms` mostrando botón **Reintentar** y enlace externo para abrir en nueva pestaña, desmonta el `<iframe>` al cerrar y `npm test` (con *fake timers* para 8 s) pasa al 100% + `npx tsc --noEmit`.

- [x] **T-14 `[Paralelo — Dev A]` — Implementar sección de galería fotográfica y videos bajo demanda (`MediaGallerySection`)**
  - **Cubre:** `RF-6.1`, `RF-10.1`, `RNF-2`
  - **Archivos:** `src/features/video-modal/MediaGallerySection.tsx`
  - **Hecho cuando:** las fotos y videos con `status: 'pending'` renderizan `<MediaPlaceholder />` inerte (no clickeable), los videos con `status: 'ready'` renderizan tarjeta ligera con botón de reproducción accesible (`>= 44×44px`) que abre `DriveVideoModal` y `npx tsc --noEmit` + `npm run build` pasan sin errores.

- [x] **T-15 `[Paralelo — Dev A]` — Implementar vista parametrizada de proyecto (`ProjectPage`)**
  - **Cubre:** `RF-3.1`, `RF-3.2`, `RF-3.3`, `RF-4.1`–`RF-4.5`, `RF-6.1`
  - **Archivos:** `src/pages/ProjectPage.tsx`
  - **Hecho cuando:** renderiza Hero dividido en `hero-project` (`#f0f0e8`, grilla asimétrica `lg+`), `LotMapSection` sobre `cream`, `MediaGallerySection` sobre `sand`/`sage-soft` y banda de cierre en `green-close` (`#334639`) con titular breve y CTA **"Dejar una consulta"** que navega a `/#contacto` (sin formulario embebido en la vista de proyecto), y pasa `npx tsc --noEmit` + `npm run build`.

---

## Fase 2B — Carril Paralelo Dev B (Inicio, 404, Formulario, Privacidad y Worker `/api/contactos`)
*Puede ejecutarse en paralelo con la Fase 2A una vez cerrada `T-07`.*

- [x] **T-16 `[Paralelo — Dev B]` — Crear datos de copy institucional por defecto y aviso legal Ley 25.326 con versión**
  - **Cubre:** `RF-2.1`, `RF-2.3`, `RF-9.4`, `RF-10.1`, `RNF-5`, `RNF-6`
  - **Archivos:** `src/data/siteCopy.ts`, `src/data/privacyPolicy.ts`
  - **Hecho cuando:** todos los textos en español rioplatense (Hero Home, Historia, Misión, Visión, pasos del proceso, vista 404, resumen + texto completo Ley 25.326 con `version` y `isFinalLegalText: false`) están tipados sin precios numéricos, sin menciones a PDFs ni notificaciones por e-mail y pasan `npx tsc --noEmit`.

- [x] **T-17 `[Paralelo — Dev B]` — Implementar vista `HomePage` y vista sobria `NotFoundPage` (404)**
  - **Cubre:** `RF-1.5`, `RF-2.1`, `RF-2.2`, `RF-2.3`, `RF-7.1`, `RNF-1`
  - **Archivos:** `src/pages/HomePage.tsx`, `src/pages/NotFoundPage.tsx`
  - **Hecho cuando:** `HomePage` compone Hero sobre `cream`, Historia/Misión/Visión, tarjetas de *Vista Alta I* y *Vista Alta El Peral* (enlazando a `/vista-alta-i` y `/vista-alta-el-peral`), pasos del proceso numerados en `clay` (`#b18e78`) y sección `#contacto`; `NotFoundPage` muestra error 404 sobrio con botón a `/`; ambos pasan `npx tsc --noEmit` + `npm run build`.

- [x] **T-18 `[Paralelo — Dev B]` — Implementar validación cliente (`contactValidation.ts`) y cliente HTTP con timeout 12 s / offline (`contactClient.ts`) + tests unitarios**
  - **Cubre:** `RF-7.2`, `RF-7.3`, `RF-7.4`, `RF-8.3`, `RF-8.5`
  - **Archivos:** `src/lib/contactValidation.ts`, `src/lib/contactClient.ts`, `src/__tests__/unit/contactValidation.test.ts`
  - **Hecho cuando:** la validación aplica `trim`, rechaza campos obligatorios vacíos/solo espacios, exige `nombre` (2–100), `telefono` (7–25, mínimo 7 dígitos, caracteres permitidos), `consulta` (10–1000), `consentimiento === true`, exige `localidad` (1-100) y permite `email` (formato válido, máximo 150) vacío y preserva acentos/saltos/emojis; `contactClient.ts` detecta `navigator.onLine === false` y corta a los `12 000 ms` con `AbortController`; `npm test` pasa al 100% + `npx tsc --noEmit`.

- [x] **T-19 `[Paralelo — Dev B]` — Implementar modal accesible de Aviso de Privacidad Ley 25.326 (`PrivacyModal`)**
  - **Cubre:** `RF-7.2`, `RF-9.4`, `RNF-3`
  - **Archivos:** `src/features/contact-form/PrivacyModal.tsx`
  - **Hecho cuando:** reutiliza `<Modal>`, renderiza el texto legal completo y versión desde `src/data/privacyPolicy.ts` respetando `DESIGN.md` (`paper`, `border-line`, `rounded-none`), permite lectura con teclado y cierre limpio sin reiniciar ni afectar el estado del formulario, y pasa `npx tsc --noEmit` + `npm run build`.

- [x] **T-20 `[Paralelo — Dev B]` — Implementar formulario editorial (`ContactForm`, `ContactSection`) + tests de componente**
  - **Cubre:** `RF-7.1`, `RF-7.2`, `RF-7.3`, `RF-7.4`, `RF-7.5`, `RF-8.3`, `RF-8.4`, `RF-8.5`, `RF-9.3`, `RF-9.4`, `RNF-3`, `RNF-6`
  - **Archivos:** `src/features/contact-form/ContactForm.tsx`, `src/features/contact-form/ContactSection.tsx`, `src/__tests__/components/ContactForm.test.tsx`
  - **Hecho cuando:** el formulario usa inputs `bg-transparent border-b border-input-line rounded-none`, rotula explícitamente `Localidad *` y `E-mail (opcional)`, incluye aceptación breve; el enlace a `PrivacyModal` permanece en el Footer, campo honeypot oculto (`_hp`), bloqueo anti doble clic (`aria-busy="true"`), feedback `role="status"`/`aria-live="polite"` solo tras `2xx`, conservación de datos + botones **Reintentar** y **WhatsApp genérico** ante error/offline/timeout 12 s, aviso específico ante `429`, y `npm test` pasa todos los tests de `ContactForm.test.tsx` + `npx tsc --noEmit`.

- [x] **T-21 `[Paralelo — Dev B]` — Implementar tipos, validación y sanitización anti-fórmulas del Worker + tests unitarios**
  - **Cubre:** `RF-7.2`, `RF-7.3`, `RF-7.4`, `RF-9.2`, `RNF-4`
  - **Archivos:** `functions/lib/types.ts`, `functions/lib/validate.ts`, `functions/lib/sanitize.ts`, `src/__tests__/unit/sanitize.test.ts`
  - **Hecho cuando:** `validate.ts` aplica las mismas reglas exactas que el frontend (más verificación de `versionAviso`), `sanitize.ts` escapa prefijos `=`, `+`, `-`, `@` (incluyendo precedidos por saltos/tabs) preservando acentos/saltos/emojis, y `npm test` + `npx tsc -p tsconfig.worker.json --noEmit` pasan al 100%.

- [x] **T-22 `[Paralelo — Dev B]` — Implementar rate-limiting en Cloudflare KV (5 envíos / 10 min) y cliente Google Sheets API v4 (Web Crypto JWT)**
  - **Cubre:** `RF-8.1`, `RF-8.2`, `RF-9.1`, `RF-9.3`, `RNF-4`
  - **Archivos:** `functions/lib/rateLimit.ts`, `functions/lib/googleSheets.ts`
  - **Hecho cuando:** `rateLimit.ts` hashea la IP con `SHA-256` (sin almacenar IP en claro), aplica ventana deslizante de 5 envíos / 600 s en `RATE_LIMIT_KV` y calcula `retryAfterSec`; `googleSheets.ts` firma JWT `RS256` con Web Crypto API, obtiene access token y ejecuta `append` en `Consultas!A:I` con `valueInputOption=RAW` y timeout interno de 9 s; pasa `npx tsc -p tsconfig.worker.json --noEmit`.

- [x] **T-23 `[Paralelo — Dev B]` — Implementar endpoint `POST /api/contactos` + tests de integración del Worker**
  - **Cubre:** `RF-8.1`, `RF-8.2`, `RF-8.4`, `RF-8.5`, `RF-9.1`, `RF-9.2`, `RF-9.3`, `RNF-4`
  - **Archivos:** `functions/api/contactos.ts`, `src/__tests__/worker/contactos.test.ts`
  - **Hecho cuando:** el endpoint valida CORS (`ALLOWED_ORIGIN`), límite de tamaño (8 KB), descarta `_hp` silenciosamente con `200` y 0 escrituras en Sheets, devuelve `429` + `Retry-After` al 6.º envío en 10 min, devuelve `400` con `fieldErrors` en payload inválido, genera `idConsulta` y `fechaAlta` automáticamente, escribe `"SI (<versionAviso>)"` y `"Pendiente"`, devuelve `201` solo tras confirmación real de Sheets y `500/502/504` ante fallo; `npm test` y `npx tsc -p tsconfig.worker.json --noEmit` pasan al 100%.

---

## Fase 3 — Integración, Auditoría UI (`DESIGN.md` / `impeccable`) y Calidad (Secuencial)

- [x] **T-24 — Integración final de vistas, enlaces `#contacto` y `PrivacyModal` en Footer**
  - **Cubre:** `RF-1.1`–`RF-1.5`, `RF-3.2`, `RF-5.4`, `RF-7.1`, `RF-9.4`
  - **Archivos:** `src/App.tsx`, `src/components/layout/Footer.tsx`
  - **Hecho cuando:** todas las rutas (`/`, `/vista-alta-i`, `/vista-alta-el-peral`, `*`) montan sus páginas finales, hacer clic en "Contacto" (Header/Footer) o **"Dejar una consulta"** (cierre de proyectos) navega a `/#contacto` con scroll accesible, el enlace de privacidad del footer abre `PrivacyModal`, y `npx tsc --noEmit` + `npm test` + `npm run build` pasan sin errores.

- [x] **T-25 — Auditoría y pulido UI/UX y accesibilidad (subordinada estrictamente a `DESIGN.md`)**
  - **Cubre:** `RF-1.3`, `RF-4.2`, `RF-6.2`, `RF-6.3`, `RF-9.4`, `RNF-1`, `RNF-3`, `RNF-6`
  - **Archivos:** `src/styles/theme.css` y ajustes puntuales en componentes UI si se detectan desviaciones
  - **Hecho cuando:** *(pudiendo apoyarse en skills de `impeccable` como `audit`/`polish`/`adapt`, siempre subordinados a `DESIGN.md`)* se verifica sin fallos: cero scroll horizontal en `360px`, `768px`, `1024px` y `1440px`; targets táctiles `>= 44×44 px`; contraste WCAG 2.1 AA (`4.5:1` / `3:1`); `:focus-visible` `#a98b58` en todos los controles; *focus trap*, bloqueo de scroll y retorno de foco en `DriveVideoModal` y `PrivacyModal`; `prefers-reduced-motion: reduce`; cero fuentes/colores/sombras/radios fuera de `DESIGN.md`; copy en español rioplatense; y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [x] **T-26 — Verificación de rendimiento (Lighthouse >= 85), seguridad del bundle y prueba local con Wrangler**
  - **Cubre:** `RF-5.3`, `RF-6.1`, `RF-9.1`, `RNF-2`, `RNF-4`
  - **Archivos:** `package.json`, `wrangler.toml` (solo si requiere ajuste de scripts/headers)
  - **Hecho cuando:** sobre el build de producción ejecutado con `wrangler pages dev` se confirma Lighthouse `Performance >= 85` y `FCP < 2 s` en simulación 4G estándar, `0` peticiones a Google Drive en carga inicial, `0` credenciales/secretos en `dist/`, `0` llamadas a `/api/contactos` al pulsar enlaces de WhatsApp, y `npm run build` + `npm test` pasan en verde.

---

## Fase 4 — Cierre del Hito A (Revisión interna / validación con cliente)

- [x] **T-27 — Validación integral y entrega de preview del Hito A**
  - **Cubre:** `RF-10.1`, `RNF-1`–`RNF-6` (verificación completa de criterios del Hito A de `spec.md`)
  - **Archivos:** `specs/001-sitio-web-garu-mvp/spec.md` (solo revisión), `specs/001-sitio-web-garu-mvp/tasks.md`
  - **Hecho cuando:** pasan `npx tsc --noEmit`, `npx tsc -p tsconfig.worker.json --noEmit`, `npm test` y `npm run build`; se verifica manualmente cada checkbox del **Hito A** en `spec.md` (incluyendo placeholders inertes y no clickeables para fotos/videos pendientes y ausencia de botones "Simular envío" o barras de descarga de demo) y el preview está listo para validación con Ga/Ru Desarrollos.

---

## Fase 5 — Cierre del Hito B (Publicación en producción · Bloqueado por insumos de Ga/Ru)
*No bloquea el desarrollo ni el Hito A; cada tarea se desbloquea al recibir el insumo definitivo correspondiente de Ga/Ru Desarrollos.*

- [ ] **T-28 `[Bloqueado por Ga/Ru]` — Cargar número oficial de WhatsApp y plantillas definitivas**
  - **Cubre:** `RF-5.1`, `RF-5.2`, `RF-5.4`, `RF-8.5`, `RF-10.2`, `RNF-5`
  - **Archivos:** `src/data/whatsapp.ts`
  - **Hecho cuando:** se reemplaza el número de prueba por el número comercial definitivo de Ga/Ru, se actualizan las 4 plantillas aprobadas, `isPlaceholderNumber` queda en `false`, y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-29 `[Bloqueado por Ga/Ru]` — Cargar textos institucionales y descriptivos definitivos**
  - **Cubre:** `RF-2.1`, `RF-3.1`, `RF-10.2`, `RNF-5`, `RNF-6`
  - **Archivos:** `src/data/siteCopy.ts`, `src/data/projects/vista-alta-i.json`, `src/data/projects/vista-alta-el-peral.json`
  - **Hecho cuando:** Historia, Misión, Visión, pasos del proceso y descripciones de *Vista Alta I* y *Vista Alta El Peral* contienen el texto definitivo aprobado por el cliente sin textos por defecto, y pasan `npx tsc --noEmit` + `npm run build`.

- [ ] **T-30 `[Bloqueado por Ga/Ru]` — Cargar inventario definitivo de parcelas (~60) y geometrías finales**
  - **Cubre:** `RF-4.1`, `RF-4.3`, `RF-4.4`, `RF-4.5`, `RF-10.2`, `RNF-5`
  - **Archivos:** `src/data/projects/vista-alta-i.json`, `src/data/projects/vista-alta-el-peral.json`
  - **Hecho cuando:** todas las parcelas reflejan identificación real, superficie final aprobada, estado binario real (`DISPONIBLE` / `NO_DISPONIBLE`), `price: "A consultar"` y geometría SVG alineada a la vista aérea definitiva; pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-31 `[Bloqueado por Ga/Ru]` — Cargar fotografías definitivas optimizadas y videos reales de Google Drive**
  - **Cubre:** `RF-6.1`–`RF-6.4`, `RF-10.2`, `RNF-2`, `RNF-5`
  - **Archivos:** `public/images/*`, `src/data/projects/vista-alta-i.json`, `src/data/projects/vista-alta-el-peral.json`
  - **Hecho cuando:** todas las imágenes reales están optimizadas (formato moderno y dimensiones explícitas sin CLS), todos los videos tienen su `driveFileId` definitivo con `status: 'ready'`, no queda ningún activo con `status: 'pending'` y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-32 `[Bloqueado por Ga/Ru]` — Cargar aviso de privacidad definitivo (Ley 25.326) y versión oficial**
  - **Cubre:** `RF-7.2`, `RF-8.1`, `RF-9.4`, `RF-10.2`, `RNF-4`, `RNF-5`
  - **Archivos:** `src/data/privacyPolicy.ts`
  - **Hecho cuando:** el texto legal completo, responsable de base de datos, canal de derechos y `version` oficial aprobados por Ga/Ru están cargados con `isFinalLegalText: true`, y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-33 `[Bloqueado por Ga/Ru]` — Configurar entorno productivo en Cloudflare y validar salida a producción (Hito B)**
  - **Cubre:** `RF-8.1`, `RF-8.4`, `RF-9.1`, `RF-10.2`, `RNF-2`, `RNF-4`
  - **Archivos:** `wrangler.toml`, `specs/001-sitio-web-garu-mvp/tasks.md`
  - **Hecho cuando:** están configurados en Cloudflare los Secrets reales (`GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`), `ALLOWED_ORIGIN` productivo y `RATE_LIMIT_KV`; la verificación de release confirma `0` activos `pending`, `isPlaceholderNumber === false`, `isFinalLegalText === true` y `0` rastros de prototipo; una prueba real desde el dominio productivo crea exactamente 1 fila en la hoja privada con estado `"Pendiente"` y un clic de WhatsApp crea `0` filas; y Lighthouse en producción alcanza `>= 85`.

## Portada de Inicio

- [x] **T-34 - Integrar el video de Ga/Ru en Inicio (RF-2.4)**
  - Verificar en escritorio y celular el encuadre, el título, ambas acciones, la pausa y la imagen fija ante error o movimiento reducido.

## Revisión local de Villa Bastías (RVB)

- [x] **T-RVB-01 — Composición editorial de siete secciones:** componentes propios, recursos reales, sin datos nuevos sin confirmar.
- [x] **T-RVB-02 — Explorador fuente y CTA contextual:** geometría existente sin cambios, selección y zoom accesibles, consulta con contexto válido; sin superficies/estados inventados.
- [x] **T-RVB-03 — Integración aislada y navegación:** lazy route dedicada, deep links, foco, CTA; preservar Home/El Peral/Header/Footer/backend.
- [x] **T-RVB-04 — QA local:** typechecks, pruebas, build, navegador desktop/mobile, teclado, reducción de movimiento y regresiones; sin publicación.

Validación local: TypeScript frontend/Worker, 71 pruebas Vitest, build de producción temporal, Chrome y WebKit automatizado (320–1920 px, horizontal, movimiento reducido), 100 referencias del plano intactas, foco/anclas, selección lista/teclado, zoom y enlaces WhatsApp contextuales; Inicio y El Peral sin regresiones en los flujos probados. No se realizaron envíos comerciales ni publicación. Pendientes antes de producción: Safari físico, pin/accesos exactos, inventario comercial y su enlace validado con el formulario, y evidencia/estado de servicios definitivo.

### Iteración 2 — RVB-06 y RVB-07

- [x] **T-RVB-05 — Composición compacta:** fusionar territorio, reducir altura y variar composiciones; conservar recursos aprobados.
- [x] **T-RVB-06 — QA local de iteración 2:** repetir typecheck, pruebas y build; comparar altura, mapa, accesibilidad, movimiento reducido, navegación y aislamiento.

Validación iteración 2: typecheck frontend/Worker, 71/71 pruebas Vitest y build temporal correctos; 10/10 combinaciones de Chrome y WebKit automatizado, 320–1920 px, orientación horizontal y movimiento reducido. Comparación de altura total Villa (sin Header/Footer): escritorio 1440×900, 4738→3924 px (-17,2 %), territorio 1420→577 px, SVG 813×558→1049×849 px; móvil 393×852, 4905→4422 px (-9,85 %), territorio 1223→1024 px y SVG 359×291 px. Seis secciones, H1 e ID de plano únicos, 100 referencias, estados de selección/zoom, anclas accesibles y WhatsApp contextual; Home/El Peral conservados en ambas compilaciones. Cero solicitudes comerciales. Safari físico, pin del desarrollo, accesos e inventario definitivo siguen pendientes. Sin commit, push ni deploy.

### Iteración 3 — RVB-08 a RVB-10

- [x] **T-RVB-07 — Recorrido comercial:** fusionar información y servicios; plano antes de galería; ubicación compacta; componentes independientes.
- [x] **T-RVB-08 — QA local:** validar estructura y recursos únicos, responsive, anclas, mapa y regresiones; typecheck, pruebas y build.

Validación iteración 3: TypeScript frontend/Worker y build temporal correctos; 76/76 pruebas (5 nuevas, incluidos casos galería vacía, 1/2/3 fotos y duplicados). Chrome a 320, 393, 768 y 1440 px y WebKit automatizado a 393 px: orden aprobado, 4 fotos únicas (hero + 3 galería), 3 ilustraciones, 100 referencias de parcela, selección/zoom/anclas y movimiento reducido; sin desbordamientos, errores ni envíos. Home y El Peral comprobados sin secciones nuevas. Altura 1440: 3924 a 3463 px; 393: 4422 a 4069 px. Sin commit, push ni deploy.

### Plano técnico — RVB-11

- [x] **T-RVB-09 — Cotejo y catálogo:** leer PDF, cotejar independientemente, registrar superficies/cotas verificadas y pendientes.
- [x] **T-RVB-10 — Representación:** cotas de selección y ficha, zoom, accesibilidad y controles existentes.
- [x] **T-RVB-11 — QA local:** pruebas de parser, polígonos de 4/5/6 lados, selección/zoom/estado inicial, build y regresiones.

Validacion RVB-11: 100 superficies del anteproyecto, 392 de 412 segmentos con cotas cotejadas; 20 sin asociacion por simplificaciones del trazado en 9 lotes. 86/86 Vitest, TypeScript y build correctos. Chrome 320/393/1440 y WebKit 393: 12 parcelas por configuracion, sin colisiones de cotas ni numeros en la muestra. Vigencia documental y disponibilidad pendientes.

- [x] **T-RVB-12 - Hero Villa Bastias:** optimizar imagen nueva y validar desktop/mobile sin afectar otras paginas.


### RVB-13 — Refinamiento de presentación e infraestructura

- [x] **T-RVB-13 — Bloque compacto y entrada editorial:** copy literal, aviso común, infraestructura prevista, SVG originales, composición horizontal adaptable, transición única sin scroll forzado, fallback accesible, pruebas y verificación local. Solo datos, componente/CSS de overview y tests correspondientes; sin commits ni deploy.

Validación RVB-13: TypeScript frontend/Worker, 89/89 Vitest (13 suites, tres pruebas nuevas), build de producción temporal correcto. Chrome 320/393/768/1024/1440/1920 px y WebKit automatizado 393/1440 px: sin desbordamiento, etiquetas completas y tres diagramas sin fotos. Altura anterior→nueva: 320 711→485 px, 393 665→466 px, 768 430→374 px, 1024 345→306 px y 1440 417→378 px. Secuencia única de 920 ms observada en Chrome/WebKit, no repite al regresar; preferencia reducida y cambio en vivo muestran contenido completo. Home y El Peral cargan sin el módulo nuevo, sin errores ni desbordamiento en los recorridos probados. Sin commit, push, deploy ni solicitudes externas.

- [x] **T-RVB-14 - Retirar galeria:** instancia y ancla retiradas; fotos intactas, Chrome y WebKit 393/1440 sin hueco residual ni errores.

- [x] **T-RVB-15 - Ubicacion y cierre:** enlace a localidad, sin mapa; cierre arena con CTA primario verde y secundario borde verde. QA local.

Validacion RVB-15: Chrome 320/393/1440 y WebKit 393/1440; enlace localidad y WhatsApp sin solicitudes comerciales; fondo arena, footer intacto, galeria ausente, cero desbordes, TypeScript y build correctos.

- [x] **T-RVB-16 - Refinar Hero original:** foto sin tinte, sombra localizada, encuadre y caption retirado; QA local.

Validacion RVB-16: Chrome 393/1024/1440/1920 y WebKit 393/1440, imagen decodificada, sin filtro ni etiqueta, sombra neutra solo bajo el texto en desktop, sin desbordes ni errores, altura conservada, TypeScript, Vitest y build correctos. Safari fisico pendiente. Sin commit, push ni deploy.

RVB-16 ajuste final aprobado: retirar tambien la sombra localizada y el text-shadow. Mantener posicion, composicion y foto sin capas ni filtros.

- [x] **T-RVB-17 - Encuadre equilibrado:** conservar Hero original, cielo/cordillera y predio, sombra negra progresiva solo desktop. QA local.

RVB-17 detalle: header reserva 77/65px pero barra compacta usa 68/58px. Ajustar altura del wrapper al alto real exclusivamente en ruta Villa Bastias mediante selector :has, mantener navbar y demas rutas sin cambios.

QA RVB-17: encuadre y contraste visual Chrome 393/1024/1440/1920 y WebKit 393/1440; franja 7/9px eliminada, gap 0px, reserva El Peral intacta; typecheck/build correctos. Sin commit ni push.

RVB-18: retirar solo leyenda introductoria del plano editorial Villa Bastias, conservar datos del anteproyecto, cotas y disponibilidad a confirmar; vista no editorial intacta.

RVB-19: integrar A+B simplificado en ruta Villa Bastias; plano completo sin zoom/pan/filtros, selector y limpieza, ficha aislada con cotas literales, datos de fuente y disponibilidad, contexto WA/formulario validado por ID. Componente reusable, resto intacto. QA responsive y capturas.

RVB-20: titular principal de portadas individuales Villa Bastias y El Peral sin prefijo Vista Alta; nombres comerciales de datos, Home, SEO, rutas y contacto intactos.

RVB-20 ajustes: bloque Villa hero subido 28px desktop; notas tecnicas individuales no visibles, se conservan en catalogo y la ficha conserva la aclaracion de anteproyecto y cotas no confirmadas.

RVB-21: refinar A+B aprobado; aumentar encuadre completo y contraste de manzanas, ampliar dibujo de lote entre 30-40%, cotas accesibles, retirar tabla visual si son legibles, restaurar observaciones plegadas y explicitar aristas pendientes, mantener seleccion verde y contactos. No cambios en datos ni otras secciones.

RVB-22: eliminar avisos repetitivos del plano y referencia visible en cierre. Disponibilidad desconocida se presenta Sin informacion; lados no documentados Sin cota y conteo documental. Datos fuente, observaciones plegadas y contexto de consultas intactos.

REP-01: implementar El Peral reutilizando la pagina individual, contenido y fotografia propios, plano fuente cotejado con PDF 5-Proyecto (98 referencias dibujadas, nota de 97 pendiente), cotas y superficies solo literales, consultas contextuales, sin galerias ni publicacion. Mantener Villa y Home visualmente intactos.

REP-01 completado: 98 referencias SVG cotejadas, 34 superficies y 115/410 cotas impresas; 64 superficies y 295 aristas sin dato individual; visacion vacia, discrepancia 97/98. TypeScript frontend/worker, 95/95 Vitest y build OK. Chrome 320/393/768/1366/1440 y WebKit 393/1440 sin desbordes; 98 selecciones con cotas y enlaces contextuales sin solicitudes reales; Home/Villa verificados. Sin commit, push ni deploy.


REP-02: Revisión de cotas repetidas en El Peral, mediante congruencia de tramos del PDF vectorial original y cotejo de cotas literales. 133 cotas adicionales trazadas a su referencia impresa (248/410 en total). Superficies, disponibilidad y geometría sin cambios. Se conservan 162 aristas sin dato suficiente; sin publicación.


- [x] REF-23: D01-D06,D08,D09 (auditoria 23/12), verificar seis anchos en las tres rutas, capturas comparativas y puntuacion. Sin publicacion.

REF-23 completado 23/12: D01-D06, D08-D09; TSC frontend/worker, 96/96 Vitest, build y 18/18 combinaciones de las tres rutas. Sin overflow, imagen rota ni pageerror. Safari fisico pendiente. Sin commit/push/deploy.
