import type { SiteCopyData } from '../types/site';

export const SITE_COPY: SiteCopyData = {
  brandName: 'Ga/Ru Desarrollos S.A.S.',
  monogram: 'g/r',
  locationShort: 'Tupungato, Valle de Uco, Mendoza',
  homeHero: {
    eyebrow: 'Tupungato · Valle de Uco, Mendoza',
    titlePrefix: 'Desarrollos residenciales con mirada',
    titleEmphasis: 'territorial',
    titleSuffix: 'frente a la cordillera',
    subtitle:
      'En Ga/Ru Desarrollos planificamos loteos residenciales pensados para perdurar, respetando el paisaje abierto de Tupungato y acompañando cada etapa con transparencia.',
    primaryCta: 'Conocer los desarrollos',
    secondaryCta: 'Dejar una consulta',
    heroPhoto: {
      id: 'home-hero-photo',
      status: 'pending',
      alt: 'Paisaje del Valle de Uco y desarrollos de Ga/Ru en Tupungato, Mendoza',
      placeholderLabel:
        'Fotografía principal de portada (Valle de Uco / Tupungato) pendiente de entrega del cliente',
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
  process: {
    eyebrow: 'Cómo avanzamos',
    title: 'Un proceso claro, de principio a fin',
    steps: [
      {
        number: '01',
        title: 'Explorá el plano interactivo',
        description:
          'Recorré las parcelas de Vista Alta I y Vista Alta El Peral para conocer su ubicación, superficie orientativa y disponibilidad actualizada.',
      },
      {
        number: '02',
        title: 'Consultá de forma directa',
        description:
          'Escribinos por WhatsApp desde el lote de tu interés o dejá tu consulta en el formulario para recibir asesoramiento personalizado.',
      },
      {
        number: '03',
        title: 'Coordiná una visita al predio',
        description:
          'Recorré el terreno en Tupungato junto a nuestro equipo para evaluar orientaciones, vistas a la cordillera y el entorno del loteo.',
      },
      {
        number: '04',
        title: 'Acompañamiento comercial',
        description:
          'Te acompañamos con documentación clara y atención directa durante toda la instancia de reserva y adquisición.',
      },
    ],
  },
  notFound: {
    eyebrow: 'Error 404',
    title: 'No encontramos la página que buscás',
    description:
      'La dirección ingresada puede haber cambiado o no corresponder a una sección disponible del sitio de Ga/Ru Desarrollos.',
    backCta: 'Volver a Inicio',
  },
};
