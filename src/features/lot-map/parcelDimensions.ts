import type { SourcePlan } from './sourcePlan';

type Point = { readonly x: number; readonly y: number };
export interface DocumentedParcelDimensions {
  readonly surfaceM2: string | null;
  /** Metros impresos, en el orden de aristas del path, incluida la arista de cierre. */
  readonly sides: readonly (string | null)[];
  readonly notes: readonly string[];
  readonly availability?: 'DISPONIBLE' | 'NO DISPONIBLE';
}
export interface ParcelDimensionCatalog {
  readonly source: { readonly title: string; readonly date: string; readonly status: 'anteproyecto' | 'validado' };
  readonly parcels: Readonly<Record<string, DocumentedParcelDimensions>>;
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

/** Solo paths poligonales cerrados. Coordenadas para colocar textos, jamás para medir metros. */
export function polygonVertices(path: string): readonly Point[] {
  const match = /^M\s*([\d.,\s-]+)\s+L\s*([\d.,\s-]+)\s*Z$/i.exec(path.trim());
  if (!match) return [];
  const numbers = (match[1] + ' ' + match[2]).trim().split(/[\s,]+/).map(Number);
  if (numbers.length < 6 || numbers.length % 2 || numbers.some((n) => !Number.isFinite(n))) return [];
  return Array.from({ length: numbers.length / 2 }, (_, i) => ({
    x: numbers[i * 2]!, y: numbers[i * 2 + 1]!,
  }));
}
function documentedNumber(value: unknown): string | null {
  return typeof value === 'string' && /^\d+(?:\.\d{1,3})?$/.test(value) && Number(value) > 0
    ? value : null;
}

/** Una discrepancia de aristas nunca traslada la cota a otra parcela. */
export function parseParcelDimensionCatalog(raw: unknown, plan: SourcePlan): ParcelDimensionCatalog | undefined {
  const value = record(raw);
  const source = record(value?.source);
  const rows = record(value?.parcels);
  if (!source || !rows || typeof source.title !== 'string' || typeof source.date !== 'string' ||
      (source.status !== 'anteproyecto' && source.status !== 'validado')) return undefined;
  const parcels: Record<string, DocumentedParcelDimensions> = {};
  for (const parcel of plan.parcels) {
    const entry = record(rows[parcel.id]);
    const edges = polygonVertices(parcel.d).length;
    const measured = Array.isArray(entry?.sides) && entry.sides.length === edges ? entry.sides : [];
    parcels[parcel.id] = {
      surfaceM2: documentedNumber(entry?.surfaceM2),
      sides: Array.from({ length: edges }, (_, i) => documentedNumber(measured[i])),
      notes: Array.isArray(entry?.notes) ? entry.notes.filter((n): n is string => typeof n === 'string') : [],
      availability: entry?.availability === 'DISPONIBLE' || entry?.availability === 'NO DISPONIBLE'
        ? entry.availability : undefined,
    };
  }
  return { source: { title: source.title, date: source.date, status: source.status }, parcels };
}
export function formatDocumentedNumber(value: string): string {
  const [whole = '', decimal = ''] = value.split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (decimal ? ',' + decimal : '');
}

interface Box { left: number; right: number; top: number; bottom: number }
interface DimensionLabel {
  readonly side: number;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly edgeX: number;
  readonly edgeY: number;
  readonly angle: number;
  readonly fontSize: number;
}
function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** Calcula únicamente posiciones y tamaños visuales; todo texto proviene del catálogo. */
export function placeDimensionLabels(
  path: string,
  sides: readonly (string | null)[],
  viewBox: string,
  pixelsPerUnit: number,
  marker: Point,
  otherMarkers: readonly Point[] = [],
): readonly DimensionLabel[] {
  const points = polygonVertices(path);
  if (points.length !== sides.length || points.length < 3) return [];
  const [minX = 0, minY = 0, width = 0, height = 0] = viewBox.split(' ').map(Number);
  if (width <= 0 || height <= 0) return [];
  const unit = 1 / Math.max(pixelsPerUnit, 0.001);
  const fontSize = 11 * unit;
  const markerHalf = Math.max(8 * unit, 7);
  const boxes: Box[] = [{ left: marker.x - markerHalf, right: marker.x + markerHalf, top: marker.y - markerHalf, bottom: marker.y + markerHalf }];
  const otherHalf = Math.min(width / 65, height / 40) * .65 + 1.5 * unit;
  for (const point of otherMarkers) {
    boxes.push({ left: point.x - otherHalf, right: point.x + otherHalf, top: point.y - otherHalf, bottom: point.y + otherHalf });
  }
  const twiceArea = points.reduce((sum, a, i) => {
    const b = points[(i + 1) % points.length]!;
    return sum + a.x * b.y - a.y * b.x;
  }, 0);
  const direction = twiceArea >= 0 ? 1 : -1;
  const results: DimensionLabel[] = [];
  for (let i = 0; i < points.length; i++) {
    const value = sides[i];
    if (!value) continue;
    const a = points[i]!, b = points[(i + 1) % points.length]!;
    const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    if (!length) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const ux = dx / length, uy = dy / length;
    const nx = direction * uy, ny = -direction * ux;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    if (angle > 90) angle -= 180;
    if (angle < -90) angle += 180;
    const text = formatDocumentedNumber(value) + ' m';
    const radians = angle * Math.PI / 180;
    const hw = (text.length * 3.5 + 3) * unit, hh = 8 * unit;
    const halfX = Math.abs(Math.cos(radians)) * hw + Math.abs(Math.sin(radians)) * hh;
    const halfY = Math.abs(Math.sin(radians)) * hw + Math.abs(Math.cos(radians)) * hh;
    let chosen: { x: number; y: number; box: Box } | undefined;
    // La cota puede separarse del lado en mapas pequeños manteniendo su orientación.
    const candidates = [11, 20, 30, 42, 56, 70, 86, 100, -11, -20, -30, -42, -56, -70, -86, -100]
      .flatMap((distance) => [0, -14, 14, -28, 28, -42, 42, -56, 56, -70, 70, -84, 84, -110, 110, -140, 140]
        .map((tangent) => ({ distance, tangent, cost: distance * distance + tangent * tangent + (distance < 0 ? 400 : 0) })))
      .sort((a, b) => a.cost - b.cost);
    for (const { distance, tangent } of candidates) {
      const x = Math.max(minX + halfX, Math.min(minX + width - halfX, mx + (nx * distance + ux * tangent) * unit));
      const y = Math.max(minY + halfY, Math.min(minY + height - halfY, my + (ny * distance + uy * tangent) * unit));
      const box = { left: x - halfX, right: x + halfX, top: y - halfY, bottom: y + halfY };
      if (!boxes.some((previous) => overlaps(previous, box))) { chosen = { x, y, box }; break; }
    }
    if (!chosen) {
      // Cerca de los bordes, buscar un sitio libre por radios. Mantener siempre
      // el ángulo de la arista y la línea que conecta con su punto medio.
      for (let radius = 14; radius <= 180 && !chosen; radius += 9) {
        for (let step = 0; step < 24; step++) {
          const bearing = step * Math.PI / 12;
          const x = Math.max(minX + halfX, Math.min(minX + width - halfX, mx + Math.cos(bearing) * radius * unit));
          const y = Math.max(minY + halfY, Math.min(minY + height - halfY, my + Math.sin(bearing) * radius * unit));
          const box = { left: x - halfX, right: x + halfX, top: y - halfY, bottom: y + halfY };
          if (!boxes.some((previous) => overlaps(previous, box))) { chosen = { x, y, box }; break; }
        }
      }
    }
    if (!chosen) continue; // La ficha conserva todas las cotas incluso si no caben en pantalla.
    boxes.push(chosen.box);
    results.push({ side: i, text, x: chosen.x, y: chosen.y, edgeX: mx, edgeY: my, angle, fontSize });
  }
  return results;
}