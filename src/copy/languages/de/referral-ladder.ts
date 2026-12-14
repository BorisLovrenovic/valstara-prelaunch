// German copy from docs/translations/de/copy/referral-ladder.md.

const referrals = (count: number) =>
  `${count} weitere bestätigte ${count === 1 ? 'Empfehlung' : 'Empfehlungen'}`;

const earlyAccessOpens = 'Der Vorabzugang startet am 12. September 2027.';

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}\u00a0%`,
  holding: (count: number) =>
    `Du hast ${count} ${count === 1 ? 'Empfehlungsgutschein' : 'Empfehlungsgutscheine'}`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} bis zu deinem Empfehlungsgutschein über ${percent}\u00a0%`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)}, bis deine Stufe auf ${percent}\u00a0% steigt`,
  complete: (percent: number) =>
    `Deine Stufe hat ihr Maximum von ${percent}\u00a0% erreicht`,
  held: (expiryYears: number) =>
    `Gutscheine werden nacheinander nutzbar, wenn deine eingeladenen Freunde ihre erste Bestellung aufgeben, und gelten ${expiryYears} ${expiryYears === 1 ? 'Jahr' : 'Jahre'} nach dem Start.`,
  nextAt: (target: number) => `Bei ${target} bestätigten Empfehlungen`,
  nextOwnPill: (percent: number) =>
    `Empfehlungsgutschein über ${percent}\u00a0%`,
  nextLevelPill: (percent: number) => `Stufe ${percent}\u00a0%`,
  earlyAccessPill: 'Vorabzugang',
  afterHandover: '12. Sept. 2027',
  earlyAccessOpens: earlyAccessOpens,
  partnerWelcome: {
    named: 'Du bist über ',
    namedBenefits: (percent: number) =>
      ` dabei: Vorabzugang und ${percent}\u00a0% Rabatt auf deine erste Bestellung. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Deine Partner-Empfehlung gibt dir Vorabzugang und ${percent}\u00a0% Rabatt auf deine erste Bestellung. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Du hast Vorabzugang als eines der ersten ${firstMembers} bestätigten Mitglieder.`,
    referrals: (threshold: number) =>
      `Du hast Vorabzugang, weil du ${threshold} bestätigte Empfehlungen erreicht hast.`,
    activePartner: 'Du hast Vorabzugang als aktiver Partner.',
    partnerReferral: 'Du hast Vorabzugang über eine Partner-Empfehlung.',
    other: 'Du hast Vorabzugang.',
    notYet: (remaining: number) =>
      `${referrals(remaining)} bis zum Vorabzugang.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} bestätigte Empfehlungen → ein Gutschein über ${percent}\u00a0%`
        : `${threshold} bestätigte Empfehlungen → Vorabzugang und ein Gutschein über ${percent}\u00a0%`,
    couponLabel: 'Gutschein',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Danach bekommt jeder Freund einen Gutschein für seine erste Bestellung auf deiner Stufe, und du auch. Die Stufe steigt alle ${stepReferrals} Empfehlungen um ${stepPercent}\u00a0%, bis ${maximumPercent}\u00a0%.`,
    condition:
      'Gutscheine werden freigeschaltet, sobald eine von dir eingeladene Person ihre erste Bestellung aufgibt.',
    held: (expiryYears: number) =>
      `Deine Gutscheine werden einzeln mit der ersten Bestellung je eines Freundes freigeschaltet und gelten ${expiryYears} ${expiryYears === 1 ? 'Jahr' : 'Jahre'} nach dem Start.`,
    waveOne: (threshold: number) =>
      `${threshold} bestätigte Empfehlungen bringen dir außerdem Vorabzugang.`,
  },
  member: {
    heading: 'Was du fürs Empfehlen bekommst',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Empfiehl ${threshold} Freunde, die beitreten und bestätigen: Vorabzugang am ${date} und ein Empfehlungsgutschein über ${percent}\u00a0%.`,
    offer: (threshold: number, percent: number) =>
      `Empfiehl ${threshold} Freunde, die beitreten und bestätigen, und du bekommst einen Empfehlungsgutschein über ${percent}\u00a0%.`,
    levelNow: (percent: number) =>
      `Deine Empfehlungsgutscheine liegen jetzt bei ${percent}\u00a0%: Jeder neue Freund bekommt einen Gutschein über ${percent}\u00a0%, und du auch.`,
    ownCoupon: (percent: number) =>
      `Dein erster Empfehlungsgutschein gibt dir ${percent}\u00a0% zusätzlichen Rabatt auf eine Bestellung.`,
    friendCoupons: (threshold: number) =>
      `Nach deinen ersten ${threshold} bekommt jeder neue Freund, der bestätigt, einen Gutschein für seine erste Bestellung auf deiner Stufe, und du auch.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Deine Stufe beginnt bei ${stepPercent}\u00a0% und steigt alle ${stepReferrals} bestätigten Empfehlungen um ${stepPercent}\u00a0%, bis zu ${maximumPercent}\u00a0%.`,
    giveawayEntry:
      'Jeder Freund, der über deinen Link beitritt und bestätigt, bringt dir außerdem 1 weiteres Los im Gewinnspiel.',
  },
} as const;
