import vistaAltaIRaw from './vista-alta-i.json';
import vistaAltaElPeralRaw from './vista-alta-el-peral.json';
import type {
  FixedPriceLabel,
  LotParcel,
  LotStatus,
  LotSvgGeometry,
  MediaAssetStatus,
  MediaPhoto,
  ProjectData,
  ProjectSlug,
  ProjectVideo,
} from '../../types/project';

interface RawPhoto {
  id: string;
  status: string;
  alt: string;
  src?: string;
  placeholderLabel: string;
}

interface RawVideo {
  id: string;
  title: string;
  description: string;
  status: string;
  driveFileId?: string;
  thumbnailSrc?: string;
  placeholderLabel: string;
}

interface RawLot {
  id: string;
  order: number;
  label: string;
  surfaceLabel: string;
  status: string;
  price: string;
  geometry: { kind: string; points?: string; d?: string };
  labelPoint: { x: number; y: number };
}

interface RawProject {
  id: string;
  name: string;
  location: string;
  eyebrow: string;
  headline: string;
  headlineEmphasis: string;
  summary: string;
  highlights: Array<{ label: string; value: string }>;
  heroPhoto: RawPhoto;
  mapConfig: {
    viewBox: string;
    ariaLabel: string;
    backgroundPhoto: RawPhoto;
  };
  lots: RawLot[];
  galleryPhotos: RawPhoto[];
  videos: RawVideo[];
  closingBand: {
    eyebrow: string;
    title: string;
    ctaLabel: string;
  };
}

function parseProjectSlug(value: string): ProjectSlug {
  if (value === 'vista-alta-i' || value === 'vista-alta-el-peral') {
    return value;
  }
  throw new Error(`Identificador de proyecto inválido: ${value}`);
}

function parseMediaStatus(value: string): MediaAssetStatus {
  if (value === 'ready' || value === 'pending') {
    return value;
  }
  throw new Error(`Estado de activo multimedia inválido: ${value}`);
}

function parseLotStatus(value: string): LotStatus {
  if (value === 'DISPONIBLE' || value === 'NO_DISPONIBLE') {
    return value;
  }
  throw new Error(`Estado de lote inválido (solo binario permitido): ${value}`);
}

function parseFixedPrice(value: string): FixedPriceLabel {
  if (value === 'A consultar') {
    return value;
  }
  throw new Error(`Precio inválido (debe ser literalmente "A consultar"): ${value}`);
}

function parsePhoto(raw: RawPhoto): MediaPhoto {
  return {
    id: raw.id,
    status: parseMediaStatus(raw.status),
    alt: raw.alt,
    ...(raw.src !== undefined ? { src: raw.src } : {}),
    placeholderLabel: raw.placeholderLabel,
  };
}

function parseVideo(raw: RawVideo): ProjectVideo {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    status: parseMediaStatus(raw.status),
    ...(raw.driveFileId !== undefined ? { driveFileId: raw.driveFileId } : {}),
    ...(raw.thumbnailSrc !== undefined ? { thumbnailSrc: raw.thumbnailSrc } : {}),
    placeholderLabel: raw.placeholderLabel,
  };
}

function parseGeometry(raw: RawLot['geometry']): LotSvgGeometry {
  if (raw.kind === 'polygon' && typeof raw.points === 'string') {
    return { kind: 'polygon', points: raw.points };
  }
  if (raw.kind === 'path' && typeof raw.d === 'string') {
    return { kind: 'path', d: raw.d };
  }
  throw new Error(`Geometría SVG inválida: ${raw.kind}`);
}

function parseLot(raw: RawLot): LotParcel {
  return {
    id: raw.id,
    order: raw.order,
    label: raw.label,
    surfaceLabel: raw.surfaceLabel,
    status: parseLotStatus(raw.status),
    price: parseFixedPrice(raw.price),
    geometry: parseGeometry(raw.geometry),
    labelPoint: { x: raw.labelPoint.x, y: raw.labelPoint.y },
  };
}

const useLocalProjectNames = import.meta.env.DEV && typeof window !== 'undefined' &&
  window.location.port === '5178' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

function parseProject(raw: RawProject): ProjectData {
  if (raw.closingBand.ctaLabel !== 'Dejar una consulta') {
    throw new Error(`CTA de banda de cierre inválido: ${raw.closingBand.ctaLabel}`);
  }

  const parsedLots = raw.lots.map(parseLot);
  const seenIds = new Set<string>();
  const seenOrders = new Set<number>();

  for (const lot of parsedLots) {
    if (seenIds.has(lot.id)) {
      throw new Error(`ID de lote duplicado en ${raw.id}: ${lot.id}`);
    }
    if (seenOrders.has(lot.order)) {
      throw new Error(`Orden de lote duplicado en ${raw.id}: ${lot.order}`);
    }
    seenIds.add(lot.id);
    seenOrders.add(lot.order);
  }

  return {
    id: parseProjectSlug(raw.id),
    name: raw.name,
    location: raw.location,
    eyebrow: raw.eyebrow,
    headline: raw.headline,
    headlineEmphasis: raw.headlineEmphasis,
    summary: raw.summary,
    highlights: raw.highlights,
    heroPhoto: parsePhoto(raw.heroPhoto),
    mapConfig: {
      viewBox: raw.mapConfig.viewBox,
      ariaLabel: useLocalProjectNames && raw.id === 'vista-alta-i' ? 'Plano interactivo de parcelas de Vista Alta Villa Bastías' : raw.mapConfig.ariaLabel,
      backgroundPhoto: parsePhoto(raw.mapConfig.backgroundPhoto),
    },
    lots: parsedLots,
    galleryPhotos: raw.galleryPhotos.map(parsePhoto),
    videos: raw.videos.map(parseVideo),
    closingBand: {
      eyebrow: raw.closingBand.eyebrow,
      title: useLocalProjectNames && raw.id === 'vista-alta-i' ? '¿Querés recibir más información sobre Vista Alta Villa Bastías?' : raw.closingBand.title,
      ctaLabel: 'Dejar una consulta',
    },
  };
}

export const VISTA_ALTA_I: ProjectData = parseProject(vistaAltaIRaw);
export const VISTA_ALTA_EL_PERAL: ProjectData = parseProject(vistaAltaElPeralRaw);

export const PROJECTS_LIST: ReadonlyArray<ProjectData> = [
  VISTA_ALTA_I,
  VISTA_ALTA_EL_PERAL,
];

export const PROJECTS_BY_SLUG: Readonly<Record<ProjectSlug, ProjectData>> = {
  'vista-alta-i': VISTA_ALTA_I,
  'vista-alta-el-peral': VISTA_ALTA_EL_PERAL,
};

export function getProjectBySlug(slug: ProjectSlug): ProjectData {
  return PROJECTS_BY_SLUG[slug];
}
