// Italian copy from docs/translations/it/copy/referral-ladder.md.

const referrals = (count: number) =>
  `${count} ${count === 1 ? 'invito confermato' : 'inviti confermati'} in più`;

const elided = (value: number) => /^(?:8|11$|1$)/.test(String(value));

/** "al 15%", "all'8%". */
const toPercent = (percent: number) =>
  `${elided(percent) ? "all'" : 'al '}${percent}%`;

/** "del 15%", "dell'8%". */
const ofPercent = (percent: number) =>
  `${elided(percent) ? "dell'" : 'del '}${percent}%`;

const earlyAccessOpens = "L'accesso anticipato apre il 12 settembre 2027.";

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}%`,
  holding: (count: number) => `Hai ${count} coupon per gli inviti`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} per il tuo coupon per gli inviti ${ofPercent(percent)}`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} per portare il tuo livello ${toPercent(percent)}`,
  complete: (percent: number) =>
    `Il tuo livello è al massimo, ${toPercent(percent)}`,
  held: (expiryYears: number) =>
    `I coupon diventano utilizzabili uno alla volta, man mano che le persone invitate fanno il primo ordine, e valgono ${expiryYears} anni dopo il lancio.`,
  nextAt: (target: number) => `Con ${target} inviti confermati`,
  nextOwnPill: (percent: number) =>
    `Coupon per gli inviti ${ofPercent(percent)}`,
  nextLevelPill: (percent: number) => `Livello ${percent}%`,
  earlyAccessPill: 'Accesso anticipato',
  afterHandover: '12 set 2027',
  earlyAccessOpens,
  partnerWelcome: {
    named: 'Sei qui grazie a ',
    namedBenefits: (percent: number) =>
      `: accesso anticipato e uno sconto ${ofPercent(percent)} sul tuo primo ordine. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Grazie all'invito di un partner hai l'accesso anticipato e uno sconto ${ofPercent(percent)} sul tuo primo ordine. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Hai l'accesso anticipato perché sei tra i primi ${firstMembers} membri confermati.`,
    referrals: (threshold: number) =>
      `Hai l'accesso anticipato perché hai raggiunto ${threshold} inviti confermati.`,
    activePartner: "Hai l'accesso anticipato come partner attivo.",
    partnerReferral:
      "Hai l'accesso anticipato grazie all'invito di un partner.",
    other: "Hai l'accesso anticipato.",
    notYet: (remaining: number) =>
      `${referrals(remaining)} per avere l'accesso anticipato.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} inviti confermati → un coupon ${ofPercent(percent)}`
        : `${threshold} inviti confermati → accesso anticipato e un coupon ${ofPercent(percent)}`,
    couponLabel: 'coupon',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Poi ogni amico riceve un coupon per il suo primo ordine al tuo livello, e anche tu. Il livello sale ${ofPercent(stepPercent)} ogni ${stepReferrals} inviti, fino ${toPercent(maximumPercent)}.`,
    condition:
      'I coupon si sbloccano quando la persona che hai invitato fa il suo primo ordine.',
    held: (expiryYears: number) =>
      `I tuoi coupon si sbloccano uno alla volta, al primo ordine di ogni amico, e valgono ${expiryYears} anni dopo il lancio.`,
    waveOne: (threshold: number) =>
      `Con ${threshold} inviti confermati ottieni anche l'accesso anticipato.`,
  },
  member: {
    heading: 'Cosa ottieni invitando',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Invita ${threshold} amici che si iscrivono e confermano: accesso anticipato il ${date} e un coupon per gli inviti ${ofPercent(percent)}.`,
    offer: (threshold: number, percent: number) =>
      `Invita ${threshold} amici che si iscrivono e confermano, e ricevi un coupon per gli inviti ${ofPercent(percent)}.`,
    levelNow: (percent: number) =>
      `I tuoi coupon per gli inviti ora sono ${toPercent(percent)}: ogni nuovo amico riceve un coupon ${ofPercent(percent)}, e anche tu.`,
    ownCoupon: (percent: number) =>
      `Il tuo primo coupon per gli inviti ti dà uno sconto extra ${ofPercent(percent)} su un ordine.`,
    friendCoupons: (threshold: number) =>
      `Dopo i tuoi primi ${threshold}, ogni nuovo amico che conferma riceve un coupon per il primo ordine al tuo livello, e anche tu.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Il tuo livello parte ${ofPercent(stepPercent).replace(/^del/u, 'dal')} e sale ${ofPercent(stepPercent)} ogni ${stepReferrals} inviti confermati, fino ${toPercent(maximumPercent)}.`,
    giveawayEntry:
      'Ogni persona che si iscrive tramite il tuo link e conferma ti dà anche 1 partecipazione in più al giveaway.',
  },
} as const;
