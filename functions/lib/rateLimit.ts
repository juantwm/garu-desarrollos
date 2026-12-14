import type { RateLimitStore } from './types';

export const RATE_LIMIT_MAX_REQUESTS = 5;
export const RATE_LIMIT_WINDOW_SECONDS = 600;

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSec: number;
}

export interface RateLimitOptions {
  readonly maxRequests?: number;
  readonly windowSeconds?: number;
  readonly nowMs?: number;
}

/** Fallback en memoria únicamente para desarrollo local sin KV enlazado */
const localFallbackMap = new Map<string, string>();

const localFallbackStore: RateLimitStore = {
  async get(key: string): Promise<string | null> {
    return localFallbackMap.get(key) ?? null;
  },
  async put(key: string, value: string): Promise<void> {
    localFallbackMap.set(key, value);
  },
};

export function clearLocalRateLimitFallback(): void {
  localFallbackMap.clear();
}

/** Hashea la IP con SHA-256 para evitar almacenar direcciones IP en texto plano (Ley 25.326) */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function parseTimestampList(raw: string | null): number[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is number => typeof item === 'number' && Number.isFinite(item),
    );
  } catch {
    return [];
  }
}

/**
 * Control de frecuencia con ventana deslizante (máximo 5 envíos cada 10 minutos por origen — RF-9.3).
 */
export async function checkAndRecordRateLimit(
  store: RateLimitStore | undefined,
  clientIp: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const maxRequests = options.maxRequests ?? RATE_LIMIT_MAX_REQUESTS;
  const windowSeconds = options.windowSeconds ?? RATE_LIMIT_WINDOW_SECONDS;
  const nowMs = options.nowMs ?? Date.now();
  const windowMs = windowSeconds * 1000;
  const activeStore = store ?? localFallbackStore;

  const ipHash = await sha256Hex(clientIp.trim() || 'unknown');
  const key = `rl:${ipHash}`;

  const existing = parseTimestampList(await activeStore.get(key));
  const windowStart = nowMs - windowMs;
  const recent = existing.filter((ts) => ts > windowStart).sort((a, b) => a - b);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + windowMs - nowMs) / 1000),
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
    };
  }

  const updated = [...recent, nowMs];
  await activeStore.put(key, JSON.stringify(updated), {
    expirationTtl: windowSeconds,
  });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - updated.length),
    retryAfterSec: 0,
  };
}
