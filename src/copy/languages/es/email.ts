// Spanish copy from docs/translations/es/copy/email.md.

import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Prueba de entrega de Valstara ${marker}`,
    text: (marker: string) =>
      `Prueba de entrega de Valstara ${marker}. Usamos este buzón para comprobar que nuestros emails llegan.`,
    broadcastText: (marker: string, url: string) =>
      `Prueba de envío de Valstara ${marker}. Enlace: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Prueba de envío de Valstara ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Darme de baja',
  status: 'Ver mi estado',
  rules: 'Leer las bases del sorteo',
  logoAlt: 'Valstara',
  verify: {
    subject: 'Confirma tu email para la lista de espera de Valstara',
    preheader:
      'Confirma tu dirección de email para guardar tu plaza en la lista de espera.',
    firstLine: 'Confirma tu dirección de email',
    body: 'Has pedido unirte a la lista de espera de Valstara con esta dirección de email. Confírmala para guardar tu plaza.',
    ignore:
      'El enlace funciona durante 7 días. Si no has sido tú, puedes ignorar este email.',
    action: 'Confirmar mi email',
  },
  reminder: {
    subject:
      'Tu plaza en la lista de espera de Valstara aún no está confirmada',
    preheader:
      'Confirma tu dirección de email para unirte a la lista de espera.',
    firstLine: 'Tu dirección de email aún no está confirmada',
    body: 'Empezaste a unirte a la lista de espera de Valstara, pero tu dirección de email no está confirmada. Tu plaza solo cuenta cuando la confirmas.',
    ignore: 'Si no has sido tú, puedes ignorar este email.',
    action: 'Confirmar mi email',
  },
  welcome: {
    subject: 'Ya estás en la lista de espera de Valstara',
    preheader: 'Tu plaza está confirmada. Aquí tienes tu enlace de invitación.',
    firstLine: 'Ya estás en la lista de espera',
    body: 'Tu dirección de email está confirmada y tu plaza en la lista de espera de Valstara está guardada.',
    earlyAccessNotYet: (remaining: number) =>
      `El acceso anticipado abre el 12 de septiembre de 2027. Invita a ${remaining} ${remaining === 1 ? 'persona amiga' : 'personas amigas'} para conseguirlo.`,
    referral: (maximumPercent: number) =>
      `Cada persona amiga que se une con tu enlace de invitación y confirma su email cuenta como una invitación. Las invitaciones también te dan cupones de hasta un ${maximumPercent}\u00a0% de descuento extra. Puedes usar un cupón cuando una persona a la que invitaste haga su primer pedido.`,
    referralLabel: 'Tu enlace de invitación',
    giveaway: (entries: number, drawDate: string) =>
      `Además, tienes ${entries} ${entries === 1 ? 'participación' : 'participaciones'} en el sorteo. El sorteo es el ${new Date(`${drawDate} UTC`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'Tu página de estado muestra tus invitaciones y recompensas a medida que llegan.',
    referredByMember:
      'Te has unido porque te ha invitado una persona amiga. Si quieres hacer lo mismo, aquí tienes tu propio enlace.',
  },
  statusLink: {
    subject: 'Tu enlace de estado de Valstara',
    preheader: 'Abre tu página de estado en la lista de espera.',
    firstLine: 'Tu enlace de estado',
    body: 'Aquí tienes el enlace que pediste. Abre tu página de estado, donde ves tus invitaciones y recompensas.',
    ignore:
      'El enlace funciona durante 30 días. Si no lo has pedido tú, puedes ignorar este email.',
  },
  winner: {
    subject: 'Tu participación ha salido en el sorteo de Valstara',
    preheader:
      'Confirma que cumples los requisitos antes de que termine el plazo para recibir tu premio.',
    firstLine: 'Tu participación ha salido en el sorteo',
    body: 'Tu participación ha salido en el sorteo de Valstara. Antes de entregarte el premio, necesitamos que confirmes que tienes 18 años o más y nos digas tu país de residencia.',
    deadline: (date: Date) =>
      `Responde antes del ${date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, a las ${date.toISOString().slice(11, 16)} UTC. Si no sabemos nada de ti para entonces, el premio pasa a la siguiente participación sorteada.`,
    action: 'Confirmar que cumplo los requisitos',
  },
  weekly: {
    subject: 'Tu resumen semanal de la lista de espera de Valstara',
    preheader: 'La clasificación de esta semana por invitaciones confirmadas.',
    firstLine:
      'Aquí tienes el resumen de esta semana de la lista de espera de Valstara.',
    leaderboardHeading: 'Los 10 primeros por invitaciones confirmadas',
    snapshotAsOf: (asOf: string) => `Clasificación a fecha de ${asOf}.`,
    empty: 'Todavía no hay invitaciones confirmadas en la clasificación.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} ${count === 1 ? 'invitación confirmada' : 'invitaciones confirmadas'}`,
    noteHeading: 'Unas líneas de quien fundó Valstara:',
  },
} as const;
