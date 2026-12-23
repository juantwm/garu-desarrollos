import type { ProjectSlug } from '../../types/project';

export interface SourcedParcel {
  readonly id: string;
  readonly label: string;
  readonly d: string;
  readonly labelPoint: { readonly x: number; readonly y: number };
}

export interface SourcePlan {
  readonly viewBox: string;
  readonly width: number;
  readonly height: number;
  readonly parcels: readonly SourcedParcel[];
  readonly linework: readonly { readonly d: string; readonly kind: 'boundary' | 'road' }[];
}

// This branch is a local preview only; neither file is needed by the production map.
const documents = import.meta.env.DEV
  ? import.meta.glob<unknown>('./source-plans/*.json', { eager: true, import: 'default' })
  : {};

export function isLocalPlanPreview(): boolean {
  return import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    window.location.port === '5178' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function isPath(value: unknown): value is string {
  return typeof value === 'string' &&
    value.length <= 24_000 &&
    /^[Mm][MmLlHhVvCcSsQqTtAaZz0-9Ee+.,\s-]+$/.test(value);
}

/** Validación pura del plano fuente, reutilizable por una ruta dedicada. */
export function parseSourcePlan(value: unknown): SourcePlan | undefined {
  const raw = asRecord(value);
  if (!raw || typeof raw.viewBox !== 'string' || !Array.isArray(raw.parcels) || !raw.parcels.length) {
    return undefined;
  }
  const dimensions = raw.viewBox.trim().split(/[\s,]+/).map(Number);
  const [minX, minY, width, height] = dimensions;
  if (dimensions.length !== 4 || minX === undefined || minY === undefined ||
      width === undefined || height === undefined ||
      !dimensions.every(Number.isFinite) || width <= 0 || height <= 0) return undefined;

  const parcels: SourcedParcel[] = [];
  const ids = new Set<string>();
  const labels = new Set<string>();
  for (const value of raw.parcels as unknown[]) {
    const parcel = asRecord(value);
    const point = asRecord(parcel?.labelPoint);
    if (!parcel || !point || typeof parcel.id !== 'string' ||
        !/^[a-z0-9_-]{1,80}$/i.test(parcel.id) || ids.has(parcel.id) ||
        typeof parcel.label !== 'string' || !parcel.label.trim() ||
        labels.has(parcel.label.trim()) || !isPath(parcel.d) || !/[Zz]\s*$/.test(parcel.d) ||
        typeof point.x !== 'number' || typeof point.y !== 'number' ||
        !Number.isFinite(point.x) || !Number.isFinite(point.y) ||
        point.x < minX || point.x > minX + width || point.y < minY || point.y > minY + height) {
      return undefined;
    }
    ids.add(parcel.id);
    labels.add(parcel.label.trim());
    parcels.push({ id: parcel.id, label: parcel.label.trim(), d: parcel.d, labelPoint: { x: point.x, y: point.y } });
  }

  const linework: SourcePlan['linework'][number][] = [];
  if (Array.isArray(raw.linework)) {
    for (const value of raw.linework as unknown[]) {
      const line = asRecord(value);
      if (line && isPath(line.d) && (line.kind === 'road' || line.kind === 'boundary')) {
        linework.push({ d: line.d, kind: line.kind });
      }
    }
  }

  return { viewBox: dimensions.join(' '), width, height, parcels, linework };
}

/** Conserva el comportamiento original: solo devuelve planos en el preview local. */
export function getLocalSourcePlan(projectId: ProjectSlug): SourcePlan | undefined {
  if (!isLocalPlanPreview()) return undefined;
  return parseSourcePlan(documents[`./source-plans/${projectId}.json`]);
}
