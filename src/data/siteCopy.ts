import type { SiteCopyData } from '../types/site';

export const SITE_COPY: SiteCopyData = {
  brandName: 'Ga/Ru Desarrollos S.A.S.',
  monogram: 'g/r',
  locationShort: 'Tupungato, Valle de Uco, Mendoza',
  homeHero: {
    eyebrow: 'TUPUNGATO · VALLE DE UCO, MENDOZA',
    titlePrefix: 'Tu próximo lugar,',
    titleEmphasis: 'frente a la cordillera.',
    titleSuffix: '',
    subtitle:
      'Descubrí nuestros loteos residenciales en Tupungato. Conocé su ubicación, características y disponibilidad para dar el próximo paso.',
    primaryCta: 'Conocer los desarrollos',
    secondaryCta: 'Dejar una consulta',
    video: {
      landscape: {
        src: '/hero/ubicaciones.mp4',
        poster: '/hero/ubicaciones-poster-1440.webp',
      },
      portrait: {
        src: '/hero/tupungato-vertical.mp4',
        poster: '/hero/tupungato-vertical-poster-640.webp',
      },
      pauseLabel: 'Pausar video de portada',
      playLabel: 'Reproducir video de portada',
    },
  },
  institutional: {
    eyebrow: 'Nuestra desarrolladora',
    title: 'Planificación sobria, cercanía real y compromiso con el entorno',
    history: {
      title: 'Historia',
      body: 'Ga/Ru Desarrollos S.A.S. nace en Tupungato con la convicción de impulsar proyectos residenciales ordenados, integrados al paisaje del Valle de Uco y respaldados por un trato directo con cada familia e inversor.',
    },
    mission: {
      title: 'Misión',
      body: 'Desarrollar loteos residenciales claros en su trazado y en su información comercial, acercando oportunidades concretas en Villa Bastías y El Peral con asesoramiento cercano y transparente.',
    },
    vision: {
      title: 'Visión',
      body: 'Consolidarnos como una desarrolladora de referencia en el Valle de Uco, reconocida por la calidad urbanística de sus proyectos, el respeto por el entorno natural y la confianza construida a largo plazo.',
    },
  },
  notFound: {
    eyebrow: 'Error 404',
    title: 'No encontramos la página que buscás',
    description:
      'La dirección ingresada puede haber cambiado o no corresponder a una sección disponible del sitio de Ga/Ru Desarrollos.',
    backCta: 'Volver a Inicio',
  },
};
