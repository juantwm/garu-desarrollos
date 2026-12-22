import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Button, getButtonClasses } from '../../components/ui/Button';
import { PRIVACY_POLICY } from '../../data/privacyPolicy';
import { WHATSAPP_CONFIG } from '../../data/whatsapp';
import { submitContact } from '../../lib/contactClient';
import { CONTACT_LIMITS, validateContactForm } from '../../lib/contactValidation';
import { buildFormErrorWhatsAppUrl } from '../../lib/whatsappUrl';
import type {
  ContactFieldErrors,
  ContactFieldName,
  ContactFormValues,
  ContactPayload,
  ContactSubmitResult,
} from '../../types/contact';
import type { PrivacyPolicyData } from '../../types/site';

const INITIAL_VALUES: ContactFormValues = {
  nombre: '',
  telefono: '',
  localidad: '',
  email: '',
  consulta: '',
  consentimiento: false,
  _hp: '',
};

type SubmitFeedback =
  | { readonly kind: 'success'; readonly idConsulta: string }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'rate_limited'; readonly message: string };

export interface ContactFormProps {
  readonly submitFn?: (payload: ContactPayload) => Promise<ContactSubmitResult>;
  readonly policy?: PrivacyPolicyData;
  readonly preview?: {
    readonly projectName: string | null;
    readonly lotLabel?: string;
  };
}

const INPUT_BASE_CLASS =
  'min-h-11 w-full scroll-mt-[100px] rounded-none border-0 border-b bg-transparent px-0 py-2 font-sans text-ink placeholder:text-muted transition-colors duration-150 ease-[var(--ease-editorial)] focus:border-green';

export function ContactForm({
  submitFn = submitContact,
  policy = PRIVACY_POLICY,
  preview,
}: ContactFormProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);

  const submittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const submitOriginRef = useRef<Element | null>(null);
  const formId = useId();
  const whatsAppFallbackUrl = buildFormErrorWhatsAppUrl();
  const inputBaseClass = [INPUT_BASE_CLASS, preview ? 'text-base' : 'text-[14px]'].join(' ');

  const fieldId = (name: ContactFieldName) => `${formId}-${name}`;
  const errorId = (name: ContactFieldName) => `${formId}-${name}-error`;

  const clearFieldError = (name: ContactFieldName) => {
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleTextChange =
    (field: Exclude<ContactFieldName, 'consentimiento'> | '_hp') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const nextValue = event.target.value;
      setValues((current) => ({ ...current, [field]: nextValue }));
      if (field !== '_hp') {
        clearFieldError(field);
      }
    };

  const handleConsentChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValues((current) => ({
      ...current,
      consentimiento: event.target.checked,
    }));
    clearFieldError('consentimiento');
  };

  function focusFirstError() {
    window.requestAnimationFrame(() => {
      const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!field) return;
      field.focus({ preventScroll: true });
      field.scrollIntoView?.({ block: 'center', behavior: 'instant' });
    });
  }

  // The disabled submit button (or a removed retry button) may lose focus while
  // awaiting the response. Restore it to the result only if the visitor has not
  // deliberately focused something else. Run after React commits the result.
  useLayoutEffect(() => {
    if (isSubmitting || !feedback || !submitOriginRef.current) return;

    const origin = submitOriginRef.current;
    submitOriginRef.current = null;
    const active = document.activeElement;
    if (active && active !== origin && active !== document.body && active !== document.documentElement) return;

    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const target = invalid ?? feedbackRef.current;
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: 'center', behavior: 'instant' });
    }
  }, [feedback, isSubmitting]);

  const executeSubmit = async () => {
    if (submittingRef.current) {
      return;
    }

    const validation = validateContactForm(values);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      setFeedback(null);
      focusFirstError();
      return;
    }

    const projectContext = preview?.projectName;
    const lotContext = projectContext && preview?.lotLabel ? ' · ' + preview.lotLabel : '';
    const consulta = projectContext
      ? 'Consulta sobre ' + projectContext + lotContext + '.\n\n' + validation.cleaned.consulta
      : validation.cleaned.consulta;
    if (projectContext && Array.from(consulta).length > CONTACT_LIMITS.consultaMax) {
      setFieldErrors({ consulta: 'Acortá el mensaje o quitá el desarrollo para no superar los 1000 caracteres.' });
      setFeedback(null);
      focusFirstError();
      return;
    }

    setFieldErrors({});
    setFeedback(null);
    submitOriginRef.current = document.activeElement;
    submittingRef.current = true;
    setIsSubmitting(true);

    const payload: ContactPayload = {
      nombre: validation.cleaned.nombre,
      telefono: validation.cleaned.telefono,
      localidad: validation.cleaned.localidad,
      ...(validation.cleaned.email ? { email: validation.cleaned.email } : {}),
      consulta,
      consentimiento: true,
      versionAviso: policy.version,
      _hp: values._hp,
    };

    try {
      const result = await submitFn(payload);

      if (result.status === 'success') {
        setValues(INITIAL_VALUES);
        setFieldErrors({});
        setFeedback({ kind: 'success', idConsulta: result.idConsulta });
        return;
      }

      if (result.status === 'validation_error') {
        setFieldErrors(result.fieldErrors);
        setFeedback({ kind: 'error', message: result.message });
        return;
      }

      if (result.status === 'rate_limited') {
        setFeedback({ kind: 'rate_limited', message: result.message });
        return;
      }

      setFeedback({ kind: 'error', message: result.message });
    } catch {
      setFeedback({ kind: 'error', message: 'Ocurrió un problema de conexión al enviar tu consulta. Podés reintentar o escribirnos por WhatsApp.' });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void executeSubmit();
  };

  const inputBorderClass = (field: ContactFieldName) =>
    fieldErrors[field] ? 'border-lot-unavailable-text' : preview ? 'border-muted' : 'border-input-line';

  const inquiryField = (
        <div>
          <label
            htmlFor={fieldId('consulta')}
            className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
          >
            ¿En qué podemos ayudarte? <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={fieldId('consulta')}
            name="consulta"
            rows={3}
            required
            value={values.consulta}
            onChange={handleTextChange('consulta')}
            aria-invalid={Boolean(fieldErrors.consulta)}
            aria-describedby={
              fieldErrors.consulta ? errorId('consulta') : undefined
            }
            placeholder={preview
              ? 'Ej. Quisiera coordinar una visita al predio.'
              : 'Contanos sobre qué desarrollo querés recibir información o coordinar una visita.'}
            className={`${inputBaseClass} resize-y ${inputBorderClass('consulta')}`}
          />
          {fieldErrors.consulta ? (
            <p
              id={errorId('consulta')}
              className="mt-1.5 font-sans text-[12px] text-lot-unavailable-text"
            >
              {fieldErrors.consulta}
            </p>
          ) : null}
        </div>
  );
  const locationAndEmailFields = (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId('localidad')}
              className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              Localidad <span aria-hidden="true">*</span>
            </label>
            <input
              id={fieldId('localidad')}
              name="localidad"
              type="text"
              required
              autoComplete="address-level2"
              value={values.localidad}
              onChange={handleTextChange('localidad')}
              aria-invalid={Boolean(fieldErrors.localidad)}
              aria-describedby={
                fieldErrors.localidad ? errorId('localidad') : undefined
              }
              placeholder="Ej. Tupungato, Mendoza"
              className={`${inputBaseClass} ${inputBorderClass('localidad')}`}
            />
            {fieldErrors.localidad ? (
              <p
                id={errorId('localidad')}
                className="mt-1.5 font-sans text-[12px] text-lot-unavailable-text"
              >
                {fieldErrors.localidad}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={fieldId('email')}
              className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              E-mail (opcional)
            </label>
            <input
              id={fieldId('email')}
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleTextChange('email')}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? errorId('email') : undefined
              }
              placeholder="Ej. nombre@ejemplo.com"
              className={`${inputBaseClass} ${inputBorderClass('email')}`}
            />
            {fieldErrors.email ? (
              <p
                id={errorId('email')}
                className="mt-1.5 font-sans text-[12px] text-lot-unavailable-text"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>
        </div>
  );

  return (
    <div className={preview
      ? 'border border-line border-t-2 border-t-green bg-paper px-4 py-4 sm:px-7 sm:py-5 lg:px-8 lg:py-6'
      : 'rounded-none border border-line bg-paper p-4 sm:p-6 lg:p-8'}>
      {preview ? (
        <div className="mb-4 border-b border-line pb-3">
          <h3 id={`${formId}-heading`} className="font-display text-[clamp(1.75rem,3.8vw,2.125rem)] leading-[1.07] tracking-[-0.015em] text-ink">
            Tu consulta
          </h3>
          <p id={`${formId}-help`} className="mt-1 font-sans text-[13px] leading-relaxed text-muted">
            Los campos con * son obligatorios.
          </p>
        </div>
      ) : null}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby={preview ? `${formId}-heading` : undefined}
        aria-describedby={preview ? `${formId}-help` : undefined}
        className="space-y-4"
      >
        {/* Campo honeypot oculto anti-spam */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '-9999px',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
          }}
        >
          <label htmlFor={`${formId}-hp`}>No completar este campo</label>
          <input
            id={`${formId}-hp`}
            name="_hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values._hp}
            onChange={handleTextChange('_hp')}
          />
        </div>

        {/* Fila 1: Nombre y Teléfono */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId('nombre')}
              className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              Nombre y Apellido <span aria-hidden="true">*</span>
            </label>
            <input
              id={fieldId('nombre')}
              name="nombre"
              type="text"
              required
              autoComplete="name"
              value={values.nombre}
              onChange={handleTextChange('nombre')}
              aria-invalid={Boolean(fieldErrors.nombre)}
              aria-describedby={
                fieldErrors.nombre ? errorId('nombre') : undefined
              }
              placeholder="Ej. María Gómez"
              className={`${inputBaseClass} ${inputBorderClass('nombre')}${preview ? ' scroll-mt-[133px] lg:scroll-mt-[149px]' : ''}`}
            />
            {fieldErrors.nombre ? (
              <p
                id={errorId('nombre')}
                className="mt-1.5 font-sans text-[12px] text-lot-unavailable-text"
              >
                {fieldErrors.nombre}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={fieldId('telefono')}
              className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              Teléfono <span aria-hidden="true">*</span>
            </label>
            <input
              id={fieldId('telefono')}
              name="telefono"
              type="tel"
              required
              autoComplete="tel"
              value={values.telefono}
              onChange={handleTextChange('telefono')}
              aria-invalid={Boolean(fieldErrors.telefono)}
              aria-describedby={
                fieldErrors.telefono ? errorId('telefono') : undefined
              }
              placeholder="Ej. +54 9 2622 123456"
              className={`${inputBaseClass} ${inputBorderClass('telefono')}`}
            />
            {fieldErrors.telefono ? (
              <p
                id={errorId('telefono')}
                className="mt-1.5 font-sans text-[12px] text-lot-unavailable-text"
              >
                {fieldErrors.telefono}
              </p>
            ) : null}
          </div>
        </div>

        {locationAndEmailFields}
        {inquiryField}

        {/* Privacidad Ley 25.326 */}
        <div className="border-t border-line pt-3">
          <div className="flex min-h-11 items-center gap-3">
            <input
              id={fieldId('consentimiento')}
              name="consentimiento"
              type="checkbox"
              required
              checked={values.consentimiento}
              onChange={handleConsentChange}
              aria-invalid={Boolean(fieldErrors.consentimiento)}
              aria-describedby={
                fieldErrors.consentimiento
                  ? errorId('consentimiento')
                  : undefined
              }
              className="h-6 w-6 shrink-0 cursor-pointer rounded-none border border-input-line accent-green"
            />
            <label
              htmlFor={fieldId('consentimiento')}
              className="flex min-h-11 cursor-pointer items-center font-sans text-[13px] leading-[1.55] text-ink"
            >
              {policy.shortSummary}
            </label>
          </div>

          {fieldErrors.consentimiento ? (
            <p
              id={errorId('consentimiento')}
              className="mt-2 font-sans text-[12px] text-lot-unavailable-text"
            >
              {fieldErrors.consentimiento}
            </p>
          ) : null}
        </div>

        {/* Botón de envío */}
        <div>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Enviando consulta...' : 'Enviar consulta'}
          </Button>
        </div>

        {/* Feedback accesible: éxito confirmado */}
        {feedback?.kind === 'success' ? (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="rounded-none border border-lot-available-text/30 bg-lot-available-bg p-4 font-sans text-[14px] leading-[1.55] text-lot-available-text"
          >
            <p className="font-semibold">Consulta recibida correctamente.</p>
            <p className="mt-1 text-[13px]">
              Nuestro equipo comercial de Ga/Ru Desarrollos se pondrá en
              contacto a la brevedad.
            </p>
          </div>
        ) : null}

        {/* Feedback accesible: rate-limit (429) */}
        {feedback?.kind === 'rate_limited' ? (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            role="alert"
            className="rounded-none border border-lot-unavailable-text/30 bg-lot-unavailable-bg p-5 font-sans text-[14px] leading-[1.55] text-lot-unavailable-text"
          >
            <p className="font-semibold">Límite temporal alcanzado</p>
            <p className="mt-1 text-[13px]">{feedback.message}</p>
            <div className="mt-4">
              {preview && WHATSAPP_CONFIG.isPlaceholderNumber ? null : (
                <a
                  href={whatsAppFallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={getButtonClasses({ variant: 'secondary' })}
                >
                  <span>Escribir por WhatsApp</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        ) : null}

        {/* Feedback accesible: error / offline / timeout con Reintentar + WhatsApp genérico */}
        {feedback?.kind === 'error' ? (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            role="alert"
            className="rounded-none border border-lot-unavailable-text/30 bg-lot-unavailable-bg p-5 font-sans text-[14px] leading-[1.55] text-lot-unavailable-text"
          >
            <p className="font-semibold">No pudimos registrar tu consulta</p>
            <p className="mt-1 text-[13px]">{feedback.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                disabled={isSubmitting}
                onClick={() => void executeSubmit()}
              >
                Reintentar
              </Button>
              {preview && WHATSAPP_CONFIG.isPlaceholderNumber ? null : (
                <a
                  href={whatsAppFallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={getButtonClasses({ variant: 'secondary' })}
                >
                  <span>Escribir por WhatsApp</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        ) : null}
      </form>

    </div>
  );
}
