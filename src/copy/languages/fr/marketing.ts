// French copy from docs/translations/fr/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Voulez-vous recevoir les actualités de Valstara par e-mail ?',
  note: 'Nouveautés et offres par e-mail. Désabonnement possible à tout moment.',
  ageStatement: 'En choisissant oui, vous confirmez avoir 16 ans ou plus.',
  yes: 'Oui, envoyez-moi les actualités par e-mail',
  no: "Non, juste ma place sur la liste d'attente",
  accepted: "C'est fait. Nous vous enverrons nos actualités par e-mail.",
  declined:
    "Pas de problème. Votre place sur la liste d'attente est enregistrée. Vous pouvez activer ces e-mails depuis votre page de statut.",
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. Je peux désactiver cette option à tout moment.',
  v2: "Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. J'ai 16 ans ou plus, et je peux désactiver cette option à tout moment.",
  v3: 'Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. Désabonnement possible à tout moment.',
  v4: 'Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. Désabonnement possible à tout moment.',
  v5: "Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. J'ai 16 ans ou plus, et je peux me désabonner à tout moment.",
  v6: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.yes}`,
  v7: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.ageStatement} ${marketingQuestionCopy.yes}`,
} as const;

export const marketingOptInVersionsByAgePolicy = {
  '18_plus': ['v1', 'v3', 'v4'],
  '13_plus': ['v2', 'v5'],
} as const;

export const marketingOptInCopy = {
  version: 'v4',
  wording: marketingOptInWordingByVersion.v4,
} as const;

export const marketingOptInSixteenCopy = {
  version: 'v5',
  wording: marketingOptInWordingByVersion.v5,
} as const;

export function marketingOptInCopyFor(
  agePolicy: '18_plus' | '13_plus',
): typeof marketingOptInCopy | typeof marketingOptInSixteenCopy {
  return agePolicy === '13_plus'
    ? marketingOptInSixteenCopy
    : marketingOptInCopy;
}
