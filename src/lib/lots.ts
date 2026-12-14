import type { LotParcel, LotStatus } from '../types/project';

/** Ordena parcelas de forma pura por orden numérico ascendente de identificación (RF-4.3) */
export function sortLotsAscending(
  lots: ReadonlyArray<LotParcel>,
): ReadonlyArray<LotParcel> {
  return [...lots].sort((a, b) => a.order - b.order);
}

/**
 * Selecciona la primera parcela DISPONIBLE en orden numérico ascendente.
 * Si el 100% está NO_DISPONIBLE, devuelve la primera parcela en orden ascendente (RF-4.3).
 */
export function getInitialSelectedLot(
  lots: ReadonlyArray<LotParcel>,
): LotParcel | undefined {
  const ordered = sortLotsAscending(lots);
  const firstAvailable = ordered.find((lot) => lot.status === 'DISPONIBLE');
  return firstAvailable ?? ordered[0];
}

export function areAllLotsUnavailable(
  lots: ReadonlyArray<LotParcel>,
): boolean {
  return lots.length > 0 && lots.every((lot) => lot.status === 'NO_DISPONIBLE');
}

export function getLotStatusLabel(
  status: LotStatus,
): 'Disponible' | 'No disponible' {
  return status === 'DISPONIBLE' ? 'Disponible' : 'No disponible';
}
