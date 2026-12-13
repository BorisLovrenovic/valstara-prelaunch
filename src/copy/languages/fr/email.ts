// French copy from docs/translations/fr/copy/email.md.

import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Test de distribution Valstara ${marker}`,
    text: (marker: string) =>
      `Test de distribution Valstara ${marker}. Cette boîte aux lettres sert à surveiller la distribution des e-mails.`,
    broadcastText: (marker: string, url: string) =>
      `Test d'envoi groupé Valstara ${marker}. Lien\u00a0: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Test d'envoi groupé Valstara ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Se désabonner',
  status: 'Voir votre statut',
  rules: 'Lire le règlement du jeu-concours',
  logoAlt: 'Valstara',
  verify: {
    subject: "Confirmez votre e-mail pour la liste d'attente Valstara",
    preheader:
      "Confirmez votre adresse e-mail pour réserver votre place sur la liste d'attente.",
    firstLine: 'Confirmez votre adresse e-mail',
    body: "Vous avez demandé à rejoindre la liste d'attente Valstara avec cette adresse e-mail. Confirmez-la pour réserver votre place.",
    ignore:
      'Le lien est valable 7 jours. Si vous ne vous êtes pas inscrit, vous pouvez ignorer cet e-mail.',
    action: "Confirmer l'adresse e-mail",
  },
  reminder: {
    subject:
      "Votre place sur la liste d'attente Valstara n'est pas encore confirmée",
    preheader:
      "Confirmez votre adresse e-mail pour rejoindre la liste d'attente.",
    firstLine: "Votre adresse e-mail n'est pas encore confirmée",
    body: "Vous avez commencé à rejoindre la liste d'attente Valstara, mais votre adresse e-mail n'est pas confirmée. Votre place ne compte qu'une fois l'adresse confirmée.",
    ignore: 'Si vous ne vous êtes pas inscrit, vous pouvez ignorer cet e-mail.',
    action: "Confirmer l'adresse e-mail",
  },
  welcome: {
    subject: "Vous êtes sur la liste d'attente Valstara",
    preheader: 'Votre place est confirmée. Voici votre lien de parrainage.',
    firstLine: "Vous êtes sur la liste d'attente",
    body: "Votre adresse e-mail est confirmée et votre place sur la liste d'attente Valstara est réservée.",
    earlyAccessNotYet: (remaining: number) =>
      `L'accès anticipé ouvre le 12 septembre 2027. Parrainez ${remaining} ${remaining === 1 ? 'ami' : 'amis'} pour l'obtenir.`,
    referral: (maximumPercent: number) =>
      `Chaque ami qui s'inscrit avec votre lien de parrainage et confirme son e-mail compte comme un parrainage. Vos parrainages vous rapportent aussi des bons de réduction allant jusqu'à ${maximumPercent}\u00a0% de remise supplémentaire. Vous pouvez utiliser un bon dès qu'un ami parrainé passe sa première commande.`,
    referralLabel: 'Votre lien de parrainage',
    giveaway: (entries: number, drawDate: string) =>
      `Vous avez aussi ${entries} ${entries === 1 ? 'participation' : 'participations'} au jeu-concours. Le tirage a lieu le ${new Date(`${drawDate} UTC`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'Votre page de statut affiche vos parrainages et vos récompenses au fur et à mesure.',
    referredByMember:
      "Vous avez rejoint la liste grâce à l'invitation d'un ami. Si vous voulez faire de même, voici votre propre lien.",
  },
  statusLink: {
    subject: 'Votre lien de statut Valstara',
    preheader: "Ouvrez votre page de statut sur la liste d'attente.",
    firstLine: 'Votre lien de statut',
    body: 'Voici le lien que vous avez demandé. Il ouvre votre page de statut, où vous voyez vos parrainages et vos récompenses.',
    ignore:
      "Le lien est valable 30 jours. Si vous ne l'avez pas demandé, vous pouvez ignorer cet e-mail.",
  },
  winner: {
    subject: 'Vous avez été tiré au sort au jeu-concours Valstara',
    preheader:
      'Confirmez votre éligibilité avant la date limite pour recevoir votre lot.',
    firstLine: 'Vous avez été tiré au sort',
    body: 'Votre participation a été tirée au sort au jeu-concours Valstara. Avant de vous attribuer votre lot, nous devons vous demander de confirmer que vous avez 13 ans ou plus et de nous indiquer votre pays de résidence.',
    deadline: (date: Date) =>
      `Merci de répondre au plus tard le ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} à ${date.toISOString().slice(11, 16)} UTC. Sans réponse de votre part d'ici là, le lot revient à la participation tirée ensuite.`,
    action: 'Confirmer mon éligibilité',
  },
  weekly: {
    subject: "Votre point hebdomadaire sur la liste d'attente Valstara",
    preheader: 'Le classement de la semaine par parrainages confirmés.',
    firstLine: "Voici le point de la semaine sur la liste d'attente Valstara.",
    leaderboardHeading: 'Les 10 premiers par parrainages confirmés',
    snapshotAsOf: (asOf: string) => `Classement au ${asOf}.`,
    empty: 'Aucun parrainage confirmé ne figure encore au classement.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}\u00a0: ${count} ${count > 1 ? 'parrainages confirmés' : 'parrainage confirmé'}`,
    noteHeading: 'Un mot du fondateur\u00a0:',
  },
} as const;
