import type {
  ContactApiResponse,
  ContactPayload,
  ContactSubmitResult,
} from '../types/contact';

export const CONTACT_REQUEST_TIMEOUT_MS = 12_000;
export const CONTACT_ENDPOINT = '/api/contactos';

export interface SubmitContactOptions {
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
  readonly isOnline?: () => boolean;
}

function defaultIsOnline(): boolean {
  if (typeof navigator === 'undefined') {
    return true;
  }
  return navigator.onLine !== false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseApiResponse(raw: unknown): ContactApiResponse | null {
  if (!isRecord(raw) || typeof raw.ok !== 'boolean') {
    return null;
  }

  if (raw.ok === true && typeof raw.idConsulta === 'string') {
    return { ok: true, idConsulta: raw.idConsulta };
  }

  if (
    raw.ok === false &&
    typeof raw.code === 'string' &&
    typeof raw.message === 'string'
  ) {
    return raw as unknown as ContactApiResponse;
  }

  return null;
}

/**
 * Envía el payload al Cloudflare Worker `/api/contactos` con detección offline
 * y corte por timeout a los 12 segundos (RF-8.3, RF-8.5).
 */
export async function submitContact(
  payload: ContactPayload,
  options: SubmitContactOptions = {},
): Promise<ContactSubmitResult> {
  const {
    fetchImpl = fetch,
    timeoutMs = CONTACT_REQUEST_TIMEOUT_MS,
    isOnline = defaultIsOnline,
  } = options;

  if (!isOnline()) {
    return {
      status: 'offline',
      message:
        'Sin conexión a internet. Revisá tu red para reintentar o escribinos directamente por WhatsApp.',
    };
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let parsedBody: ContactApiResponse | null = null;
    try {
      const json: unknown = await response.json();
      parsedBody = parseApiResponse(json);
    } catch {
      parsedBody = null;
    }

    if (response.ok && parsedBody?.ok === true) {
      return {
        status: 'success',
        idConsulta: parsedBody.idConsulta,
      };
    }

    if (response.status === 429) {
      const retryHeader = response.headers.get('Retry-After');
      const parsedRetry = retryHeader ? Number.parseInt(retryHeader, 10) : NaN;
      return {
        status: 'rate_limited',
        message:
          parsedBody && !parsedBody.ok
            ? parsedBody.message
            : 'Superaste el límite temporal de envíos. Intentá nuevamente en unos minutos o escribinos por WhatsApp.',
        ...(Number.isFinite(parsedRetry)
          ? { retryAfterSeconds: parsedRetry }
          : {}),
      };
    }

    if (response.status === 400 && parsedBody && !parsedBody.ok) {
      return {
        status: 'validation_error',
        message: parsedBody.message,
        fieldErrors: parsedBody.fieldErrors ?? {},
      };
    }

    return {
      status: 'error',
      message:
        parsedBody && !parsedBody.ok
          ? parsedBody.message
          : 'No pudimos registrar tu consulta en este momento. Podés reintentar o escribirnos por WhatsApp.',
    };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        status: 'timeout',
        message:
          'La solicitud demoró demasiado sin respuesta. Podés reintentar o escribirnos directamente por WhatsApp.',
      };
    }
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        status: 'timeout',
        message:
          'La solicitud demoró demasiado sin respuesta. Podés reintentar o escribirnos directamente por WhatsApp.',
      };
    }

    return {
      status: 'error',
      message:
        'Ocurrió un problema de conexión al enviar tu consulta. Podés reintentar o escribirnos por WhatsApp.',
    };
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
