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

- **Estrella polar creativa:** *Monografía Arquitectónica de Montaña*. La interfaz se comporta como un cuaderno editorial impreso sobre papel natural que presenta desarrollos territoriales en Tupungato y el Valle de Uco (Mendoza): *Vista Alta I* (Villa Bastías) y *Vista Alta El Peral* (El Peral).
- **Personalidad visual:** Sobria, territorial, luminosa y de alto aire visual. Reemplaza el ruido comercial inmobiliario y los patrones genéricos de SaaS por composición editorial, tipografía serif expresiva, portadas panorámicas y rigor cartográfico con cotas documentadas.
- **Jerarquía por superficie y línea (sin sombras):** La separación entre niveles no usa `box-shadow` pesados ni `backdrop-filter`. Se construye contrastando superficies cálidas (`paper` sobre `cream`, `sand` o `sage-soft`) y filetes estructurales de `1px` en `line` (`#dadcd3`). En portadas a sangre completa con fotografía o video, la legibilidad tipográfica se resuelve con un velo neutro localizado únicamente en el área de lectura.
- **Geometría recta con una sola excepción:** Todo contenedor, botón, input, tarjeta, imagen y modal usa bordes rectos (`0px`). La única excepción admitida son los badges/pills de estado (`rounded-full`).
- **Alineación con el negocio:** La estética comunica transparencia comercial: trazado fiel por manzana con cotas documentadas, disponibilidad binaria (`Disponible` / `No disponible`, o `"Sin información"` mientras esté pendiente de confirmación del cliente), sin precios numéricos ni financiación, consultas directas a WhatsApp y formulario único en Inicio.
- **Idioma y tono:** Interfaz y microcopy en español rioplatense/argentino, conciso y sin grandilocuencia promocional. Tokens, clases y nombres técnicos en inglés.

### Reglas doctrinales
- **Regla de Tono sobre Sombra:** Ningún componente estructural puede elevarse con sombras proyectadas ni glassmorphism; el contraste entre `#fffef9` (`paper`) y `#f6f4ed` (`cream`) / `#e9e6d9` (`sand`) junto al borde `1px` de `#dadcd3` resuelve toda la profundidad.
- **Regla de Transparencia Territorial:** Los colores de manzanas en el plano distinguen agrupaciones geográficas (nunca se confunden con disponibilidad); la disponibilidad comercial admite solo `Disponible` y `No disponible` (o `"Sin información"` cuando aún no fue confirmada por Ga/Ru) y jamás se exhiben precios numéricos.
- **Regla de Sobriedad Multimedia:** El video de portada de Inicio se carga solo tras pintar su póster WebP inmediato y se omite bajo `prefers-reduced-motion: reduce`; las vistas de proyecto priorizan fotografía territorial limpia y planimetría arquitectónica sin reproductores embebidos de terceros.

---

## 2. Tokens de Diseño (Colores, Tipografía, Espaciado, Radios y Arquitectura CSS)

Los tokens globales viven una sola vez en `src/styles/theme.css` (`@theme` de Tailwind v4).

### 2.1 Paleta de colores

| Rol | Token semántico (Tailwind / CSS) | Hex | Uso obligatorio |
| :--- | :--- | :--- | :--- |
| Tinta principal | `ink` (`--color-ink`) | `#232d29` | Títulos, texto principal, íconos primarios, botones secundarios outlined, fondo base de hero multimedia |
| Verde marca | `green` (`--color-green`) | `#42584a` | Botones primarios, enlaces activos, acentos de marca, selección activa de parcela |
| Verde marca hover | `green-hover` (`--color-green-hover`) | `#2a4033` | Estado `:hover` / `:active` de botones primarios |
| Cierre de proyecto | `green-close` (`--color-green-close`) | `#334639` | Banda de cierre editorial o contraste profundo de proyecto |
| Fondo de footer | `green-footer` (`--color-green-footer`) | `#25352c` | Fondo del footer institucional |
| Texto secundario | `muted` (`--color-muted`) | `#68736b` | Bajadas, captions, metadatos y placeholders sobre `paper` (`4.89:1`) |
| Fondo base | `cream` (`--color-cream`) | `#f6f4ed` | Lienzo principal del sitio y bandas editoriales base |
| Superficie arena | `sand` (`--color-sand`) | `#e9e6d9` | Bandas alternas cálidas (contacto, cierre y separación de secciones) |
| Superficie salvia suave | `sage-soft` (`--color-sage-soft`) | `#e9e9df` | Bandas alternas neutras de apoyo |
| Fondo hero proyecto | `hero-project` (`--color-hero-project`) | `#f0f0e8` | Superficie de respaldo editorial en vistas de proyecto |
| Lienzo del plano | `map-canvas` (`--color-map-canvas`) | `#e2e7db` | Fondo del plano arquitectónico interactivo |
| Superficie elevada | `paper` (`--color-paper`) | `#fffef9` | Tarjetas, ficha arquitectónica, contenedor del formulario, modales |
| Acento editorial | `clay` (`--color-clay`) | `#b18e78` | Filete editorial `23px × 1px`, indicador sutil de navegación, acentos decorativos |
| Líneas y bordes | `line` (`--color-line`) | `#dadcd3` | Divisores horizontales/verticales y bordes `1px` estructurales |
| Borde de inputs | `input-line` (`--color-input-line`) | `#afb7ab` | Borde inferior (`border-b`) de inputs y textareas en reposo |
| Foco accesible | `focus` (`--color-focus`) | `#a98b58` | Anillo `:focus-visible` (`3px solid #a98b58`, `outline-offset: 4px`) |

#### Colores semánticos de estado y paleta de manzanas del plano arquitectónico

| Uso | Token / Valor | Hex | Regla de aplicación |
| :--- | :--- | :--- | :--- |
| Disponible — fondo pill / éxito | `lot-available-bg` | `#dce9d8` | Fondo de badge `Disponible` y alertas de éxito del formulario |
| Disponible — texto pill / éxito | `lot-available-text` | `#2e6138` | Texto de badge `Disponible` y confirmación del formulario |
| Disponible — acento mapa | `lot-available-fill` | `#87aa88` | Indicador semántico de disponibilidad positiva |
| No disponible — fondo pill / error | `lot-unavailable-bg` | `#f4dcd7` | Fondo de badge `No disponible` y alertas de error/validación |
| No disponible — texto pill / error | `lot-unavailable-text` | `#964d3e` | Texto de badge `No disponible` y mensajes de error |
| No disponible — mapa | `lot-unavailable-fill` | `#c58b7b` | Tono semántico cuando una parcela tiene `availability: 'NO DISPONIBLE'` |
| Borde hover en SVG | `lot-stroke-hover` | `#19291e` | Trazo al pasar el puntero sobre una parcela |
| Borde selección en SVG | `lot-stroke-active` | `#25352c` | Trazo destacado de parcela seleccionada |
| Paleta tonal por manzana (`ArchitecturalLotMap`) | Local al componente | `#efdfbf`, `#dcd5c7`, `#d5dfc1`, `#cccfca`, `#f8f0df`, `#e6d6cd` | Diferenciación visual de manzanas con leyenda explícita (*"Colores por manzana, no indican disponibilidad"*) |

> **Nota de contraste:** Sobre `green`, `green-hover`, `green-close`, `green-footer` e `ink` usar texto principal en `paper` (`#fffef9`) o `cream` (`#f6f4ed`) y texto secundario en `line` (`#dadcd3`). Sobre `cream`, `sand`, `sage-soft` y `hero-project`, usar `ink` (`#232d29`) o `green` (`#42584a`) para texto pequeño y reservar `muted` (`#68736b`) para superficie `paper` (`4.89:1`).

### 2.2 Tipografía

| Rol | Familia y fallback | Token | Peso | Tamaño | Line-height | Tracking | Uso |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Display Hero Home (`h1`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` (regular e *italic*) | `clamp(2.5rem, 6vw, 4.5rem)` (`40px–72px`) | `1.02` | `-0.025em` | Titular principal de Inicio; énfasis con `<em>` |
| Display Hero Proyecto (`h1`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` (regular e *italic*) | `clamp(2.25rem, 5vw, 3.75rem)` (`36px–60px`) | `1.02` | `-0.025em` | Titular de *Villa Bastías* y *El Peral* |
| Título de sección (`h2`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` | `clamp(1.875rem, 3.5vw, 2.75rem)` (`30px–44px`) | `1.05` | `-0.025em` | Encabezados de sección editorial |
| Subtítulo / Tarjeta (`h3`) | `'Instrument Serif', Georgia, serif` | `font-display` | `400` | `clamp(1.375rem, 2vw, 1.75rem)` (`22px–28px`) | `1.12` | `-0.02em` | Títulos de fichas, bloques y modales |
| Bajada editorial (`lead`) | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` | `1rem` (`16px`) | `1.65` | `0em` | Introducciones bajo `h1`/`h2` |
| Cuerpo base (`body`) | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` / `500` | `0.875rem` (`14px`) | `1.65` | `0em` | Párrafos, ficha de parcela, textos legales |
| UI / Botones / Enlaces | `'DM Sans', system-ui, sans-serif` | `font-sans` | `500` / `600` | `0.8125rem–0.875rem` (`13px–14px`) | `1.2` | `0.02em–0.04em` | Navegación, botones y labels |
| Eyebrow editorial | `'DM Sans', system-ui, sans-serif` | `font-sans` | `700` | `0.625rem` (`10px`) | `1.4` | `0.21em` | Antetítulos en `uppercase`, con línea opcional `23px × 1px` |
| Metadatos / Cotas / Legales | `'DM Sans', system-ui, sans-serif` | `font-sans` | `400` / `500` | `0.75rem` (`12px`) | `1.5` | `0.01em` | Cotas arquitectónicas, ayudas y Ley 25.326 |

**Regla de cursiva editorial:** En `Instrument Serif` nunca aplicar `font-bold` (`700`). El énfasis dentro de un título se resuelve exclusivamente con `italic` (`font-normal italic`).

### 2.3 Espaciado, radios y bordes

| Categoría | Token / Regla | Valor | Uso |
| :--- | :--- | :--- | :--- |
| Contenedor máximo | `--container-editorial` (`max-w-editorial`) | `1240px` | Ancho máximo centrado (`mx-auto`) |
| Padding horizontal | `px-4 sm:px-6 lg:px-10` | `16px` / `24px` / `40px` | Margen lateral progresivo |
| Ritmo vertical de sección | `py-14 md:py-20 lg:py-28` | `56px` / `80px` / `112px` | Aire editorial entre bandas |
| Padding de tarjeta / ficha | `p-5 sm:p-7 lg:p-8` | `20px` / `28px` / `32px` | Tarjetas, ficha arquitectónica y formulario |
| Radio estructural | `rounded-none` | `0px` | **Obligatorio** en botones, tarjetas, inputs, modales, imágenes y plano |
| Radio de estado | `rounded-full` | `9999px` | **Exclusivo** para pills de estado |
| Borde estructural | `border-line` | `1px solid #dadcd3` | Separadores de sección, marcos y modales |
| Borde de input | `border-input-line` / `border-muted` | `1px solid #afb7ab` | Solo borde inferior (`border-b`) en inputs |
| Sombras | `shadow-none` | `none` | Sin sombras proyectadas ni glassmorphism |

### 2.4 Convivencia de Tailwind v4 y hojas CSS modulares
El proyecto combina dos capas estilísticas complementarias y estrictamente aisladas:
1. **Capa de tokens y utilidades (`src/styles/theme.css`):** define todas las variables `--color-*`, `--font-*`, `--container-editorial` y `--ease-editorial` en `@theme`, las reglas base en `@layer base` (`overflow-x: clip`, `:focus-visible`, `scroll-margin-top`, `text-wrap: balance`) y la anulación global de animaciones para `prefers-reduced-motion: reduce`.
2. **Hojas CSS modulares por sección/vista:** `Header.css`, `HomeHeroMotion.css`, `HomeDevelopments.css`, `HomeInstitutional.css`, `HomeInfrastructure.css`, `SharedMoments.css`, `VillaBastias.css`, `DevelopmentSections.css` y `ArchitecturalLotMap.css`.
   - **Regla de encapsulación:** Toda hoja CSS modular debe usar prefijos de clase o atributos `data-*` exclusivos de su bloque (ej. `.home-developments__*`, `.development-info__*`, `.arch-map__*`, `.villa-bastias__*`, `[data-home-horizon]`), consumir las variables CSS de `src/styles/theme.css` y **nunca** declarar resets globales ni estilos de etiquetas sueltas que afecten otros módulos.

---

## 3. Layout, Grillas y Responsive (Mobile-First)

Validación obligatoria en `360px`, `768px`, `1024px` y `1440px` con `0px` de desborde horizontal (`overflow-x: clip`).

| Breakpoint | Ancho mínimo | Referencia | Comportamiento de layout |
| :--- | :--- | :--- | :--- |
| Base | `0px` | `360px` | 1 columna apilada; padding `16px–20px`; menú móvil autocerrable; plano completo arriba + acceso rápido `"Ver ficha"` hacia la ficha arquitectónica debajo; targets `>= 44×44px` |
| `sm` | `640px` | `640px` | Padding `24px`; CTAs en fila horizontal cuando el ancho lo permite |
| `md` | `768px` | `768px` | Grillas de 2 columnas en desarrollos, servicios de infraestructura y pares de inputs (`Nombre`/`Teléfono`, `Localidad`/`E-mail`) |
| `lg` | `1024px` | `1024px` | Padding `40px`; navegación desktop completa; plano arquitectónico y ficha lado a lado; sección de contacto asimétrica `5/7` |
| `xl` | `1280px` | `1440px` | Contenedor centrado en `1240px` con fondos y portadas a sangre completa (`100%` viewport) |

### Cadencia real de bandas por vista
- **Inicio (`/`):** `HomeHero` (video adaptable a sangre completa sobre `ink`) → `HomeDevelopments` (`#desarrollos`) → `HomeInstitutional` (`#nuestra-desarrolladora`) → `HomeInfrastructure` (`#del-camino-a-la-parcela`) → `SharedMoments` (`#momentos-compartidos`) → `ContactSection` (`#contacto`, `sand` + tarjeta `paper`) → `Footer` (`green-footer`).
- **Vistas de desarrollo (`/vista-alta-i` y `/vista-alta-el-peral` vía `DevelopmentProjectPage`):** `DevelopmentHero` (portada fotográfica a sangre completa) → `DevelopmentOverview` (resumen + infraestructura prevista con 3 diagramas vectoriales) → `ArchitecturalLotMap` (`#plano-<id>`) → `DevelopmentLocation` (`#ubicacion-<id>`, enlace a Google Maps) → Banda de cierre comercial (CTAs WhatsApp) → `Footer` (`green-footer`).

---

## 4. Especificación de Componentes Clave

### 4.1 Header y Navegación Responsive
- Fondo `cream` (`#f6f4ed`), borde inferior `1px solid #dadcd3`, altura compacta consistente y sin sombra ni `backdrop-blur`. En Inicio, señal sutil de transición de `1px` en `clay` al superar el hero (`[data-home-horizon-past]`).
- Marca tipográfica `g/r` en `Instrument Serif` hacia `/`; enlaces desktop a Inicio, Vista Alta I, Vista Alta El Peral y Contacto (`/#contacto`); menú móvil (`>= 44×44px`) con autocierre al navegar, presionar `Escape` o pasar a `lg+`.

### 4.2 Portadas (`HomeHero` y `DevelopmentHero`) y Banda de Cierre
- **`HomeHero`:** Contenedor de altura mínima de viewport (`calc(100svh - header)`) sobre `bg-ink` con `<picture>` de póster WebP inmediato (`fetchPriority="high"`) en variante `landscape` y `portrait` (`(max-aspect-ratio: 4/5)`). El `<video muted playsInline loop preload="none">` solo solicita bytes tras pintar el póster, se pausa automáticamente al salir del viewport (`IntersectionObserver`) o al ocultarse la pestaña, y no se monta bajo `prefers-reduced-motion: reduce`. Un velo neutro (`home-hero-shade`) asegura contraste del texto en `paper` sobre el área de lectura.
- **`DevelopmentHero`:** Portada fotográfica a sangre completa con degradado lateral neutro acotado en desktop (preservando cielo y cordillera), titular sin prefijo comercial repetitivo (*Villa Bastías* / *El Peral*), bajada y enlaces a `#plano-<id>` y a la banda de cierre.
- **Banda de cierre en proyectos:** Superficie editorial de cierre con titular *"Vení a conocer tu próximo lugar."* y dos CTAs directos a WhatsApp (**"Coordinar una visita"** y **"Consultar por WhatsApp"** con contexto del desarrollo o parcela elegida).

### 4.3 Secciones Editoriales de Inicio y Bloques de Proyecto
- **Inicio:** `HomeDevelopments` (tarjetas hacia `/vista-alta-i` y `/vista-alta-el-peral` con restauración de scroll/foco al regresar), `HomeInstitutional` (historia, equipo y propósito), `HomeInfrastructure` (trazado y servicios) y `SharedMoments` (galería fotográfica WebP optimizada en múltiples anchos).
- **Proyectos:**
  - `DevelopmentOverview`: bloque unificado de resumen e infraestructura prevista con 3 diagramas SVG lineales (`water`, `electricity`, trazado vial) con reveal controlado por `IntersectionObserver` y degradación estática con movimiento reducido.
  - `DevelopmentLocation`: descripción territorial y enlace externo directo a **Google Maps** (`target="_blank" rel="noopener noreferrer"`, sin mapa embebido).

### 4.4 Plano Arquitectónico Interactivo (`ArchitecturalLotMap`)
- **Cobertura:** **100 parcelas** en *Vista Alta I* y **98 parcelas** en *Vista Alta El Peral*, agrupadas por manzana.
- **Estado inicial:** Sin parcela preseleccionada (`"Sin selección"` en el selector y estado vacío *"Elegí tu parcela."* en la ficha).
- **Mapa general SVG:** Colores sobrios por manzana (`#efdfbf`, `#dcd5c7`, `#d5dfc1`, `#cccfca`, `#f8f0df`, `#e6d6cd`) con leyenda explícita (*"Colores por manzana, no indican disponibilidad"*), navegación por teclado mediante *roving `tabIndex`* (`ArrowLeft/Right/Up/Down`, `Home`, `End`, `Enter`/`Space`) y distinción visual (`data-unavailable`) cuando el catálogo registra `NO DISPONIBLE`.
- **Selector auxiliar agrupado:** `<select>` con `<optgroup>` por manzana, altura `>= 44px`, `rounded-none`, sincronizado con el plano y con botón móvil `"Ver ficha"` que desplaza suavemente hacia el panel de detalle.
- **Ficha arquitectónica (`<aside>` sobre `paper`, `border-line`, `rounded-none`):**
  - Encabezado con `Lote X`, `Manzana Y` y botón `"Limpiar"`.
  - Datos: **Superficie documentada** (`m²` o `"Sin información"`) y **Disponibilidad** (`Disponible`, `No disponible` o `"Sin información"` mientras el cliente no confirme estados). **No se exhibe precio numérico ni financiación.**
  - **Dibujo ampliado (`ParcelArchitecturalDrawing`):** Encuadre uniforme de la parcela aislada con trazado de contorno y cotas literales por lado (nunca derivadas de coordenadas SVG) + lista accesible para lectores de pantalla y nota si faltan cotas documentadas.
  - **Acciones:**
    1. **Consultar por WhatsApp ↗** (`target="_blank" rel="noopener noreferrer"`, mensaje contextual del desarrollo y parcela, 0 registros en Sheets).
    2. **Consultar mediante formulario ↗** (`/?proyecto=<id>&parcela=<parcelId>#contacto` hacia el formulario único en Inicio).

### 4.5 Multimedia Retirada del Alcance Activo
- La galería y modal de videos de Google Drive (`DriveVideoModal` / `MediaGallerySection`) fueron retirados del alcance activo del producto y no forman parte de las vistas actuales.

### 4.6 Formulario de Contacto Independiente (`ContactSection` + `ContactForm`)
- **Ubicación y contexto:** Vive **únicamente en Inicio (`#contacto`)** en grilla asimétrica `5/7` sobre `sand` con tarjeta en `paper` (`border-line`, `border-t-2 border-t-green`, `rounded-none`). Cuando el visitante llega desde una parcela (`/?proyecto=<slug>&parcela=<id>#contacto`), la columna izquierda muestra el bloque *"Referencia de la consulta"* con opción para cambiar de desarrollo o quitar la parcela antes de enviar (agregando esa referencia al encabezado de `consulta`).
- **Inputs editoriales:** `bg-transparent border-0 border-b border-muted/input-line rounded-none min-h-11`, foco en `green` + anillo `:focus-visible` `#a98b58`, error en `#964d3e` con `aria-invalid` y `aria-describedby`.
- **Campos reales sincronizados con `docs/README.md`, `contactValidation.ts`, `functions/lib/validate.ts` y `privacyPolicy.ts`:**
  1. **Nombre y Apellido (`nombre`)** — obligatorio (`2–100` caracteres).
  2. **Teléfono (`telefono`)** — obligatorio (`7–25` caracteres, mínimo `7` dígitos).
  3. **Localidad (`localidad`)** — **obligatorio** (`1–100` caracteres).
  4. **E-mail (`email`)** — **único campo opcional**, rotulado `"E-mail (opcional)"` (máx. `150` caracteres; formato estándar si se completa).
  5. **¿En qué podemos ayudarte? (`consulta`)** — obligatorio (`10–1000` caracteres incluyendo contexto opcional de proyecto/parcela).
  6. **Consentimiento de privacidad — Ley 25.326 (`consentimiento`)** — checkbox obligatorio (`h-6 w-6 rounded-none accent-green`) con resumen conciso; el aviso legal completo (`PrivacyModal`) es accesible desde el `Footer` (y sin pérdida de estado del formulario).
  7. **Campo honeypot (`_hp`)** — oculto visual y semánticamente para filtrado anti-spam.
- **Feedback accesible:** `role="status"` / `aria-live="polite"` solo tras `2xx` confirmado; `role="alert"` ante error, offline, timeout (`12 s`) o `429`, conservando datos y ofreciendo **Reintentar** y **WhatsApp genérico** sin datos personales.

### 4.7 Footer Sobrio
- Fondo `green-footer` (`#25352c`), texto en `cream`/`paper` y secundario en `line`, 3 columnas en `lg+` (identidad `g/r`, navegación principal, WhatsApp general + botón `Aviso de privacidad (Ley 25.326)` que abre `PrivacyModal`).

---

## 5. Movimiento, Microinteracciones, Animaciones de Ambiente y Accesibilidad (a11y)

### 5.1 Física de movimiento y animaciones de ambiente sutiles
- **Controles de UI:** transiciones breves y contenidas (`150ms–220ms`) usando `--ease-editorial` (`cubic-bezier(0.22, 1, 0.36, 1)`), sin rebotes elásticos (`bounce`/`spring`).
- **Animaciones de ambiente y entrada editorial:**
  - **Portada de Inicio (`HomeHeroMotion.css`):** secuencia finita única al cargar (regla `scaleX`, entrada de texto con `opacity`/`transform` y recorte `clip-path` acotado en `h1`, más línea `1px` en `clay` en el header al pasar el hero). Se cancela/asienta inmediatamente ante foco (`:focus-within`) y no se reproduce de nuevo.
  - **Secciones y plano arquitectónico:** reveal sutil de infraestructura en `DevelopmentOverview` disparado una única vez por `IntersectionObserver`, y entrada escalonada de cotas en `ParcelArchitecturalDrawing`.
  - **Regla para nuevas animaciones de ambiente en portadas/secciones:** únicamente propiedades compuestas en GPU (**`transform` y `opacity`**), desplazamientos muy contenidos (`<= 12px` o escalas sutiles), sin secuestrar el scroll (*no scroll-jacking*), sin bucles distractores y sin impacto en FCP/CLS.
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
  Además, `HomeHero` no monta `<video>` cuando `prefers-reduced-motion: reduce` está activo, dejando visible el póster WebP estático.

### 5.2 Accesibilidad verificable (WCAG 2.1 AA)
- **Foco visible global (`:focus-visible`):** `outline: 3px solid #a98b58; outline-offset: 4px;`.
- **Teclado:** Recorrido completo (`Tab`/`Shift+Tab`), roving `tabIndex` con flechas/`Home`/`End` en `ArchitecturalLotMap`, `Enter`/`Space`, `Escape` en modales y menú móvil, y enlace `"Saltar al contenido principal"`.
- **Contraste:** Mínimo `4.5:1` en texto normal y `3:1` en texto grande y controles.
- **Lectores de pantalla:** `aria-live="polite"` en ficha arquitectónica, referencia de contacto y confirmación de formulario; `role="alert"` en errores; `role="dialog"` + `aria-modal="true"` + *focus trap* en `PrivacyModal`; cotas accesibles en lista `sr-only`.

---

## 6. Reglas para Skills de Frontend (`impeccable`)

Cualquier ejecución de skills de `impeccable` queda **estrictamente subordinada** a este `DESIGN.md`:

1. **Alcance permitido:** Refinar espaciado y ritmo vertical, corregir alineaciones, auditar contraste AA y foco visible, pulir microcopy en español rioplatense, verificar responsividad (`360px–1440px`) y ajustar animaciones de ambiente sutiles dentro de `transform`/`opacity`.
2. **Prohibiciones absolutas:**
   - **Nunca** sustituir `Instrument Serif` o `DM Sans` ni agregar terceras fuentes.
   - **Nunca** introducir colores fuera de la Sección 2 ni grises azulados genéricos (`slate-*`, `gray-*`, `zinc-*`).
   - **Nunca** agregar `border-radius` distinto de `0px` a botones, tarjetas, inputs, imágenes o modales (única excepción: `rounded-full` en pills de estado).
   - **Nunca** añadir sombras proyectadas (`shadow-sm/md/lg/xl`), gradientes decorativos en tarjetas/botones ni glassmorphism (`backdrop-blur`).
   - **Nunca** reescribir reglas de negocio (sin precios numéricos, disponibilidad binaria o `"Sin información"`, sin PDFs, `localidad` obligatoria, `email` opcional).
3. **Resolución de conflictos:** Ante cualquier contradicción entre una sugerencia genérica de `impeccable` y este archivo, **gana siempre `DESIGN.md`**.

---

## 7. Lista Estricta de Do's and Don'ts

### Do's
- **Usar** únicamente los tokens de `src/styles/theme.css` (`Instrument Serif` y `DM Sans`, paleta editorial) tanto en utilidades Tailwind como en hojas CSS modulares encapsuladas.
- **Mantener** `0px` de radio en botones, tarjetas, inputs, modales y plano, reservando `rounded-full` solo para pills de estado.
- **Exhibir** en `ArchitecturalLotMap` las cotas literales documentadas, disponibilidad binaria (`Disponible` / `No disponible`) o `"Sin información"` mientras esté pendiente, sin mostrar precios numéricos.
- **Animar** portadas y secciones únicamente con `transform` y `opacity`, cancelables ante interacción y 100% desactivadas bajo `prefers-reduced-motion: reduce`.
- **Garantizar** que todo activo en `public/` y `dist/` respete holgadamente el límite de **25 MiB por archivo** de Cloudflare Pages.

### Don'ts
- **No incluir** ningún elemento del prototipo o maqueta en **publicación en producción**: prohibido `PROTOTIPO PARA REVISIÓN`, barra inferior `Descargar demo HTML`, botón `Simular envío`, marcas de agua `Imagen de referencia visual` y marcadores pendientes sin reemplazar.
- **No mostrar** precios numéricos, valores por `m²`, anticipos ni condiciones de financiación por parcela.
- **No agregar** estados comerciales de parcela distintos de `Disponible` y `No disponible` (salvo `"Sin información"` mientras Ga/Ru no entregue el estado confirmado).
- **No agregar** botones de descarga de brochure/PDF ni referencias visuales a portales privados, inicios de sesión o paneles administrativos.
- **No reintroducir** iframes de Google Drive ni mapas embebidos de terceros en las vistas de desarrollo.
- **No registrar** clics de WhatsApp en Google Sheets ni prometer notificaciones automáticas por correo electrónico.
- **No introducir** bordes redondeados en componentes estructurales, sombras pesadas, glassmorphism ni reglas CSS globales fuera de `src/styles/theme.css`.
