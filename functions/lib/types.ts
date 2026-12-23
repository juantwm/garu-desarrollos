/** Interfaz estructural compatible con Cloudflare KVNamespace y mocks de test */
export interface RateLimitStore {
  get(key: string): Promise<string | null>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void>;
}

export interface WorkerEnv {
  readonly GOOGLE_SHEET_ID: string;
  readonly GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  readonly GOOGLE_PRIVATE_KEY: string;
  readonly GOOGLE_SHEET_TAB?: string;
  readonly ALLOWED_ORIGIN?: string;
  readonly RATE_LIMIT_KV?: RateLimitStore;
}

export type WorkerFieldName =
  | 'nombre'
  | 'telefono'
  | 'localidad'
  | 'email'
  | 'consulta'
  | 'consentimiento'
  | 'versionAviso';

export type WorkerFieldErrors = Partial<Record<WorkerFieldName, string>>;

export interface ValidatedContactInput {
  readonly nombre: string;
  readonly telefono: string;
  readonly localidad: string;
  readonly email: string;
  readonly consulta: string;
  readonly consentimiento: true;
  readonly versionAviso: string;
}

export type WorkerValidationResult =
  | { readonly valid: true; readonly cleaned: ValidatedContactInput }
  | { readonly valid: false; readonly fieldErrors: WorkerFieldErrors };

export type WorkerErrorCode =
  | 'VALIDATION_ERROR'
  | 'FORBIDDEN_ORIGIN'
  | 'METHOD_NOT_ALLOWED'
  | 'RATE_LIMITED'
  | 'STORAGE_UNAVAILABLE'
  | 'UPSTREAM_TIMEOUT'
  | 'INTERNAL_ERROR'
  | 'INVALID_REQUEST'
  | 'INVALID_JSON';

export interface WorkerSuccessResponse {
  readonly ok: true;
  readonly idConsulta: string;
}

export interface WorkerErrorResponse {
  readonly ok: false;
  readonly code: WorkerErrorCode;
  readonly message: string;
  readonly fieldErrors?: WorkerFieldErrors;
}
