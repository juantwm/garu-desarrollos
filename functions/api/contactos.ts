import {
  appendContactRow,
  SheetsTimeoutError,
  SheetsUpstreamError,
} from '../lib/googleSheets';
import { checkAndRecordRateLimit } from '../lib/rateLimit';
import { sanitizeForSheets } from '../lib/sanitize';
import type {
  WorkerEnv,
  WorkerErrorResponse,
  WorkerSuccessResponse,
} from '../lib/types';
import { isHoneypotTriggered, validateWorkerPayload } from '../lib/validate';

const MAX_PAYLOAD_BYTES = 8192;

export interface ContactHandlerDeps {
  readonly fetchImpl?: typeof fetch;
  readonly nowMs?: number;
}

function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

function buildCorsHeaders(
  origin: string | null,
  allowedOrigins: ReadonlyArray<string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: 'Origin',
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept';
  }

  return headers;
}

function jsonResponse(
  status: number,
  body: WorkerSuccessResponse | WorkerErrorResponse,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

/** Limita los bytes leídos incluso si Content-Length no está presente. */
async function readBoundedBody(request: Request): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const buffer = new Uint8Array(MAX_PAYLOAD_BYTES);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > MAX_PAYLOAD_BYTES - length) {
        // No esperar a que un productor remoto complete la cancelación.
        void reader.cancel().catch(() => undefined);
        return null;
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
    return new TextDecoder().decode(buffer.subarray(0, length));
  } finally {
    reader.releaseLock();
  }
}

function generateConsultaId(isoTimestamp: string): string {
  const datePart = isoTimestamp.slice(0, 10).replace(/-/g, '');
  const randomBytes = new Uint8Array(3);
  crypto.getRandomValues(randomBytes);
  const suffix = Array.from(randomBytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `GARU-${datePart}-${suffix}`;
}

/**
 * Handler puro de POST /api/contactos (Cloudflare Pages Functions / Workers).
 */
export async function handleContactRequest(
  request: Request,
  env: WorkerEnv,
  deps: ContactHandlerDeps = {},
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const allowedOrigins = [requestUrl.origin, ...parseAllowedOrigins(env.ALLOWED_ORIGIN)];
  const origin = request.headers.get('Origin');
  const corsHeaders = buildCorsHeaders(origin, allowedOrigins);

  // Validación estricta de CORS cuando el cliente envía header Origin
  if (origin !== null && !allowedOrigins.includes(origin)) {
    return jsonResponse(
      403,
      {
        ok: false,
        code: 'FORBIDDEN_ORIGIN',
        message: 'Origen no autorizado.',
      },
      { Vary: 'Origin' },
    );
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      405,
      {
        ok: false,
        code: 'METHOD_NOT_ALLOWED',
        message: 'Método no permitido.',
      },
      { ...corsHeaders, Allow: 'POST, OPTIONS' },
    );
  }

  const contentType = request.headers.get('Content-Type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      400,
      {
        ok: false,
        code: 'INVALID_REQUEST',
        message: 'El encabezado Content-Type debe ser application/json.',
      },
      corsHeaders,
    );
  }

  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader) {
    const declaredBytes = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_PAYLOAD_BYTES) {
      return jsonResponse(
        400,
        {
          ok: false,
          code: 'INVALID_REQUEST',
          message: 'La solicitud excede el tamaño máximo permitido.',
        },
        corsHeaders,
      );
    }
  }

  let rawText: string | null;
  try {
    rawText = await readBoundedBody(request);
  } catch {
    return jsonResponse(400, { ok: false, code: 'INVALID_REQUEST', message: 'No se pudo leer la solicitud.' }, corsHeaders);
  }
  if (rawText === null) {
    return jsonResponse(
      400,
      {
        ok: false,
        code: 'INVALID_REQUEST',
        message: 'La solicitud excede el tamaño máximo permitido.',
      },
      corsHeaders,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return jsonResponse(
      400,
      {
        ok: false,
        code: 'INVALID_JSON',
        message: 'El formato de los datos enviados es inválido.',
      },
      corsHeaders,
    );
  }

  // 1. Honeypot: descarte silencioso sin guardar fila (RF-9.3)
  if (isHoneypotTriggered(rawBody)) {
    return jsonResponse(200, { ok: true, idConsulta: 'ACCEPTED' }, corsHeaders);
  }

  // 2. Rate-limiting: máximo 5 envíos cada 10 minutos por IP hasheada (RF-9.3)
  const nowMs = deps.nowMs ?? Date.now();
  const clientIp = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  let rateLimit: Awaited<ReturnType<typeof checkAndRecordRateLimit>>;
  try {
    // El fallback en memoria es exclusivamente para desarrollo local.
    const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(requestUrl.hostname);
    if (!env.RATE_LIMIT_KV && !isLocal) {
      throw new Error('Rate limit store unavailable');
    }
    rateLimit = await checkAndRecordRateLimit(env.RATE_LIMIT_KV, clientIp, { nowMs });
  } catch {
    return jsonResponse(
      503,
      {
        ok: false,
        code: 'INTERNAL_ERROR',
        message: 'El servicio de registro no se encuentra disponible temporalmente. Podés escribirnos por WhatsApp.',
      },
      corsHeaders,
    );
  }

  if (!rateLimit.allowed) {
    return jsonResponse(
      429,
      {
        ok: false,
        code: 'RATE_LIMITED',
        message:
          'Superaste el límite temporal de envíos. Intentá nuevamente en unos minutos o escribinos por WhatsApp.',
      },
      {
        ...corsHeaders,
        'Retry-After': String(rateLimit.retryAfterSec),
      },
    );
  }

  // 3. Validación y trimming estricto (RF-7.2–RF-7.4)
  const validation = validateWorkerPayload(rawBody);
  if (!validation.valid) {
    return jsonResponse(
      400,
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Revisá los campos señalados antes de enviar.',
        fieldErrors: validation.fieldErrors,
      },
      corsHeaders,
    );
  }

  if (
    !env.GOOGLE_SHEET_ID ||
    !env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    !env.GOOGLE_PRIVATE_KEY
  ) {
    return jsonResponse(
      500,
      {
        ok: false,
        code: 'INTERNAL_ERROR',
        message:
          'El servicio de registro no se encuentra disponible temporalmente. Podés escribirnos por WhatsApp.',
      },
      corsHeaders,
    );
  }

  // 4. Metadatos generados por el sistema + sanitización anti-fórmulas (RF-8.1, RF-9.2)
  const fechaAlta = new Date(nowMs).toISOString();
  const idConsulta = generateConsultaId(fechaAlta);
  const { cleaned } = validation;

  const row: ReadonlyArray<string> = [
    idConsulta,
    fechaAlta,
    sanitizeForSheets(cleaned.nombre),
    sanitizeForSheets(cleaned.telefono),
    sanitizeForSheets(cleaned.localidad),
    sanitizeForSheets(cleaned.email),
    sanitizeForSheets(cleaned.consulta),
    `SI (${sanitizeForSheets(cleaned.versionAviso)})`,
    'Pendiente',
  ];

  // 5. Escritura confirmada en Google Sheets API v4 (RF-8.4, RF-8.5)
  try {
    await appendContactRow(
      {
        sheetId: env.GOOGLE_SHEET_ID,
        serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        privateKey: env.GOOGLE_PRIVATE_KEY,
        tabName: env.GOOGLE_SHEET_TAB,
      },
      row,
      {
        fetchImpl: deps.fetchImpl,
        nowMs,
      },
    );

    return jsonResponse(201, { ok: true, idConsulta }, corsHeaders);
  } catch (error: unknown) {
    if (error instanceof SheetsTimeoutError) {
      return jsonResponse(
        504,
        {
          ok: false,
          code: 'UPSTREAM_TIMEOUT',
          message:
            'El registro demoró demasiado sin respuesta. Podés reintentar o escribirnos por WhatsApp.',
        },
        corsHeaders,
      );
    }

    if (error instanceof SheetsUpstreamError) {
      return jsonResponse(
        502,
        {
          ok: false,
          code: 'STORAGE_UNAVAILABLE',
          message:
            'No pudimos registrar tu consulta en este momento. Podés reintentar o escribirnos por WhatsApp.',
        },
        corsHeaders,
      );
    }

    return jsonResponse(
      500,
      {
        ok: false,
        code: 'INTERNAL_ERROR',
        message:
          'Ocurrió un inconveniente al registrar tu consulta. Podés reintentar o escribirnos por WhatsApp.',
      },
      corsHeaders,
    );
  }
}

export interface PagesRequestContext {
  readonly request: Request;
  readonly env: WorkerEnv;
}

export const onRequest = async (
  context: PagesRequestContext,
): Promise<Response> => {
  return handleContactRequest(context.request, context.env);
};
