const FORMULA_PREFIX_REGEX = /^[\t\r\n ]*[=+\-@]/;

/**
 * Neutraliza prefijos interpretables como fórmulas en Google Sheets / Excel (RF-9.2),
 * preservando acentos, saltos de línea internos y emojis.
 */
export function sanitizeForSheets(value: string): string {
  const normalized = value.replace(/\r\n/g, '\n').replace(/\0/g, '');
  if (normalized.length === 0) {
    return '';
  }

  if (FORMULA_PREFIX_REGEX.test(normalized)) {
    return `'${normalized}`;
  }

  return normalized;
}
