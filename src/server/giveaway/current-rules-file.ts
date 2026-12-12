import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseFrontmatter } from 'astro/markdown';

import type { CurrentGiveawayRules } from './accrue.ts';
import {
  rulesEntryStamp,
  validateRulesCatalog,
  validateRulesMetadata,
} from './rules.ts';

/** Use Astro's frontmatter parser and the rules catalog's metadata checks. */
export async function currentRulesFromFiles(
  directory = resolve(process.cwd(), 'src/content/giveaway-rules'),
): Promise<CurrentGiveawayRules> {
  const revisions = [];
  for (const name of await readdir(directory)) {
    if (!name.endsWith('.md')) continue;
    const source = await readFile(join(directory, name), 'utf8');
    revisions.push(
      validateRulesMetadata(name, parseFrontmatter(source).frontmatter),
    );
  }
  return rulesEntryStamp(validateRulesCatalog(revisions).current);
}

/**
 * The draw date a rules version publishes ("1 September 2027"), read from its
 * file as the email worker reads the rules: outside Astro, from the content
 * folder. The sentence is the one `rulesDrawDate` matches in the rendered
 * article.
 */
export async function rulesDrawDateFromFile(
  rulesVersion: string,
  directory = resolve(process.cwd(), 'src/content/giveaway-rules'),
): Promise<string> {
  if (!/^VAL-GW-[A-Z0-9]+-\d{8}-r[1-9]\d*$/u.test(rulesVersion)) {
    throw new Error('Giveaway rules version is invalid.');
  }
  const source = await readFile(join(directory, `${rulesVersion}.md`), 'utf8');
  const { frontmatter, content } = parseFrontmatter(source);
  validateRulesMetadata(`${rulesVersion}.md`, frontmatter);
  if (
    (frontmatter as { rulesVersion?: unknown }).rulesVersion !== rulesVersion
  ) {
    throw new Error(`Giveaway rules ${rulesVersion} name another version.`);
  }
  const date = /\bWinners are drawn on \*\*(\d{1,2} [A-Za-z]+ \d{4})\*\*/u.exec(
    content,
  )?.[1];
  if (date === undefined) {
    throw new Error(
      `Giveaway rules ${rulesVersion} are missing the draw date.`,
    );
  }
  return date;
}
