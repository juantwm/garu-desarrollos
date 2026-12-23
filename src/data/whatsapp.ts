import type { WhatsAppConfig } from '../types/site';

export const WHATSAPP_CONFIG: WhatsAppConfig = {
  phoneE164: '5492622699693',
  isPlaceholderNumber: false,
  templates: {
    availableLot:
      'Hola, te hablo desde la página de Ga/Ru Desarrollos. Quisiera consultar información y disponibilidad sobre {{lote}} en {{proyecto}}.',
    unavailableLotAlternative:
      'Hola, te hablo desde la página de Ga/Ru Desarrollos. Vi que {{lote}} en {{proyecto}} figura como no disponible. ¿Podrían informarme sobre otros lotes disponibles en este desarrollo?',
    footerGeneral:
      'Hola, te hablo desde la página de Ga/Ru Desarrollos. Quisiera recibir información general sobre sus loteos en Tupungato.',
    formErrorFallback:
      'Hola, te hablo desde la página de Ga/Ru Desarrollos. Tuve un inconveniente al enviar el formulario web y quisiera realizar una consulta comercial.',
  },
};
