import type { WorkerFieldErrors, WorkerValidationResult } from './types';

const LIMITS = {
  nombreMin: 2,
  nombreMax: 100,
  telefonoMin: 7,
  telefonoMax: 25,
  telefonoMinDigits: 7,
  localidadMax: 100,
  emailMax: 150,
  consultaMin: 10,
  consultaMax: 1000,
  versionAvisoMax: 40,
} as const;

const PHONE_ALLOWED_REGEX = /^[0-9+\-\s()]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function charLength(value: string): number {
  return Array.from(value).length;
}

function countDigits(value: string): number {
  const matches = value.match(/\d/g);
  return matches ? matches.length : 0;
}

function readTrimmedString(
  record: Record<string, unknown>,
  key: string,
): string {
  const raw = record[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isHoneypotTriggered(raw: unknown): boolean {
  if (!isPlainRecord(raw)) {
    return false;
  }
  const hp = raw._hp;
  return typeof hp === 'string' && hp.trim().length > 0;
}

/**
 * Validación estricta del payload en el Worker (sincronizada con RF-7.2–RF-7.4 y RF-8.1).
 */
export function validateWorkerPayload(raw: unknown): WorkerValidationResult {
  if (!isPlainRecord(raw)) {
    return {
      valid: false,
      fieldErrors: {
        consulta: 'El cuerpo de la solicitud debe ser un objeto JSON válido.',
      },
    };
  }

  const nombre = readTrimmedString(raw, 'nombre');
  const telefono = readTrimmedString(raw, 'telefono');
  const localidad = readTrimmedString(raw, 'localidad');
  const email = readTrimmedString(raw, 'email');
  const consulta = readTrimmedString(raw, 'consulta');
  const versionAviso = readTrimmedString(raw, 'versionAviso');
  const consentimiento = raw.consentimiento === true;

  const fieldErrors: WorkerFieldErrors = {};

  const nombreLen = charLength(nombre);
  if (nombreLen === 0) {
    fieldErrors.nombre = 'Ingresá tu nombre y apellido.';
  } else if (nombreLen < LIMITS.nombreMin) {
    fieldErrors.nombre = `El nombre debe tener al menos ${LIMITS.nombreMin} caracteres.`;
  } else if (nombreLen > LIMITS.nombreMax) {
    fieldErrors.nombre = `El nombre no puede superar los ${LIMITS.nombreMax} caracteres.`;
  }

  const telefonoLen = charLength(telefono);
  if (telefonoLen === 0) {
    fieldErrors.telefono = 'Ingresá un teléfono de contacto.';
  } else if (
    telefonoLen < LIMITS.telefonoMin ||
    telefonoLen > LIMITS.telefonoMax
  ) {
    fieldErrors.telefono = `El teléfono debe tener entre ${LIMITS.telefonoMin} y ${LIMITS.telefonoMax} caracteres.`;
  } else if (!PHONE_ALLOWED_REGEX.test(telefono)) {
    fieldErrors.telefono =
      'Usá únicamente dígitos, espacios, paréntesis, guiones o el signo +.';
  } else if (countDigits(telefono) < LIMITS.telefonoMinDigits) {
    fieldErrors.telefono = `El teléfono debe incluir al menos ${LIMITS.telefonoMinDigits} dígitos.`;
  }

  if (!localidad) {
    fieldErrors.localidad = 'Ingresá tu localidad.';
  } else if (charLength(localidad) > LIMITS.localidadMax) {
    fieldErrors.localidad = `La localidad no puede superar los ${LIMITS.localidadMax} caracteres.`;
  }

  if (email.length > 0) {
    if (charLength(email) > LIMITS.emailMax) {
      fieldErrors.email = `El correo electrónico no puede superar los ${LIMITS.emailMax} caracteres.`;
    } else if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email =
        'Ingresá un correo electrónico válido o dejá el campo vacío.';
    }
  }

  const consultaLen = charLength(consulta);
  if (consultaLen === 0) {
    fieldErrors.consulta = 'Contanos brevemente en qué podemos ayudarte.';
  } else if (consultaLen < LIMITS.consultaMin) {
    fieldErrors.consulta = `Tu consulta debe tener al menos ${LIMITS.consultaMin} caracteres.`;
  } else if (consultaLen > LIMITS.consultaMax) {
    fieldErrors.consulta = `Tu consulta no puede superar los ${LIMITS.consultaMax} caracteres.`;
  }

  if (!consentimiento) {
    fieldErrors.consentimiento =
      'Debés aceptar el aviso de privacidad (Ley 25.326) para enviar tu consulta.';
  }

  if (
    versionAviso.length === 0 ||
    charLength(versionAviso) > LIMITS.versionAvisoMax
  ) {
    fieldErrors.versionAviso = 'Falta la versión del aviso legal aceptado.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    cleaned: {
      nombre,
      telefono,
      localidad,
      email,
      consulta,
      consentimiento: true,
      versionAviso,
    },
  };
}
