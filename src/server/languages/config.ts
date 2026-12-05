import languages from '../../../config/languages.json' with { type: 'json' };

export const supportedLanguages = {
  de: 'de',
  fr: 'fr',
  pl: 'pl',
  sv: 'sv',
  it: 'it',
  es: 'es',
} as const;

export type PublishedLanguage = keyof typeof supportedLanguages;

export function readPublishedLanguages(
  input: unknown,
): readonly PublishedLanguage[] {
  if (!Array.isArray(input))
    throw new Error('Published languages must be an array.');
  const published = new Set<PublishedLanguage>();
  for (const code of input) {
    if (typeof code !== 'string' || !Object.hasOwn(supportedLanguages, code)) {
      throw new Error(
        'The language configuration contains an unsupported code.',
      );
    }
    const language = code as PublishedLanguage;
    if (published.has(language))
      throw new Error(`Duplicate published language: ${language}`);
    published.add(language);
  }
  return Object.freeze([...published]);
}

export const publishedLanguages = readPublishedLanguages(languages);
