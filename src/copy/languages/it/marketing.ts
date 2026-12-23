// Italian copy from docs/translations/it/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Vuoi ricevere aggiornamenti da Valstara via email?',
  note: "Novità e offerte via email. Puoi annullare l'iscrizione quando vuoi.",
  ageStatement: 'Scegliendo sì, confermi di avere almeno 16 anni.',
  yes: 'Sì, mandami aggiornamenti via email',
  no: "No, solo il mio posto nella lista d'attesa",
  accepted: 'Fatto. Ti manderemo aggiornamenti via email.',
  declined:
    "Nessun problema. Il tuo posto nella lista d'attesa è salvato. Puoi attivare gli aggiornamenti dalla tua pagina di stato.",
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Posso disattivare queste email in qualsiasi momento.',
  v2: 'Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Ho almeno 16 anni e posso disattivare queste email in qualsiasi momento.',
  v3: "Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Puoi annullare l'iscrizione quando vuoi.",
  v4: "Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Puoi annullare l'iscrizione quando vuoi.",
  v5: "Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Ho almeno 16 anni e posso annullare l'iscrizione quando voglio.",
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
