import type {
  ContactFieldErrors,
  ContactFormValues,
  ContactValidationResult,
} from '../types/contact';

export const CONTACT_LIMITS = {
  nombreMin: 2,
  nombreMax: 100,
  telefonoMin: 7,
  telefonoMax: 25,
  telefonoMinDigits: 7,
  localidadMax: 100,
  emailMax: 150,
  consultaMin: 10,
  consultaMax: 1000,
} as const;

const PHONE_ALLOWED_REGEX = /^[0-9+\-\s()]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function charLength(value: string): number {
  return Array.from(value).length;
}

function countDigits(value: string): number {
  const matches = value.match(/\d/g);
  return matches ? matches.length : 0;
}

/**
 * Validación de negocio del formulario de contacto (RF-7.2, RF-7.3, RF-7.4).
 * Recorta espacios laterales, rechaza campos obligatorios solo con espacios
 * y preserva internamente acentos, saltos de línea y emojis.
 */
export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const nombre = values.nombre.trim();
  const telefono = values.telefono.trim();
  const localidad = values.localidad.trim();
  const email = values.email.trim();
  const consulta = values.consulta.trim();
  const consentimiento = values.consentimiento;

  const fieldErrors: ContactFieldErrors = {};

  const nombreLen = charLength(nombre);
  if (nombreLen === 0) {
    fieldErrors.nombre = 'Ingresá tu nombre y apellido.';
  } else if (nombreLen < CONTACT_LIMITS.nombreMin) {
    fieldErrors.nombre = `El nombre debe tener al menos ${CONTACT_LIMITS.nombreMin} caracteres.`;
  } else if (nombreLen > CONTACT_LIMITS.nombreMax) {
    fieldErrors.nombre = `El nombre no puede superar los ${CONTACT_LIMITS.nombreMax} caracteres.`;
  }

  const telefonoLen = charLength(telefono);
  if (telefonoLen === 0) {
    fieldErrors.telefono = 'Ingresá un teléfono de contacto.';
  } else if (
    telefonoLen < CONTACT_LIMITS.telefonoMin ||
    telefonoLen > CONTACT_LIMITS.telefonoMax
  ) {
    fieldErrors.telefono = `El teléfono debe tener entre ${CONTACT_LIMITS.telefonoMin} y ${CONTACT_LIMITS.telefonoMax} caracteres.`;
  } else if (!PHONE_ALLOWED_REGEX.test(telefono)) {
    fieldErrors.telefono =
      'Usá únicamente dígitos, espacios, paréntesis, guiones o el signo +.';
  } else if (countDigits(telefono) < CONTACT_LIMITS.telefonoMinDigits) {
    fieldErrors.telefono = `El teléfono debe incluir al menos ${CONTACT_LIMITS.telefonoMinDigits} dígitos.`;
  }

  if (!localidad) {
    fieldErrors.localidad = 'Ingresá tu localidad.';
  } else if (charLength(localidad) > CONTACT_LIMITS.localidadMax) {
    fieldErrors.localidad = `La localidad no puede superar los ${CONTACT_LIMITS.localidadMax} caracteres.`;
  }

  if (email.length > 0) {
    if (charLength(email) > CONTACT_LIMITS.emailMax) {
      fieldErrors.email = `El correo electrónico no puede superar los ${CONTACT_LIMITS.emailMax} caracteres.`;
    } else if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email =
        'Ingresá un correo electrónico válido o dejá el campo vacío.';
    }
  }

  const consultaLen = charLength(consulta);
  if (consultaLen === 0) {
    fieldErrors.consulta = 'Contanos brevemente en qué podemos ayudarte.';
  } else if (consultaLen < CONTACT_LIMITS.consultaMin) {
    fieldErrors.consulta = `Tu consulta debe tener al menos ${CONTACT_LIMITS.consultaMin} caracteres.`;
  } else if (consultaLen > CONTACT_LIMITS.consultaMax) {
    fieldErrors.consulta = `Tu consulta no puede superar los ${CONTACT_LIMITS.consultaMax} caracteres.`;
  }

  if (consentimiento !== true) {
    fieldErrors.consentimiento =
      'Debés aceptar el aviso de privacidad (Ley 25.326) para enviar tu consulta.';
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
    },
    fieldErrors: {},
  };
}
