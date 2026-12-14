// Swedish copy from docs/translations/sv/copy/referral-ladder.md.

const referrals = (count: number) =>
  `${count} ${count === 1 ? 'bekräftad värvning' : 'bekräftade värvningar'} kvar`;

const earlyAccessOpens = 'Tidig tillgång öppnar den 12 september 2027.';

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}\u00a0%`,
  holding: (count: number) =>
    `Du har ${count} ${count === 1 ? 'värvningskupong' : 'värvningskuponger'}`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} till din värvningskupong på ${percent}\u00a0%`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} tills din nivå höjs till ${percent}\u00a0%`,
  complete: (percent: number) =>
    `Din nivå har nått sitt maximum på ${percent}\u00a0%`,
  held: (expiryYears: number) =>
    `Kupongerna blir användbara en i taget, när vännerna du har värvat lägger sin första beställning, och gäller i ${expiryYears} år efter lanseringen.`,
  nextAt: (target: number) => `Vid ${target} bekräftade värvningar`,
  nextOwnPill: (percent: number) => `Värvningskupong på ${percent}\u00a0%`,
  nextLevelPill: (percent: number) => `Nivå ${percent}\u00a0%`,
  earlyAccessPill: 'Tidig tillgång',
  afterHandover: '12 sep. 2027',
  earlyAccessOpens,
  partnerWelcome: {
    named: 'Du gick med via ',
    namedBenefits: (percent: number) =>
      `: tidig tillgång och ${percent}\u00a0% rabatt på din första beställning. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Eftersom en partner värvade dig får du tidig tillgång och ${percent}\u00a0% rabatt på din första beställning. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Du har tidig tillgång som en av de första ${firstMembers} bekräftade medlemmarna.`,
    referrals: (threshold: number) =>
      `Du har tidig tillgång eftersom du har nått ${threshold} bekräftade värvningar.`,
    activePartner: 'Du har tidig tillgång som aktiv partner.',
    partnerReferral: 'Du har tidig tillgång eftersom en partner värvade dig.',
    other: 'Du har tidig tillgång.',
    notYet: (remaining: number) =>
      `${referrals(remaining)} till tidig tillgång.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} bekräftade värvningar → en kupong på ${percent}\u00a0%`
        : `${threshold} bekräftade värvningar → tidig tillgång och en kupong på ${percent}\u00a0%`,
    couponLabel: 'kupong',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Sedan får varje vän en kupong för sin första beställning på din nivå, och du med. Nivån höjs med ${stepPercent}\u00a0% för varje ${stepReferrals} värvningar, upp till ${maximumPercent}\u00a0%.`,
    condition:
      'Kupongerna låses upp efter att personen du har värvat har lagt sin första beställning.',
    held: (expiryYears: number) =>
      `Dina kuponger låses upp en i taget, vid varje väns första beställning, och gäller i ${expiryYears} år efter lanseringen.`,
    waveOne: (threshold: number) =>
      `Med ${threshold} bekräftade värvningar får du också tidig tillgång.`,
  },
  member: {
    heading: 'Det här får du för att värva',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Värva ${threshold} vänner som går med och bekräftar: tidig tillgång den ${date} och en värvningskupong på ${percent}\u00a0%.`,
    offer: (threshold: number, percent: number) =>
      `Värva ${threshold} vänner som går med och bekräftar, så får du en värvningskupong på ${percent}\u00a0%.`,
    levelNow: (percent: number) =>
      `Dina värvningskuponger ligger nu på ${percent}\u00a0%: varje ny vän får en kupong på ${percent}\u00a0%, och det får du också.`,
    ownCoupon: (percent: number) =>
      `Din första värvningskupong ger ${percent}\u00a0% extra rabatt på en beställning.`,
    friendCoupons: (threshold: number) =>
      `Efter dina första ${threshold} får varje ny vän som bekräftar en kupong för sin första beställning på din nivå, och du med.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Din nivå börjar på ${stepPercent}\u00a0% och höjs med ${stepPercent}\u00a0% för varje ${stepReferrals} bekräftade värvningar, upp till ${maximumPercent}\u00a0%.`,
    giveawayEntry:
      'Varje vän som går med via din länk och bekräftar ger dig också 1 lott till i utlottningen.',
  },
} as const;
