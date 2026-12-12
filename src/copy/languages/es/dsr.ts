// Spanish copy from docs/translations/es/copy/dsr.md.

export const dsrCopy = {
  title: 'Tus datos',
  description:
    'Pide una copia de tus datos o borra tu registro en la lista de espera.',
  export: {
    heading: 'Descarga tus datos',
    body: 'Confirma para descargar los datos que guardamos sobre tu registro en la lista de espera.',
    button: 'Descargar mis datos',
    subject: 'Tu enlace para descargar tus datos de Valstara',
    preheader: 'Confirma tu solicitud para descargar tus datos.',
    emailHeading: 'Descarga tus datos',
    emailLine: 'Has pedido una copia de los datos que Valstara tiene sobre ti.',
  },
  delete: {
    heading: 'Borra tus datos',
    body: 'Al confirmar, dejamos de tratar tu registro en la lista de espera y pides su borrado. La política de privacidad explica qué registros de la adjudicación de premios, copias de seguridad y registros de envío conservamos.',
    button: 'Pedir el borrado',
    subject: 'Confirma tu solicitud de supresión en Valstara',
    preheader:
      'Confirma tu solicitud para borrar tu registro en la lista de espera.',
    emailHeading: 'Confirma tu solicitud de supresión',
    emailLine:
      'Nos has pedido que borremos tu registro en la lista de espera de Valstara.',
  },
  emailBody:
    'Usa el botón de abajo para continuar. El enlace funciona durante 24 horas. Si no lo has pedido tú, puedes ignorar este email y no cambiará nada.',
  accepted:
    'Si esta dirección tiene un registro en la lista de espera, te enviaremos por email un enlace de confirmación.',
  pending:
    'Si confirmaste tu solicitud de borrado, ya hemos dejado de tratar tus datos y el borrado está en curso.',
  exportUsed:
    'Este enlace ya se ha usado. Pide otro enlace si necesitas una copia nueva.',
  invalid:
    'Este enlace no está disponible. Pide otro enlace con tu dirección de email.',
  unavailable:
    'Ahora mismo no podemos completar esta solicitud. Vuelve a intentarlo en unos minutos.',
  rateLimited: 'Demasiados intentos. Vuelve a intentarlo dentro de 15 minutos.',
  challengeFailed: 'No se ha podido enviar. Vuelve a intentarlo.',
  request: 'Enviarme un enlace de confirmación',
  email: 'Dirección de email',
  noJavaScript: 'Activa JavaScript para pedir un enlace de confirmación.',
  privacy: 'Leer la política de privacidad',
} as const;
