import { describe, expect, it } from 'vitest';
import { parseSourcePlan } from '../../features/lot-map/sourcePlan';
import { formatDocumentedNumber, parseParcelDimensionCatalog, placeDimensionLabels, polygonVertices } from '../../features/lot-map/parcelDimensions';
import sourcePlan from '../../features/lot-map/source-plans/vista-alta-i.json';
import sourceData from '../../data/projects/dimensions/vista-alta-i.json';

const plan = parseSourcePlan(sourcePlan)!;
const catalog = parseParcelDimensionCatalog(sourceData, plan)!;

describe('Cotas documentadas del anteproyecto', () => {
  it('valida 100 referencias, todas las superficies y 392 cotas, 20 no asociables', () => {
    expect(catalog.source.status).toBe('anteproyecto');
    expect(Object.keys(catalog.parcels)).toHaveLength(100);
    expect(Object.values(catalog.parcels).filter(p => !!p.surfaceM2)).toHaveLength(100);
    const sides = Object.values(catalog.parcels).flatMap(p => p.sides);
    expect(sides).toHaveLength(412);
    expect(sides.filter(Boolean)).toHaveLength(392);
    expect(Object.values(catalog.parcels).every(p => !p.availability)).toBe(true);
  });
  it('mantiene los polígonos irregulares y las cotas no asociables', () => {
    expect(catalog.parcels['villa-a-17']?.sides).toEqual(['2.33','8.84','24.45','11.16','24.49']);
    expect(catalog.parcels['villa-b-05']?.sides[1]).toBeNull();
    expect(catalog.parcels['villa-c-06']?.sides).toEqual(['27.82',null,null,'17.99','27.46','6.66']);
    expect(catalog.parcels['villa-d-07']?.sides).toEqual([null,'12.37','21.01',null,null,null]);
    expect(catalog.parcels['villa-e-01']?.sides[1]).toBe('10.39');
    expect(catalog.parcels['villa-d-01']?.sides[3]).toBe('10.56');
    expect(catalog.parcels['villa-d-02']?.sides[3]).toBe('13.16');
    expect(catalog.parcels['villa-d-22']?.sides[1]).toBe('11.99');
  });
  it('rechaza valores no válidos o número de aristas incongruente sin inventar datos', () => {
    const parsed = parseParcelDimensionCatalog({ source: sourceData.source, parcels: {
      'villa-a-01': { surfaceM2: '??', sides: ['1.00','2.00','3.00'] },
      'villa-a-02': { surfaceM2: '17.32', sides: ['1.00', '??', '3.00', '-4.00'] },
    } }, plan)!;
    expect(parsed.parcels['villa-a-01']?.surfaceM2).toBeNull();
    expect(parsed.parcels['villa-a-01']?.sides).toEqual([null,null,null,null]);
    expect(parsed.parcels['villa-a-02']?.sides).toEqual(['1.00',null,'3.00',null]);
    expect(formatDocumentedNumber('1739.90')).toBe('1.739,90');
  });
  it.each([.23,.29,.85,1.2,3.4])('ubica todas las cotas verificadas con escala visual %s', (fit) => {
    for (const parcel of plan.parcels) {
      const data = catalog.parcels[parcel.id]!;
      const labels = placeDimensionLabels(parcel.d, data.sides, plan.viewBox, fit, parcel.labelPoint, plan.parcels.filter(p => p.id !== parcel.id).map(p => p.labelPoint));
      expect(data.sides.length).toBe(polygonVertices(parcel.d).length);
      expect(labels.length, parcel.id).toBe(data.sides.filter(Boolean).length);
      expect(labels.every(label => Math.abs(label.angle) <= 90)).toBe(true);
      expect(labels.every(label => !!data.sides[label.side] && label.text.endsWith(' m'))).toBe(true);
    }
  });
});