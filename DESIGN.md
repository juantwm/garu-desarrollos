---
name: Ga/Ru Desarrollos S.A.S.
description: Sistema de diseño editorial arquitectónico y territorial para el sitio web comercial de Ga/Ru Desarrollos S.A.S. (Valle de Uco, Tupungato, Mendoza).
colors:
  ink: "#232d29"
  green: "#42584a"
  green-hover: "#2a4033"
  green-close: "#334639"
  green-footer: "#25352c"
  muted: "#68736b"
  cream: "#f6f4ed"
  sand: "#e9e6d9"
  sage-soft: "#e9e9df"
  hero-project: "#f0f0e8"
  map-canvas: "#e2e7db"
  paper: "#fffef9"
  clay: "#b18e78"
  line: "#dadcd3"
  input-line: "#afb7ab"
  focus: "#a98b58"
  lot-available-bg: "#dce9d8"
  lot-available-text: "#2e6138"
  lot-available-fill: "#87aa88"
  lot-unavailable-bg: "#f4dcd7"
  lot-unavailable-text: "#964d3e"
  lot-unavailable-fill: "#c58b7b"
  lot-stroke-hover: "#19291e"
  lot-stroke-active: "#25352c"
typography:
  display:
    fontFamily: "'Instrument Serif', Georgia, serif"
    fontSize: "3.75rem"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  body:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  eyebrow:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.21em"
rounded:
  none: "0px"
  pill: "9999px"
spacing:
  page-x-mobile: "16px"
  page-x-tablet: "24px"
  page-x-desktop: "40px"
  section-y-mobile: "56px"
  section-y-tablet: "80px"
  section-y-desktop: "112px"
  card-padding: "28px"
  field-gap: "24px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
    textColor: "{colors.paper}"
  pill-available:
    backgroundColor: "{colors.lot-available-bg}"
    textColor: "{colors.lot-available-text}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  pill-unavailable:
    backgroundColor: "{colors.lot-unavailable-bg}"
    textColor: "{colors.lot-unavailable-text}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  card-surface:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "28px"
---

# DESIGN.md — Ga/Ru Desarrollos S.A.S.

Fuente de verdad visual obligatoria para el sitio web comercial de **Ga/Ru Desarrollos S.A.S.** (React + TypeScript + Vite + Tailwind CSS) y para toda ejecución asistida por skills de frontend (`impeccable`). Toda decisión de estilos debe subordinarse a este documento y a las reglas operativas y de alcance de `AGENTS.md`, `docs/constitucion.md` y `docs/README.md`.

---

## 1. Principios y Dirección Estética

- **Estrella polar creativa:** *Monografía Arquitectónica de Montaña*. La interfaz se comporta como un cuaderno editorial impreso sobre papel natural que presenta desarrollos territoriales en Tupungato y el Valle de Uco (Mendoza): *Vista Alta I* y *Vista Alta El Peral*.
- **Personalidad visual:** Sobria, territorial, luminosa y de alto aire visual. Reemplaza el ruido comercial inmobiliario y los patrones genéricos de SaaS por composición editorial, tipografía serif expresiva y rigor cartográfico.
- **Jerarquía por superficie y línea (sin sombras):** La separación entre niveles no usa `box-shadow` ni `backdrop-filter`. Se construye contrastando superficies cálidas (`paper` sobre `cream`, `sand` o `sage-soft`) y filetes estructurales de `1px` en `line` (`#dadcd3`).
- **Geometría recta con una sola excepción:** Todo contenedor, botón, input, tarjeta, imagen y modal usa bordes rectos (`0px`). La única excepción admitida son los badges/pills de estado de parcela (`rounded-full`).
- **Alineación con el negocio:** La estética comunica transparencia comercial: estados binarios claros (`Disponible` / `No disponible`), precio fijo `"A consultar"`, consulta contextual directa a WhatsApp desde el plano y formulario independiente para registro en Google Sheets.
- **Idioma y tono:** Interfaz y microcopy en español rioplatense/argentino, conciso y sin grandilocuencia promocional. Tokens, clases y nombres técnicos en inglés.

### Reglas doctrinales
- **Regla de Tono sobre Sombra:** Ningún componente estructural puede elevarse con sombras proyectadas ni transparencias difuminadas; el contraste entre `#fffef9` (`paper`) y `#f6f4ed` (`cream`) / `#e9e6d9` (`sand`) junto al borde `1px` de `#dadcd3` resuelve toda la profundidad.
- **Regla de Dos Estados:** En todo el sitio, una parcela solo puede ser `Disponible` o `No disponible`. No existen matices visuales intermedios.
- **Regla de Sobriedad Multimedia:** El contenido visual (fotografía del paisaje y plano SVG) lidera la atención; el cromo de interfaz retrocede y los videos de Google Drive jamás se precargan en la página.

---

## 2. Tokens de Diseño (Colores, Tipografía, Espaciado, Radios)

Los desarrolladores deben definir estos tokens una sola vez en el tema de Tailwind (`@theme` en Tailwind v4 o `theme.extend` en Tailwind v3) y consumir únicamente utilidades semánticas derivadas de ellos.

### 2.1 Paleta de colores

| Rol | Token semántico (Tailwind) | Hex | Uso obligatorio |
| :--- | :--- | :--- | :--- |
| Tinta principal | `ink` (`text-ink`, `bg-ink`) | `#232d29` | Títulos, texto principal, íconos primarios, botones secundarios outlined |
| Verde marca | `green` (`bg-green`, `text-green`) | `#42584a` | Botones primarios, enlaces activos, acentos de marca |
| Verde marca hover | `green-hover` (`hover:bg-green-hover`) | `#2a4033` | Estado `:hover` / `:active` de botones primarios |
| Cierre de proyecto | `green-close` (`bg-green-close`) | `#334639` | Banda de cierre editorial al final de cada página de proyecto |
| Fondo de footer | `green-footer` (`bg-green-footer`) | `#25352c` | Fondo del footer institucional |
| Texto secundario | `muted` (`text-muted`) | `#68736b` | Bajadas, captions, metadatos y etiquetas secundarias sobre `paper`/`cream` |
| Fondo base | `cream` (`bg-cream`) | `#f6f4ed` | Lienzo principal del sitio y bandas editoriales base |
| Superficie arena | `sand` (`bg-sand`) | `#e9e6d9` | Bandas alternas cálidas para separar secciones |
| Superficie salvia suave | `sage-soft` (`bg-sage-soft`) | `#e9e9df` | Bandas alternas neutras de apoyo (ej. pasos del proceso o métricas) |
| Fondo hero proyecto | `hero-project` (`bg-hero-project`) | `#f0f0e8` | Fondo del hero dividido en *Vista Alta I* y *Vista Alta El Peral* |
| Lienzo del plano | `map-canvas` (`bg-map-canvas`) | `#e2e7db` | Fondo exclusivo del contenedor del plano SVG interactivo |
| Superficie elevada | `paper` (`bg-paper`) | `#fffef9` | Tarjetas, panel lateral de lote, contenedor del formulario, modales |
| Acento editorial | `clay` (`text-clay`, `bg-clay`) | `#b18e78` | Eyebrows, filete editorial `23px × 1px`, numeración de pasos |
| Líneas y bordes | `line` (`border-line`) | `#dadcd3` | Divisores horizontales/verticales y bordes `1px` de tarjetas y contenedores |
| Borde de inputs | `input-line` (`border-input-line`) | `#afb7ab` | Borde inferior (`border-b`) en inputs y textareas en reposo |
| Foco accesible | `focus` (`outline-focus`) | `#a98b58` | Anillo `:focus-visible` (`3px solid #a98b58`, `outline-offset: 4px`) |

#### Colores semánticos del plano interactivo (estrictamente binarios)

| Estado / Interacción | Token semántico (Tailwind) | Hex | Uso obligatorio |
| :--- | :--- | :--- | :--- |
| Disponible — fondo pill | `lot-available-bg` | `#dce9d8` | Fondo del badge `Disponible` y alertas de éxito del formulario |
| Disponible — texto pill | `lot-available-text` | `#2e6138` | Texto del badge `Disponible` y mensajes de éxito del formulario |
| Disponible — mapa SVG | `lot-available-fill` | `#87aa88` | Relleno (`fill`) de parcelas disponibles y swatch de leyenda |
| No disponible — fondo pill | `lot-unavailable-bg` | `#f4dcd7` | Fondo del badge `No disponible` y alertas de error del formulario |
| No disponible — texto pill | `lot-unavailable-text` | `#964d3e` | Texto del badge `No disponible` y mensajes de error/validación |
| No disponible — mapa SVG | `lot-unavailable-fill` | `#c58b7b` | Relleno (`fill`) de parcelas no disponibles y swatch de leyenda |
| Borde hover en SVG | `lot-stroke-hover` | `#19291e` | Trazo (`stroke`) al pasar el puntero sobre una parcela SVG |
| Borde selección en SVG | `lot-stroke-active` | `#25352c` | Trazo (`stroke`) de la parcela actualmente seleccionada |

> **Nota de contraste:** Sobre `green`, `green-hover`, `green-close` y `green-footer`, usar texto principal en `paper` (`#fffef9`) o `cream` (`#f6f4ed`) y texto secundario en `line` (`#dadcd3`) para asegurar relación >= 4.5:1. Sobre `sand` (`#e9e6d9`), preferir `ink` (`#232d29`) para texto de cuerpo de `14px` y reservar `muted` (`#68736b`) para texto sobre `paper` o `cream`.

### 2.2 Tipografía

| Rol | Familia y fallback | Token Tailwind | Peso | Tamaño | Line-height | Tracking | Uso |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Display Hero Home (`h1`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` (regular e *italic*) | `clamp(2.5rem, 6vw, 4.5rem)` (`40px–72px`) | `1.02` | `-0.025em` | Titular principal de Inicio; énfasis con `<i>` o `<em>` |
| Display Hero Proyecto (`h1`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` (regular e *italic*) | `clamp(2.25rem, 5vw, 3.75rem)` (`36px–60px`) | `1.02` | `-0.025em` | Titular en *Vista Alta I* y *Vista Alta El Peral* |
| Título de sección (`h2`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` | `clamp(1.875rem, 3.5vw, 2.75rem)` (`30px–44px`) | `1.05` | `-0.025em` | Encabezados de sección editorial |
| Subtítulo / Tarjeta (`h3`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` | `clamp(1.375rem, 2vw, 1.75rem)` (`22px–28px`) | `1.12` | `-0.02em` | Títulos de tarjetas, panel lateral y modales |
| Bajada editorial (`lead`) | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` | `1rem` (`16px`) | `1.65` | `0em` | Introducciones bajo `h1`/`h2` (máx. `60ch`) |
| Cuerpo base (`body`) | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` / `500` | `0.875rem` (`14px`) | `1.65` | `0em` | Párrafos, descripciones, tabla de datos de lote |
| UI / Botones / Enlaces | `'DM Sans', system-ui, sans-serif` | `font-sans` | `500` / `600` | `0.8125rem–0.875rem` (`13px–14px`) | `1.2` | `0.02em` | Navegación, botones y labels de formulario |
| Eyebrow editorial | `'DM Sans', system-ui, sans-serif` | `font-sans` | `700` | `0.625rem` (`10px`) | `1.4` | `0.21em` | Antetítulos en `uppercase`, con línea opcional `23px × 1px` |
| Metadatos / Legales | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` / `500` | `0.75rem` (`12px`) | `1.5` | `0.01em` | Ley 25.326, notas de ayuda, leyenda del plano |

**Regla de cursiva editorial:** En `Instrument Serif` nunca aplicar `font-bold` (`700`) ni síntesis de negrita. El énfasis dentro de un título se resuelve exclusivamente con `italic` (`font-normal italic`) sobre 1 a 3 palabras clave.

### 2.3 Espaciado, radios y bordes

| Categoría | Token sugerido | Valor | Uso |
| :--- | :--- | :--- | :--- |
| Contenedor máximo | `max-w-container` | `1240px` | Ancho máximo del contenido centrado (`mx-auto`) |
| Padding horizontal | `px-page` | `16px` (`360px`) / `24px` (`md`) / `40px` (`lg`) | Margen lateral de todas las secciones |
| Ritmo vertical de sección | `py-section` | `56px` (`base`) / `80px` (`md`) / `112px` (`lg`) | Aire superior e inferior entre bandas |
| Padding de tarjeta / panel | `p-card` | `20px` (`base`) / `28px–32px` (`md+`) | Tarjetas de desarrollos, panel lateral, formulario |
| Separación entre grillas | `gap-editorial` | `20px` (`base`) / `32px` (`lg`) | Grillas de tarjetas, hero dividido y plano + panel |
| Separación de campos | `gap-field` | `24px` | Distancia vertical entre campos de formulario |
| Radio estructural | `rounded-none` | `0px` | **Obligatorio** en botones, tarjetas, inputs, modales, imágenes y plano |
| Radio de estado | `rounded-full` | `9999px` | **Exclusivo** para pills `Disponible` / `No disponible` |
| Borde estructural | `border-line` | `1px solid #dadcd3` | Separadores de sección, marcos de tarjeta y modal |
| Borde de input | `border-input-line` | `1px solid #afb7ab` | Solo borde inferior (`border-b`) en campos de texto |
| Línea de eyebrow | `w-[23px] h-px` | `23px × 1px` | Filete horizontal opcional antes del texto del eyebrow (`bg-clay` o `bg-green`) |
| Sombras | `shadow-none` | `none` | Prohibido usar sombras proyectadas o glassmorphism |

---

## 3. Layout, Grillas y Responsive (Mobile-First)

El diseño se construye desde `360px` hacia arriba y se valida en `360px`, `768px`, `1024px` y `1440px` sin scroll horizontal (`overflow-x` limpio).

| Breakpoint Tailwind | Ancho mínimo | Referencia de prueba | Comportamiento de layout |
| :--- | :--- | :--- | :--- |
| Base (sin prefijo) | `0px` | `360px` | 1 columna apilada; padding horizontal `16px`; navegación colapsada en menú mobile; plano SVG arriba y panel de lote debajo; objetivos táctiles >= `44×44px` |
| `sm` | `640px` | `640px` | Padding horizontal `24px`; pares compactos de metadatos en 2 columnas si mantienen legibilidad |
| `md` | `768px` | `768px` | Grilla de 2 columnas para tarjetas de proyectos, pasos del proceso y pares de inputs del formulario (`Nombre`/`Teléfono`, `Localidad`/`E-mail`) |
| `lg` | `1024px` | `1024px` | Padding horizontal `40px`; navegación horizontal completa; grillas editoriales asimétricas: Hero de proyecto (`7/5`), Plano SVG + Panel lateral (`minmax(0, 1fr) 360px` o `8/4`), Contacto (`5/7`) |
| `xl` | `1280px` | `1440px` | Contenedor bloqueado en `1240px` centrado; fondos de banda a sangre completa (`100%` viewport) con márgenes editoriales generosos |

### Cadencia de bandas de página
Alternar fondos de ancho completo separados por `border-b border-line` para evitar bloques monótonos:
- **Home:** `cream` (Hero) -> `sand` o `sage-soft` (Desarrollos con tarjetas en `paper`) -> `cream` (Proceso / Propuesta editorial) -> `sand` (Contacto con tarjeta en `paper`) -> `green-footer` (Footer).
- **Vista de Proyecto (*Vista Alta I* / *Vista Alta El Peral*):** `hero-project` (Hero dividido) -> `cream` (Plano interactivo: `map-canvas` + panel `paper`) -> `sand` / `sage-soft` (Galería y videos a pedido) -> `green-close` (Cierre de proyecto) -> `green-footer` (Footer).

---

## 4. Especificación de Componentes Clave

### 4.1 Header y Navegación Responsive
- **Superficie:** Fondo `cream` (`#f6f4ed`), borde inferior `1px solid #dadcd3` (`border-line`), altura `64px` en mobile y `76px` en `lg+`. Sin sombra ni `backdrop-blur`.
- **Marca tipográfica:** Monograma `g/r` en `Instrument Serif` (`28px–32px`, `leading-none`, color `ink`; barra `/` opcionalmente en `clay` o `green`), envuelto en enlace a Inicio con `aria-label="Ga/Ru Desarrollos — Inicio"`.
- **Navegación desktop (`lg+`):** Enlaces horizontales en `DM Sans` (`13px–14px`, peso `500`, color `ink`). En `:hover`, color `green` (`#42584a`); ruta activa marcada con borde inferior `1px solid #42584a` o peso `600` y `aria-current="page"`.
- **Navegación mobile (`< lg`):** Botón menú de mínimo `44×44px` con `aria-expanded`, `aria-controls` y `aria-label`. El panel desplegable usa fondo `paper` (`#fffef9`) y enlaces de ancho completo separados por `border-b border-line`.

### 4.2 Hero Principal (Home) y Hero Dividido de Proyecto
- **Hero Home:** Fondo `cream` (`#f6f4ed`). Estructura: eyebrow (`10px` bold uppercase con filete `23px × 1px`), `h1` en `Instrument Serif` con énfasis en cursiva, bajada breve en `DM Sans`, par de botones de borde recto (`0px`) — primario `bg-green hover:bg-green-hover text-paper` y secundario `border border-ink text-ink hover:bg-ink hover:text-paper` — y fotografía territorial con `aspect-[16/10]` o `aspect-[4/3]` (`rounded-none`, dimensiones explícitas para evitar CLS).
- **Hero Dividido de Proyecto:** Fondo `hero-project` (`#f0f0e8`) con `border-b border-line`. En mobile se apila bloque editorial arriba e imagen del predio abajo; en `lg+` ocupa grilla asimétrica `7/5` (`58%` texto + ficha resumida de ubicación/cantidad de lotes/superficies orientativas, `42%` fotografía principal).
- **Banda de cierre de proyecto:** Fondo `green-close` (`#334639`), texto en `paper`/`cream`, eyebrow en `clay` o `line`, titular editorial breve y CTA **"Dejar una consulta"** que navega a **Inicio** y desplaza hasta el formulario de contacto.

### 4.3 Tarjetas de Desarrollos y Pasos del Proceso
- **Tarjetas de Desarrollos:** Fondo `paper` (`#fffef9`), borde `1px solid #dadcd3`, `rounded-none`, `shadow-none`. Imagen superior sin redondeo (`aspect-[16/10]`, `object-cover`), cuerpo con padding `24px–28px`, eyebrow de ubicación, título en `Instrument Serif`, descripción concisa, metadatos separados por `border-t border-line` (sin precios numéricos ni botones de descarga) y CTA/enlace al proyecto. Hover: transición suave de borde a `#afb7ab` y desplazamiento de flecha `translateX(3px)` en `150ms`.
- **Pasos del Proceso:** Sin fondo de tarjeta obligatorio o en `paper` con `border-t border-line`. Número ordinal (`01`, `02`, `03`) en `Instrument Serif` (`28px–32px`, color `clay`), título breve y párrafo en `DM Sans` (`14px`). 1 columna en mobile, 2 en `md`, 3 o 4 en `lg`.

### 4.4 Plano SVG Interactivo + Panel Lateral de Lote
- **Disposición:** En mobile, el plano SVG ocupa `100%` arriba y el panel de lote debajo; en `lg+`, grilla asimétrica con el plano a la izquierda (`minmax(0, 1fr)`) y panel lateral fijo a la derecha (`360px–380px`).
- **Lienzo del plano:** Contenedor `bg-map-canvas` (`#e2e7db`), `border border-line`, `rounded-none`, con `svg` responsivo (`viewBox` preservado, sin recortes en `360px`).
- **Leyenda binaria (obligatoria):** Ubicada en la cabecera del módulo del plano con exactamente dos ítems:
  - Swatch `#87aa88` + etiqueta `Disponible`
  - Swatch `#c58b7b` + etiqueta `No disponible`
- **Polígonos de parcela en SVG:**
  - `DISPONIBLE`: `fill="#87aa88"`
  - `NO DISPONIBLE`: `fill="#c58b7b"`
  - `:hover`: `stroke="#19291e"`, incremento sutil de `stroke-width` (`1.5` -> `2.25`), `cursor: pointer`.
  - Seleccionado (`aria-pressed="true"`): `stroke="#25352c"`, trazo destacado.
  - Teclado: cada parcela interactiva lleva `tabindex="0"`, `role="button"` y `aria-label` descriptivo (ej. `"Lote 12, 520 m², Disponible"`).
- **Selector auxiliar de parcelas en pantallas angostas y teclado:** Desde `360px` (y disponible para acceso rápido por teclado sin recorrer secuencialmente todas las parcelas del SVG), incorporar un selector nativo o editorial sincronizado bidireccionalmente con el plano y el panel lateral que muestre identificación y estado (`Disponible` / `No disponible`). Estilo editorial obligatorio: `rounded-none`, fondo `paper` (`#fffef9`), borde `1px solid #dadcd3` (`border-line`) o borde inferior `border-b border-input-line`, altura mínima `44px`, tipografía `DM Sans` (`14px`, color `ink`) y anillo `:focus-visible` en `#a98b58`.
- **Panel lateral de lote:**
  - Superficie `paper` (`#fffef9`), `border border-line`, `rounded-none`, padding `24px–28px`, región `aria-live="polite"`.
  - Estado inicial: preselección automática del primer lote `Disponible` en orden numérico ascendente de identificación (o del primer lote en orden ascendente si el 100% del proyecto está `No disponible`).
  - Filas separadas por `border-b border-line`:
    1. **Identificación:** Manzana / número de lote (título en `Instrument Serif`).
    2. **Estado:** Pill `rounded-full` exclusivamente con `bg-lot-available-bg text-lot-available-text` (`Disponible`) o `bg-lot-unavailable-bg text-lot-unavailable-text` (`No disponible`).
    3. **Superficie:** Valor en `m²` (`font-medium tabular-nums`).
    4. **Precio:** Texto fijo literal **`"A consultar"`** (nunca cifras numéricas ni planes de cuotas).
  - **Botón de consulta:** CTA de ancho completo `bg-green hover:bg-green-hover text-paper rounded-none` que abre **WhatsApp** en nueva pestaña (`target="_blank" rel="noopener noreferrer"`). Si el lote está `Disponible`, precarga mensaje contextual del proyecto y parcela seleccionada; si el lote está `No disponible`, permanece activo con un mensaje alternativo orientado a consultar por otros lotes disponibles en el mismo desarrollo. **Nunca redirige al formulario ni escribe en Google Sheets.**

### 4.5 Galería y Videos de Google Drive a Pedido (Modal Accesible)
- **Tarjetas disparadoras:** Miniaturas ligeras (`rounded-none`, `border border-line`, `aspect-video`) con ícono de reproducción centrado en un botón sobrio (`bg-paper text-ink` o `bg-green text-paper`, `rounded-none`, >= `44×44px`) y título descriptivo en `DM Sans`. **Ningún `<iframe>` de Google Drive puede existir en el DOM antes de hacer clic.**
- **Modal de video:**
  - Atributos obligatorios: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` apuntando al título del video.
  - Overlay oscuro plano `rgba(35, 45, 41, 0.80)` (sin `backdrop-blur`).
  - Ventana en `paper` (`#fffef9`) con `border border-line`, `rounded-none`, ancho máximo `960px`, cabecera con título + botón cerrar (`44×44px`, `aria-label="Cerrar video"`) y contenedor `aspect-video` donde se monta el `<iframe>` únicamente mientras el modal está abierto.
  - **Limpieza y foco:** Cerrar con tecla `Escape`, clic en el overlay o botón cerrar; aplicar *focus trap* dentro del diálogo, devolver el foco al botón que abrió el modal y desmontar el `<iframe>` al cerrar.

### 4.6 Formulario de Contacto Independiente
- **Contenedor:** Superficie `paper` (`#fffef9`), `border border-line`, `rounded-none`, padding `24px` (mobile) / `36px–40px` (desktop). Ubicado **únicamente en Inicio** (las vistas de proyecto enlazan a esta sección desde navegación y desde el CTA `"Dejar una consulta"` en su banda de cierre), independiente del plano interactivo y sin envío de notificaciones por e-mail.
- **Inputs editoriales:** Fondo transparente (`bg-transparent`), sin bordes superior ni laterales, solo borde inferior `1px solid #afb7ab` (`border-b border-input-line`), `rounded-none`, padding `py-2.5 px-0`, texto `ink` (`14px`). En `:focus`, el borde inferior cambia a `green` (`#42584a`) y `:focus-visible` respeta el anillo `#a98b58`. En error de validación, el borde inferior pasa a `#964d3e` con mensaje textual asociado vía `aria-describedby`.
- **Campos y obligatoriedad (sincronizados con `docs/README.md` y `AGENTS.md`):**
  1. **Nombre y Apellido (`nombre`)** — `<input type="text" required>` *(obligatorio, 2–100 caracteres)*
  2. **Teléfono (`telefono`)** — `<input type="tel" required>` *(obligatorio, 7–25 caracteres, mínimo 7 dígitos)*
  3. **Localidad (`localidad`)** — `<input type="text">` *(opcional, rotulado explícitamente como `"Localidad (opcional)"`, máx. 100 caracteres; permite enviar el formulario vacío)*
  4. **E-mail (`email`)** — `<input type="email">` *(opcional, rotulado explícitamente como `"E-mail (opcional)"`, máx. 150 caracteres; permite enviar el formulario vacío)*
  5. **¿En qué podemos ayudarte? (`consulta`)** — `<textarea rows="4" required>` *(obligatorio, 10–1000 caracteres)*
  6. **Consentimiento de privacidad — Ley 25.326 (`consentimiento`)** — `<input type="checkbox" required>` de geometría recta (`rounded-none`, acento `green`), acompañado de un resumen breve junto a la casilla y un enlace que abre el texto legal completo en una ventana modal accesible (`role="dialog"`, `aria-modal="true"`, `bg-paper`, `border-line`, `rounded-none`) sin perder los datos ya cargados en el formulario.
  7. **Campo honeypot (`_hp`)** — oculto visual y semánticamente (`aria-hidden="true"`, `tabIndex={-1}`, `autoComplete="off"`, debe enviarse vacío) para protección anti-spam en el Worker.
- **Botón y feedback de estado:**
  - Botón submit: `bg-green hover:bg-green-hover text-paper rounded-none min-h-[46px] px-7 font-medium`. En estado enviando: `disabled`, `aria-busy="true"`, opacidad controlada y texto `"Enviando consulta..."`.
  - Feedback accesible: contenedor con `role="status"` y `aria-live="polite"` (para éxito) o `role="alert"` (para error), borde `1px`, `rounded-none`:
    - **Éxito** (`bg-lot-available-bg text-lot-available-text border-lot-available-text/30`): se renderiza **únicamente** cuando `/api/contactos` responde `2xx` tras escribir en Google Sheets.
    - **Error** (`bg-lot-unavailable-bg text-lot-unavailable-text border-lot-unavailable-text/30`): mensaje explícito y accionable si falla la red o el servidor, ofreciendo reintento o contacto directo por WhatsApp.

### 4.7 Footer Sobrio
- **Superficie:** Fondo `green-footer` (`#25352c`), texto principal en `cream` (`#f6f4ed`), texto secundario en `line` (`#dadcd3`), divisores `1px` en `rgba(218, 220, 211, 0.2)`.
- **Estructura:** 1 columna en mobile, 3 columnas en `lg+`:
  1. Marca tipográfica `g/r`, razón social **Ga/Ru Desarrollos S.A.S.** y ubicación (Tupungato, Valle de Uco, Mendoza).
  2. Navegación principal (Inicio, Vista Alta I, Vista Alta El Peral, Contacto).
  3. Canal directo de WhatsApp y enlace/resumen del aviso de privacidad (Ley 25.326).
- **Franja inferior:** Copyright institucional y separación limpia sin enlaces a portales privados ni descargas de archivos.

---

## 5. Movimiento, Microinteracciones y Accesibilidad (a11y)

### 5.1 Física de movimiento
- **Duración:** `150ms` para cambios de color, trazo SVG y hover de botones; `200ms` para apertura de modal, menú mobile y transiciones de panel. Nunca exceder `200ms` en controles de UI.
- **Curva:** `cubic-bezier(0.22, 1, 0.36, 1)` o `ease-out`. Prohibidos los rebotes elásticos (`bounce`/`spring`).
- **Propiedades animables permitidas:** Exclusivamente `transform`, `opacity`, `background-color`, `border-color`, `stroke` y `fill`. Prohibido animar propiedades de layout (`width`, `height`, `margin`, `top`, `left`).
- **Movimiento reducido obligatorio:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

### 5.2 Accesibilidad verificable (WCAG 2.1 AA)
- **Foco visible global (`:focus-visible`):** `outline: 3px solid #a98b58; outline-offset: 4px;` en todos los controles (enlaces, botones, inputs, checkboxes y parcelas SVG). Nunca suprimir el foco con `outline-none` sin aplicar este anillo.
- **Teclado:** Recorrido completo con `Tab`/`Shift+Tab`, activación con `Enter`/`Space`, cierre con `Escape` en modales y menú mobile, y enlace inicial `"Saltar al contenido principal"` visible al recibir foco.
- **Semántica:** Landmarks obligatorios (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), exactamente un `<h1>` por vista y orden secuencial de encabezados (`h1 -> h2 -> h3`).
- **Contraste:** Mínimo `4.5:1` en texto normal y `3:1` en texto grande y controles gráficos. Verificar explícitamente el contraste de etiquetas sobre `sand`, `map-canvas` y `green-footer`.
- **Lectores de pantalla:** `aria-label` y `aria-pressed` en cada lote del plano SVG; `aria-live="polite"` en el panel de detalle del lote y en la confirmación del formulario; `role="dialog"` + `aria-modal="true"` en el modal de video; textos `alt` descriptivos en fotografías (y `alt=""` en elementos puramente decorativos).

---

## 6. Reglas para Skills de Frontend (`impeccable`)

Cualquier ejecución de skills de `impeccable` (`polish`, `layout`, `typeset`, `critique`, `audit`, `adapt`, `harden`, `animate`, `bolder`, `quieter`, `delight`, etc.) queda **estrictamente subordinada** a este `DESIGN.md`:

1. **Alcance permitido para `impeccable`:** Refinar espaciado y ritmo vertical, corregir alineaciones de grilla, auditar contraste AA y foco visible, pulir microcopy en español rioplatense, verificar responsividad (`360px–1440px`), detectar estados borde/error y mejorar rendimiento de renderizado (LCP/CLS).
2. **Prohibiciones absolutas para `impeccable`:**
   - **Nunca** sustituir `Instrument Serif` o `DM Sans` ni agregar terceras fuentes (incluyendo monoespaciadas decorativas).
   - **Nunca** introducir colores fuera de la Sección 2 ni grises azulados genéricos (`slate-*`, `gray-*`, `zinc-*`).
   - **Nunca** agregar `border-radius` distinto de `0px` a botones, tarjetas, inputs, imágenes o modales (única excepción: `rounded-full` en pills de estado).
   - **Nunca** añadir sombras proyectadas (`shadow-sm/md/lg/xl`), gradientes decorativos, `backdrop-blur` / glassmorphism ni animaciones expansivas o de rebote.
   - **Nunca** reescribir ni flexibilizar reglas de negocio (estados binarios, precio `"A consultar"`, flujo WhatsApp vs. formulario, carga bajo demanda de Drive, ausencia de PDFs).
3. **Resolución de conflictos:** Si una recomendación genérica de `impeccable` contradice un token, radio, color o restricción de este archivo, **gana siempre `DESIGN.md`**.

---

## 7. Lista Estricta de Do's and Don'ts

### Do's
- **Usar** únicamente los tokens de color y tipografía de la Sección 2 (`Instrument Serif` para títulos y `DM Sans` para cuerpo/UI).
- **Construir** jerarquía visual combinando superficies cálidas (`paper` sobre `cream`/`sand`/`sage-soft`) y líneas finas de `1px` (`#dadcd3`).
- **Mantener** `0px` de radio en botones, tarjetas, inputs, modales y plano, reservando `rounded-full` solo para pills de estado.
- **Usar** inputs editoriales con fondo transparente y borde inferior único (`#afb7ab`).
- **Mostrar** en el plano interactivo únicamente los estados `Disponible` y `No disponible`, con precio fijo `"A consultar"` y acción directa a WhatsApp con mensaje contextual.
- **Cargar** los videos de Google Drive exclusivamente al abrir el modal accesible (`role="dialog"`, `aria-modal="true"`) y desmontar el `<iframe>` al cerrarlo.
- **Validar** navegación por teclado, anillo `:focus-visible` (`3px solid #a98b58`, `offset 4px`), `prefers-reduced-motion` y quiebres reales de `360px` a `1440px`.

### Don'ts
- **No incluir** ningún elemento del prototipo o maqueta en **publicación en producción**: prohibido `PROTOTIPO PARA REVISIÓN`, barra inferior `Descargar demo HTML`, botón `Simular envío`, marcas de agua `Imagen de referencia visual` y cualquier marcador de material pendiente sin reemplazar *(durante la etapa de **revisión interna** del MVP se admiten únicamente placeholders inertes y no clickeables para fotos/videos pendientes de provisión del cliente)*.
- **No mostrar** precios numéricos, valores por `m²`, anticipos ni condiciones de financiación por lote (siempre `"A consultar"`).
- **No agregar** estados de lote distintos de `Disponible` y `No disponible` (prohibidos "Reservado", "Señado", "En consulta" o "Próximamente").
- **No agregar** botones de descarga de brochure/PDF ni referencias visuales a portales privados, inicios de sesión o paneles administrativos.
- **No redirigir** el botón de consulta del plano interactivo hacia el formulario ni registrar clics de WhatsApp en Google Sheets.
- **No prometer** confirmaciones ni notificaciones automáticas por correo electrónico en el copy del formulario.
- **No precargar** iframes de Google Drive ni mostrar falsos mensajes de éxito antes de recibir respuesta `2xx` confirmada del Worker `/api/contactos`.
- **No introducir** bordes redondeados en componentes estructurales, sombras pesadas, glassmorphism, gradientes ni fuentes o colores ajenos a este documento.
