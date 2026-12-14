// French copy from docs/translations/fr/copy/referral-ladder.md.

const referrals = (count: number) =>
  `${count} ${count > 1 ? 'parrainages confirmés' : 'parrainage confirmé'} de plus`;

const earlyAccessOpens = "L'accès anticipé ouvre le 12 septembre 2027.";

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}\u00a0%`,
  holding: (count: number) =>
    `Vous avez ${count} ${count > 1 ? 'bons de réduction de parrainage' : 'bon de réduction de parrainage'}`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} pour votre bon de réduction de parrainage à ${percent}\u00a0%`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} pour passer au niveau ${percent}\u00a0%`,
  complete: (percent: number) =>
    `Votre niveau a atteint son maximum de ${percent}\u00a0%`,
  held: (expiryYears: number) =>
    `Les bons deviennent utilisables un par un, à mesure que vos amis parrainés passent leur première commande, et restent valables ${expiryYears} ${expiryYears > 1 ? 'ans' : 'an'} après le lancement.`,
  nextAt: (target: number) => `À ${target} parrainages confirmés`,
  nextOwnPill: (percent: number) => `Bon de parrainage à ${percent}\u00a0%`,
  nextLevelPill: (percent: number) => `Niveau ${percent}\u00a0%`,
  earlyAccessPill: 'Accès anticipé',
  afterHandover: '12 sept. 2027',
  earlyAccessOpens: earlyAccessOpens,
  partnerWelcome: {
    named: 'Vous avez rejoint Valstara via ',
    namedBenefits: (percent: number) =>
      `\u00a0: accès anticipé et ${percent}\u00a0% de réduction sur votre première commande. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Le parrainage d'un partenaire vous donne l'accès anticipé et ${percent}\u00a0% de réduction sur votre première commande. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Vous avez l'accès anticipé, car vous faites partie des ${firstMembers} premiers membres confirmés.`,
    referrals: (threshold: number) =>
      `Vous avez l'accès anticipé, car vous avez atteint ${threshold} parrainages confirmés.`,
    activePartner:
      "Vous avez l'accès anticipé, car votre compte partenaire est actif.",
    partnerReferral:
      "Vous avez l'accès anticipé grâce au parrainage d'un partenaire.",
    other: "Vous avez l'accès anticipé.",
    notYet: (remaining: number) =>
      `${referrals(remaining)} pour obtenir l'accès anticipé.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} parrainages confirmés → un bon de réduction de ${percent}\u00a0%`
        : `${threshold} parrainages confirmés → l'accès anticipé et un bon de réduction de ${percent}\u00a0%`,
    couponLabel: 'bon de réduction',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Ensuite, chaque ami reçoit un bon pour sa première commande à votre niveau, et vous aussi. Le niveau monte de ${stepPercent}\u00a0% tous les ${stepReferrals} parrainages, jusqu'à ${maximumPercent}\u00a0%.`,
    condition:
      'Les bons de réduction se débloquent quand la personne que vous avez parrainée passe sa première commande.',
    held: (expiryYears: number) =>
      `Vos bons se débloquent un par un, à la première commande de chaque ami, pendant ${expiryYears} ${expiryYears > 1 ? 'ans' : 'an'} après le lancement.`,
    waveOne: (threshold: number) =>
      `${threshold} parrainages confirmés vous donnent aussi l'accès anticipé.`,
  },
  member: {
    heading: 'Ce que vous rapporte le parrainage',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Parrainez ${threshold} amis qui s'inscrivent et confirment\u00a0: accès anticipé le ${date} et un bon de parrainage à ${percent}\u00a0%.`,
    offer: (threshold: number, percent: number) =>
      `Parrainez ${threshold} amis qui s'inscrivent et confirment, et vous obtenez un bon de parrainage à ${percent}\u00a0%.`,
    levelNow: (percent: number) =>
      `Vos bons de parrainage sont maintenant à ${percent}\u00a0%\u00a0: chaque nouvel ami reçoit un bon à ${percent}\u00a0%, et vous aussi.`,
    ownCoupon: (percent: number) =>
      `Votre premier bon de réduction de parrainage vous donne ${percent}\u00a0% de réduction en plus sur une commande.`,
    friendCoupons: (threshold: number) =>
      `Après vos ${threshold} premiers parrainages, chaque nouvel ami qui confirme reçoit un bon pour sa première commande à votre niveau, et vous aussi.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Votre niveau commence à ${stepPercent}\u00a0% et augmente de ${stepPercent}\u00a0% tous les ${stepReferrals} parrainages confirmés, jusqu'à ${maximumPercent}\u00a0%.`,
    giveawayEntry:
      "Chaque ami qui s'inscrit via votre lien et confirme vous donne aussi 1 participation de plus au jeu-concours.",
  },
} as const;
