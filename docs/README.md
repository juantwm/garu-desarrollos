# Ga/Ru Desarrollos — Sitio Web Comercial

Sitio web comercial e interactivo para **Ga/Ru Desarrollos S.A.S.** (Tupungato, Mendoza), orientado a presentar la desarrolladora, exhibir sus loteos mediante planos arquitectónicos interactivos con cotas documentadas y capturar consultas de interesados de forma segura en Google Sheets.

## 1. Stack Tecnológico e Infraestructura

* **Frontend:** React + TypeScript (strict) + Vite + Tailwind CSS v4 (tokens globales en `src/styles/theme.css` + hojas CSS modulares encapsuladas por sección/vista).
* **Hosting & Serverless:** Cloudflare Pages (frontend estático con límite duro de **25 MiB por archivo**) + Cloudflare Workers vía Pages Functions (endpoint `/api/contactos`).
* **Persistencia de Leads:** Google Sheets privado (sin CRM ni panel de administración web).
* **Datos de Proyectos y Lotes:** Archivos estáticos tipados (planos fuente JSON + catálogos de dimensiones/cotas JSON + copy editorial TypeScript) dentro del repositorio.

## 2. Arquitectura y Vistas

El sitio cuenta con 3 vistas principales (100% *responsive*, desde 360px hasta escritorio) más vista `404`:

1. **Inicio (`/` — `HomePage`):**
   * **`HomeHero`:** Portada a pantalla completa con video local adaptable (`landscape`/`portrait`), póster WebP inmediato (`fetchPriority="high"`) y fallback estático bajo `prefers-reduced-motion: reduce`.
   * **`HomeDevelopments` (`#desarrollos`):** Tarjetas de acceso a *Vista Alta I* y *Vista Alta El Peral* con restauración de posición/foco al volver.
   * **`HomeInstitutional` (`#nuestra-desarrolladora`):** Presentación institucional de Ga/Ru Desarrollos y equipo.
   * **`HomeInfrastructure` (`#del-camino-a-la-parcela`):** Enfoque de infraestructura y trazado urbano.
   * **`SharedMoments` (`#momentos-compartidos`):** Galería editorial de encuentros y recorridos en el predio.
   * **`ContactSection` (`#contacto`):** Ubicación única del formulario de contacto independiente, con soporte opcional de contexto por query string (`/?proyecto=<slug>&parcela=<id>#contacto`).

2. **Vista Alta I (`/vista-alta-i` — `VillaBastiasPage` vía `DevelopmentProjectPage`):**
   * Hero fotográfico a sangre completa, resumen e infraestructura prevista (`DevelopmentOverview`), plano arquitectónico interactivo (`ArchitecturalLotMap` con **100 parcelas**), ubicación territorial con enlace externo a Google Maps (`DevelopmentLocation`) y banda de cierre con CTAs directos a WhatsApp (**"Coordinar una visita"** y **"Consultar por WhatsApp"**).

3. **Vista Alta El Peral (`/vista-alta-el-peral` — `ElPeralPage` vía `DevelopmentProjectPage`):**
   * Misma arquitectura reutilizable vía `DevelopmentProjectPage`: Hero fotográfico a sangre completa, `DevelopmentOverview`, `ArchitecturalLotMap` con **98 parcelas**, `DevelopmentLocation` con enlace a Google Maps y banda de cierre con CTAs directos a WhatsApp (**"Coordinar una visita"** y **"Consultar por WhatsApp"**).

> **Alcance multimedia actualizado:** Se retiró del alcance activo la galería/modal de videos de Google Drive en páginas de proyecto. El material audiovisual activo del sitio corresponde al video de portada adaptable de Inicio (`HomeHero`).

### Funcionalidades Clave

* **Plano Arquitectónico Interactivo (`ArchitecturalLotMap`):**
  * **198 parcelas trazadas en total:** **100** en *Vista Alta I* (`src/features/lot-map/source-plans/vista-alta-i.json`) y **98** en *Vista Alta El Peral* (`src/features/lot-map/source-plans/vista-alta-el-peral.json`), agrupadas por manzana.
  * **Ficha arquitectónica y cotas documentadas:** Sin preselección inicial; al elegir una parcela en el plano o en el selector agrupado por manzana, muestra su ficha con superficie documentada (`m²` o `"Sin información"`), dibujo ampliado (`ParcelArchitecturalDrawing`) con cotas literales por lado y disponibilidad. **No exhibe precios numéricos ni financiación.**
  * **Disponibilidad binaria opcional:** Admite únicamente `DISPONIBLE` y `NO DISPONIBLE` en el catálogo de dimensiones; mientras el cliente no confirme estados definitivos, muestra `"Sin información"`.
  * **Acciones desde la ficha:**
    1. **Consultar por WhatsApp:** Abre WhatsApp directamente en una nueva pestaña con mensaje contextual del desarrollo y la parcela. **No** guarda registros en Google Sheets.
    2. **Consultar mediante formulario:** Navega al formulario único de Inicio (`/?proyecto=<id>&parcela=<parcelId>#contacto`) pre-cargando la referencia contextual (editable o removible por el visitante).
* **Formulario de Contacto Independiente (`ContactSection` / `ContactForm`):** Captura leads generales o referenciados desde una parcela y los envía al Cloudflare Worker para su registro en Google Sheets. Sin notificaciones automáticas por correo electrónico.

## 3. Estructura de Datos Estáticos (Lotes y Dimensiones)

Las geometrías vectoriales y las medidas/disponibilidades se mantienen desacopladas en archivos JSON dentro del repositorio para actualizarlas sin tocar componentes UI:

* **Planos fuente (trazado SVG por manzana):**
  * `src/features/lot-map/source-plans/vista-alta-i.json` (100 parcelas)
  * `src/features/lot-map/source-plans/vista-alta-el-peral.json` (98 parcelas)
* **Catálogo de dimensiones, cotas literales y disponibilidad binaria opcional:**
  * `src/data/projects/dimensions/vista-alta-i.json`
  * `src/data/projects/dimensions/vista-alta-el-peral.json`

Ejemplo de entrada en el catálogo de dimensiones:

```json
{
  "parcels": {
    "va1-a-01": {
      "surfaceM2": "375",
      "sides": ["12,50", "30,00", "12,50", "30,00"],
      "availability": "DISPONIBLE"
    }
  }
}
```

## 4. Contrato del Endpoint (`/api/contactos`)

El frontend **nunca** incluye credenciales de Google. Toda escritura pasa por el Cloudflare Worker (`functions/api/contactos.ts`).

* **Método y Ruta:** `POST /api/contactos`
* **Content-Type:** `application/json` (lectura acotada por streaming a máximo **8 KiB**).

### Payload Esperado

| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `nombre` | `string` | Sí | Nombre y apellido del interesado (`2–100` caracteres tras `trim`). |
| `telefono` | `string` | Sí | Teléfono de contacto (`7–25` caracteres, mínimo `7` dígitos). |
| `localidad` | `string` | Sí | Ciudad/localidad del interesado (`1–100` caracteres tras `trim`). |
| `email` | `string` | Opcional | Correo electrónico del interesado (máx. `150` caracteres; formato válido si se completa). |
| `consulta` | `string` | Sí | Mensaje del campo *"¿En qué podemos ayudarte?"* (`10–1000` caracteres; puede anteponer referencia de desarrollo/parcela si viene desde un lote). |
| `consentimiento` | `boolean` | Sí | Aceptación obligatoria del aviso de privacidad (Ley 25.326). |
| `versionAviso` | `string` | Sí | Identificador de versión del aviso legal aceptado (ej. `v1.0-2026`). |
| `_hp` | `string` | Opcional | Campo *honeypot* oculto (debe llegar vacío). |

### Esquema de Columnas en Google Sheets (`Consultas!A:K`)

Se separan las columnas escritas por el Worker (`A:I`, `valueInputOption=RAW`) de las columnas de seguimiento manual de Ga/Ru (`I:K`):

| Columna | Origen | Descripción |
| :--- | :--- | :--- |
| `idConsulta` | Sistema (Worker) | ID único autogenerado (`GARU-YYYYMMDD-XXXXXX`). |
| `fechaAlta` | Sistema (Worker) | Timestamp ISO UTC generado automáticamente. |
| `nombre` | Formulario | Texto sanitizado obligatorio. |
| `telefono` | Formulario | Texto sanitizado obligatorio. |
| `localidad` | Formulario | Texto sanitizado obligatorio. |
| `emailOpcional` | Formulario | Texto sanitizado (o vacío). |
| `consulta` | Formulario | Texto sanitizado obligatorio. |
| `consentimiento` | Formulario | `"SI (<versionAviso>)"`. |
| `estadoSeguimiento` | Sistema / Manual | Inicia en `"Pendiente"`. Ga/Ru lo cambia manualmente a `"Contactado"`. |
| `fechaContacto` | Manual (Ga/Ru) | Edición libre del equipo comercial. |
| `notasInternas` | Manual (Ga/Ru) | Edición libre del equipo comercial. |

### Reglas de Seguridad del Worker

* **CORS estricto:** Permite el propio origen del request más los orígenes listados en `ALLOWED_ORIGIN` (`403` ante orígenes ajenos).
* **Sanitización anti-inyección de fórmulas:** Todo valor que comience con `=`, `+`, `-` o `@` (incluso precedido por espacios/tabs/saltos) se escapa anteponiendo `'` y se escribe con `valueInputOption=RAW`.
* **Anti-Spam y Rate-Limit:** Descarte silencioso (`200 OK`, 0 escrituras) si `_hp` llega completo; ventana deslizante de **5 envíos cada 10 minutos** por IP hasheada (`SHA-256`) en `RATE_LIMIT_KV` (`429` + `Retry-After`). En entornos no locales sin `RATE_LIMIT_KV` responde `503` (*fail-closed*).
* **Confirmación real:** Devuelve `201 Created` **únicamente** tras recibir confirmación de escritura desde Google Sheets. Ante fallo o timeout devuelve `500`/`502`/`504` y el frontend conserva los datos ofreciendo **Reintentar** y **WhatsApp**.

## 5. Variables de Entorno y Bindings (Cloudflare)

Configurar en Cloudflare Pages / Workers (nunca commitear valores reales en el repositorio):

```text
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEET_TAB=Consultas
ALLOWED_ORIGIN=https://tudominio.com
```

Además, enlazar el KV Namespace **`RATE_LIMIT_KV`** en Cloudflare Pages / `wrangler.toml`.

## 6. Criterios de Aceptación (Base para SDD)

### Frontend y Plano Arquitectónico Interactivo

* [ ] Las 3 vistas (`Inicio`, `Vista Alta I`, `Vista Alta El Peral`) y `404` son navegables y *responsive* (`360px` a `1440px`).
* [ ] El Hero de Inicio reproduce video adaptable (`landscape`/`portrait`) tras pintar el póster WebP y respeta `prefers-reduced-motion: reduce`.
* [ ] El plano arquitectónico de *Vista Alta I* (100 parcelas) y *Vista Alta El Peral* (98 parcelas) agrupa por manzana, muestra dibujo ampliado con cotas documentadas, exhibe disponibilidad binaria (`Disponible` / `No disponible`) o `"Sin información"` mientras esté pendiente, y **no** muestra precios numéricos ni financiación.
* [ ] Seleccionar una parcela actualiza la ficha arquitectónica y habilita consulta directa por **WhatsApp** y enlace contextual al **formulario de Inicio** (`/?proyecto=...&parcela=...#contacto`).
* [ ] Las vistas de desarrollo incluyen ubicación con enlace a **Google Maps** y banda de cierre con CTAs directos a WhatsApp (**"Coordinar una visita"** y **"Consultar por WhatsApp"**).

### Formulario y Persistencia

* [ ] El formulario impide el envío si faltan `nombre`, `telefono`, `localidad`, `consulta` o la casilla de privacidad (Ley 25.326).
* [ ] El campo `email` es el único opcional y permite enviar el formulario vacío.
* [ ] Un envío válido crea exactamente **una** fila nueva en Google Sheets con `idConsulta`, `fechaAlta`, `versionAviso` y `estadoSeguimiento = "Pendiente"`.
* [ ] Si falla la conexión con el Worker o con Sheets (o vence el timeout de 12 s), la interfaz muestra error explícito, conserva los datos y **nunca** muestra "Consulta recibida".
* [ ] Entradas que comiencen con `=`, `+`, `-` o `@` se guardan como texto plano sin ejecutarse como fórmulas.
* [ ] Hacer clic en cualquier botón de WhatsApp **no** genera filas en Google Sheets.

---

## Registro resumido de revisiones editoriales (22–23/12/2026)

* **RVB-12 a RVB-21 (Vista Alta I — Villa Bastías):** Integración de portada fotográfica a sangre completa con degradado lateral neutro y cielo/cordillera visibles, bloque reutilizable `DevelopmentOverview` con 3 diagramas vectoriales de infraestructura prevista y reveal al viewport, retiro de galería en vista de proyecto, enlace a Google Maps en `DevelopmentLocation`, y adopción del plano arquitectónico `ArchitecturalLotMap` con 100 parcelas, cotas literales del anteproyecto y ficha ampliada con dibujo de lote.
* **REP-01 (Vista Alta El Peral):** Reutilización de `DevelopmentProjectPage` y `ArchitecturalLotMap` con 98 parcelas trazadas y cotejadas contra documentación fuente, cotas literales, ubicación Google Maps y consultas contextuales.
* **REF-23 (Auditoría integral 23/12):** Refinamientos aprobados de layout, accesibilidad, datos, control de video en `HomeHero` y consolidación de `localidad` como campo obligatorio; pendiente de corrección puntual de cota en `peral-b-03` y limpieza de assets pesados (> 25 MiB) previa al deploy en Cloudflare Pages.
