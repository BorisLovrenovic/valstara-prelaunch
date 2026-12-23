// Swedish copy from docs/translations/sv/copy/marketing.md.

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Vill du få uppdateringar från Valstara via mejl?',
  note: 'Nyheter och erbjudanden via mejl. Avregistrera dig när du vill.',
  ageStatement: 'Genom att välja ja bekräftar du att du är 16 år eller äldre.',
  yes: 'Ja, mejla mig uppdateringar',
  no: 'Nej, bara min plats på väntelistan',
  accepted: 'Klart. Vi mejlar dig uppdateringar.',
  declined:
    'Inga problem. Din plats på väntelistan är sparad. Du kan slå på uppdateringar från din statussida.',
} as const;

export const marketingOptInWordingByVersion = {
  v1: 'Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag kan stänga av det när som helst.',
  v2: 'Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag är 16 år eller äldre, och jag kan stänga av det när som helst.',
  v3: 'Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Avregistrera dig när du vill.',
  v4: 'Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Avregistrera dig när du vill.',
  v5: 'Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Jag är 16 år eller äldre, och jag kan avregistrera mig när som helst.',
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
