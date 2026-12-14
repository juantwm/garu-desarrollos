const GOOGLE_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const GOOGLE_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

export const SHEETS_UPSTREAM_TIMEOUT_MS = 9000;
export const DEFAULT_SHEET_TAB = 'Consultas';

export class SheetsUpstreamError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'SheetsUpstreamError';
    this.statusCode = statusCode;
  }
}

export class SheetsTimeoutError extends Error {
  constructor(message = 'Timeout al comunicar con Google Sheets API.') {
    super(message);
    this.name = 'SheetsTimeoutError';
  }
}

export interface GoogleSheetsConfig {
  readonly sheetId: string;
  readonly serviceAccountEmail: string;
  readonly privateKey: string;
  readonly tabName?: string;
}

export interface AppendRowOptions {
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
  readonly nowMs?: number;
}

interface CachedToken {
  readonly email: string;
  readonly accessToken: string;
  readonly expiresAtMs: number;
}

let cachedToken: CachedToken | null = null;

export function clearGoogleTokenCache(): void {
  cachedToken = null;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function encodeJsonBase64Url(payload: Record<string, unknown>): string {
  return base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
}

function pemToDerBytes(privateKeyPem: string): ArrayBuffer {
  const normalized = privateKeyPem
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/** Firma un JWT RS256 para Google Service Account usando la Web Crypto API nativa de Workers */
export async function createServiceAccountJwt(
  serviceAccountEmail: string,
  privateKeyPem: string,
  nowSec: number,
): Promise<string> {
  const header = encodeJsonBase64Url({ alg: 'RS256', typ: 'JWT' });
  const claimSet = encodeJsonBase64Url({
    iss: serviceAccountEmail,
    scope: GOOGLE_SHEETS_SCOPE,
    aud: GOOGLE_OAUTH_TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600,
  });

  const signingInput = `${header}.${claimSet}`;
  const keyData = pemToDerBytes(privateKeyPem);

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyData,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const signatureBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput),
  );

  const signature = base64UrlEncode(new Uint8Array(signatureBuffer));
  return `${signingInput}.${signature}`;
}

async function getGoogleAccessToken(
  config: GoogleSheetsConfig,
  fetchImpl: typeof fetch,
  signal: AbortSignal,
  nowMs: number,
): Promise<string> {
  // Reutilizar token vigente con margen de seguridad de 5 minutos
  if (
    cachedToken &&
    cachedToken.email === config.serviceAccountEmail &&
    cachedToken.expiresAtMs - 300_000 > nowMs
  ) {
    return cachedToken.accessToken;
  }

  const nowSec = Math.floor(nowMs / 1000);
  const assertion = await createServiceAccountJwt(
    config.serviceAccountEmail,
    config.privateKey,
    nowSec,
  );

  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });

  const response = await fetchImpl(GOOGLE_OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal,
  });

  if (!response.ok) {
    throw new SheetsUpstreamError(
      response.status,
      `Google OAuth rechazó la solicitud (${response.status}).`,
    );
  }

  const json: unknown = await response.json();
  if (
    typeof json !== 'object' ||
    json === null ||
    typeof (json as Record<string, unknown>).access_token !== 'string'
  ) {
    throw new SheetsUpstreamError(
      502,
      'Respuesta inválida al solicitar access token de Google.',
    );
  }

  const tokenData = json as { access_token: string; expires_in?: number };
  const expiresInSec =
    typeof tokenData.expires_in === 'number' ? tokenData.expires_in : 3600;

  cachedToken = {
    email: config.serviceAccountEmail,
    accessToken: tokenData.access_token,
    expiresAtMs: nowMs + expiresInSec * 1000,
  };

  return tokenData.access_token;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

/**
 * Inserta una fila nueva en `Consultas!A:I` con `valueInputOption=RAW` (doble barrera anti-fórmulas)
 * y timeout interno de 9 segundos.
 */
export async function appendContactRow(
  config: GoogleSheetsConfig,
  row: ReadonlyArray<string>,
  options: AppendRowOptions = {},
): Promise<void> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? SHEETS_UPSTREAM_TIMEOUT_MS;
  const nowMs = options.nowMs ?? Date.now();
  const tabName = config.tabName?.trim() || DEFAULT_SHEET_TAB;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const accessToken = await getGoogleAccessToken(
      config,
      fetchImpl,
      controller.signal,
      nowMs,
    );

    const range = `${tabName}!A:I`;
    const endpoint = `${GOOGLE_SHEETS_API_BASE}/${encodeURIComponent(config.sheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [row] }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new SheetsUpstreamError(
        response.status,
        `Google Sheets API devolvió estado ${response.status}.`,
      );
    }
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw new SheetsTimeoutError();
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
