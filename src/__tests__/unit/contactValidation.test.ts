import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CONTACT_REQUEST_TIMEOUT_MS,
  submitContact,
} from '../../lib/contactClient';
import { validateContactForm } from '../../lib/contactValidation';
import type { ContactFormValues, ContactPayload } from '../../types/contact';

const VALID_FORM: ContactFormValues = {
  nombre: '  María Gómez  ',
  telefono: ' +54 (2622) 555-123 ',
  localidad: '  Tupungato  ',
  email: '',
  consulta: '  Hola, quiero consultar por Vista Alta I.\n¡Gracias! 🏡  ',
  consentimiento: true,
  _hp: '',
};

const VALID_PAYLOAD: ContactPayload = {
  nombre: 'María Gómez',
  telefono: '+54 (2622) 555-123',
  localidad: 'Tupungato',
  consulta: 'Hola, quiero consultar por Vista Alta I.',
  consentimiento: true,
  versionAviso: 'v1.0-2026',
  _hp: '',
};

afterEach(() => {
  vi.useRealTimers();
});

describe('validateContactForm', () => {
  it('acepta un envío válido con Localidad válida y E-mail vacío, aplicando trim y preservando acentos, saltos y emojis', () => {
    const result = validateContactForm(VALID_FORM);

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.cleaned.nombre).toBe('María Gómez');
      expect(result.cleaned.telefono).toBe('+54 (2622) 555-123');
      expect(result.cleaned.localidad).toBe('Tupungato');
      expect(result.cleaned.email).toBe('');
      expect(result.cleaned.consulta).toBe(
        'Hola, quiero consultar por Vista Alta I.\n¡Gracias! 🏡',
      );
    }
  });

  it('rechaza campos obligatorios vacíos, solo espacios y falta de consentimiento Ley 25.326', () => {
    const result = validateContactForm({
      nombre: '    ',
      telefono: '   ',
      localidad: '',
      email: '',
      consulta: '   \n   ',
      consentimiento: false,
      _hp: '',
    });

    expect(result.valid).toBe(false);
    expect(result.fieldErrors.nombre).toBeDefined();
    expect(result.fieldErrors.telefono).toBeDefined();
    expect(result.fieldErrors.consulta).toBeDefined();
    expect(result.fieldErrors.consentimiento).toBeDefined();
    expect(result.fieldErrors.localidad).toBeDefined();
    expect(result.fieldErrors.email).toBeUndefined();
  });

  it.each(['', '   '])('rechaza localidad sin contenido: %j', (localidad) => {
    const result = validateContactForm({ ...VALID_FORM, localidad });
    expect(result.valid).toBe(false);
    expect(result.fieldErrors.localidad).toBeDefined();
  });

  it('valida rangos de longitud exactos y formato de teléfono/email', () => {
    const tooShort = validateContactForm({
      ...VALID_FORM,
      nombre: 'A',
      telefono: '+--  123',
      consulta: 'Corto',
      email: 'correo-invalido',
    });
    expect(tooShort.valid).toBe(false);
    expect(tooShort.fieldErrors.nombre).toBeDefined();
    expect(tooShort.fieldErrors.telefono).toBeDefined();
    expect(tooShort.fieldErrors.consulta).toBeDefined();
    expect(tooShort.fieldErrors.email).toBeDefined();

    const tooLong = validateContactForm({
      ...VALID_FORM,
      nombre: 'a'.repeat(101),
      telefono: '1'.repeat(26),
      localidad: 'b'.repeat(101),
      email: `${'c'.repeat(145)}@test.com`,
      consulta: 'd'.repeat(1001),
    });
    expect(tooLong.valid).toBe(false);
    expect(tooLong.fieldErrors.nombre).toBeDefined();
    expect(tooLong.fieldErrors.telefono).toBeDefined();
    expect(tooLong.fieldErrors.localidad).toBeDefined();
    expect(tooLong.fieldErrors.email).toBeDefined();
    expect(tooLong.fieldErrors.consulta).toBeDefined();
  });

  it('rechaza letras en el teléfono y acepta un correo válido opcional', () => {
    const result = validateContactForm({
      ...VALID_FORM,
      telefono: '2622-ABC-123',
      localidad: 'Tupungato',
      email: 'maria.gomez@ejemplo.com.ar',
    });

    expect(result.valid).toBe(false);
    expect(result.fieldErrors.telefono).toBeDefined();
    expect(result.fieldErrors.localidad).toBeUndefined();
    expect(result.fieldErrors.email).toBeUndefined();
  });
});

describe('submitContact client', () => {
  it('detecta estado offline inmediatamente sin llamar a fetch (RF-8.5)', async () => {
    const fetchMock = vi.fn();
    const result = await submitContact(VALID_PAYLOAD, {
      fetchImpl: fetchMock as unknown as typeof fetch,
      isOnline: () => false,
    });

    expect(result.status).toBe('offline');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('aborta la solicitud a los 12 segundos y devuelve status timeout (RF-8.3, RF-8.5)', async () => {
    vi.useFakeTimers();

    const hangingFetch: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      });

    const promise = submitContact(VALID_PAYLOAD, {
      fetchImpl: hangingFetch,
      isOnline: () => true,
    });

    await vi.advanceTimersByTimeAsync(CONTACT_REQUEST_TIMEOUT_MS);
    const result = await promise;

    expect(result.status).toBe('timeout');
  });

  it('retorna success únicamente con respuesta 2xx y ok: true confirmado', async () => {
    const okFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({ ok: true, idConsulta: 'GARU-20261214-ABC123' }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );

    const result = await submitContact(VALID_PAYLOAD, {
      fetchImpl: okFetch,
      isOnline: () => true,
    });

    expect(result).toEqual({
      status: 'success',
      idConsulta: 'GARU-20261214-ABC123',
    });
  });

  it('mapea 429 a rate_limited y 502 a error explícito sin falso éxito', async () => {
    const rateLimitedFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Superaste el límite temporal.',
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '300',
          },
        },
      );

    const rlResult = await submitContact(VALID_PAYLOAD, {
      fetchImpl: rateLimitedFetch,
      isOnline: () => true,
    });
    expect(rlResult).toEqual({
      status: 'rate_limited',
      message: 'Superaste el límite temporal.',
      retryAfterSeconds: 300,
    });

    const serverErrFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          ok: false,
          code: 'STORAGE_UNAVAILABLE',
          message: 'Error al guardar.',
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } },
      );

    const errResult = await submitContact(VALID_PAYLOAD, {
      fetchImpl: serverErrFetch,
      isOnline: () => true,
    });
    expect(errResult.status).toBe('error');
  });
});
