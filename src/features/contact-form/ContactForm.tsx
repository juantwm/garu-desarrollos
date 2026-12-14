import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Button, getButtonClasses } from '../../components/ui/Button';
import { PRIVACY_POLICY } from '../../data/privacyPolicy';
import { submitContact } from '../../lib/contactClient';
import { validateContactForm } from '../../lib/contactValidation';
import { buildFormErrorWhatsAppUrl } from '../../lib/whatsappUrl';
import type {
  ContactFieldErrors,
  ContactFieldName,
  ContactFormValues,
  ContactPayload,
  ContactSubmitResult,
} from '../../types/contact';
import type { PrivacyPolicyData } from '../../types/site';
import { PrivacyModal } from './PrivacyModal';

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
}

const INPUT_BASE_CLASS =
  'w-full rounded-none border-0 border-b bg-transparent px-0 py-2.5 font-sans text-[14px] text-ink placeholder:text-muted transition-colors duration-150 ease-[var(--ease-editorial)] focus:border-green';

export function ContactForm({
  submitFn = submitContact,
  policy = PRIVACY_POLICY,
}: ContactFormProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const submittingRef = useRef(false);
  const formId = useId();
  const whatsAppFallbackUrl = buildFormErrorWhatsAppUrl();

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

  const executeSubmit = async () => {
    if (submittingRef.current) {
      return;
    }

    const validation = validateContactForm(values);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      setFeedback(null);
      return;
    }

    setFieldErrors({});
    setFeedback(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    const payload: ContactPayload = {
      nombre: validation.cleaned.nombre,
      telefono: validation.cleaned.telefono,
      ...(validation.cleaned.localidad
        ? { localidad: validation.cleaned.localidad }
        : {}),
      ...(validation.cleaned.email ? { email: validation.cleaned.email } : {}),
      consulta: validation.cleaned.consulta,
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
    fieldErrors[field] ? 'border-lot-unavailable-text' : 'border-input-line';

  return (
    <div className="rounded-none border border-line bg-paper p-6 sm:p-8 lg:p-10">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
              className={`${INPUT_BASE_CLASS} ${inputBorderClass('nombre')}`}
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
              className={`${INPUT_BASE_CLASS} ${inputBorderClass('telefono')}`}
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

        {/* Fila 2: Localidad (opcional) y E-mail (opcional) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId('localidad')}
              className="block font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-ink"
            >
              Localidad (opcional)
            </label>
            <input
              id={fieldId('localidad')}
              name="localidad"
              type="text"
              autoComplete="address-level2"
              value={values.localidad}
              onChange={handleTextChange('localidad')}
              aria-invalid={Boolean(fieldErrors.localidad)}
              aria-describedby={
                fieldErrors.localidad ? errorId('localidad') : undefined
              }
              placeholder="Ej. Tupungato, Mendoza"
              className={`${INPUT_BASE_CLASS} ${inputBorderClass('localidad')}`}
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
              className={`${INPUT_BASE_CLASS} ${inputBorderClass('email')}`}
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

        {/* Fila 3: Consulta */}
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
            rows={4}
            required
            value={values.consulta}
            onChange={handleTextChange('consulta')}
            aria-invalid={Boolean(fieldErrors.consulta)}
            aria-describedby={
              fieldErrors.consulta ? errorId('consulta') : undefined
            }
            placeholder="Contanos sobre qué desarrollo querés recibir información o coordinar una visita."
            className={`${INPUT_BASE_CLASS} resize-y ${inputBorderClass('consulta')}`}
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

        {/* Privacidad Ley 25.326 */}
        <div className="border-t border-line pt-5">
          <div className="flex items-start gap-3">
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
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-none border border-input-line accent-green"
            />
            <div className="space-y-1.5">
              <label
                htmlFor={fieldId('consentimiento')}
                className="block cursor-pointer font-sans text-[13px] leading-[1.55] text-ink"
              >
                {policy.shortSummary}
              </label>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="inline-flex min-h-[44px] cursor-pointer items-center font-sans text-[12px] font-semibold text-green underline underline-offset-4 transition-colors duration-150 hover:text-green-hover"
              >
                {policy.linkLabel}
              </button>
            </div>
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
            role="alert"
            className="rounded-none border border-lot-unavailable-text/30 bg-lot-unavailable-bg p-5 font-sans text-[14px] leading-[1.55] text-lot-unavailable-text"
          >
            <p className="font-semibold">Límite temporal alcanzado</p>
            <p className="mt-1 text-[13px]">{feedback.message}</p>
            <div className="mt-4">
              <a
                href={whatsAppFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses({ variant: 'secondary' })}
              >
                <span>Escribir por WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        ) : null}

        {/* Feedback accesible: error / offline / timeout con Reintentar + WhatsApp genérico */}
        {feedback?.kind === 'error' ? (
          <div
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
              <a
                href={whatsAppFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses({ variant: 'secondary' })}
              >
                <span>Escribir por WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        ) : null}
      </form>

      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        policy={policy}
      />
    </div>
  );
}
