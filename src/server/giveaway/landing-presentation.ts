import { landingCopy } from '../../copy/landing.ts';
import { pageCopy } from '../languages/copy.ts';
import { formatLanguageDate } from '../languages/locale.ts';
import type { PageLanguage } from '../languages/routes.ts';
import type { GiveawayBoxPolicy } from './age-policy.ts';
import type { RulesRevision } from './rules.ts';

export function landingGiveaway(
  rules: Pick<
    RulesRevision,
    | 'html'
    | 'rulesVersion'
    | 'prizeCount'
    | 'prizeApproxRetailValueEur'
    | 'prizeForm'
  >,
  referralEnabled: boolean,
  policy: GiveawayBoxPolicy,
  context?: PageLanguage,
) {
  const copy = pageCopy(context, 'landing', { landingCopy }).landingCopy
    .rewards;
  // The published article supplies the date, including when a newer revision
  // supersedes it. Match the draw sentence in the validated, hashed article.
  const date =
    /\bWinners are drawn on <strong>(\d{1,2} [A-Za-z]+ \d{4})<\/strong>/u.exec(
      rules.html,
    )?.[1];
  if (date === undefined) {
    throw new Error(
      `Giveaway rules ${rules.rulesVersion} are missing the draw date.`,
    );
  }

  const storeCredit = rules.prizeForm === 'store-credit';
  const heading = storeCredit
    ? copy.storeCreditHeading(
        rules.prizeCount * rules.prizeApproxRetailValueEur,
      )
    : copy.prize(rules);
  const prize = storeCredit
    ? copy.storeCreditPrize(rules.prizeCount, rules.prizeApproxRetailValueEur)
    : null;
  const drawDate = copy.draw(
    context === undefined || context.language === 'en'
      ? date
      : formatLanguageDate(context.language, `${date} UTC`, {
          dateStyle: 'long',
        }),
  );
  // Rules that retire the giveaway box (founder decision 2026-12-13): every
  // verified member aged 13 or over enters, and every confirmed referral
  // earns one more. No condition line is needed.
  if (policy.boxRetired === true) {
    return {
      heading,
      prize,
      prizeCount: rules.prizeCount,
      drawDate,
      entry: copy.entryOwn,
      ownEntryCondition: null,
      referralEntry: referralEnabled ? copy.entryReferral : null,
      age: copy.ageThirteen,
    };
  }

  const entry = policy.boxRequiredForEveryone
    ? copy.optInEntry
    : referralEnabled
      ? copy.legacyEntries
      : copy.legacyOwnEntry;
  const ownEntryCondition = policy.boxRequiredForEveryone
    ? null
    : copy.legacyOwnEntryCondition;
  let referralEntry = null;
  if (referralEnabled) {
    if (policy.boxRequiredForEveryone) {
      referralEntry = policy.referralEntryWithoutGiveawayBox
        ? copy.friendOptInOptional
        : copy.friendOptInRequired;
    } else if (!policy.referralEntryWithoutGiveawayBox) {
      referralEntry = copy.legacyFriendEntryCondition;
    }
  }

  return {
    heading,
    prize,
    prizeCount: rules.prizeCount,
    drawDate,
    entry,
    ownEntryCondition,
    referralEntry,
    age: copy.age,
  };
}
