import { describe, expect, it } from 'vitest';
import { parseSourcePlan } from '../../features/lot-map/sourcePlan';
import villa from '../../features/lot-map/source-plans/vista-alta-i.json';

describe('plano fuente de Villa Bastías', () => {
  it('valida el plano fuente de 100 referencias sin alterar IDs, etiquetas ni geometrías', () => {
    const plan = parseSourcePlan(villa);
    expect(plan?.parcels).toHaveLength(100);
    expect(plan?.parcels).toEqual(villa.parcels);
    expect(plan?.linework).toEqual(villa.linework);
  });

  it('rechaza identificadores duplicados, geometría inválida y referencias fuera del plano', () => {
    const first = villa.parcels[0]!;
    const invalid = [
      { ...villa, parcels: [first, first] },
      { ...villa, parcels: [{ ...first, d: "M0 0 L10 10" }] },
      { ...villa, parcels: [{ ...first, labelPoint: { x: -10000, y: 0 } }] },
    ];
    invalid.forEach((value) => expect(parseSourcePlan(value)).toBeUndefined());
  });
});
