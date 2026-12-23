# Especificación Funcional — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

## 1. Contexto y objetivo

**Ga/Ru Desarrollos S.A.S.** es una desarrolladora inmobiliaria con proyectos residenciales en Tupungato, Valle de Uco, Mendoza: **Vista Alta I** (Villa Bastías) y **Vista Alta El Peral** (El Peral).

El objetivo de este MVP es disponer de un sitio web comercial claro, sobrio y confiable que permita:
1. Presentar la identidad institucional de la desarrolladora, su propuesta de valor y los pasos del proceso de adquisición de un lote.
2. Exhibir sus dos desarrollos con un plano interactivo de parcelas (~60 en total entre ambos loteos) que informe disponibilidad real de manera transparente y sin precios numéricos.
3. Facilitar el contacto inmediato por **WhatsApp** con contexto del desarrollo y parcela consultada.
4. Permitir la visualización bajo demanda de material audiovisual de los loteos sin afectar la agilidad de navegación.
5. Capturar consultas generales mediante un formulario independiente ubicado en **Inicio** que registre cada solicitud de forma segura para el seguimiento comercial interno, en cumplimiento de la **Ley 25.326** de Protección de Datos Personales y sin envío de notificaciones automáticas por correo electrónico.

---

## 2. Usuarios

- **Visitante interesado (potencial comprador o inversor):** Persona que accede desde teléfono móvil o computadora buscando conocer a la desarrolladora, explorar los loteos en Tupungato, consultar disponibilidad de parcelas y comunicarse de forma rápida por WhatsApp o dejando sus datos para seguimiento.
- **Equipo comercial de Ga/Ru Desarrollos:** Personal autorizado que atiende consultas directas recibidas por WhatsApp y gestiona internamente las consultas enviadas por el formulario (actualizando el estado de seguimiento, fecha de contacto y notas internas sin alterar los datos originales ingresados por el interesado).
- **Responsable de contenidos de Ga/Ru Desarrollos:** Integrante de la empresa encargado de aprobar y entregar los textos definitivos, la disponibilidad y superficies de las parcelas, las fotografías y videos reales, el número oficial de WhatsApp y el texto legal de privacidad.

---

## 3. Historias de usuario

- **HU-1 — Conocer a Ga/Ru Desarrollos y elegir un loteo:**
  Como visitante interesado, quiero ver desde la vista de Inicio quién es la desarrolladora (Historia, Misión y Visión), cómo funciona el proceso de adquisición y qué desarrollos ofrece, para evaluar confianza y entrar al proyecto que mejor se ajusta a mi búsqueda.
- **HU-2 — Explorar el plano interactivo de un desarrollo:**
  Como visitante interesado en *Vista Alta I* o *Vista Alta El Peral*, quiero recorrer el plano interactivo (o usar un selector rápido en móvil/teclado) y ver de inmediato el detalle de un lote disponible preseleccionado y de cualquier otra parcela que elija, para entender ubicación, superficie y disponibilidad real.
- **HU-3 — Consultar una parcela disponible por WhatsApp:**
  Como visitante interesado en un lote `Disponible`, quiero iniciar un chat directo por WhatsApp con un mensaje ya preparado que identifique el desarrollo y la parcela elegida, para recibir atención comercial sin tener que redactar los datos manualmente.
- **HU-4 — Consultar alternativas desde una parcela no disponible:**
  Como visitante que selecciona un lote `No disponible`, quiero consultar igual su ficha informativa y disponer de un botón de WhatsApp para preguntar por otros lotes disponibles en ese mismo desarrollo, para seguir en contacto con el equipo comercial.
- **HU-5 — Ver videos del desarrollo bajo demanda:**
  Como visitante, quiero abrir videos de avance de obra o del entorno únicamente cuando elijo reproducirlos en una ventana modal, para navegar el sitio de manera ágil y sin cargas pesadas innecesarias.
- **HU-6 — Enviar una consulta formal desde Inicio:**
  Como visitante que prefiere dejar sus datos para ser contactado, quiero acceder al formulario de contacto desde Inicio (o llegar directamente a él desde la navegación o el cierre de cualquier proyecto), leer el aviso de privacidad completo sin perder lo escrito y recibir confirmación real únicamente si mi consulta quedó guardada.
- **HU-7 — Recibir consultas legítimas y ordenadas para seguimiento interno:**
  Como integrante del equipo comercial de Ga/Ru, quiero que cada envío válido del formulario cree exactamente un registro nuevo en estado inicial `Pendiente` dentro del listado privado (protegido contra spam, abuso por volumen y fórmulas maliciosas, y sin mezclar clics de WhatsApp), para realizar un seguimiento ordenado.

---

## 4. Requisitos funcionales

### RF-1 — Estructura de tres vistas principales y navegación
El sitio comercial se organiza en tres vistas navegables: **Inicio**, **Vista Alta I** y **Vista Alta El Peral**.

- **RF-1.1:** El sistema debe ofrecer navegación constante desde la cabecera y el pie de página hacia **Inicio**, **Vista Alta I**, **Vista Alta El Peral** y hacia la sección de contacto ubicada en **Inicio**; CUANDO el visitante activa "Contacto" desde *Vista Alta I* o *Vista Alta El Peral*, el sistema debe navegar a **Inicio** y desplazar automáticamente hasta el formulario de contacto.
- **RF-1.2:** CUANDO el visitante selecciona la marca de Ga/Ru Desarrollos en la cabecera, el sistema debe llevarlo a la vista **Inicio**.
- **RF-1.3:** CUANDO el visitante accede desde pantallas angostas, el sistema debe presentar la navegación principal mediante un menú desplegable accesible que se cierre automáticamente al seleccionar un enlace (incluyendo un desplazamiento en la misma vista), al presionar la tecla Escape o al cambiar a ancho de escritorio.
- **RF-1.4:** MIENTRAS el visitante se encuentra en una vista determinada, el sistema debe indicar visualmente qué vista está activa.
- **RF-1.5:** SI el visitante accede a una dirección inexistente dentro del sitio (`404`), ENTONCES el sistema debe mostrar una vista sobria de página no encontrada con un enlace claro para volver a **Inicio**.

### RF-2 — Vista Inicio: propuesta institucional, desarrollos y proceso
La vista Inicio presenta a la desarrolladora, enlaza sus dos proyectos, explica el proceso de adquisición y aloja el formulario de contacto.

- **RF-2.1:** El sistema debe mostrar en **Inicio** una presentación principal de Ga/Ru Desarrollos, su propuesta institucional (**Historia**, **Misión** y **Visión**), tarjetas de acceso a **Vista Alta I** y **Vista Alta El Peral**, los pasos del proceso de adquisición y el formulario de contacto independiente.
- **RF-2.2:** CUANDO el visitante selecciona la tarjeta o el llamado a la acción de *Vista Alta I* o *Vista Alta El Peral*, el sistema debe llevarlo a la vista correspondiente de ese desarrollo.
- **RF-2.3:** El sistema debe presentar la información institucional y de los desarrollos sin mostrar importes numéricos, planes de financiación ni enlaces de descarga de folletos.
- **RF-2.4:** El video de fondo de Inicio ocupa todo el ancho y conserva el título y las acciones sobre el paisaje. Se reproduce en bucle sin audio, con control de pausa. Se selecciona una sola toma según el formato de pantalla. Ante un error se mantiene la imagen fija. Con movimiento reducido se muestra esa imagen sin solicitar video.

### RF-3 — Vistas de desarrollo (*Vista Alta I* y *Vista Alta El Peral*)
Cada proyecto cuenta con su propia vista comercial con foco territorial e interactivo.

- **RF-3.1:** El sistema debe mostrar en cada vista de proyecto: encabezado identificatorio del desarrollo y su ubicación (Villa Bastías para *Vista Alta I* y El Peral para *Vista Alta El Peral*, Tupungato, Mendoza), sección de plano interactivo con panel lateral de parcela, sección de galería y material audiovisual bajo demanda, y una **banda de cierre comercial** compuesta por un titular editorial breve y un llamado a la acción **"Dejar una consulta"**.
- **RF-3.2:** CUANDO el visitante activa el llamado a la acción **"Dejar una consulta"** en la banda de cierre comercial de un proyecto, el sistema debe navegar a **Inicio** y desplazar automáticamente hasta la sección del formulario de contacto.
- **RF-3.3:** El sistema debe permitir volver a **Inicio** o pasar al otro desarrollo en un máximo de un clic desde la navegación principal.

### RF-4 — Plano interactivo con estados binarios, selector auxiliar y ficha lateral
El plano permite inspeccionar las parcelas de cada desarrollo con información transparente y uniforme tanto en escritorio como en móvil y teclado.

- **RF-4.1:** El sistema debe representar cada parcela en el plano interactivo utilizando exclusivamente dos estados: **`Disponible`** y **`No disponible`**.
- **RF-4.2:** El sistema debe mostrar de manera visible una leyenda binaria que distinga únicamente `Disponible` y `No disponible`.
- **RF-4.3:** CUANDO el visitante ingresa a la vista de un desarrollo que cuenta con al menos una parcela disponible, el sistema debe preseleccionar por defecto la primera parcela `Disponible` en **orden numérico ascendente de identificación** y mostrar su ficha en el panel lateral; SI todas las parcelas del desarrollo tienen estado `No disponible`, ENTONCES el sistema debe preseleccionar la primera parcela en orden numérico ascendente de identificación mostrando su estado `No disponible`, el precio `"A consultar"` y la acción alternativa de WhatsApp.
- **RF-4.4:** CUANDO el visitante selecciona cualquier parcela desde el plano interactivo o desde un **selector auxiliar de parcelas** (disponible en pantallas angostas desde `360 px` y accesible por teclado, listando identificación y estado `Disponible` / `No disponible` en sincronía bidireccional con el plano), el sistema debe destacar visualmente la parcela elegida y actualizar el panel lateral con:
  - Identificación de la parcela,
  - Superficie expresada en m²,
  - Estado (`Disponible` o `No disponible`),
  - Precio mostrado siempre como texto fijo **`"A consultar"`**.
- **RF-4.5:** El sistema debe impedir la visualización de precios numéricos, valores por m² o condiciones de financiación en el plano, en el selector auxiliar y en la ficha de cualquier parcela.

### RF-5 — Consulta directa por WhatsApp (plano y canal institucional)
Los enlaces de WhatsApp resuelven consultas inmediatas mediante mensajería directa, sin crear registros en el repositorio interno de consultas.

- **RF-5.1:** MIENTRAS la parcela seleccionada tiene estado `Disponible`, el sistema debe habilitar en el panel lateral un botón de acción directa a **WhatsApp** con un mensaje precargado contextual que identifique el desarrollo y la parcela seleccionada.
- **RF-5.2:** MIENTRAS la parcela seleccionada tiene estado `No disponible`, el sistema debe mostrar igualmente su ficha informativa y presentar en el panel lateral un botón de acción directa a **WhatsApp** con un mensaje precargado alternativo orientado a consultar por otros lotes disponibles dentro del mismo desarrollo.
- **RF-5.3:** CUANDO el visitante activa cualquier botón o enlace de WhatsApp del sitio, el sistema debe abrir el canal estándar de WhatsApp en una nueva pestaña preservando intactos la parcela seleccionada o los datos cargados en la pestaña original, sin redirigir al formulario de contacto y sin registrar datos en el repositorio interno de consultas.
- **RF-5.4:** El sistema debe ofrecer en el pie de página un enlace general de **WhatsApp** con mensaje genérico de bienvenida, apertura en nueva pestaña y sin registro en el repositorio interno de consultas.

### RF-6 — Visualización bajo demanda de material audiovisual en ventana modal
Los videos de obra y entorno se cargan solo a pedido del visitante para preservar la rapidez del sitio.

- **RF-6.1:** El sistema debe mostrar las piezas de video confirmadas mediante vistas previas ligeras con un botón explícito de reproducción, sin cargar reproductores de video hasta que el visitante lo solicite.
- **RF-6.2:** CUANDO el visitante activa la reproducción de un video, el sistema debe abrir una ventana modal que muestre el título de la pieza, un indicador visible de carga inicial mientras se prepara el reproductor y un control visible de cierre; MIENTRAS el modal permanece abierto, el sistema debe encerrar la navegación por teclado dentro del modal (*focus trap*) y bloquear el desplazamiento vertical de la página de fondo.
- **RF-6.3:** CUANDO el visitante pulsa el botón de cierre, presiona la tecla Escape o hace clic fuera de la ventana modal, el sistema debe cerrar el modal, detener completamente la reproducción del video, restaurar el desplazamiento vertical de la página y devolver el foco al elemento que lo abrió.
- **RF-6.4:** SI la carga o reproducción del video dentro del modal falla o supera **8 segundos** sin responder, ENTONCES el sistema debe mostrar dentro del modal un mensaje claro de error acompañado de un botón para **reintentar** y un enlace para **abrir el video en una nueva pestaña**.

### RF-7 — Formulario de contacto independiente (ubicado únicamente en Inicio)
El formulario captura consultas generales para seguimiento comercial posterior y opera de forma independiente al plano interactivo.

- **RF-7.1:** El sistema debe ubicar el formulario de contacto independiente **únicamente en la vista Inicio**.
- **RF-7.2:** El sistema debe exigir como obligatorios los siguientes campos y reglas (recortando espacios al inicio y al final antes de validar y rechazando valores vacíos o compuestos solo por espacios):
  - **Nombre y Apellido:** entre `2` y `100` caracteres.
  - **Teléfono:** entre `7` y `25` caracteres, admitiendo dígitos, `+`, `-`, espacios o paréntesis, con un mínimo de `7` dígitos efectivos.
  - **Localidad:** entre `1` y `100` caracteres.
  - **¿En qué podemos ayudarte?** (consulta): entre `10` y `1000` caracteres.
  - **Casilla de aceptación del aviso de privacidad (Ley 25.326):** acompañada de una aceptación breve. El aviso completo permanece accesible mediante el enlace del pie de página en una ventana modal, sin perder los datos cargados en el formulario.
- **RF-7.3:** El sistema debe incluir como campos **opcionales** (permitiendo el envío cuando estén vacíos y recortando espacios laterales al validar):
  - **E-mail:** formato estándar de correo electrónico únicamente si se completa, máximo `150` caracteres.
- **RF-7.4:** SI el visitante intenta enviar el formulario incumpliendo alguna regla de obligatoriedad, longitud o formato de `RF-7.2` o `RF-7.3`, ENTONCES el sistema debe impedir el envío e indicar de manera clara qué campo requiere corrección; CUANDO el visitante ingresa acentos, saltos de línea o emojis en textos válidos, el sistema debe preservarlos de forma segura.
- **RF-7.5:** El sistema no debe enviar ni prometer notificaciones automáticas por correo electrónico al visitante ni al equipo comercial.

### RF-8 — Registro confirmado, feedback veraz y recuperación ante errores del formulario
El visitante recibe confirmación únicamente cuando el guardado en el tablero interno fue exitoso y nunca pierde lo que escribió ante un fallo.

- **RF-8.1:** CUANDO el visitante envía el formulario con datos válidos, el sistema debe generar exactamente **un** registro nuevo en el repositorio interno privado con: identificador único de consulta y fecha/hora de recepción **generadas automáticamente por el sistema**, los datos ingresados por el visitante, la evidencia de aceptación junto con la **versión del aviso legal aceptado** (Ley 25.326) y el estado de seguimiento inicial **`Pendiente`**.
- **RF-8.2:** El sistema debe mantener separados los datos capturados del visitante respecto de los campos de gestión interna del equipo comercial (`estado de seguimiento`, `fecha de contacto` y `notas internas`), de modo que el uso comercial posterior no sobrescriba la consulta original.
- **RF-8.3:** MIENTRAS un envío del formulario se encuentra en proceso, el sistema debe indicar visualmente el estado de envío en curso, impedir envíos repetidos hasta obtener respuesta y aplicar un **tiempo máximo de espera de 12 segundos**.
- **RF-8.4:** CUANDO se confirma efectivamente el guardado del registro, el sistema debe mostrar un mensaje explícito de confirmación de recepción y restablecer los campos del formulario.
- **RF-8.5:** SI el dispositivo se encuentra sin conexión, se supera el tiempo máximo de espera de **12 segundos** o falla el guardado de la consulta, ENTONCES el sistema debe:
  - Abstenerse de mostrar mensajes de confirmación de éxito,
  - Conservar en pantalla todos los datos ya escritos por el visitante,
  - Mostrar un mensaje explícito informando el inconveniente,
  - Ofrecer un botón para **reintentar el envío** y un botón de respaldo a **WhatsApp con mensaje genérico** (sin incluir datos personales del visitante en el enlace).

### RF-9 — Seguridad, privacidad (Ley 25.326) y control anti-abuso
La captura de datos protege tanto la privacidad del interesado como la integridad del tablero comercial.

- **RF-9.1:** El sistema debe restringir la lectura y modificación del listado de consultas exclusivamente al personal autorizado de Ga/Ru Desarrollos, impidiendo que visitantes anónimos consulten o alteren registros.
- **RF-9.2:** CUANDO un usuario ingresa texto en cualquier campo del formulario, el sistema debe neutralizar antes del almacenamiento cualquier valor que comience con caracteres interpretables como fórmulas (`=`, `+`, `-`, `@`) para que se guarde estrictamente como texto plano, preservando acentos, saltos de línea y emojis.
- **RF-9.3:** El sistema debe aplicar un límite de **máximo 5 envíos cada 10 minutos** desde un mismo origen y un campo oculto antispam:
  - SI un envío automatizado completa el campo oculto antispam, ENTONCES el sistema debe descartarlo silenciosamente sin guardar registro.
  - SI un visitante real supera el límite de 5 envíos cada 10 minutos, ENTONCES el sistema debe mostrar un aviso claro indicando que intente nuevamente más tarde o se comunique por WhatsApp.
- **RF-9.4:** CUANDO el visitante activa el enlace del aviso de privacidad (Ley 25.326) en el pie de página, el sistema debe mostrar el texto legal completo en una ventana modal accesible (con encierro de foco, cierre con botón/Escape/clic externo y devolución de foco) sin borrar ni reiniciar los datos ya escritos en el formulario.

### RF-10 — Gestión de contenidos pendientes por hitos (Revisión interna vs. Producción)
La entrega distingue formalmente entre el hito de validación interna y la salida a producción pública.

- **RF-10.1 (Hito A — Revisión interna / validación con cliente):** MIENTRAS existan textos o piezas multimedia definitivas pendientes de entrega por parte de Ga/Ru, el sistema puede mostrar textos realistas por defecto coherentes con la marca (sin texto simulado ininteligible) y marcadores visuales **inertes** (no clickeables, 1 marcador por proyecto por defecto en el bloque audiovisual) que indiquen claramente qué fotografía o video falta completar.
- **RF-10.2 (Hito B — Publicación en producción):** ANTES de la publicación pública final, el 100% de los textos, inventario de parcelas, fotografías, videos, número de WhatsApp y aviso legal deben estar reemplazados por el contenido definitivo aprobado por el cliente, sin marcadores pendientes, placeholders ni rastros de prototipo visibles.

---

## 5. Requisitos no funcionales

- **RNF-1 — Adaptabilidad y ergonomía táctil:** Todas las vistas, el plano interactivo, el selector auxiliar de parcelas, los modales y el formulario deben funcionar sin desplazamiento horizontal indeseado desde `360 px` hasta `1440 px`, con áreas táctiles mínimas de **`44×44 px`** en todos los controles interactivos.
- **RNF-2 — Rendimiento percibido:** El contenido principal de cada vista debe mostrarse en **menos de 2 segundos** en una conexión móvil 4G estándar, alcanzando un **puntaje de rendimiento web `>= 85`**, sin reproductores de video cargados por adelantado ni saltos bruscos de diseño al cargar imágenes.
- **RNF-3 — Accesibilidad (WCAG 2.1 AA):** El sitio debe cumplir contraste mínimo **`4.5:1`** para texto normal y **`3:1`** para texto grande y controles gráficos, navegación completa por teclado, foco visible consistente, encierro y retorno de foco en modales, textos alternativos descriptivos, anuncios comprensibles para lectores de pantalla en cambios dinámicos y respeto estricto por la preferencia del usuario de movimiento reducido.
- **RNF-4 — Privacidad y seguridad:** Ninguna credencial o acceso privado al almacenamiento de consultas puede exponerse al visitante; toda validación crítica, neutralización contra fórmulas, límite de frecuencia y descarte antispam debe aplicarse de forma segura antes de confirmar el guardado, en cumplimiento de la **Ley 25.326**.
- **RNF-5 — Mantenibilidad operativa verificable:** La actualización de disponibilidad de parcelas (`Disponible` / `No disponible`), superficies, textos institucionales o enlaces de video debe realizarse editando únicamente datos estructurados sin necesidad de modificar las pantallas ni la lógica de la interfaz.
- **RNF-6 — Coherencia editorial y lingüística:** Toda la interfaz, mensajes de validación, errores y avisos legales deben estar redactados en español rioplatense/argentino claro, sobrio y sin exageraciones promocionales.

---

## 6. Casos límite

1. **Desarrollo con el 100% de las parcelas `No disponible`:** Al ingresar al proyecto no se produce error ni estado vacío roto; se preselecciona la primera parcela en orden numérico ascendente mostrando estado `No disponible`, precio `"A consultar"` y el botón de WhatsApp orientado a consultar por próximas disponibilidades o por el otro desarrollo.
2. **Selección de parcelas en pantallas de `360 px` y por teclado:** El plano se adapta sin desbordar horizontalmente y ofrece un **selector auxiliar de parcelas** sincronizado con el plano y el panel lateral (mostrando identificación y estado `Disponible` / `No disponible`), permitiendo elegir cualquier lote con comodidad táctil o llegar al detalle por teclado sin recorrer secuencialmente las ~30 parcelas.
3. **Doble clic o envíos repetidos del formulario:** Mientras una solicitud está en curso, el botón permanece bloqueado para evitar duplicados. Si un visitante real supera los **5 envíos en 10 minutos**, ve un aviso claro invitándolo a reintentar más tarde o usar WhatsApp.
4. **Campo oculto antispam completado:** Un envío automatizado que rellena el campo oculto se descarta silenciosamente sin generar registro en el repositorio interno.
5. **Campos vacíos, solo espacios, longitudes extremas y caracteres especiales:** Los espacios laterales se recortan; campos obligatorios con solo espacios se rechazan; textos fuera de rango (`Nombre` < 2 o > 100, `Teléfono` < 7 dígitos o > 25 caracteres, `Consulta` < 10 o > 1000, `Localidad` < 1 o > 100, `E-mail` inválido o > 150) impiden el envío con aviso específico. Acentos, saltos de línea y emojis en textos válidos se conservan correctamente; valores iniciados en `=`, `+`, `-` o `@` (como `+54...`) se neutralizan como texto literal seguro.
6. **Correo opcional vacío:** Enviar el formulario con `E-mail` vacío se procesa normalmente; `Localidad` es obligatoria y no se acepta vacía o compuesta solo por espacios.
7. **Lectura del aviso de privacidad durante la carga del formulario:** Abrir y cerrar el modal del aviso de privacidad (Ley 25.326) desde el enlace del pie de página no borra ni reinicia los datos que el visitante ya escribió.
8. **Falta de conexión o timeout de 12 segundos en el formulario:** Si el dispositivo está offline o el envío tarda más de 12 segundos sin respuesta, se libera el estado de envío, nunca se muestra confirmación de éxito, se conservan los datos ingresados y se muestran las opciones **Reintentar** y **WhatsApp** (mensaje genérico sin datos personales).
9. **Fallo, bloqueo o demora > 8 segundos en el modal de video:** Mientras se prepara el video se muestra estado de carga; si falla o supera 8 segundos sin responder, el modal muestra error claro con botón **Reintentar** y enlace para abrir en una nueva pestaña. Mientras el modal está abierto el foco permanece atrapado y el fondo no se desplaza; al cerrar, se detiene el video y el foco regresa al disparador.
10. **Dispositivo sin aplicación de WhatsApp instalada:** Todos los enlaces de WhatsApp abren en una nueva pestaña mediante el enlace estándar (que deriva a la aplicación o a su versión web), preservando intactos en la pestaña original la parcela seleccionada o los datos del formulario.
11. **Ruta inexistente (`404`):** Ingresar una dirección no válida muestra una vista sobria informando que la página no existe y ofreciendo regreso directo a **Inicio**.
12. **Menú móvil en `360 px`:** El menú desplegable se cierra automáticamente al activar cualquier enlace (incluido el desplazamiento a Contacto en Inicio), al presionar la tecla `Escape` o al redimensionar la ventana a ancho de escritorio.
13. **Proyecto sin videos definitivos en Hito A (Revisión interna):** El bloque audiovisual muestra un marcador visual inerte (no clickeable) indicando material pendiente, sin abrir un modal vacío ni enlaces rotos.

---

## 7. Fuera de alcance

Quedan expresamente excluidos del MVP:
- Precios numéricos, valores por m², listas de precios, anticipos, cuotas o simuladores/cotizadores de financiación.
- Estados de parcela distintos de `Disponible` y `No disponible` (como *Reservado*, *Señado*, *En consulta* o *Próximamente*).
- Descarga de brochures, carpetas comerciales o planos en PDF.
- Envío automático de correos electrónicos (ni al visitante ni al equipo comercial).
- Registro en el tablero interno de consultas de los clics realizados en botones o enlaces de WhatsApp.
- Formulario de contacto duplicado dentro de las vistas de *Vista Alta I* y *Vista Alta El Peral* (el formulario vive exclusivamente en **Inicio**).
- Panel de administración web, CRM propio, cuentas de usuario o portal privado de clientes.
- Buscador o filtros avanzados de parcelas por superficie, manzana, orientación o estado.
- Mapas externos embebidos de ubicación callejera o satelital interactiva.
- Sistema de reserva o agenda de visitas presenciales en línea.
- Versiones en idiomas distintos del español.
- Elementos de prototipo en el sitio publicado en producción (bandas de revisión, descargas de demo, botones de simulación de envío o marcas de agua de referencia).

---

## 8. Criterios de finalización

### Hito A — Revisión interna / validación con cliente
- [ ] Las tres vistas (**Inicio**, **Vista Alta I**, **Vista Alta El Peral**) y la vista de ruta inexistente (`404`) son navegables y utilizables de `360 px` a `1440 px` sin desbordes horizontales, con cierre automático del menú móvil.
- [ ] El plano interactivo muestra exclusivamente `Disponible` y `No disponible`, preselecciona la primera parcela `Disponible` en orden numérico ascendente (o la primera en orden ascendente si todas están `No disponible`), ofrece selector auxiliar sincronizado en pantallas angostas/teclado y muestra siempre precio `"A consultar"`.
- [ ] Todos los enlaces de WhatsApp (lote `Disponible`, lote `No disponible` consultando alternativas, pie de página y respaldo de error del formulario) abren en nueva pestaña preservando la pestaña original y **no** registran filas en el repositorio interno.
- [ ] Los videos confirmados de las galerías de proyecto se cargan únicamente al abrir el modal (con indicador de carga, encierro de foco, bloqueo de scroll de fondo, cierre limpio y recuperación ante error o timeout > 8 s); en ausencia de video definitivo, se muestra un marcador inerte (no clickeable, 1 por proyecto por defecto).
- [ ] El formulario vive únicamente en **Inicio** (accesible desde "Contacto" y desde el CTA **"Dejar una consulta"** de las vistas de proyecto), aplica todas las validaciones de longitud/formato/trim, exige `Localidad` y permite `E-mail` vacío y muestra el aviso de privacidad completo (Ley 25.326) en modal sin perder datos ingresados.
- [ ] Cada envío válido genera exactamente un registro con ID y fecha/hora generadas por el sistema, versión del aviso legal y estado `Pendiente`; neutraliza fórmulas; aplica límite de 5 envíos/10 min y descarte silencioso antispam; ante error, offline o timeout de 12 s no muestra éxito, conserva los datos y ofrece **Reintentar** + **WhatsApp** genérico.
- [ ] Se cumplen `RNF-1` a `RNF-6` (controles `>= 44×44 px`, contraste WCAG 2.1 AA, rendimiento `< 2 s` / `>= 85`, teclado, lectores de pantalla y movimiento reducido).

### Hito B — Publicación en producción
- [ ] Se reemplazó el 100% de los textos por defecto y los marcadores inertes de fotografías y videos por material definitivo aprobado por Ga/Ru Desarrollos.
- [ ] Están cargados el número oficial de WhatsApp, las plantillas finales, el inventario definitivo de ~60 parcelas y el texto/versión final del aviso de privacidad (Ley 25.326).
- [ ] Se verificó ausencia total de placeholders, marcadores pendientes o elementos de prototipo en el sitio publicado.

---

## 9. Dudas abiertas `[NECESITA ACLARACIÓN]`

Todas las dependencias listadas a continuación corresponden a definiciones y entregables comerciales de **Ga/Ru Desarrollos S.A.S.** (*Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP*):

1. `[NECESITA ACLARACIÓN]` **Número oficial de WhatsApp comercial y redacción final de mensajes precargados:** definir el número definitivo de atención y validar las plantillas exactas para (a) lote `Disponible`, (b) lote `No disponible` consultando alternativas, (c) enlace general del pie de página y (d) respaldo genérico ante error del formulario. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP).*
2. `[NECESITA ACLARACIÓN]` **Textos institucionales y descriptivos definitivos:** entrega y aprobación de los textos finales de Historia, Misión, Visión, pasos del proceso y descripciones de *Vista Alta I* y *Vista Alta El Peral* para reemplazar los textos por defecto. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP).*
3. `[NECESITA ACLARACIÓN]` **Inventario definitivo de parcelas (~60 en total):** entrega del listado aprobado por desarrollo con identificación exacta de cada parcela/sector, superficie final en m² y estado inicial (`Disponible` / `No disponible`). *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP).*
4. `[NECESITA ACLARACIÓN]` **Activos fotográficos y audiovisuales definitivos:** provisión de las fotografías reales, vistas aéreas y videos definitivos de ambos desarrollos para reemplazar los marcadores inertes de contenido pendiente. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP).*
5. `[NECESITA ACLARACIÓN]` **Aviso de privacidad final (Ley 25.326):** texto legal completo definitivo aprobado por Ga/Ru Desarrollos, identificador de versión del aviso y canal de contacto para ejercer derechos de acceso, rectificación o supresión de datos. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción, no para el desarrollo del MVP).*

## 10. Revisión local autorizada — Vista Alta Villa Bastías

- RVB-01: /vista-alta-i presenta una apertura propia, contexto editorial del predio, entorno y servicios previstos (Agua, Electricidad, Cordón cuneta), distinguiendo evidencia fotográfica de obra de servicios operativos. Se utilizan únicamente recursos y nombres confirmados; la información faltante se identifica.
- RVB-02: el explorador usa el trazado fuente existente, sin recrear ni cambiar identificadores o geometría. Selección sincronizada por plano/lista, zoom accesible, ficha y WhatsApp contextual. No listar superficies ni disponibilidad de la maqueta como hechos. La leyenda representa únicamente selección y referencia cartográfica hasta confirmar datos reales.
- RVB-03: sección Ubicación con Villa Bastías, Tupungato, Mendoza; mapa de localidad diferido o acceso externo identificado como localidad, sin inventar pin, distancias ni tiempos. Pin exacto, accesos definitivos y alineación foto/plano requieren confirmación.
- RVB-04: cierre con Coordinar una visita y Consultar por WhatsApp asociados al desarrollo y, cuando exista, a la referencia seleccionada. El enlace al formulario conserva el proyecto; no afirmar contexto automático de una referencia cuyo ID fuente no pertenece al inventario actual. Pendiente correspondencia oficial para preselección en formulario.
- RVB-05: mantener Home, El Peral, Header, Footer, rutas y backend intactos; no deps nuevas. Responsive 320–1920 px, teclado, foco, movimiento reducido y rendimiento Safari; versión solo local para revisión. RVB-02 y RVB-03 precisan el alcance de esta revisión sin modificar reglas comerciales generales del MVP ni autorizar publicación.

### RVB — Iteración 2

- RVB-06: compactar la ruta Villa Bastías y fusionar presentación + entorno en una sección territorial, con composiciones distintas por bloque, sin repetir estructura de tarjetas ni ampliar innecesariamente alturas. Mantener el contenido y hechos confirmados, la identidad visual, seis secciones (hero, territorio, infraestructura, explorador, ubicación, cierre) y todos los controles del plano.
- RVB-07: preservar identificación, trazado y contexto de parcela, anclas externas existentes, responsive, teclado, movimiento reducido y los límites comerciales de RVB-01–05. No rediseñar otras rutas, alterar contratos ni publicar.

### Iteración 3 — recorrido comercial y reutilización

- RVB-08: el plano sigue inmediatamente al bloque compacto de presentación/infraestructura, con los tres servicios e ilustraciones existentes y sin fotografías adicionales; hero y cierre conservados.
- RVB-09: una galería única de fotografías reales y obra, adaptable a 0, 1, 2 o más recursos, sin repetir la imagen del hero; ubicación sin datos repetidos ni coordenadas no verificadas.
- RVB-10: componentes tipados independientes del loteo, sin implementar El Peral ni cambiar Home, layout, contratos, mapa o backend.

### RVB-11 — Plano técnico con cotas

- Usar exclusivamente cotas y superficies explícitas del PDF técnico, revisadas de manera independiente; asociar por manzana/lote y arista de geometría existente. Los casos sin correspondencia de segmento se informan sin estimar; anteproyecto no equivale a mensura aprobada.
- Al elegir una parcela, conservar selección y CTA y mostrar únicamente sus cotas verificadas, orientadas por las aristas, junto con ficha de superficie y lados pendientes, sin inventar disponibilidad.
- Mantener intactos trazado, IDs, zoom, navegación accesible, Home, El Peral y demás secciones. No cotas simultáneas ni overlay aéreo; movimiento reducido; no commit/push/deploy.

RVB-12: usar la nueva vista panoramica suministrada para el hero de Villa Bastias, sin alterar el diseno, textos comerciales ni otras vistas.


### RVB-13 — Refinamiento de presentación e infraestructura

- Título: «Un lugar para construir tu futuro.». Introducción: «Vista Alta Villa Bastías es un desarrollo residencial ubicado en Tupungato, en el Valle de Uco, pensado para quienes buscan acceder a un terreno propio.».
- Infraestructura prevista: Agua, Electricidad y Cordón cuneta, sin aclaraciones individuales. Aviso único: «Consultanos por el estado actual de las obras y los servicios.».
- Mantener composición marfil, ilustraciones vectoriales originales, separadores finos, márgenes existentes y altura no mayor en tamaños representativos. Adaptación a mobile sin recortes.
- Dibujar filete horizontal y revelar ilustraciones y nombres en secuencia izquierda a derecha al entrar en viewport, una sola vez en 800–1000 ms (tres servicios), sin scroll forzado ni dependencia. Con movimiento reducido, contenido estático completo. El componente recibe datos tipados para reutilización futura en El Peral; no aplicar cambios a otras secciones ni rutas.

RVB-14: sin galeria en Villa Bastias, conservar recursos y conectar plano y ubicacion. RVB-15: ubicacion de localidad (acceso exacto no confirmado), enlace Google Maps sin imagen ni iframe por decision del usuario. Cierre arena, texto/CTA verde, altura reducida, footer intacto.

RVB-16: Hero existente sin cambio de composicion, medidas, texto, CTA ni tipografia; fotografia sin tinte verde, sombra neutra localizada para lectura, encuadre hacia predio y sin pie visual.

RVB-16 ajuste final aprobado: retirar tambien la sombra localizada y el text-shadow. Mantener posicion, composicion y foto sin capas ni filtros.

RVB-17: nueva indicacion del usuario: recuperar cielo y cordillera, priorizar equilibrio con el predio; leve aumento de altura desktop si hace falta, degradado negro neutro 45-55% a la izquierda y transparente cerca del centro. Mobile conserva foto y bloque de texto separados.

RVB-17 detalle: header reserva 77/65px pero barra compacta usa 68/58px. Ajustar altura del wrapper al alto real exclusivamente en ruta Villa Bastias mediante selector :has, mantener navbar y demas rutas sin cambios.

RVB-18: retirar solo leyenda introductoria del plano editorial Villa Bastias, conservar datos del anteproyecto, cotas y disponibilidad a confirmar; vista no editorial intacta.

RVB-19: integrar A+B simplificado en ruta Villa Bastias; plano completo sin zoom/pan/filtros, selector y limpieza, ficha aislada con cotas literales, datos de fuente y disponibilidad, contexto WA/formulario validado por ID. Componente reusable, resto intacto. QA responsive y capturas.

RVB-20: titular principal de portadas individuales Villa Bastias y El Peral sin prefijo Vista Alta; nombres comerciales de datos, Home, SEO, rutas y contacto intactos.

RVB-21: refinar A+B aprobado; aumentar encuadre completo y contraste de manzanas, ampliar dibujo de lote entre 30-40%, cotas accesibles, retirar tabla visual si son legibles, restaurar observaciones plegadas y explicitar aristas pendientes, mantener seleccion verde y contactos. No cambios en datos ni otras secciones.

REP-01: implementar El Peral reutilizando la pagina individual, contenido y fotografia propios, plano fuente cotejado con PDF 5-Proyecto (98 referencias dibujadas, nota de 97 pendiente), cotas y superficies solo literales, consultas contextuales, sin galerias ni publicacion. Mantener Villa y Home visualmente intactos.


REF-23: Tablet plano apilado cuando sea necesario; mobile numeros/selector legibles y acceso explicito a ficha. Contraste hero de ambos proyectos, constelacion sin solapar titulos y mas compacta solo en pantallas pequenas; enlace Ver localidad en Google Maps; optimizar imagenes mobile solo si medicion peso/nitidez justifica. Sin zoom/filtros, cambios datos, dependencias ni publicacion.
