import { getProjectBySlug } from './index';
import type { DevelopmentPhoto, DevelopmentService } from './developmentEditorial';

/** Solo recursos del desarrollo documentados previamente. No usar fotos entre proyectos. */
export const villaBastiasEditorial = {
  project: getProjectBySlug('vista-alta-i'),
  heroCopy: 'Un loteo residencial en el Valle de Uco. Explorá el lugar y conocé su trazado para empezar a imaginar tu próximo paso.',
  hero: {
    src: '/developments/villa-bastias-hero-960.webp',
    srcSet: [400, 640, 960, 1280, 1672]
      .map((width) => `/developments/villa-bastias-hero-${width}.webp ${width}w`)
      .join(', '),
    sizes: '100vw',
    alt: 'Vista aérea del terreno de Vista Alta Villa Bastías con la cordillera al fondo.',
    caption: 'Vista aérea del desarrollo · Villa Bastías',
    width: 1672,
    height: 941,
  } satisfies DevelopmentPhoto,
  presentationTitle: 'Un lugar para construir tu futuro.',
  presentationCopy: 'Vista Alta Villa Bastías es un desarrollo residencial ubicado en Tupungato, en el Valle de Uco, pensado para quienes buscan acceder a un terreno propio.',
  presentation: {
    src: '/developments/villa-bastias-aire.webp',
    alt: 'Vista cenital del predio: caminos de tierra rodean dos sectores alargados del terreno.',
    caption: 'El predio desde arriba',
    width: 920,
    height: 910,
  } satisfies DevelopmentPhoto,
  environmentTitle: 'El desarrollo en imágenes.',
  environmentCopy: 'Caminos de tierra, un horizonte abierto y la cordillera en el paisaje cotidiano de Villa Bastías. Una mirada al entorno real de los terrenos.',
  environment: {
    src: '/developments/villa-bastias-camino.webp',
    alt: 'Un camino de tierra curva hacia la izquierda en Villa Bastías, con la cordillera nevada al fondo.',
    caption: 'El camino y la cordillera · Vista real desde el predio',
    width: 928,
    height: 580,
  } satisfies DevelopmentPhoto,
  infrastructureCopy: 'Consultanos por el estado actual de las obras y los servicios.',
  infrastructure: {
    src: '/institutional/villa-bastias-cuneta.webp',
    alt: 'Fotografía de trabajos de cordón cuneta en Villa Bastías.',
    caption: 'Registro de obra · Villa Bastías',
    width: 748,
    height: 561,
  } satisfies DevelopmentPhoto,
  services: [
    { name: 'Agua', diagram: 'water' },
    { name: 'Electricidad', diagram: 'electricity' },
    { name: 'Cordón cuneta', diagram: 'curb' },
  ] satisfies readonly DevelopmentService[],
  locationSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Villa%20Bast%C3%ADas%2C%20Tupungato%2C%20Mendoza%2C%20Argentina',
} as const;
const galleryPhotos = [
  villaBastiasEditorial.presentation,
  villaBastiasEditorial.environment,
  villaBastiasEditorial.infrastructure,
] as const;

export const villaBastiasSections = {
  overview: {
    title: villaBastiasEditorial.presentationTitle,
    description: villaBastiasEditorial.presentationCopy,
    infrastructureTitle: 'Infraestructura prevista',
    infrastructureDescription: villaBastiasEditorial.infrastructureCopy,
    services: villaBastiasEditorial.services,
  },
  gallery: {
    title: villaBastiasEditorial.environmentTitle,
    description: villaBastiasEditorial.environmentCopy,
    photos: galleryPhotos,
  },
  location: {
    title: 'Villa Bastías, Tupungato.',
    description: 'En el Valle de Uco, Mendoza. El enlace muestra la localidad. Consultanos para coordinar una visita y confirmar el acceso exacto al desarrollo.',
    linkLabel: 'Ver localidad en Google Maps',
    linkUrl: villaBastiasEditorial.locationSearchUrl,
  },
} as const;