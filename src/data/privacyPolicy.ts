import type { PrivacyPolicyData } from '../types/site';

export const PRIVACY_POLICY: PrivacyPolicyData = {
  version: 'v1.0-2026',
  isFinalLegalText: false,
  shortSummary:
    'Autorizo a Ga/Ru Desarrollos S.A.S. a registrar y utilizar los datos ingresados únicamente para responder y dar seguimiento a esta consulta, conforme a la Ley 25.326.',
  linkLabel: 'Leer aviso de privacidad completo (Ley 25.326)',
  modalTitle: 'Aviso de privacidad y protección de datos personales',
  sections: [
    {
      heading: '1. Responsable del tratamiento',
      paragraphs: [
        'Los datos personales proporcionados a través del formulario de contacto de este sitio web son recopilados por Ga/Ru Desarrollos S.A.S., con actividad en Tupungato, Mendoza, República Argentina.',
      ],
    },
    {
      heading: '2. Finalidad exclusiva de los datos',
      paragraphs: [
        'La información enviada será utilizada exclusivamente para registrar, responder y realizar el seguimiento comercial de la consulta realizada por el titular.',
        'Este formulario no envía comunicaciones automáticas ni suscribe al titular a campañas promocionales sin su consentimiento expreso e independiente.',
      ],
    },
    {
      heading: '3. Datos obligatorios y opcionales',
      paragraphs: [
        'Son obligatorios únicamente el nombre y apellido, el teléfono, el detalle de la consulta y la aceptación de este aviso, ya que resultan indispensables para poder contactarte.',
        'Los campos de localidad y correo electrónico son opcionales: podés dejarlos vacíos sin que ello impida el envío de tu consulta.',
      ],
    },
    {
      heading: '4. Derechos del titular (Ley 25.326)',
      paragraphs: [
        'El titular de los datos personales tiene la facultad de ejercer el derecho de acceso en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N.º 25.326, así como solicitar su rectificación, actualización o supresión.',
        'La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N.º 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.',
      ],
    },
    {
      heading: '5. Confidencialidad y resguardo',
      paragraphs: [
        'Los registros se almacenan en un entorno de acceso restringido exclusivamente al personal autorizado de Ga/Ru Desarrollos S.A.S. y no son comercializados ni cedidos a terceros ajenos a la atención de tu consulta.',
      ],
    },
  ],
};
