import { describe, expect, it } from 'vitest';
import {
  areAllLotsUnavailable,
  getInitialSelectedLot,
  getLotStatusLabel,
  sortLotsAscending,
} from '../../lib/lots';
import type { LotParcel } from '../../types/project';

function createLot(
  id: string,
  order: number,
  status: LotParcel['status'],
): LotParcel {
  return {
    id,
    order,
    label: `Lote ${String(order).padStart(2, '0')}`,
    surfaceLabel: '400 m²',
    status,
    price: 'A consultar',
    geometry: { kind: 'polygon', points: '0,0 10,0 10,10 0,10' },
    labelPoint: { x: 5, y: 5 },
  };
}

describe('lots utilities', () => {
  it('ordena parcelas numéricamente en orden ascendente sin mutar el arreglo original', () => {
    const input = [
      createLot('L-10', 10, 'DISPONIBLE'),
      createLot('L-2', 2, 'NO_DISPONIBLE'),
      createLot('L-1', 1, 'DISPONIBLE'),
    ];

    const sorted = sortLotsAscending(input);

    expect(sorted.map((lot) => lot.order)).toEqual([1, 2, 10]);
    expect(input.map((lot) => lot.order)).toEqual([10, 2, 1]);
  });

  it('preselecciona la primera parcela DISPONIBLE en orden numérico ascendente (RF-4.3)', () => {
    const input = [
      createLot('L-10', 10, 'DISPONIBLE'),
      createLot('L-1', 1, 'NO_DISPONIBLE'),
      createLot('L-3', 3, 'DISPONIBLE'),
      createLot('L-2', 2, 'NO_DISPONIBLE'),
    ];

    const selected = getInitialSelectedLot(input);

    expect(selected?.id).toBe('L-3');
    expect(selected?.status).toBe('DISPONIBLE');
  });

  it('preselecciona la primera parcela ascendente cuando el 100% está NO_DISPONIBLE (RF-4.3)', () => {
    const input = [
      createLot('L-5', 5, 'NO_DISPONIBLE'),
      createLot('L-2', 2, 'NO_DISPONIBLE'),
      createLot('L-8', 8, 'NO_DISPONIBLE'),
    ];

    const selected = getInitialSelectedLot(input);

    expect(selected?.id).toBe('L-2');
    expect(areAllLotsUnavailable(input)).toBe(true);
  });

  it('retorna undefined para un listado vacío y false en areAllLotsUnavailable', () => {
    expect(getInitialSelectedLot([])).toBeUndefined();
    expect(areAllLotsUnavailable([])).toBe(false);
  });

  it('traduce los estados binarios a etiquetas de interfaz exactas', () => {
    expect(getLotStatusLabel('DISPONIBLE')).toBe('Disponible');
    expect(getLotStatusLabel('NO_DISPONIBLE')).toBe('No disponible');
  });
});
