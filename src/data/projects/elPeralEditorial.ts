import { getProjectBySlug } from './index';
import type { DevelopmentPhoto, DevelopmentOverviewData, DevelopmentLocationData } from './developmentEditorial';

export const elPeralEditorial = {
  project: getProjectBySlug('vista-alta-el-peral'),
  titleLines: ['Vista Alta', 'El Peral'],
  heroCopy: 'Un desarrollo residencial en el entorno de El Peral, Tupungato. Explorá el trazado del loteo y elegí el lugar que te interesa conocer.',
  hero: {
    src: '/developments/el-peral-hero-960.webp',
    srcSet: [400,640,960,1280,1920].map(w=>'/developments/el-peral-hero-'+w+'.webp '+w+'w').join(', '),
    sizes: '100vw',
    alt: 'Vista panorámica del paisaje rural y los campos de El Peral, Tupungato.',
    caption: 'Entorno de El Peral',
    width: 1920,
    height: 1080,
  } satisfies DevelopmentPhoto,
  overview: {
    title: 'Un lugar para construir tu futuro.',
    description: 'Vista Alta El Peral es un desarrollo residencial ubicado en El Peral, Tupungato, en el Valle de Uco. Un entorno de paisaje abierto para proyectar tu lugar propio.',
    infrastructureTitle: 'Infraestructura prevista',
    infrastructureDescription: 'Consultanos por el estado actual de las obras y los servicios.',
    services: [
      {name:'Agua',diagram:'water'},
      {name:'Electricidad',diagram:'electricity'},
      {name:'Cordón cuneta',diagram:'curb'},
    ],
  } satisfies DevelopmentOverviewData,
  location: {
    title: 'El Peral, Tupungato.',
    description: 'En el Valle de Uco, Mendoza. El enlace muestra la localidad. Consultanos para coordinar una visita y confirmar el acceso exacto al desarrollo.',
    linkLabel: 'Ver localidad en Google Maps',
    linkUrl: 'https://www.google.com/maps/search/?api=1&query=El%20Peral%2C%20Tupungato%2C%20Mendoza%2C%20Argentina',
  } satisfies DevelopmentLocationData,
  metaDescription: 'Conocé Vista Alta El Peral, desarrollo residencial en Tupungato, Valle de Uco, Mendoza. Explorá el plano de parcelas y consultá con Ga/Ru Desarrollos.',
} as const;
