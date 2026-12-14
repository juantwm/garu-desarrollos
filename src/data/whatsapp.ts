import type { WhatsAppConfig } from '../types/site';

export const WHATSAPP_CONFIG: WhatsAppConfig = {
  phoneE164: '5492622000000',
  isPlaceholderNumber: true,
  templates: {
    availableLot:
      'Hola Ga/Ru Desarrollos, quisiera consultar información y disponibilidad sobre {{lote}} en {{proyecto}}.',
    unavailableLotAlternative:
      'Hola Ga/Ru Desarrollos, vi que {{lote}} en {{proyecto}} figura como no disponible. ¿Podrían informarme sobre otros lotes disponibles en este desarrollo?',
    footerGeneral:
      'Hola Ga/Ru Desarrollos, quisiera recibir información general sobre sus loteos en Tupungato.',
    formErrorFallback:
      'Hola Ga/Ru Desarrollos, tuve un inconveniente al enviar el formulario web y quisiera realizar una consulta comercial.',
  },
};
