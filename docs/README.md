# Ga/Ru Desarrollos — Sitio Web Comercial

Sitio web comercial e interactivo para **Ga/Ru Desarrollos S.A.S.** (Tupungato, Mendoza), orientado a presentar la desarrolladora, exhibir sus loteos mediante planos aéreos interactivos y capturar consultas de interesados de forma segura en Google Sheets.

## 1. Stack Tecnológico e Infraestructura

* **Frontend:** React + Vite + Tailwind CSS.

* **Hosting & Serverless:** Cloudflare Pages (frontend estático) + Cloudflare Workers (endpoint `/api/contactos`).

* **Persistencia de Leads:** Google Sheets privado (sin CRM ni panel de administración web).

* **Datos de Proyectos y Lotes:** Archivos estáticos (JSON + SVG) dentro del repositorio.

## 2. Arquitectura y Vistas

El sitio cuenta con 3 vistas principales (100% *responsive*, desde 360px hasta escritorio):

1. **Inicio (`/`):** Hero institucional con video local de Ga/Ru y alternativa fija, presentación de Ga/Ru (Historia, Misión, Visión), tarjetas de desarrollos, pasos del proceso de adquisición y formulario de contacto independiente *(ubicación única del formulario; las vistas de proyecto enlazan a esta sección desde navegación y banda de cierre)*.

2. **Vista Alta I (`/vista-alta-i`):** Ficha del desarrollo en Villa Bastías, plano aéreo interactivo y galería/videos de avance de obra.

3. **Vista Alta El Peral (`/vista-alta-el-peral`):** Ficha del desarrollo en El Peral, plano aéreo interactivo y galería/videos del entorno.

### Funcionalidades Clave

* **Plano Aéreo Interactivo (SVG + JSON):** Permite seleccionar parcelas/sectores (\~60 en total entre ambos proyectos). Muestra identificación, superficie, estado y precio como `"A consultar"` (no se muestran importes ni financiación).

  * **Estados permitidos:** únicamente `DISPONIBLE` y `NO DISPONIBLE`.

  * **Acción desde el plano:** El botón de consulta del lote/sector abre **WhatsApp** directamente con un mensaje precargado contextual. **No** guarda registros en Google Sheets.

* **Material Audiovisual (Drive):** Los videos de obra se cargan a pedido dentro de un modal para no penalizar el rendimiento inicial de la página.

* **Formulario de Contacto Independiente:** Captura leads generales y los envía al Cloudflare Worker para su registro en Google Sheets. Sin notificaciones automáticas por correo electrónico.

## 3. Estructura de Datos Estáticos (Lotes)

Para actualizar el estado de un terreno (`DISPONIBLE` / `NO DISPONIBLE`), medidas o textos, se edita el archivo JSON correspondiente en el repositorio y se redespliega automáticamente en Cloudflare Pages.

Ejemplo de estructura por lote (`src/data/lotes.json`):

```
{
  "proyectoId": "vista-alta-i",
  "lotes": [
    {
      "id": "VA1-04",
      "numero": "04",
      "superficie": "350 m²",
      "estado": "DISPONIBLE",
      "precio": "A consultar"
    }
  ]
}

```

## 4. Contrato del Endpoint (`/api/contactos`)

El frontend **nunca** incluye credenciales de Google. Toda escritura pasa por el Cloudflare Worker.

* **Método y Ruta:** `POST /api/contactos`

* **Content-Type:** `application/json`

### Payload Esperado

| Campo | Tipo | Obligatorio | Descripción | 
| ----- | ----- | ----- | ----- | 
| `nombre` | `string` | Sí | Nombre y apellido del interesado. | 
| `telefono` | `string` | Sí | Teléfono de contacto. | 
| `consulta` | `string` | Sí | Mensaje del campo *"¿En qué podemos ayudarte?"*. | 
| `localidad` | `string` | Sí | Ciudad/localidad del interesado (1–100 caracteres tras recortar espacios). | 
| `email` | `string` | Opcional | Correo electrónico del interesado. | 
| `consentimiento` | `boolean` | Sí | Aceptación de política de privacidad (Ley 25.326). | 
| `_hp` | `string` | Opcional | Campo *honeypot* oculto (debe llegar vacío). | 

### Esquema de Columnas en Google Sheets

Se separan las columnas escritas por el Worker de las columnas de seguimiento manual de Ga/Ru:

| Columna | Origen | Descripción | 
| ----- | ----- | ----- | 
| `idConsulta` | Servidor | ID único autogenerado. | 
| `fechaAlta` | Servidor | Timestamp ISO generado en el servidor. | 
| `nombre` | Formulario | Texto sanitizado. | 
| `telefono` | Formulario | Texto sanitizado. | 
| `localidad` | Formulario | Texto sanitizado obligatorio. | 
| `emailOpcional` | Formulario | Texto sanitizado (o vacío). | 
| `consulta` | Formulario | Texto sanitizado. | 
| `consentimiento` | Formulario | `true` + versión del aviso legal. | 
| `estadoSeguimiento` | Servidor / Manual | Inicia en `"Pendiente"`. Ga/Ru lo cambia a `"Contactado"`. | 
| `fechaContacto` | Manual (Ga/Ru) | Edición libre del equipo comercial. | 
| `notasInternas` | Manual (Ga/Ru) | Edición libre del equipo comercial. | 

### Reglas de Seguridad del Worker

* **Sanitización anti-inyección de fórmulas:** Todo valor de usuario que comience con `=`, `+`, `-` o `@` debe escaparse (ej. anteponiendo `'`) para que Sheets/Excel lo trate estrictamente como texto plano.

* **Anti-Spam:** Validación de campo *honeypot* y *rate-limiting* básico por IP en Cloudflare.

* **Confirmación real:** El Worker responde `200 OK` **únicamente** después de recibir confirmación de escritura desde Google Sheets. Ante cualquier error, devuelve `4xx/5xx` y el frontend muestra un mensaje de error explícito.

## 5. Variables de Entorno (Cloudflare)

Configurar como *Secrets* en el entorno de Cloudflare Workers (nunca commitear en el repositorio):

```
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
ALLOWED_ORIGIN=https://tudominio.com

```

## 6. Criterios de Aceptación (Base para SDD)

### Frontend y Plano Interactivo

* \[ \] Las 3 vistas (`Inicio`, `Vista Alta I`, `Vista Alta El Peral`) son navegables y *responsive* (360px a 1440px).

* \[ \] El plano interactivo muestra exclusivamente los estados `DISPONIBLE` y `NO DISPONIBLE`, sin precios numéricos.

* \[ \] Seleccionar un lote/sector actualiza el panel lateral con sus datos y habilita el botón de WhatsApp con mensaje contextual.

* \[ \] Los videos de Drive se abren únicamente al hacer clic en el botón correspondiente dentro de un modal.

### Formulario y Persistencia

* \[ \] El formulario impide el envío si faltan `nombre`, `telefono`, `consulta` o la casilla de privacidad (Ley 25.326).

* \[ \] El campo `localidad` es obligatorio; `email` permite enviar el formulario vacío.

* \[ \] Un envío válido crea exactamente **una** fila nueva en Google Sheets con `idConsulta`, `fechaAlta` y `estadoSeguimiento = "Pendiente"`.

* \[ \] Si falla la conexión con el Worker o con Sheets, la interfaz muestra un error y **nunca** muestra "Consulta recibida".

* \[ \] Entradas que comiencen con `=`, `+`, `-` o `@` se guardan como texto plano sin ejecutarse como fórmulas.

* \[ \] Hacer clic en cualquier botón de WhatsApp **no** genera filas en Google Sheets.