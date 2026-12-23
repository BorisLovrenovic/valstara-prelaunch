// Polish copy from docs/translations/pl/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Chcesz dostawać e-mailem aktualności od sklepu Valstara?',
  note: 'Nowości i oferty e-mailem. Wypisać się można w każdej chwili.',
  ageStatement: 'Wybierając „tak”, potwierdzasz, że masz ukończone 16 lat.',
  yes: 'Tak, chcę dostawać aktualności e-mailem',
  no: 'Nie, tylko moje miejsce na liście',
  accepted: 'Gotowe. Będziemy wysyłać ci aktualności e-mailem.',
  declined:
    'Nie ma sprawy. Twoje miejsce na liście oczekujących jest zapisane. Aktualności możesz włączyć na swojej stronie statusu.',
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Mogę to wyłączyć w każdej chwili.',
  v2: 'Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Mam ukończone 16 lat i mogę to wyłączyć w każdej chwili.',
  v3: 'Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Wypisać się można w każdej chwili.',
  v4: 'Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Wypisać się można w każdej chwili.',
  v5: 'Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Mam ukończone 16 lat i mogę się wypisać w każdej chwili.',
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
