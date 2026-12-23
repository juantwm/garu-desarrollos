import { WHATSAPP_CONFIG } from '../data/whatsapp';
import type { LotParcel } from '../types/project';
import type { WhatsAppConfig } from '../types/site';

function interpolateTemplate(
  template: string,
  variables: Readonly<Record<string, string>>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    return variables[key] ?? '';
  });
}

export function buildWhatsAppUrl(phoneE164: string, message: string): string {
  const cleanPhone = phoneE164.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Construye el enlace de WhatsApp para una parcela del plano interactivo:
 * - DISPONIBLE: consulta contextual sobre esa parcela (RF-5.1)
 * - NO_DISPONIBLE: consulta alternativa sobre otros lotes disponibles (RF-5.2)
 */
export function buildLotWhatsAppUrl(
  projectName: string,
  lot: Pick<LotParcel, 'label' | 'status'>,
  config: WhatsAppConfig = WHATSAPP_CONFIG,
): string {
  const template =
    lot.status === 'DISPONIBLE'
      ? config.templates.availableLot
      : config.templates.unavailableLotAlternative;

  const message = interpolateTemplate(template, {
    proyecto: projectName,
    lote: lot.label,
  });

  return buildWhatsAppUrl(config.phoneE164, message);
}

/** Enlace general del pie de página (RF-5.4) */
export function buildFooterWhatsAppUrl(
  config: WhatsAppConfig = WHATSAPP_CONFIG,
): string {
  return buildWhatsAppUrl(config.phoneE164, config.templates.footerGeneral);
}

/**
 * Enlace de respaldo ante error del formulario (RF-8.5):
 * por contrato no recibe datos del visitante, garantizando 0 datos personales en el enlace.
 */
export function buildFormErrorWhatsAppUrl(
  config: WhatsAppConfig = WHATSAPP_CONFIG,
): string {
  return buildWhatsAppUrl(config.phoneE164, config.templates.formErrorFallback);
}

/** Consulta contextual de una referencia del plano, sin afirmar disponibilidad. */
export function buildContextWhatsAppUrl(
  projectName?: string | null,
  lotLabel?: string,
): string {
  if (!projectName) return buildFooterWhatsAppUrl();
  const subject = lotLabel ? `por la parcela ${lotLabel} en ${projectName}` : `por el desarrollo ${projectName}`;
  return buildWhatsAppUrl(
    WHATSAPP_CONFIG.phoneE164,
    `Hola, te hablo desde la página de Ga/Ru Desarrollos. Quisiera consultar ${subject} y conocer sus características y disponibilidad.`,
  );
}
