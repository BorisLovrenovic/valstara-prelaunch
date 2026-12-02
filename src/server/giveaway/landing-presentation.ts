import { landingCopy } from '../../copy/landing.ts';
import type { GiveawayBoxPolicy } from './age-policy.ts';
import type { RulesRevision } from './rules.ts';

export function landingGiveaway(
  rules: Pick<
    RulesRevision,
    'html' | 'rulesVersion' | 'prizeCount' | 'prizeApproxRetailValueEur'
  >,
  referralEnabled: boolean,
  policy: GiveawayBoxPolicy,
) {
  const copy = landingCopy.rewards;
  // The published article supplies the date, including when a newer revision
  // supersedes it. Match the draw sentence in the validated, hashed article.
  const date =
    /<p>Winners are drawn on <strong>(\d{1,2} [A-Za-z]+ \d{4})<\/strong> by /u.exec(
      rules.html,
    )?.[1];
  if (date === undefined) {
    throw new Error(
      `Giveaway rules ${rules.rulesVersion} are missing the draw date.`,
    );
  }

  const entry = policy.boxRequiredForEveryone
    ? copy.optInEntry
    : referralEnabled
      ? copy.legacyEntries
      : copy.legacyOwnEntry;
  const referralEntry =
    policy.boxRequiredForEveryone && referralEnabled
      ? policy.referralEntryWithoutGiveawayBox
        ? copy.friendOptInOptional
        : copy.friendOptInRequired
      : null;

  return {
    heading: copy.prize(rules),
    prizeCount: rules.prizeCount,
    drawDate: copy.draw(date),
    entry,
    referralEntry,
  };
}
