import { describe, expect, it } from 'vitest';
import {
  buildFooterWhatsAppUrl,
  buildFormErrorWhatsAppUrl,
  buildLotWhatsAppUrl,
  buildWhatsAppUrl,
} from '../../lib/whatsappUrl';
import type { WhatsAppConfig } from '../../types/site';

const TEST_CONFIG: WhatsAppConfig = {
  phoneE164: '+54 9 2622 555-123',
  isPlaceholderNumber: false,
  templates: {
    availableLot:
      'Hola Ga/Ru, consulto por {{lote}} en {{proyecto}}.',
    unavailableLotAlternative:
      'Hola Ga/Ru, vi que {{lote}} en {{proyecto}} no está disponible. ¿Qué otros lotes disponibles tienen?',
    footerGeneral: 'Hola Ga/Ru, quiero información general.',
    formErrorFallback:
      'Hola Ga/Ru, tuve un inconveniente al enviar el formulario web.',
  },
};

describe('whatsappUrl utilities', () => {
  it('limpia caracteres no numéricos del teléfono y codifica correctamente el mensaje', () => {
    const url = buildWhatsAppUrl('+54 9 (2622) 555-123', 'Hola año & más');

    expect(url).toBe(
      'https://wa.me/5492622555123?text=Hola%20a%C3%B1o%20%26%20m%C3%A1s',
    );
  });

  it('arma URL contextual para parcela DISPONIBLE (RF-5.1)', () => {
    const url = buildLotWhatsAppUrl(
      'Vista Alta I',
      { label: 'Lote 04', status: 'DISPONIBLE' },
      TEST_CONFIG,
    );

    const parsed = new URL(url);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/5492622555123');
    expect(parsed.searchParams.get('text')).toBe(
      'Hola Ga/Ru, consulto por Lote 04 en Vista Alta I.',
    );
  });

  it('arma URL con mensaje alternativo para parcela NO_DISPONIBLE (RF-5.2)', () => {
    const url = buildLotWhatsAppUrl(
      'Vista Alta El Peral',
      { label: 'Lote 02', status: 'NO_DISPONIBLE' },
      TEST_CONFIG,
    );

    const parsed = new URL(url);
    expect(parsed.searchParams.get('text')).toContain('Lote 02');
    expect(parsed.searchParams.get('text')).toContain('Vista Alta El Peral');
    expect(parsed.searchParams.get('text')).toContain('otros lotes disponibles');
  });

  it('arma URL general para pie de página (RF-5.4)', () => {
    const url = buildFooterWhatsAppUrl(TEST_CONFIG);
    const parsed = new URL(url);

    expect(parsed.searchParams.get('text')).toBe(
      'Hola Ga/Ru, quiero información general.',
    );
  });

  it('arma URL de respaldo genérica ante error del formulario sin datos personales (RF-8.5)', () => {
    const url = buildFormErrorWhatsAppUrl(TEST_CONFIG);
    const parsed = new URL(url);
    const text = parsed.searchParams.get('text') ?? '';

    expect(text).toBe(
      'Hola Ga/Ru, tuve un inconveniente al enviar el formulario web.',
    );
    expect(text).not.toMatch(/\{\{.*\}\}/);
  });
});
