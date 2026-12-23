/** Recursos y contenidos comprobados, sin acoplar las secciones a un loteo. */
export interface DevelopmentPhoto {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly width: number;
  readonly height: number;
  readonly srcSet?: string;
  readonly sizes?: string;
}

export type DevelopmentServiceDiagram = 'water' | 'electricity' | 'curb';

export interface DevelopmentService {
  readonly name: string;
  readonly diagram: DevelopmentServiceDiagram;
}

export interface DevelopmentOverviewData {
  readonly title: string;
  readonly description: string;
  readonly infrastructureTitle: string;
  readonly infrastructureDescription: string;
  readonly services: readonly DevelopmentService[];
}

export interface DevelopmentGalleryData {
  readonly title: string;
  readonly description: string;
  readonly photos: readonly DevelopmentPhoto[];
}

export interface DevelopmentLocationData {
  readonly title: string;
  readonly description: string;
  readonly linkLabel: string;
  readonly linkUrl: string;
}