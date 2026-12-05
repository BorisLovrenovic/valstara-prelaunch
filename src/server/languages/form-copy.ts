import { pageCopy } from './copy.ts';
import type { PageLanguage } from './routes.ts';

/** Only translated forms need the Astro-bundled copy loader. */
export async function readFormLanguage(
  form: FormData,
): Promise<PageLanguage | undefined> {
  const language = form.get('language');
  if (typeof language !== 'string' || language === 'en') return undefined;
  const { submittedPageLanguage } = await import('./runtime.ts');
  return submittedPageLanguage(form);
}

/** Localize an existing API response using the language sent by its form. */
export async function formCopy<T extends Readonly<Record<string, unknown>>>(
  form: FormData,
  module: string,
  english: T,
): Promise<T> {
  return pageCopy(await readFormLanguage(form), module, english);
}
