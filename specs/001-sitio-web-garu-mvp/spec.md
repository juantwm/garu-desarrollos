# Especificación Funcional — MVP Sitio Web Comercial Ga/Ru Desarrollos S.A.S.

## 1. Contexto y objetivo

**Ga/Ru Desarrollos S.A.S.** es una desarrolladora inmobiliaria con proyectos residenciales en Tupungato, Valle de Uco, Mendoza: **Vista Alta I** (Villa Bastías) y **Vista Alta El Peral** (El Peral).

El objetivo de este MVP es disponer de un sitio web comercial claro, sobrio y confiable que permita:
1. Presentar la identidad institucional de la desarrolladora, sus desarrollos, su enfoque de infraestructura y momentos compartidos en el territorio.
2. Exhibir sus dos desarrollos con un plano arquitectónico interactivo por manzana (**100 parcelas** en *Vista Alta I* y **98 parcelas** en *Vista Alta El Peral*, **198 parcelas** en total) que muestre medidas y cotas literales documentadas, disponibilidad transparente (sin precios numéricos) y consulta directa.
3. Facilitar el contacto inmediato por **WhatsApp** con contexto del desarrollo o parcela consultada (incluyendo coordinación de visitas), sin registrar esos clics en la base de consultas.
4. Enlazar a la ubicación territorial externa (Google Maps) de cada desarrollo sin sobrecargar la página con mapas embebidos.
5. Capturar consultas generales o referenciadas desde una parcela mediante un formulario único en **Inicio** que registre cada solicitud de forma segura para seguimiento comercial interno, cumpliendo la **Ley 25.326** y sin envío de notificaciones automáticas por correo electrónico.

---

## 2. Usuarios

- **Visitante interesado (potencial comprador o inversor):** Persona que accede desde teléfono móvil o computadora buscando conocer la desarrolladora, explorar ambos loteos en Tupungato, consultar cotas, superficies y disponibilidad de parcelas, y comunicarse por WhatsApp o mediante el formulario.
- **Equipo comercial de Ga/Ru Desarrollos:** Personal autorizado que atiende consultas directas recibidas por WhatsApp y gestiona internamente las consultas registradas desde el formulario (actualizando estado de seguimiento, fecha de contacto y notas internas sin alterar los datos originales ingresados por el interesado).
- **Responsable de contenidos de Ga/Ru Desarrollos:** Integrante de la empresa encargado de validar la disponibilidad definitiva de las parcelas, completar cualquier cota documental pendiente y aprobar el texto legal final de privacidad.

---

## 3. Historias de usuario

- **HU-1 — Conocer a Ga/Ru Desarrollos y elegir un loteo:**
  Como visitante interesado, quiero ver desde Inicio una portada audiovisual sobria (adaptable a mi pantalla y respetuosa con mi preferencia de movimiento reducido), los dos desarrollos, la propuesta institucional, la infraestructura y los momentos compartidos, para evaluar confianza y entrar al proyecto que mejor se ajusta a mi búsqueda.
- **HU-2 — Explorar el plano arquitectónico y medidas documentadas:**
  Como visitante interesado en *Vista Alta I* o *Vista Alta El Peral*, quiero recorrer el plano interactivo agrupado por manzana (o usar un selector por listado), elegir una parcela y ver su ficha arquitectónica con superficie documentada, dibujo ampliado con cotas literales por lado y disponibilidad, sin precios engañosos.
- **HU-3 — Consultar por WhatsApp desde una parcela o desde el cierre del proyecto:**
  Como visitante interesado en un desarrollo o en una parcela puntual, quiero iniciar una conversación directa por WhatsApp con un mensaje ya preparado (para consultar por el lote o coordinar una visita al predio), para recibir atención comercial inmediata.
- **HU-4 — Consultar mediante formulario manteniendo el contexto de la parcela elegida:**
  Como visitante que está viendo la ficha de una parcela y prefiere dejar sus datos en lugar de usar WhatsApp, quiero ir al formulario único en Inicio con el desarrollo y la parcela ya referenciados (pudiendo cambiar el desarrollo o quitar la parcela si lo prefiero), para ser contactado con el contexto exacto de mi interés.
- **HU-5 — Conocer infraestructura prevista y ubicación territorial:**
  Como visitante de un proyecto, quiero revisar el resumen del loteo, los servicios de infraestructura previstos y acceder con un clic a la ubicación en Google Maps, para evaluar el entorno antes de coordinar una visita.
- **HU-6 — Enviar una consulta formal con certeza real de guardado:**
  Como visitante, quiero completar un formulario claro en Inicio, poder leer el aviso de privacidad completo (Ley 25.326) y recibir confirmación únicamente si mi consulta quedó efectivamente guardada.
- **HU-7 — Recibir consultas legítimas y ordenadas para seguimiento interno:**
  Como integrante del equipo comercial de Ga/Ru, quiero que cada envío válido del formulario cree exactamente un registro nuevo en estado inicial `Pendiente` dentro del listado privado (protegido contra spam, abuso por volumen y fórmulas maliciosas, y sin mezclar clics de WhatsApp), para hacer seguimiento ordenado.

---

## 4. Requisitos funcionales

### RF-1 — Estructura de tres vistas principales y navegación
El sitio comercial se organiza en tres vistas navegables: **Inicio**, **Vista Alta I** y **Vista Alta El Peral**, más vista de página no encontrada (`404`).

- **RF-1.1:** El sistema debe ofrecer navegación constante desde la cabecera y el pie de página hacia **Inicio**, **Vista Alta I**, **Vista Alta El Peral** y hacia la sección de contacto ubicada únicamente en **Inicio**; CUANDO el visitante activa "Contacto" desde un desarrollo, el sistema debe navegar a **Inicio** y desplazar automáticamente hasta el formulario de contacto.
- **RF-1.2:** CUANDO el visitante selecciona la marca de Ga/Ru Desarrollos en la cabecera, el sistema debe llevarlo a **Inicio**.
- **RF-1.3:** CUANDO el visitante accede desde pantallas angostas, el sistema debe presentar la navegación principal mediante un menú desplegable accesible que se cierre automáticamente al seleccionar un enlace (incluyendo un desplazamiento en la misma vista), al presionar la tecla Escape o al cambiar a ancho de escritorio.
- **RF-1.4:** MIENTRAS el visitante se encuentra en una vista determinada, el sistema debe indicar visualmente qué vista está activa; CUANDO regresa desde un proyecto a **Inicio** usando el historial del navegador tras haber entrado desde una tarjeta de desarrollo, el sistema debe restaurar de forma fluida la posición visual de esa tarjeta.
- **RF-1.5:** SI el visitante accede a una dirección inexistente dentro del sitio (`404`), ENTONCES el sistema debe mostrar una vista sobria de página no encontrada con enlace claro para volver a **Inicio**.

### RF-2 — Vista Inicio: portada audiovisual adaptable y recorrido editorial
La vista Inicio presenta a la desarrolladora, enlaza sus dos proyectos y aloja el formulario de contacto.

- **RF-2.1:** El sistema debe mostrar en **Inicio** las siguientes secciones en orden:
  1. Portada principal con video ambiental adaptable a orientación horizontal y vertical, respaldado por una imagen fija inmediata que se presenta primero para no demorar la visualización inicial.
  2. Sección de desarrollos con tarjetas de acceso a **Vista Alta I** y **Vista Alta El Peral**.
  3. Sección institucional sobre Ga/Ru Desarrollos y su equipo.
  4. Sección de infraestructura y trazado urbano.
  5. Sección de momentos compartidos en el territorio.
  6. Sección única de formulario de contacto independiente.
- **RF-2.2:** SI el visitante tiene activada la preferencia de movimiento reducido o falla la reproducción del video de portada, ENTONCES el sistema debe mantener visible la imagen fija de portada sin intentar reproducir video; MIENTRAS la portada sale del área visible o la pestaña pasa a segundo plano, el sistema debe pausar el video.
- **RF-2.3:** CUANDO el visitante selecciona la tarjeta de *Vista Alta I* o *Vista Alta El Peral*, el sistema debe llevarlo a la vista correspondiente de ese desarrollo, sin mostrar importes numéricos, planes de financiación ni enlaces de descarga de folletos.

### RF-3 — Vistas de desarrollo (*Vista Alta I* y *Vista Alta El Peral*)
Cada proyecto cuenta con su propia vista comercial con foco territorial, técnico y de contacto directo.

- **RF-3.1:** El sistema debe mostrar en cada vista de proyecto:
  1. Portada fotográfica a sangre completa con identificación del desarrollo, localidad y accesos rápidos al plano y al cierre comercial.
  2. Bloque de resumen del desarrollo e infraestructura prevista (servicios proyectados sin afirmar ejecución no certificada).
  3. Plano arquitectónico interactivo con selector por manzana y ficha de parcela.
  4. Bloque de ubicación territorial con enlace externo directo a **Google Maps** (sin mapa embebido).
  5. Banda de cierre comercial con llamados a la acción directos a **WhatsApp** (**"Coordinar una visita"** y **"Consultar por WhatsApp"**).
- **RF-3.2:** CUANDO el visitante activa **"Coordinar una visita"** o **"Consultar por WhatsApp"** en la banda de cierre de un proyecto, el sistema debe abrir WhatsApp en una nueva pestaña con un mensaje contextual del desarrollo (incluyendo la parcela elegida si el visitante seleccionó una en el plano).
- **RF-3.3:** El sistema debe permitir volver a **Inicio** o pasar al otro desarrollo en un máximo de un clic desde la navegación principal.

### RF-4 — Plano arquitectónico interactivo, cotas documentadas y disponibilidad binaria opcional
El plano permite inspeccionar las parcelas trazadas de cada desarrollo con fidelidad documental y sin exhibir precios.

- **RF-4.1:** El sistema debe presentar el trazado completo de **100 parcelas** en *Vista Alta I* y **98 parcelas** en *Vista Alta El Peral* (**198 parcelas** en total), agrupadas por manzana y diferenciadas mediante colores de manzana con leyenda explícita aclarando que dichos colores no indican disponibilidad.
- **RF-4.2:** Al ingresar a un desarrollo, el sistema debe iniciar sin parcela seleccionada mostrando una invitación clara a elegir un lote desde el plano o desde el selector por listado agrupado por manzana.
- **RF-4.3:** El sistema debe admitir únicamente dos estados comerciales binarios de disponibilidad cuando estén cargados (**`Disponible`** y **`No disponible`**); MIENTRAS no exista disponibilidad confirmada por el cliente para una parcela, el sistema debe mostrar **`"Sin información"`**.
- **RF-4.4:** CUANDO el visitante selecciona cualquier parcela desde el plano interactivo (mediante puntero o navegación por teclado con flechas, Inicio, Fin y Enter/Espacio) o desde el selector agrupado por manzana, el sistema debe destacar la parcela elegida y actualizar la ficha arquitectónica con:
  - Identificación de parcela y manzana (más botón `"Limpiar"` para quitar la selección),
  - Superficie documentada en m² (o `"Sin información"` si no consta),
  - Disponibilidad (`Disponible`, `No disponible` o `Sin información`),
  - Dibujo arquitectónico ampliado de la parcela aislada con sus cotas literales documentadas por lado (y aviso explícito si alguna cota permanece pendiente),
  - En pantallas móviles, un acceso rápido `"Ver ficha"` para desplazarse a la ficha seleccionada.
- **RF-4.5:** El sistema **no** debe exhibir precios numéricos, valores por m² ni condiciones de financiación en el plano, en el selector ni en la ficha de ninguna parcela.

### RF-5 — Consultas desde el plano (WhatsApp directo y enlace contextual al formulario) y canal institucional
Las consultas rápidas se resuelven por WhatsApp sin crear registros internos, mientras que la consulta formal deriva al formulario único en Inicio conservando el contexto elegido.

- **RF-5.1:** MIENTRAS una parcela está seleccionada en la ficha arquitectónica, el sistema debe ofrecer un botón **"Consultar por WhatsApp"** con mensaje contextual que incluya el desarrollo y la parcela seleccionada.
- **RF-5.2:** MIENTRAS una parcela está seleccionada en la ficha arquitectónica, el sistema debe ofrecer además un enlace **"Consultar mediante formulario"** que navegue a la sección de contacto en **Inicio** llevando el desarrollo y la parcela como referencia contextual (pudiendo el visitante cambiar el desarrollo o quitar la parcela antes de enviar).
- **RF-5.3:** CUANDO el visitante activa cualquier botón o enlace de WhatsApp del sitio (ficha de parcela, cierre de proyecto, sección de contacto, respaldo de error o pie de página), el sistema debe abrir el canal estándar de WhatsApp en una nueva pestaña preservando intacto el estado de la pestaña original y **sin** registrar datos en el repositorio interno de consultas.
- **RF-5.4:** El sistema debe ofrecer en el pie de página un enlace general de **WhatsApp** con mensaje genérico de bienvenida, apertura en nueva pestaña y sin registro interno.

### RF-6 — `[RETIRADO DEL ALCANCE ACTIVO]` Galería de videos externos en ventana modal
*Requisito retirado del alcance vigente tras las iteraciones editoriales del producto. Las vistas de proyecto no incluyen galería ni modal de videos externos; el material audiovisual activo se concentra en la portada adaptable de Inicio (`RF-2.1`, `RF-2.2`).*

### RF-7 — Formulario de contacto independiente (ubicado únicamente en Inicio)
El formulario captura consultas generales o referenciadas desde una parcela para seguimiento comercial posterior.

- **RF-7.1:** El sistema debe ubicar el formulario de contacto independiente **únicamente en la vista Inicio**; CUANDO el visitante llega con una referencia de desarrollo y/o parcela desde un proyecto, el sistema debe mostrar visible esa referencia, permitir modificar el desarrollo o quitar la parcela y anteponer dicha referencia al texto de la consulta al enviarla (validando que el texto total no supere el límite máximo).
- **RF-7.2:** El sistema debe exigir como obligatorios los siguientes campos y reglas (recortando espacios al inicio y al final antes de validar y rechazando valores vacíos o compuestos solo por espacios):
  - **Nombre y Apellido:** entre `2` y `100` caracteres.
  - **Teléfono:** entre `7` y `25` caracteres, admitiendo dígitos, `+`, `-`, espacios o paréntesis, con un mínimo de `7` dígitos efectivos.
  - **Localidad:** entre `1` y `100` caracteres.
  - **¿En qué podemos ayudarte?** (consulta): entre `10` y `1000` caracteres.
  - **Casilla de aceptación del aviso de privacidad (Ley 25.326):** aceptación obligatoria con resumen conciso junto a la casilla.
- **RF-7.3:** El sistema debe incluir **E-mail** como **único campo opcional** (permitiendo el envío vacío, con formato estándar de correo y máximo `150` caracteres si se completa).
- **RF-7.4:** SI el visitante intenta enviar el formulario incumpliendo alguna regla de obligatoriedad, longitud o formato de `RF-7.2` o `RF-7.3`, ENTONCES el sistema debe impedir el envío, llevar el foco al primer campo con error e indicar claramente qué requiere corrección; CUANDO el visitante ingresa acentos, saltos de línea o emojis válidos, el sistema debe preservarlos de forma segura.
- **RF-7.5:** El sistema no debe enviar ni prometer notificaciones automáticas por correo electrónico al visitante ni al equipo comercial.

### RF-8 — Registro confirmado, feedback veraz y recuperación ante errores del formulario
El visitante recibe confirmación únicamente cuando el guardado en el tablero interno fue exitoso y nunca pierde lo que escribió ante un fallo.

- **RF-8.1:** CUANDO el visitante envía el formulario con datos válidos, el sistema debe generar exactamente **un** registro nuevo en el repositorio interno privado con: identificador único de consulta y fecha/hora de recepción **generadas automáticamente por el sistema**, los datos ingresados por el visitante (`nombre`, `telefono`, `localidad`, `email` opcional y `consulta`), la evidencia de aceptación junto con la **versión del aviso legal aceptado** (Ley 25.326) y el estado de seguimiento inicial **`Pendiente`**.
- **RF-8.2:** El sistema debe mantener separados los datos capturados del visitante respecto de los campos de gestión interna del equipo comercial (`estado de seguimiento`, `fecha de contacto` y `notas internas`), de modo que el uso comercial posterior no sobrescriba la consulta original.
- **RF-8.3:** MIENTRAS un envío del formulario se encuentra en proceso, el sistema debe indicar visualmente el estado de envío en curso, impedir envíos repetidos hasta obtener respuesta y aplicar un **tiempo máximo de espera de 12 segundos**.
- **RF-8.4:** CUANDO se confirma efectivamente el guardado del registro, el sistema debe mostrar un mensaje explícito de confirmación de recepción, dirigir la atención accesible al resultado y restablecer los campos del formulario.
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
  - SI en un entorno productivo el control de frecuencia no se encuentra operativo, ENTONCES el sistema debe rechazar temporalmente el registro de forma segura sin perder protección anti-abuso.
- **RF-9.4:** CUANDO el visitante activa el enlace del aviso de privacidad (Ley 25.326) en el pie de página, el sistema debe mostrar el texto legal completo y su versión en una ventana modal accesible (con encierro de foco, cierre con botón/Escape/clic externo y devolución de foco) sin reiniciar el estado de la vista actual.

### RF-10 — Gestión de contenidos pendientes y limpieza previa a producción
La entrega distingue formalmente entre validación interna y publicación pública final.

- **RF-10.1 (Revisión interna):** MIENTRAS existan datos comerciales pendientes de confirmación del cliente (estados de disponibilidad por parcela, alguna cota documental faltante o redacción legal final), el sistema debe informarlo con sobriedad (`"Sin información"` / `"Sin cota"`) sin inventar cifras ni mostrar precios o afirmaciones no verificadas.
- **RF-10.2 (Publicación en producción):** ANTES de la publicación pública final, el sistema debe contar con activos optimizados dentro de los límites de peso de la plataforma de alojamiento, cotas documentales corregidas, aviso legal definitivo aprobado y ausencia total de rastros de prototipo o recursos sin uso.

---

## 5. Requisitos no funcionales

- **RNF-1 — Adaptabilidad y ergonomía táctil:** Todas las vistas, el plano arquitectónico, el selector agrupado de parcelas, los modales y el formulario deben funcionar sin desplazamiento horizontal indeseado desde `360 px` hasta `1440 px`, con áreas táctiles mínimas de **`44×44 px`** en todos los controles interactivos.
- **RNF-2 — Rendimiento percibido:** El contenido principal de cada vista debe mostrarse en **menos de 2 segundos** en una conexión móvil 4G estándar, alcanzando un **puntaje de rendimiento web `>= 85`**, priorizando la pintura de la imagen de portada antes de solicitar el video ambiental y evitando saltos bruscos de diseño.
- **RNF-3 — Accesibilidad y movimiento respetuoso (WCAG 2.1 AA):** El sitio debe cumplir contraste mínimo **`4.5:1`** para texto normal y **`3:1`** para texto grande y controles gráficos, navegación completa por teclado (incluyendo recorrido del plano con flechas), foco visible consistente, encierro y retorno de foco en modales, textos alternativos descriptivos, anuncios comprensibles para lectores de pantalla y animaciones de ambiente sutiles 100% desactivables ante preferencia de movimiento reducido.
- **RNF-4 — Privacidad y seguridad:** Ninguna credencial o acceso privado al almacenamiento de consultas puede exponerse al visitante; toda validación crítica, neutralización contra fórmulas, acotación de tamaño de solicitud, límite de frecuencia y descarte antispam debe aplicarse de forma segura antes de confirmar el guardado, en cumplimiento de la **Ley 25.326**.
- **RNF-5 — Mantenibilidad operativa verificable:** La actualización de disponibilidades de parcelas (`Disponible` / `No disponible`), superficies, cotas o textos editoriales debe realizarse editando únicamente datos estructurados sin modificar las pantallas ni la lógica de la interfaz.
- **RNF-6 — Coherencia editorial y lingüística:** Toda la interfaz, mensajes de validación, errores y avisos legales deben estar redactados en español rioplatense/argentino claro, sobrio y sin exageraciones promocionales.

---

## 6. Casos límite

1. **Parcelas sin disponibilidad confirmada por el cliente:** Al seleccionar una parcela cuyo estado comercial aún no fue cargado, la ficha muestra `"Sin información"` sin suponer disponibilidad ni bloquear la consulta por WhatsApp o formulario.
2. **Parcelas con alguna cota documental pendiente:** El dibujo ampliado muestra las cotas existentes, señala `"Sin cota"` en la lectura accesible para el lado pendiente e indica cuántas cotas están documentadas sobre el total de lados.
3. **Selección de parcelas en `360 px` y por teclado:** El visitante puede elegir cualquier parcela de las 100/98 disponibles usando el selector agrupado por manzana y saltar directamente a la ficha con el botón `"Ver ficha"`, o recorrer el plano con teclas de dirección, `Home`, `End`, `Enter` y `Espacio`.
4. **Consulta contextual desde una parcela que supera el límite de 1000 caracteres:** Si al sumar el prefijo de desarrollo/parcela al mensaje escrito por el usuario se exceden los 1000 caracteres, el formulario avisa claramente para acortar el texto o quitar la referencia de desarrollo.
5. **Doble clic o envíos repetidos del formulario:** Mientras una solicitud está en curso, el botón permanece bloqueado para evitar duplicados. Si un visitante real supera los **5 envíos en 10 minutos**, ve un aviso claro invitándolo a reintentar más tarde o usar WhatsApp.
6. **Campo oculto antispam completado:** Un envío automatizado que rellena el campo oculto se descarta silenciosamente sin generar registro.
7. **Campos vacíos, solo espacios, longitudes extremas y caracteres especiales:** Los espacios laterales se recortan; campos obligatorios (`Nombre y Apellido`, `Teléfono`, `Localidad`, `¿En qué podemos ayudarte?`) vacíos o con solo espacios se rechazan llevando el foco al primer error; `E-mail` vacío se permite y mal formado se rechaza. Acentos, saltos de línea y emojis se conservan; valores iniciados en `=`, `+`, `-` o `@` se neutralizan como texto literal seguro.
8. **Falta de conexión o timeout de 12 segundos en el formulario:** Se libera el estado de envío, nunca se muestra confirmación de éxito, se conservan los datos ingresados y se ofrecen **Reintentar** y **WhatsApp** (mensaje genérico sin datos personales).
9. **Video de portada con error de reproducción o movimiento reducido:** Si el navegador bloquea el video, falla la descarga o el usuario prefiere movimiento reducido, la imagen fija de portada permanece visible sin errores ni espacios vacíos.
10. **Dispositivo sin aplicación de WhatsApp instalada:** Todos los enlaces de WhatsApp abren en una nueva pestaña preservando intacta la pestaña original.
11. **Ruta inexistente (`404`):** Muestra una vista sobria con acceso directo a **Inicio**.
12. **Menú móvil en `360 px`:** Se cierra automáticamente al activar cualquier enlace (incluido `#contacto`), presionar `Escape` o cambiar a ancho de escritorio.

---

## 7. Fuera de alcance

Quedan expresamente excluidos del MVP:
- Precios numéricos, valores por m², listas de precios, anticipos, cuotas o simuladores/cotizadores de financiación.
- Estados comerciales de parcela distintos de `Disponible` y `No disponible` (como *Reservado*, *Señado*, *En consulta* o *Próximamente*).
- Galería y reproductor modal de videos externos en páginas de proyecto (retirado del alcance activo).
- Descarga de brochures, carpetas comerciales o planos en PDF.
- Envío automático de correos electrónicos (ni al visitante ni al equipo comercial).
- Registro en el tablero interno de consultas de los clics realizados en botones o enlaces de WhatsApp.
- Formulario de contacto duplicado dentro de las vistas de *Vista Alta I* y *Vista Alta El Peral* (el formulario vive exclusivamente en **Inicio**).
- Panel de administración web, CRM propio, cuentas de usuario o portal privado de clientes.
- Buscador o filtros avanzados de parcelas y zoom/paneo libre sobre el plano general.
- Mapas externos embebidos interactivos (solo se incluye enlace saliente hacia Google Maps).
- Sistema de reserva o agenda de visitas presenciales en línea.
- Versiones en idiomas distintos del español.
- Elementos de prototipo o recursos de prueba en el sitio publicado en producción.

---

## 8. Criterios de finalización

### Hito A — Revisión interna / validación con cliente
- [ ] Las tres vistas (**Inicio**, **Vista Alta I**, **Vista Alta El Peral**) y la vista `404` son navegables y utilizables de `360 px` a `1440 px` sin desbordes horizontales, con cierre automático del menú móvil y restauración de posición al volver de un proyecto.
- [ ] La portada de Inicio presenta video adaptable (`landscape`/`portrait`) tras pintar la imagen fija de respaldo y respeta `prefers-reduced-motion: reduce`.
- [ ] El plano arquitectónico exhibe 100 parcelas en *Vista Alta I* y 98 en *Vista Alta El Peral*, selector agrupado por manzana, dibujo ampliado con cotas documentadas, disponibilidad binaria opcional (`Disponible` / `No disponible` / `Sin información`) y cero precios numéricos.
- [ ] Todos los enlaces de WhatsApp (ficha de parcela, cierre de proyecto `"Coordinar una visita"` / `"Consultar por WhatsApp"`, sección de contacto, respaldo de error y pie de página) abren en nueva pestaña sin registrar filas internas.
- [ ] El enlace `"Consultar mediante formulario"` en la ficha de parcela navega a Inicio preseleccionando el desarrollo y la parcela consultada.
- [ ] El formulario vive únicamente en **Inicio**, exige `Nombre y Apellido`, `Teléfono`, `Localidad`, `¿En qué podemos ayudarte?` y privacidad **Ley 25.326**, permite `E-mail` vacío y aplica validaciones, neutralización anti-fórmulas, límite 5 envíos/10 min, descarte antispam, timeout 12 s y recuperación sin perder datos.
- [ ] Se cumplen `RNF-1` a `RNF-6` (controles `>= 44×44 px`, contraste WCAG 2.1 AA, rendimiento `< 2 s` / `>= 85`, teclado, lectores de pantalla y movimiento reducido).

### Hito B — Publicación en producción
- [ ] Todos los activos multimedia cumplen los límites de peso de la plataforma y se eliminó el código y material sin uso.
- [ ] Se corrigió toda cota documental pendiente verificada contra planos fuente (incluyendo la parcela pendiente en *Vista Alta El Peral*).
- [ ] Están cargados los estados definitivos de disponibilidad aprobados por Ga/Ru (si corresponde exhibirlos) y el texto/versión final del aviso de privacidad (Ley 25.326).
- [ ] El almacenamiento seguro y el control de frecuencia están configurados y probados en el entorno productivo real sin rastros de prototipo.

---

## 9. Dudas abiertas `[NECESITA ACLARACIÓN]`

Todas las dependencias listadas a continuación corresponden a confirmaciones comerciales o documentales de **Ga/Ru Desarrollos S.A.S.** (*bloqueantes solo para publicación definitiva, no para el desarrollo*):

1. `[NECESITA ACLARACIÓN]` **Disponibilidad definitiva por parcela (198 parcelas):** entrega por parte de Ga/Ru del estado comercial (`Disponible` / `No disponible`) de cada parcela en *Vista Alta I* y *Vista Alta El Peral*, o confirmación de publicar inicialmente mostrando `"Sin información"`. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción).*
2. `[NECESITA ACLARACIÓN]` **Verificación documental de cota faltante y visación final:** confirmar la medida faltante de la parcela `peral-b-03` en *Vista Alta El Peral* y la discrepancia de referencia documental (98 trazadas frente a nota de 97 en plano fuente). *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción).*
3. `[NECESITA ACLARACIÓN]` **Aviso de privacidad final (Ley 25.326):** texto legal definitivo aprobado por Ga/Ru Desarrollos, identificador de versión y canal oficial para ejercer derechos de acceso, rectificación o supresión de datos. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción).*
4. `[NECESITA ACLARACIÓN]` **Validación final de textos institucionales y de desarrollos:** aprobación final del copy editorial ya cargado en Inicio, *Vista Alta I* y *Vista Alta El Peral*. *(Dependencia de Ga/Ru — bloqueante solo para publicación en producción).*
