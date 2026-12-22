import { describe, expect, it } from 'vitest';
import { sanitizeForSheets } from '../../../functions/lib/sanitize';
import {
  isHoneypotTriggered,
  validateWorkerPayload,
} from '../../../functions/lib/validate';

describe('sanitizeForSheets (anti-inyección de fórmulas RF-9.2)', () => {
  it('escapa prefijos peligrosos =, +, -, @ anteponiendo apóstrofo simple', () => {
    expect(sanitizeForSheets('=HYPERLINK("http://evil")')).toBe(
      '\'=HYPERLINK("http://evil")',
    );
    expect(sanitizeForSheets('+54 9 2622 555-123')).toBe(
      '\'+54 9 2622 555-123',
    );
    expect(sanitizeForSheets('-2+3')).toBe('\'-2+3');
    expect(sanitizeForSheets('@SUM(A1:A5)')).toBe('\'@SUM(A1:A5)');
  });

  it('escapa prefijos peligrosos incluso cuando están precedidos por tabulaciones o saltos de línea', () => {
    expect(sanitizeForSheets('\t=IMPORTXML("http://x","/")')).toBe(
      '\'\t=IMPORTXML("http://x","/")',
    );
    expect(sanitizeForSheets('\n+cmd|calc')).toBe('\'\n+cmd|calc');
  });

  it('preserva texto normal, acentos, saltos de línea internos y emojis sin alterarlos', () => {
    const text = 'Hola, consulto por Tupungato.\n¿Hay lotes en El Peral? 🏔️';
    expect(sanitizeForSheets(text)).toBe(text);
    expect(sanitizeForSheets('')).toBe('');
  });

  it('normaliza CRLF y remueve bytes nulos', () => {
    expect(sanitizeForSheets('Línea 1\r\nLínea 2\0')).toBe('Línea 1\nLínea 2');
  });
});

describe('validateWorkerPayload y honeypot', () => {
  it('detecta honeypot solo cuando _hp contiene texto no vacío', () => {
    expect(isHoneypotTriggered({ _hp: '' })).toBe(false);
    expect(isHoneypotTriggered({ _hp: '   ' })).toBe(false);
    expect(isHoneypotTriggered({})).toBe(false);
    expect(isHoneypotTriggered({ _hp: 'bot-value' })).toBe(true);
  });

  it('acepta payload válido con versionAviso, localidad obligatoria y correo vacío', () => {
    const result = validateWorkerPayload({
      nombre: '  Juan Pérez  ',
      telefono: '+54 9 2622 123456',
      localidad: '  Tupungato  ',
      consulta: 'Quisiera información sobre Vista Alta El Peral.',
      consentimiento: true,
      versionAviso: 'v1.0-2026',
    });

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.cleaned.nombre).toBe('Juan Pérez');
      expect(result.cleaned.localidad).toBe('Tupungato');
      expect(result.cleaned.email).toBe('');
      expect(result.cleaned.versionAviso).toBe('v1.0-2026');
    }
  });

  it('rechaza payload sin versionAviso o sin consentimiento', () => {
    const result = validateWorkerPayload({
      nombre: 'Juan Pérez',
      telefono: '2622555123',
      localidad: 'Tupungato',
      consulta: 'Consulta válida de más de diez caracteres.',
      consentimiento: false,
      versionAviso: '',
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.fieldErrors.consentimiento).toBeDefined();
      expect(result.fieldErrors.versionAviso).toBeDefined();
    }
  });
});
