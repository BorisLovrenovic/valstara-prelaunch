// Spanish copy from docs/translations/es/copy/referral-ladder.md.

const referrals = (count: number) =>
  `${count} ${count === 1 ? 'invitación confirmada' : 'invitaciones confirmadas'} más`;

const earlyAccessOpens =
  'El acceso anticipado se abre el 12 de septiembre de 2027.';

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}\u00a0%`,
  holding: (count: number) =>
    `Tienes ${count} ${count === 1 ? 'cupón por invitación' : 'cupones por invitación'}`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} para tu cupón por invitación del ${percent}\u00a0%`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} para subir tu nivel al ${percent}\u00a0%`,
  complete: (percent: number) =>
    `Tu nivel está en su máximo del ${percent}\u00a0%`,
  held: (expiryYears: number) =>
    `Los cupones se pueden usar uno a uno, a medida que tus invitados hacen su primer pedido, y duran ${expiryYears} años después del lanzamiento.`,
  nextAt: (target: number) => `Con ${target} invitaciones confirmadas`,
  nextOwnPill: (percent: number) =>
    `Cupón por invitación del ${percent}\u00a0%`,
  nextLevelPill: (percent: number) => `Nivel del ${percent}\u00a0%`,
  earlyAccessPill: 'Acceso anticipado',
  afterHandover: '12 sept 2027',
  earlyAccessOpens,
  partnerWelcome: {
    named: 'Te has unido gracias a ',
    namedBenefits: (percent: number) =>
      `: acceso anticipado y un ${percent}\u00a0% de descuento en tu primer pedido. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Gracias a la invitación de un partner, tienes acceso anticipado y un ${percent}\u00a0% de descuento en tu primer pedido. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Tienes acceso anticipado por estar entre los primeros ${firstMembers} miembros confirmados.`,
    referrals: (threshold: number) =>
      `Tienes acceso anticipado por haber llegado a ${threshold} invitaciones confirmadas.`,
    activePartner: 'Tienes acceso anticipado por ser partner en activo.',
    partnerReferral:
      'Tienes acceso anticipado gracias a la invitación de un partner.',
    other: 'Tienes acceso anticipado.',
    notYet: (remaining: number) =>
      `${referrals(remaining)} para conseguir acceso anticipado.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} invitaciones confirmadas → un cupón del ${percent}\u00a0%`
        : `${threshold} invitaciones confirmadas → acceso anticipado y un cupón del ${percent}\u00a0%`,
    couponLabel: 'cupón',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Después, cada amigo recibe un cupón para su primer pedido según tu nivel, y tú también. El nivel sube un ${stepPercent}\u00a0% cada ${stepReferrals} invitaciones, hasta el ${maximumPercent}\u00a0%.`,
    condition:
      'Los cupones se desbloquean cuando la persona que has invitado hace su primer pedido.',
    held: (expiryYears: number) =>
      `Tus cupones se desbloquean uno a uno, con el primer pedido de cada amigo, y duran ${expiryYears} años después del lanzamiento.`,
    waveOne: (threshold: number) =>
      `Con ${threshold} invitaciones confirmadas también consigues acceso anticipado.`,
  },
  member: {
    heading: 'Lo que consigues por invitar',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Invita a ${threshold} amigos que se unan y confirmen: acceso anticipado el ${date} y un cupón por invitación del ${percent}\u00a0%.`,
    offer: (threshold: number, percent: number) =>
      `Invita a ${threshold} amigos que se unan y confirmen, y consigues un cupón por invitación del ${percent}\u00a0%.`,
    levelNow: (percent: number) =>
      `Tus cupones por invitación están ahora en el ${percent}\u00a0%: cada amigo nuevo recibe un cupón del ${percent}\u00a0%, y tú también.`,
    ownCoupon: (percent: number) =>
      `Tu primer cupón por invitación te da un ${percent}\u00a0% de descuento extra en un pedido.`,
    friendCoupons: (threshold: number) =>
      `Después de tus primeras ${threshold}, cada amigo nuevo que confirma recibe un cupón para su primer pedido según tu nivel, y tú también.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Tu nivel empieza en el ${stepPercent}\u00a0% y sube un ${stepPercent}\u00a0% por cada ${stepReferrals} invitaciones confirmadas, hasta el ${maximumPercent}\u00a0%.`,
    giveawayEntry:
      'Cada persona que se une a través de tu enlace y confirma también te da 1 participación más en el sorteo.',
  },
} as const;
