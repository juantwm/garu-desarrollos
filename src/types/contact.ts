export type ContactFieldName =
  | 'nombre'
  | 'telefono'
  | 'localidad'
  | 'email'
  | 'consulta'
  | 'consentimiento';

export interface ContactFormValues {
  readonly nombre: string;
  readonly telefono: string;
  readonly localidad: string;
  readonly email: string;
  readonly consulta: string;
  readonly consentimiento: boolean;
  readonly _hp: string;
}

export interface ContactPayload {
  readonly nombre: string;
  readonly telefono: string;
  readonly localidad?: string;
  readonly email?: string;
  readonly consulta: string;
  readonly consentimiento: true;
  readonly versionAviso: string;
  readonly _hp?: string;
}

export type ContactFieldErrors = Partial<Record<ContactFieldName, string>>;

export interface ContactValidationSuccess {
  readonly valid: true;
  readonly cleaned: {
    readonly nombre: string;
    readonly telefono: string;
    readonly localidad: string;
    readonly email: string;
    readonly consulta: string;
    readonly consentimiento: true;
  };
  readonly fieldErrors: ContactFieldErrors;
}

export interface ContactValidationFailure {
  readonly valid: false;
  readonly fieldErrors: ContactFieldErrors;
}

export type ContactValidationResult =
  | ContactValidationSuccess
  | ContactValidationFailure;

export type ContactApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'FORBIDDEN_ORIGIN'
  | 'METHOD_NOT_ALLOWED'
  | 'RATE_LIMITED'
  | 'STORAGE_UNAVAILABLE'
  | 'UPSTREAM_TIMEOUT'
  | 'INTERNAL_ERROR'
  | 'INVALID_REQUEST'
  | 'INVALID_JSON';

export interface ContactApiSuccessResponse {
  readonly ok: true;
  readonly idConsulta: string;
}

export interface ContactApiErrorResponse {
  readonly ok: false;
  readonly code: ContactApiErrorCode;
  readonly message: string;
  readonly fieldErrors?: ContactFieldErrors;
}

export type ContactApiResponse =
  | ContactApiSuccessResponse
  | ContactApiErrorResponse;

export type ContactSubmitResult =
  | { readonly status: 'success'; readonly idConsulta: string }
  | {
      readonly status: 'validation_error';
      readonly message: string;
      readonly fieldErrors: ContactFieldErrors;
    }
  | {
      readonly status: 'rate_limited';
      readonly message: string;
      readonly retryAfterSeconds?: number;
    }
  | { readonly status: 'offline'; readonly message: string }
  | { readonly status: 'timeout'; readonly message: string }
  | { readonly status: 'error'; readonly message: string };
