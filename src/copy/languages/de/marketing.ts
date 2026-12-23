// German copy from docs/translations/de/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Möchtest du Updates von Valstara per E-Mail?',
  note: 'Neuigkeiten und Angebote per E-Mail. Abmelden jederzeit möglich.',
  ageStatement: 'Mit Ja bestätigst du, dass du 16 Jahre oder älter bist.',
  yes: 'Ja, schickt mir Updates per E-Mail',
  no: 'Nein, nur mein Platz auf der Warteliste',
  accepted: 'Erledigt. Wir schicken dir Updates per E-Mail.',
  declined:
    'Kein Problem. Dein Platz auf der Warteliste ist gespeichert. Du kannst Updates auf deiner Statusseite einschalten.',
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Ich kann das jederzeit abschalten.',
  v2: 'Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Ich bin 16 Jahre oder älter und kann das jederzeit abschalten.',
  v3: 'Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Abmelden jederzeit möglich.',
  v4: 'Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Abmelden jederzeit möglich.',
  v5: 'Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Ich bin 16 Jahre oder älter und kann mich jederzeit abmelden.',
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
