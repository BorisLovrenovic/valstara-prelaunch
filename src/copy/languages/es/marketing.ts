// Spanish copy from docs/translations/es/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: '¿Quieres recibir novedades de Valstara por email?',
  note: 'Noticias y ofertas por email. Puedes darte de baja cuando quieras.',
  ageStatement: 'Al elegir que sí, confirmas que tienes 16 años o más.',
  yes: 'Sí, envíame novedades por email',
  no: 'No, solo mi plaza en la lista de espera',
  accepted: 'Listo. Te enviaremos novedades por email.',
  declined:
    'Sin problema. Tu plaza en la lista de espera está guardada. Puedes activar las novedades desde tu página de estado.',
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Puedo desactivarlo en cualquier momento.',
  v2: 'Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Tengo 16 años o más y puedo desactivarlo en cualquier momento.',
  v3: 'Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Puedes darte de baja cuando quieras.',
  v4: 'Sí, envíame por email novedades, noticias y ofertas de Valstara. Puedes darte de baja cuando quieras.',
  v5: 'Sí, envíame por email novedades, noticias y ofertas de Valstara. Tengo 16 años o más y puedo darme de baja cuando quiera.',
  v6: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.yes}`,
  v7: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.ageStatement} ${marketingQuestionCopy.yes}`,
} as const;

export const marketingOptInVersionsByAgePolicy = {
  '18_plus': ['v1', 'v3', 'v4'],
  '13_plus': ['v2', 'v5'],
} as const satisfies Record<'18_plus' | '13_plus', MarketingOptInVersion[]>;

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
