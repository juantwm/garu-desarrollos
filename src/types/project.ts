export type ProjectSlug = 'vista-alta-i' | 'vista-alta-el-peral';

/** Estados estrictamente binarios (regla inquebrantable de negocio) */
export type LotStatus = 'DISPONIBLE' | 'NO_DISPONIBLE';

/** Precio literal fijo: impide compilar importes numéricos por error */
export type FixedPriceLabel = 'A consultar';

export type MediaAssetStatus = 'ready' | 'pending';

export interface MediaPhoto {
  readonly id: string;
  readonly status: MediaAssetStatus;
  readonly alt: string;
  readonly src?: string;
  readonly placeholderLabel: string;
}

export interface ProjectVideo {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: MediaAssetStatus;
  readonly driveFileId?: string;
  readonly thumbnailSrc?: string;
  readonly placeholderLabel: string;
}

export type LotSvgGeometry =
  | { readonly kind: 'polygon'; readonly points: string }
  | { readonly kind: 'path'; readonly d: string };

export interface LotLabelPoint {
  readonly x: number;
  readonly y: number;
}

export interface LotParcel {
  readonly id: string;
  readonly order: number;
  readonly label: string;
  readonly surfaceLabel: string;
  readonly status: LotStatus;
  readonly price: FixedPriceLabel;
  readonly geometry: LotSvgGeometry;
  readonly labelPoint: LotLabelPoint;
}

export interface ProjectHighlight {
  readonly label: string;
  readonly value: string;
}

export interface ProjectMapConfig {
  readonly viewBox: string;
  readonly ariaLabel: string;
  readonly backgroundPhoto: MediaPhoto;
}

export interface ProjectClosingBand {
  readonly eyebrow: string;
  readonly title: string;
  readonly ctaLabel: 'Dejar una consulta';
}

export interface ProjectSummary {
  readonly id: ProjectSlug;
  readonly name: string;
  readonly location: string;
  readonly summary: string;
}

export interface ProjectData extends ProjectSummary {
  readonly eyebrow: string;
  readonly headline: string;
  readonly headlineEmphasis: string;
  readonly highlights: ReadonlyArray<ProjectHighlight>;
  readonly heroPhoto: MediaPhoto;
  readonly mapConfig: ProjectMapConfig;
  readonly lots: ReadonlyArray<LotParcel>;
  readonly galleryPhotos: ReadonlyArray<MediaPhoto>;
  readonly videos: ReadonlyArray<ProjectVideo>;
  readonly closingBand: ProjectClosingBand;
}
