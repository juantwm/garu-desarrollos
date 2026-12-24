import { describe, expect, it } from 'vitest';
import { parseSourcePlan, type SourcedParcel } from '../../features/lot-map/sourcePlan';
import { formatDocumentedNumber, parseParcelDimensionCatalog, placeDimensionLabels, polygonVertices } from '../../features/lot-map/parcelDimensions';
import sourcePlan from '../../features/lot-map/source-plans/vista-alta-i.json';
import sourceData from '../../data/projects/dimensions/vista-alta-i.json';
import elPeralSourcePlan from '../../features/lot-map/source-plans/vista-alta-el-peral.json';
import elPeralSourceData from '../../data/projects/dimensions/vista-alta-el-peral.json';

const plan = parseSourcePlan(sourcePlan)!;
const catalog = parseParcelDimensionCatalog(sourceData, plan)!;
const elPeralPlan = parseSourcePlan(elPeralSourcePlan)!;
const elPeralCatalog = parseParcelDimensionCatalog(elPeralSourceData, elPeralPlan)!;

function normalizeForArchitecturalDrawing(parcel: SourcedParcel) {
  const vertices = polygonVertices(parcel.d);
  const xs = vertices.map((p) => p.x);
  const ys = vertices.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(228 / Math.max(1, maxX - minX), 150 / Math.max(1, maxY - minY));
  const tx = 170 - (minX + maxX) * scale / 2;
  const ty = 110 - (minY + maxY) * scale / 2;
  const points = vertices.map((p) => ({ x: p.x * scale + tx, y: p.y * scale + ty }));
  const normalized =
    'M ' + points[0]!.x.toFixed(4) + ',' + points[0]!.y.toFixed(4) +
    ' L ' + points.slice(1).map((p) => p.x.toFixed(4) + ',' + p.y.toFixed(4)).join(' ') + ' Z';
  const marker = { x: parcel.labelPoint.x * scale + tx, y: parcel.labelPoint.y * scale + ty };
  return { normalized, marker, points };
}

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

  it('asigna 12.40 en la arista 1 de peral-b-03 y ubica la etiqueta 12,40 m en la cara derecha dentro del viewBox', () => {
    const parcel = elPeralPlan.parcels.find((p) => p.id === 'peral-b-03')!;
    const data = elPeralCatalog.parcels['peral-b-03']!;

    expect(parcel).toBeDefined();
    expect(polygonVertices(parcel.d)).toHaveLength(5);
    expect(data.sides).toEqual([null, '12.40', null, null, null]);

    const { normalized, marker } = normalizeForArchitecturalDrawing(parcel);
    const labels = placeDimensionLabels(normalized, data.sides, '0 0 340 220', 0.92, marker);

    expect(labels).toHaveLength(1);
    const [label] = labels;
    expect(label!.side).toBe(1);
    expect(label!.text).toBe('12,40 m');
    expect(Math.abs(label!.angle)).toBeLessThanOrEqual(90);
    // Posicionada por fuera de la cara derecha (este) y lejos del código B-3
    expect(label!.x).toBeGreaterThan(label!.edgeX);
    expect(label!.x).toBeGreaterThan(marker.x);
    expect(Math.hypot(label!.x - marker.x, label!.y - marker.y)).toBeGreaterThan(40);
    // Dentro del viewBox="0 0 340 220" con margen para el texto
    expect(label!.x).toBeGreaterThan(15);
    expect(label!.x).toBeLessThan(325);
    expect(label!.y).toBeGreaterThan(15);
    expect(label!.y).toBeLessThan(205);
  });

  it('alinea 1-a-1 las 198 parcelas de ambos proyectos y ubica todas sus cotas en ParcelArchitecturalDrawing', () => {
    const datasets = [
      { name: 'vista-alta-i', plan: plan, raw: sourceData.parcels, catalog, expectedCount: 100 },
      { name: 'vista-alta-el-peral', plan: elPeralPlan, raw: elPeralSourceData.parcels, catalog: elPeralCatalog, expectedCount: 98 },
    ] as const;

    for (const ds of datasets) {
      expect(ds.plan.parcels, ds.name).toHaveLength(ds.expectedCount);
      expect(Object.keys(ds.raw).sort(), ds.name).toEqual(ds.plan.parcels.map((p) => p.id).sort());
      for (const parcel of ds.plan.parcels) {
        const data = ds.catalog.parcels[parcel.id]!;
        const { normalized, marker } = normalizeForArchitecturalDrawing(parcel);
        const labels = placeDimensionLabels(normalized, data.sides, '0 0 340 220', 0.92, marker);
        expect(labels, `${ds.name}:${parcel.id}`).toHaveLength(data.sides.filter(Boolean).length);
        for (const label of labels) {
          expect(label.x, `${ds.name}:${parcel.id}:${label.side}`).toBeGreaterThanOrEqual(0);
          expect(label.x, `${ds.name}:${parcel.id}:${label.side}`).toBeLessThanOrEqual(340);
          expect(label.y, `${ds.name}:${parcel.id}:${label.side}`).toBeGreaterThanOrEqual(0);
          expect(label.y, `${ds.name}:${parcel.id}:${label.side}`).toBeLessThanOrEqual(220);
        }
      }
    }
  });
});