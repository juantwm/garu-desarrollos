# Tasks — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

Plan de ejecución atómico sincronizado con el producto real (`specs/001-sitio-web-garu-mvp/spec.md` y `specs/001-sitio-web-garu-mvp/plan.md`), subordinado a `DESIGN.md`, `docs/constitucion.md` y `AGENTS.md`.

> **Regla de ejecución (`AGENTS.md` Regla 8):** ejecutar **una sola tarea a la vez**, validar `npx tsc --noEmit`, `npx tsc -p tsconfig.worker.json --noEmit`, `npm test` y `npm run build`, marcar `[x]` y detenerse.

---

## Mapa de fases y estado actual

1. **Fase 1 (`T-01` a `T-07`) — Fundación compartida:** Completa (`[x]`).
2. **Fase 2A (`T-08` a `T-15`) y Fase 2B (`T-16` a `T-23`) — Implementación inicial y evolución editorial:** Completa (`[x]`). *(Nota: las vistas de proyecto y el plano evolucionaron a `DevelopmentProjectPage` + `ArchitecturalLotMap` con 100 + 98 parcelas y se retiró la galería de videos de Drive del alcance activo; `localidad` pasó a ser obligatoria en cliente, Worker y aviso legal).*
3. **Fase 3 (`T-24` a `T-26`) y Fase 4 (`T-27`) — Integración, auditoría y Hito A:** Completa (`[x]`).
4. **Fase 5 (`T-28` a `T-33`) — Cierre Hito B (Publicación en producción · insumos de Ga/Ru):** `T-28` ya cumplida (`5492622699693`); `T-29`–`T-33` pendientes de validación final / insumos del cliente.
5. **Fase 6 (`T-34` a `T-37`) — Estabilización, limpieza y pulido técnico previo a producción:** Bloque activo de tareas ejecutables de inmediato (no bloqueadas por el cliente salvo confirmación de cota en `T-35` si faltara en fuente).

---

## Fase 1 — Fundación compartida (Secuencial)

- [x] **T-01 — Inicializar proyecto base, TypeScript strict, Tailwind CSS, Vitest y Wrangler**
  - **Cubre:** `RNF-2`, `RNF-4`
  - **Archivos:** `package.json`, `tsconfig.json`, `tsconfig.worker.json`, `vite.config.ts`, `wrangler.toml`, `.env.example`, `index.html`, `public/favicon.svg`
  - **Hecho cuando:** están instaladas únicamente las dependencias justificadas en `plan.md`, `strict: true` y `noUncheckedIndexedAccess: true` están activos en ambos `tsconfig`, `.env.example` lista las variables sin valores reales, y `npx tsc --noEmit` + `npm run build` terminan con código `0`.

- [x] **T-02 — Configurar tokens de `DESIGN.md`, tipografías locales, `:focus-visible` y `prefers-reduced-motion`**
  - **Cubre:** `RNF-1`, `RNF-2`, `RNF-3`
  - **Archivos:** `src/styles/theme.css`, `src/main.tsx`
  - **Hecho cuando:** todos los tokens de `DESIGN.md`, fuentes `@fontsource/instrument-serif` y `@fontsource/dm-sans`, `:focus-visible` (`#a98b58`) y `@media (prefers-reduced-motion: reduce)` están definidos y compilando con `npm run build`.

- [x] **T-03 — Definir contratos de tipos TypeScript estrictos (sin `any`)**
  - **Cubre:** `RF-4.1`, `RF-4.5`, `RF-8.1`, `RNF-5`
  - **Archivos:** `src/types/project.ts`, `src/types/contact.ts`, `src/types/site.ts`
  - **Hecho cuando:** los contratos estrictos compilan con `npx tsc --noEmit` sin ningún `any`.

- [x] **T-04 — Crear configuración base de WhatsApp, semilla mínima de proyectos y utilidades puras con tests unitarios**
  - **Cubre:** `RF-4.3`, `RF-5.1`, `RF-5.2`, `RF-5.3`, `RF-5.4`, `RNF-5`
  - **Archivos:** `src/data/whatsapp.ts`, `src/data/projects/*`, `src/lib/lots.ts`, `src/lib/whatsappUrl.ts`, `src/__tests__/unit/lots.test.ts`, `src/__tests__/unit/whatsappUrl.test.ts`
  - **Hecho cuando:** utilidades puras y tests unitarios pasan con `npm test` y `npx tsc --noEmit`.

- [x] **T-05 — Implementar primitivos UI editoriales congelados (`0px` radius y pill binario)**
  - **Cubre:** `RF-4.1`, `RF-10.1`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/components/ui/Button.tsx`, `src/components/ui/Eyebrow.tsx`, `src/components/ui/StatusPill.tsx`, `src/components/ui/MediaPlaceholder.tsx`
  - **Hecho cuando:** primitivos cumplen `DESIGN.md`, altura táctil `>= 44px` y pasan `npx tsc --noEmit` + `npm run build`.

- [x] **T-06 — Implementar componente `<Modal>` base accesible**
  - **Cubre:** `RF-9.4`, `RNF-3`
  - **Archivos:** `src/components/ui/Modal.tsx`
  - **Hecho cuando:** aplica `role="dialog"`, `aria-modal="true"`, *focus trap*, bloqueo de scroll, cierre por botón/Escape/overlay y retorno de foco.

- [x] **T-07 — Implementar Shell (`SiteLayout`, `Header`, `Footer`) y enrutador SPA base con manejo de `#contacto`**
  - **Cubre:** `RF-1.1`–`RF-1.5`, `RF-5.4`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/components/layout/SiteLayout.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`, `src/App.tsx`
  - **Hecho cuando:** existen rutas `/`, `/vista-alta-i`, `/vista-alta-el-peral`, `*`, menú móvil autocerrable y footer `#25352c` con WhatsApp general.

---

## Fase 2A — Carril Dev A (Proyectos y Plano Interactivo)

- [x] **T-08 `[Dev A]` — Datasets tipados de *Vista Alta I* y *Vista Alta El Peral*** *(evolucionado a 100 + 98 parcelas en `source-plans/` y `dimensions/`)*
  - **Cubre:** `RF-3.1`, `RF-4.1`, `RF-4.3`, `RF-4.5`, `RNF-5`
  - **Archivos:** `src/features/lot-map/source-plans/*.json`, `src/data/projects/dimensions/*.json`, `src/data/projects/*Editorial.ts`
  - **Hecho cuando:** ambos desarrollos cuentan con geometrías trazadas y catálogos de dimensiones/cotas compilando sin errores.

- [x] **T-09 `[Dev A]` — Plano SVG interactivo responsivo** *(evolucionado a `ArchitecturalLotMap.tsx`)*
  - **Cubre:** `RF-4.1`, `RF-4.4`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/features/lot-map/ArchitecturalLotMap.tsx`, `src/features/lot-map/ArchitecturalLotMap.css`, `src/features/lot-map/sourcePlan.ts`
  - **Hecho cuando:** el plano muestra las 100 / 98 parcelas agrupadas por manzana con roving `tabIndex` (flechas, `Home`, `End`, `Enter`/`Space`) sin desborde en `360px`.

- [x] **T-10 `[Dev A]` — Selector auxiliar de parcelas para móvil (`360px`) y teclado** *(integrado en `ArchitecturalLotMap.tsx`)*
  - **Cubre:** `RF-4.4`, `RF-4.5`, `RNF-1`, `RNF-3`
  - **Archivos:** `src/features/lot-map/ArchitecturalLotMap.tsx`
  - **Hecho cuando:** el `<select>` con `<optgroup>` por manzana y el botón móvil `"Ver ficha"` sincronizan con el plano y la ficha.

- [x] **T-11 `[Dev A]` — Ficha arquitectónica lateral con cotas y consultas contextuales** *(integrada en `ArchitecturalLotMap.tsx`)*
  - **Cubre:** `RF-4.4`, `RF-4.5`, `RF-5.1`, `RF-5.2`, `RF-5.3`, `RNF-3`
  - **Archivos:** `src/features/lot-map/ArchitecturalLotMap.tsx`, `src/features/lot-map/parcelDimensions.ts`
  - **Hecho cuando:** muestra superficie documentada, disponibilidad (`Disponible` / `No disponible` / `Sin información`), dibujo ampliado con cotas literales, sin precio exhibido, WhatsApp directo y enlace `/?proyecto=...&parcela=...#contacto`.

- [x] **T-12 `[Dev A]` — Integración y pruebas del módulo de plano interactivo**
  - **Cubre:** `RF-4.1`–`RF-4.5`, `RF-5.1`–`RF-5.3`
  - **Archivos:** `src/features/lot-map/*`, `src/__tests__/components/*`
  - **Hecho cuando:** el plano arquitectónico y sus pruebas pasan `npm test` y `npx tsc --noEmit`.

- [x] **T-13 `[Dev A]` — Modal lazy de videos Drive** *(retirado del alcance activo en revisión editorial; archivo legado marcado para limpieza en `T-34`)*
  - **Cubre:** `RF-6` (`[RETIRADO]`)
  - **Archivos:** `src/features/video-modal/DriveVideoModal.tsx` (a retirar en `T-34`)
  - **Hecho cuando:** retirado de las vistas activas y programado para eliminación limpia en `T-34`.

- [x] **T-14 `[Dev A]` — Galería de videos Drive** *(retirada del alcance activo en revisión editorial; archivo legado marcado para limpieza en `T-34`)*
  - **Cubre:** `RF-6` (`[RETIRADO]`)
  - **Archivos:** `src/features/video-modal/MediaGallerySection.tsx` (a retirar en `T-34`)
  - **Hecho cuando:** retirada de las vistas activas y programada para eliminación limpia en `T-34`.

- [x] **T-15 `[Dev A]` — Vista parametrizada de proyecto (`DevelopmentProjectPage`, `VillaBastiasPage`, `ElPeralPage`)**
  - **Cubre:** `RF-3.1`, `RF-3.2`, `RF-3.3`, `RF-4.1`–`RF-4.5`
  - **Archivos:** `src/pages/DevelopmentProjectPage.tsx`, `src/pages/VillaBastiasPage.tsx`, `src/pages/ElPeralPage.tsx`, `src/components/villa-bastias/*`, `src/components/development/*`
  - **Hecho cuando:** ambas vistas montan hero fotográfico a sangre completa, `DevelopmentOverview`, `ArchitecturalLotMap`, `DevelopmentLocation` (Google Maps) y banda de cierre con CTAs directos a WhatsApp (`"Coordinar una visita"` y `"Consultar por WhatsApp"`).

---

## Fase 2B — Carril Dev B (Inicio, 404, Formulario, Privacidad y Worker `/api/contactos`)

- [x] **T-16 `[Dev B]` — Copy institucional, configuración de portada y aviso legal Ley 25.326 con versión**
  - **Cubre:** `RF-2.1`, `RF-2.3`, `RF-9.4`, `RNF-5`, `RNF-6`
  - **Archivos:** `src/data/siteCopy.ts`, `src/data/privacyPolicy.ts`
  - **Hecho cuando:** textos institucionales, metadatos de video/póster de `HomeHero` y aviso legal (reflejando `localidad` obligatoria y `email` opcional) pasan `npx tsc --noEmit`.

- [x] **T-17 `[Dev B]` — Vista `HomePage` (Hero video adaptable + 5 secciones) y vista sobria `NotFoundPage` (404)**
  - **Cubre:** `RF-1.5`, `RF-2.1`, `RF-2.2`, `RF-2.3`, `RF-7.1`, `RNF-1`
  - **Archivos:** `src/pages/HomePage.tsx`, `src/pages/NotFoundPage.tsx`, `src/components/HomeHero.tsx`, `HomeDevelopments.tsx`, `HomeInstitutional.tsx`, `HomeInfrastructure.tsx`, `SharedMoments.tsx` y sus hojas CSS modulares
  - **Hecho cuando:** `HomePage` compone `HomeHero`, `HomeDevelopments`, `HomeInstitutional`, `HomeInfrastructure`, `SharedMoments` y `ContactSection`, y `NotFoundPage` pasa `npx tsc --noEmit` + `npm run build`.

- [x] **T-18 `[Dev B]` — Validación cliente (`localidad` obligatoria, `email` opcional) y cliente HTTP con timeout 12 s / offline + tests**
  - **Cubre:** `RF-7.2`, `RF-7.3`, `RF-7.4`, `RF-8.3`, `RF-8.5`
  - **Archivos:** `src/lib/contactValidation.ts`, `src/lib/contactClient.ts`, `src/__tests__/unit/contactValidation.test.ts`
  - **Hecho cuando:** validación exige `nombre`, `telefono`, `localidad`, `consulta` y `consentimiento`, permite `email` vacío, maneja offline y timeout `12 000 ms`, y pasa `npm test` + `npx tsc --noEmit`.

- [x] **T-19 `[Dev B]` — Modal accesible de Aviso de Privacidad Ley 25.326 (`PrivacyModal`)**
  - **Cubre:** `RF-9.4`, `RNF-3`
  - **Archivos:** `src/features/contact-form/PrivacyModal.tsx`
  - **Hecho cuando:** renderiza el texto legal completo y versión desde `privacyPolicy.ts` usando `<Modal>` y pasa `npx tsc --noEmit` + `npm run build`.

- [x] **T-20 `[Dev B]` — Formulario editorial contextual (`ContactForm`, `ContactSection`) + tests de componente**
  - **Cubre:** `RF-7.1`–`RF-7.5`, `RF-8.3`–`RF-8.5`, `RF-9.3`, `RNF-3`, `RNF-6`
  - **Archivos:** `src/features/contact-form/ContactForm.tsx`, `src/features/contact-form/ContactSection.tsx`, `src/__tests__/components/ContactForm.test.tsx`
  - **Hecho cuando:** soporta contexto `/?proyecto=...&parcela=...#contacto` editable/removible, `localidad` obligatoria, `email (opcional)`, foco automático en primer error/resultado, recuperación sin pérdida de datos y pasa `npm test` + `npx tsc --noEmit`.

- [x] **T-21 `[Dev B]` — Tipos, validación (`localidad` obligatoria) y sanitización anti-fórmulas del Worker + tests**
  - **Cubre:** `RF-7.2`–`RF-7.4`, `RF-9.2`, `RNF-4`
  - **Archivos:** `functions/lib/types.ts`, `functions/lib/validate.ts`, `functions/lib/sanitize.ts`, `src/__tests__/unit/sanitize.test.ts`
  - **Hecho cuando:** `validate.ts` y `sanitize.ts` pasan `npm test` y `npx tsc -p tsconfig.worker.json --noEmit`.

- [x] **T-22 `[Dev B]` — Rate-limiting en Cloudflare KV (5 envíos / 10 min) y cliente Google Sheets API v4 (Web Crypto JWT)**
  - **Cubre:** `RF-8.1`, `RF-8.2`, `RF-9.1`, `RF-9.3`, `RNF-4`
  - **Archivos:** `functions/lib/rateLimit.ts`, `functions/lib/googleSheets.ts`
  - **Hecho cuando:** pasan `npx tsc -p tsconfig.worker.json --noEmit`.

- [x] **T-23 `[Dev B]` — Endpoint `POST /api/contactos` (streaming 8 KiB, CORS, KV fail-closed `503`) + tests de integración**
  - **Cubre:** `RF-8.1`, `RF-8.2`, `RF-8.4`, `RF-8.5`, `RF-9.1`–`RF-9.3`, `RNF-4`
  - **Archivos:** `functions/api/contactos.ts`, `src/__tests__/worker/contactos.test.ts`
  - **Hecho cuando:** pasan todos los tests de integración del Worker y `npx tsc -p tsconfig.worker.json --noEmit`.

---

## Fase 3 y 4 — Integración, Auditoría Inicial y Hito A

- [x] **T-24 — Integración final de vistas (`React.lazy`), `#contacto` contextual y `PrivacyModal` en Footer**
  - **Cubre:** `RF-1.1`–`RF-1.5`, `RF-3.2`, `RF-5.4`, `RF-7.1`, `RF-9.4`
  - **Archivos:** `src/App.tsx`, `src/components/layout/Footer.tsx`
  - **Hecho cuando:** rutas finales, restauración de tarjeta en Home y modal legal en Footer pasan `npx tsc --noEmit` + `npm test` + `npm run build`.

- [x] **T-25 — Auditoría y pulido UI/UX y accesibilidad (subordinada a `DESIGN.md`)**
  - **Cubre:** `RF-1.3`, `RF-9.4`, `RNF-1`, `RNF-3`, `RNF-6`
  - **Archivos:** `src/styles/theme.css` y ajustes puntuales en componentes UI
  - **Hecho cuando:** contraste WCAG 2.1 AA, `:focus-visible`, targets `>= 44×44px` y `prefers-reduced-motion` verificados con build y tests en verde.

- [x] **T-26 — Verificación inicial de rendimiento, seguridad del bundle y prueba local con Wrangler**
  - **Cubre:** `RF-5.3`, `RF-9.1`, `RNF-2`, `RNF-4`
  - **Archivos:** `package.json`, `wrangler.toml`
  - **Hecho cuando:** `0` secretos en `dist/`, pruebas locales en `wrangler pages dev` y build en verde.

- [x] **T-27 — Validación integral y cierre del Hito A (Revisión interna)**
  - **Cubre:** `RF-10.1`, `RNF-1`–`RNF-6`
  - **Archivos:** `specs/001-sitio-web-garu-mvp/spec.md`, `specs/001-sitio-web-garu-mvp/tasks.md`
  - **Hecho cuando:** preview completo validado internamente con compilación y suite de tests en verde.

---

## Fase 5 — Cierre del Hito B (Publicación en producción · Insumos de Ga/Ru)

- [x] **T-28 — Cargar número oficial de WhatsApp y plantillas aprobadas** *(ya completado: `5492622699693`, `isPlaceholderNumber: false`)*
  - **Cubre:** `RF-5.1`, `RF-5.3`, `RF-5.4`, `RF-8.5`, `RF-10.2`, `RNF-5`
  - **Archivos:** `src/data/whatsapp.ts`
  - **Hecho cuando:** número oficial activo con `isPlaceholderNumber: false` y enlaces de WhatsApp visibles en todo el sitio.

- [ ] **T-29 `[Bloqueado por Ga/Ru]` — Validación final de textos institucionales y descriptivos**
  - **Cubre:** `RF-2.1`, `RF-3.1`, `RF-10.2`, `RNF-5`, `RNF-6`
  - **Archivos:** `src/data/siteCopy.ts`, `src/data/projects/villaBastiasEditorial.ts`, `src/data/projects/elPeralEditorial.ts`
  - **Hecho cuando:** Ga/Ru confirma la redacción definitiva de Inicio y ambos desarrollos y pasan `npx tsc --noEmit` + `npm run build`.

- [ ] **T-30 `[Bloqueado por Ga/Ru]` — Cargar disponibilidad binaria definitiva (198 parcelas) y visación final**
  - **Cubre:** `RF-4.1`, `RF-4.3`, `RF-4.5`, `RF-10.2`, `RNF-5`
  - **Archivos:** `src/data/projects/dimensions/vista-alta-i.json`, `src/data/projects/dimensions/vista-alta-el-peral.json`
  - **Hecho cuando:** cada parcela tiene confirmada su `availability` (`DISPONIBLE` / `NO DISPONIBLE`) o aprobación explícita de publicar `"Sin información"`, y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-31 `[Bloqueado por Ga/Ru]` — Validación final de activos fotográficos optimizados**
  - **Cubre:** `RF-2.1`, `RF-3.1`, `RF-10.2`, `RNF-2`, `RNF-5`
  - **Archivos:** `public/hero/*`, `public/institutional/*`, `src/data/projects/*Editorial.ts`
  - **Hecho cuando:** todas las fotografías definitivas de portadas y secciones están en WebP optimizado sin CLS y sin recursos pendientes; pasan `npx tsc --noEmit` + `npm run build`.

- [ ] **T-32 `[Bloqueado por Ga/Ru]` — Cargar aviso de privacidad definitivo (Ley 25.326) y versión oficial**
  - **Cubre:** `RF-7.2`, `RF-8.1`, `RF-9.4`, `RF-10.2`, `RNF-4`, `RNF-5`
  - **Archivos:** `src/data/privacyPolicy.ts`
  - **Hecho cuando:** texto legal definitivo, responsable de base de datos, canal de derechos y `version` oficial aprobados por Ga/Ru están cargados con `isFinalLegalText: true`, y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [ ] **T-33 `[Bloqueado por Ga/Ru]` — Configurar Secrets reales en Cloudflare y validar salida a producción (Hito B)**
  - **Cubre:** `RF-8.1`, `RF-8.4`, `RF-9.1`, `RF-10.2`, `RNF-2`, `RNF-4`
  - **Archivos:** `wrangler.toml`, `specs/001-sitio-web-garu-mvp/tasks.md`
  - **Hecho cuando:** Secrets reales (`GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`), `ALLOWED_ORIGIN` productivo y `RATE_LIMIT_KV` están activos en Cloudflare; una prueba real crea exactamente 1 fila en la hoja privada con `estadoSeguimiento = "Pendiente"`, WhatsApp crea `0` filas y Lighthouse en producción alcanza `>= 85`.

---

## Fase 6 — Estabilización, Limpieza y Pulido Técnico (`T-34` a `T-37`)
*Tareas técnicas ejecutables de inmediato para dejar el repositorio limpio y listo para Cloudflare Pages. Pueden paralelizarse entre Dev A (`T-35`, `T-36`) y Dev B (`T-34`, `T-37`) coordinando `T-34` antes de `T-37`.*

- [x] **T-34 `[Estabilización — Dev B]` — Limpiar assets huérfanos/pesados (fix límite 25 MiB de Cloudflare Pages) y retirar código muerto/legado**
  - **Cubre:** `RF-6` (`[RETIRADO]`), `RF-10.2`, `RNF-2`, `RNF-5`
  - **Archivos:** `public/hero/*` (reemplazar/eliminar `ubicaciones-15s-color-retorno.mp4` de `38.22 MB` y videos no referenciados), `public/institutional/*` (limpiar no referenciados), y retiro de módulos legados sin uso (`src/pages/ProjectPage.tsx`, `src/features/video-modal/DriveVideoModal.tsx`, `src/features/video-modal/MediaGallerySection.tsx`, `src/components/ui/MediaPlaceholder.tsx`, `src/features/lot-map/LotMapSection.tsx`, `LotMapSvg.tsx`, `LotAuxiliarySelect.tsx`, `LotDetailPanel.tsx`, `SourceLotMap.tsx`, `SourceLotMapEditorial.css`, `ProjectAerialView.tsx`, `ParcelDimensionView.tsx`, `ParcelDimensions.css` y sus tests obsoletos previa verificación de referencias).
  - **Hecho cuando:** ningún archivo en `public/` ni en `dist/` supera los **25 MiB** (límite de Cloudflare Pages), `HomeHero` reproduce sus videos landscape/portrait sin enlaces rotos, no quedan archivos/componentes huérfanos sin referencias y pasan `npx tsc --noEmit`, `npx tsc -p tsconfig.worker.json --noEmit`, `npm test` y `npm run build`.

- [x] **T-35 `[Estabilización — Dev A]` — Corregir cota faltante de `peral-b-03` y auditar catálogo de dimensiones (198 parcelas)**
  - **Cubre:** `RF-4.1`, `RF-4.4`, `RF-10.2`, `RNF-5`
  - **Archivos:** `src/data/projects/dimensions/vista-alta-el-peral.json`, `src/data/projects/dimensions/vista-alta-i.json`, `src/__tests__/unit/` (test de integridad de dimensiones/cotas si corresponde)
  - **Hecho cuando:** se coteja y corrige la cota `null` de `peral-b-03` en `vista-alta-el-peral.json` (o se documenta explícitamente su fuente si el plano no la consigna), se verifica que las 100 parcelas de *Vista Alta I* y 98 de *Vista Alta El Peral* coinciden 1-a-1 entre `source-plans/` y `dimensions/` sin errores de renderizado en `ParcelArchitecturalDrawing`, y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [x] **T-36 `[Pulido — Dev A]` — Implementar y pulir animaciones de ambiente sutiles en portadas y secciones**
  - **Cubre:** `RF-2.1`, `RF-2.2`, `RF-3.1`, `RNF-2`, `RNF-3`
  - **Archivos:** `src/components/HomeHeroMotion.css`, `src/components/HomeDevelopments.css`, `src/components/HomeInstitutional.css`, `src/components/HomeInfrastructure.css`, `src/components/SharedMoments.css`, `src/components/villa-bastias/VillaBastias.css`, `src/components/development/DevelopmentSections.css`, `src/styles/theme.css`
  - **Hecho cuando:** las animaciones ambientales en portadas y secciones usan exclusivamente `transform` y `opacity` (sin propiedades de layout ni scroll-jacking), se cancelan ante foco/interacción, quedan 100% desactivadas bajo `@media (prefers-reduced-motion: reduce)`, respetan estrictamente `DESIGN.md` (sin sombras, blur ni radios indebidos) y pasan `npx tsc --noEmit`, `npm test` y `npm run build`.

- [x] **T-37 `[Estabilización — Dev B]` — Configuración final de `wrangler.toml` y verificación de deploy en Cloudflare Pages**
  - **Cubre:** `RF-8.1`, `RF-9.1`, `RF-9.3`, `RNF-2`, `RNF-4`
  - **Archivos:** `wrangler.toml`, `.env.example`, `package.json`
  - **Hecho cuando:** `wrangler.toml` deja documentada/configurada la estructura final de bindings (`RATE_LIMIT_KV`, `GOOGLE_SHEET_TAB`, `ALLOWED_ORIGIN` para producción/preview), una prueba local con `wrangler pages dev dist` verifica el límite `<= 25 MiB` por archivo en `dist/`, confirma el comportamiento `503` fail-closed sin KV en no-localhost y el flujo completo de `POST /api/contactos`, y pasan `npx tsc --noEmit`, `npx tsc -p tsconfig.worker.json --noEmit`, `npm test` y `npm run build`.
