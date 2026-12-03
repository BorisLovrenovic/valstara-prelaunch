import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { sellerLetters } from '../src/components/landing/seller-letters.ts';
import { heroLead } from '../src/content/landing-hero.ts';
import providerShowcase from '../src/content/provider-showcase.json' with { type: 'json' };
import { landingCopy } from '../src/copy/landing.ts';
import { landingGiveaway } from '../src/server/giveaway/landing-presentation.ts';
import { resendVerificationCopy } from '../src/copy/resend-verification.ts';
import { signupCopy, signupFormCopy } from '../src/copy/signup.ts';
import { couponLadder } from '../src/server/referral/config.ts';
import {
  ladderPresentationConfiguration,
  landingFaq,
  landingHeroNote,
  landingHeroPill,
  landingRewardLadder,
  landingFooterLine,
} from '../src/server/referral/ladder-presentation.ts';

const words = (value: string): number => value.trim().split(/\s+/u).length;

function landingRulesFigures(): {
  prizeCount: number;
  prizeApproxRetailValueEur: number;
} {
  const rulesSource = readFileSync(
    new URL(
      '../src/content/giveaway-rules/VAL-GW-LAUNCH-20261126-r1.md',
      import.meta.url,
    ),
    'utf8',
  );
  const prizeCount = Number(/^prizeCount: (\d+)$/mu.exec(rulesSource)?.[1]);
  const prizeApproxRetailValueEur = Number(
    /^prizeApproxRetailValueEur: (\d+)$/mu.exec(rulesSource)?.[1],
  );
  assert.ok(Number.isFinite(prizeCount));
  assert.ok(Number.isFinite(prizeApproxRetailValueEur));
  return { prizeCount, prizeApproxRetailValueEur };
}

const rewards = landingCopy.rewards;
const rewardLadder = landingRewardLadder();
const giveawayRules = {
  ...landingRulesFigures(),
  rulesVersion: 'VAL-GW-LAUNCH-20261126-r1',
  html: '<p>Winners are drawn on <strong>1 September 2027</strong> by a computer process.</p>',
};
const rewardEntryLines = [
  rewards.legacyEntries,
  rewards.legacyOwnEntry,
  rewards.legacyOwnEntryCondition,
  rewards.legacyFriendEntryCondition,
  rewards.optInEntry,
  rewards.friendOptInRequired,
  rewards.friendOptInOptional,
];
const accessLines = {
  'landingRewardLadder().access.members': rewardLadder.access.members,
  'landingRewardLadder().access.withReferrals': `${rewardLadder.access.members} ${rewardLadder.access.referrals}`,
};
const rewardLines = {
  ...accessLines,
  'landingRewardLadder().coupon.steps': rewardLadder.coupon.steps,
  'landingRewardLadder().coupon.moreCoupons':
    rewardLadder.coupon.moreCoupons ?? '',
  'landingRewardLadder().coupon.held': rewardLadder.coupon.held,
  ...Object.fromEntries(
    rewardEntryLines.map((line, index) => [`giveaway entry ${index}`, line]),
  ),
  'Rewards eligibility': `${rewards.freeEntry} · ${rewards.age}`,
  'Rewards rules link': rewards.rulesLink,
  'Rewards leaderboard link': rewards.leaderboardLink,
  'Rewards verified referrals': rewards.verifiedOnly,
};

// The landing card, step and badge text, by key, under the 15-word card
// budget. E11.9-03 named rewrite (founder-authorised 2026-12-01): the hero's
// trust facts left the hero, and its pill is badge text.
function landingCards(): ReadonlyArray<readonly [key: string, text: string]> {
  const pill = landingHeroPill();
  return [
    ['landingHeroPill()', `${pill.launch} ${pill.wave}`],
    ...landingCopy.how.steps.map(
      (step, index) => [`landingCopy.how.steps[${index}]`, step] as const,
    ),
    ...Object.entries(rewardLines),
    ['landingRewardLadder().access.timing', rewardLadder.access.timing],
    ['Rewards pass', rewards.pass],
    ['Rewards pass member threshold', rewardLadder.access.passMembers],
    ['Rewards pass referral threshold', rewardLadder.access.passReferrals],
    ['Rewards coupon scale', rewards.couponScale],
    ...rewardLadder.coupon.firstSteps.map(
      ({ count, percent }) =>
        [
          `Rewards coupon step ${count}`,
          rewards.couponStep(count, percent),
        ] as const,
    ),
    ...rewardLadder.coupon.laterCoupons.map(
      ({ name, count }) => [name, `${name} ${count}`] as const,
    ),
    ['Rewards draw date', rewards.draw('1 September 2027')],
    // E11.9-11 named rewrite (founder-authorised 2026-12-01, D-119 Q2 A):
    // the support card's response-time line, with no exception.
    ['landingCopy.faq.card.responseTime', landingCopy.faq.card.responseTime],
  ];
}
// Founder-authorised 2026-11-29 (E11.8-05 decision 5, D-091 Q1): the
// referral card's early-access sentence is 17 words. It is the only
// exception, and only to the card budget.
const landingCardBudgetExceptions = ['landingRewardLadder().access.timing'];

function landingCardsOverBudget(exceptions: readonly string[]): string[] {
  return landingCards()
    .filter(([key, text]) => words(text) > 15 && !exceptions.includes(key))
    .map(([key]) => key);
}

// D-116 and D-127 name the only two supporting lines over 20 words.
const sellerLineKey = 'landingCopy.seller.supportingLine';
const promiseThreeKey = 'landingCopy.trust.promises[2].line';
const landingLineBudgetExceptions = [sellerLineKey, promiseThreeKey];

function landingLinesOverBudget(exceptions: readonly string[]): string[] {
  const lines = {
    'heroLead()': heroLead(
      landingCopy.hero.leadProviders,
      providerShowcase,
      landingCopy.hero.lead,
    ),
    'landingHeroNote()': landingHeroNote(),
    'landingCopy.paused.body': landingCopy.paused.body,
    'landingCopy.catalogue.body': landingCopy.catalogue.body,
    [sellerLineKey]: landingCopy.seller.supportingLine,
    ...rewardLines,
    ...Object.fromEntries(
      Object.entries(rewards.supporting).map(([key, line]) => [
        `Rewards supporting line ${key}`,
        line,
      ]),
    ),
    'landingCopy.trust.intro': landingCopy.trust.intro,
    'landingFooterLine()': landingFooterLine(),
    ...Object.fromEntries(
      landingCopy.trust.promises.map((promise, index) => [
        `landingCopy.trust.promises[${index}].line`,
        promise.line,
      ]),
    ),
    // E11.9-11 named rewrite (founder-authorised 2026-12-01): #faq's line and
    // link labels join the line budget, its heading the heading budget.
    'landingCopy.faq.line': landingCopy.faq.line,
    'landingCopy.faq.emailAction': landingCopy.faq.emailAction,
    ...Object.fromEntries(
      landingCopy.faq.links.map((link, index) => [
        `landingCopy.faq.links[${index}].label`,
        link.label,
      ]),
    ),
  };
  return Object.entries(lines)
    .filter(([key, line]) => words(line) > 20 && !exceptions.includes(key))
    .map(([key]) => key);
}

test('the footer close formats the verification-order limit for wave 1', () => {
  const bands = ladderPresentationConfiguration.bands.map((band) =>
    band.window === 'wave-1'
      ? { ...band, maximumVerificationOrder: 1_250 }
      : band,
  );
  assert.equal(
    landingFooterLine({ ...ladderPresentationConfiguration, bands }),
    'Free, with early access for the first 1,250 verified members',
  );
});

test('landing marketing copy stays inside its heading, line, card and FAQ budgets', () => {
  const headings = [
    landingCopy.hero.heading,
    landingCopy.paused.heading,
    landingCopy.catalogue.heading,
    landingCopy.seller.heading,
    landingCopy.how.heading,
    landingCopy.rewards.heading,
    landingCopy.rewards.accessHeading,
    rewardLadder.coupon.heading,
    rewards.prize(giveawayRules),
    landingCopy.trust.heading,
    landingCopy.faq.heading,
    landingCopy.final.heading,
    ...landingCopy.trust.promises.map((promise) => promise.title),
  ];
  for (const heading of headings) assert.ok(words(heading) <= 7, heading);

  assert.deepEqual(landingLinesOverBudget(landingLineBudgetExceptions), []);

  assert.deepEqual(landingCardsOverBudget(landingCardBudgetExceptions), []);
  assert.equal(words(rewardLadder.access.timing), 17);
  // All ten questions, with every flag on.
  const faq = landingFaq({
    referralEnabled: true,
    giveawayOpen: true,
    rules: landingRulesFigures(),
    boxPolicy: {
      boxRequiredForEveryone: false,
      referralEntryWithoutGiveawayBox: false,
    },
  });
  assert.equal(faq.length, 10);
  for (const item of faq) {
    assert.ok(words(item.question) <= 7, item.question);
    assert.ok(words(item.answer) <= 45, item.answer);
  }
});

test('only the named seller and Promise III supporting lines exceed the line budget', () => {
  assert.deepEqual(landingLineBudgetExceptions, [
    'landingCopy.seller.supportingLine',
    'landingCopy.trust.promises[2].line',
  ]);
  assert.equal(
    landingCopy.seller.supportingLine,
    'On a marketplace, the site steps back and you chase a stranger. Valstara is the seller, so a problem with your order is ours to put right.',
  );
  assert.equal(words(landingCopy.seller.supportingLine), 27);
  assert.deepEqual(landingLinesOverBudget([promiseThreeKey]), [sellerLineKey]);
  assert.equal(
    landingCopy.trust.promises[2].line,
    'If anything goes wrong at any point during your subscription period, we resolve it. If it cannot be resolved, we replace it. If it cannot be replaced, we refund you. In that order, without argument.',
  );
  assert.equal(words(landingCopy.trust.promises[2].line), 35);
  assert.deepEqual(landingLinesOverBudget([sellerLineKey]), [promiseThreeKey]);
  assert.deepEqual(landingLinesOverBudget([]).sort(), [
    sellerLineKey,
    promiseThreeKey,
  ]);
});

test('the fixed seed gives the seller letters bounded, staggered offsets in reading order', () => {
  const heading = landingCopy.seller.heading;
  const letters = sellerLetters(heading);
  assert.equal(
    letters.map((word) => word.map(({ glyph }) => glyph).join('')).join(' '),
    heading,
  );
  assert.deepEqual(sellerLetters(heading), letters);
  const glyphs = letters.flat();
  assert.ok(new Set(glyphs.map(({ turn }) => turn)).size > 1);
  for (const [index, { order, x, y, turn }] of glyphs.entries()) {
    assert.equal(order, index / glyphs.length);
    assert.ok(Math.abs(x) <= 0.175);
    assert.ok(y >= 0.4 && y <= 1.6);
    assert.ok(Math.abs(turn) <= 16);
  }
});

test('the landing card copy-budget exception is narrow: without it the early-access sentence fails', () => {
  assert.deepEqual(landingCardBudgetExceptions, [
    'landingRewardLadder().access.timing',
  ]);
  assert.equal(words(rewardLadder.access.timing), 17);
  assert.deepEqual(landingCardsOverBudget([]), [
    'landingRewardLadder().access.timing',
  ]);
});

// E11.5-11g: the signup states' copy, by key, under the marketing-surface
// budgets: a heading at most 7 words, every other line at most 20.
const signupStateHeadings = {
  'signupFormCopy.successHeading': signupFormCopy.successHeading,
} as const;
const signupStateLines = {
  'signupFormCopy.emailRequired': signupFormCopy.emailRequired,
  'signupCopy.invalidEmail': signupCopy.invalidEmail,
  'signupCopy.blockedDomain': signupCopy.blockedDomain,
  'signupFormCopy.challengePending': signupFormCopy.challengePending,
  'signupFormCopy.submitting': signupFormCopy.submitting,
  'signupCopy.challengeFailed': signupCopy.challengeFailed,
  'signupFormCopy.connection': signupFormCopy.connection,
  'signupCopy.unavailable': signupCopy.unavailable,
  'signupCopy.rateLimitedWait': signupCopy.rateLimitedWait(15),
  'signupFormCopy.successStep': signupFormCopy.successStep,
  'signupFormCopy.differentAddress': signupFormCopy.differentAddress,
  'signupFormCopy.resendLink': signupFormCopy.resendLink,
  'resendVerificationCopy.accepted': resendVerificationCopy.accepted,
  'signupFormCopy.javaScriptRequired': signupFormCopy.javaScriptRequired,
} as const;
// Founder-authorised 2026-10-26: the success-panel body is 21 words. It is
// the only exception, and only to the line budget.
const signupStateBudgetExceptions = ['signupFormCopy.successStep'];

function signupStateOverBudget(exceptions: readonly string[]): string[] {
  return [
    ...Object.entries(signupStateHeadings).filter(
      ([, heading]) => words(heading) > 7,
    ),
    ...Object.entries(signupStateLines).filter(
      ([key, line]) => words(line) > 20 && !exceptions.includes(key),
    ),
  ].map(([key]) => key);
}

test('signup state copy stays inside its budgets, with one named exception', () => {
  assert.deepEqual(signupStateOverBudget(signupStateBudgetExceptions), []);
});

test('the signup copy-budget exception is narrow: without it the success body fails', () => {
  assert.deepEqual(signupStateBudgetExceptions, ['signupFormCopy.successStep']);
  assert.equal(words(signupFormCopy.successStep), 21);
  assert.deepEqual(signupStateOverBudget([]), ['signupFormCopy.successStep']);
});

test('referral and prize copy derives its figures from injected source values', () => {
  assert.equal(rewardLadder.coupon.firstSteps[0]?.count, 3);
  assert.equal(rewardLadder.coupon.firstSteps[0]?.percent, '5%');
  const changed = landingRewardLadder({
    ...ladderPresentationConfiguration,
    ladder: {
      ...couponLadder,
      unlocks: [4, 25, 46],
      stepPercent: 6,
      stepReferrals: 4,
      maximumPercent: 24,
      expiryYears: 6,
    },
    waveOneReferrals: 7,
  });
  assert.equal(
    changed.access.referrals,
    'After that, 7 confirmed referrals get you in.',
  );
  assert.equal(changed.access.timing, rewardLadder.access.timing);
  assert.equal(changed.coupon.firstSteps[0]?.count, 4);
  assert.equal(changed.coupon.firstSteps[0]?.percent, '6%');
  assert.match(changed.coupon.steps, /6% every 4 more.*up to 24%/u);
  assert.match(changed.coupon.moreCoupons ?? '', /at 25 and 46/u);
  assert.match(changed.coupon.held, /first order, for 6 years/u);
  const policy = {
    boxRequiredForEveryone: false,
    referralEntryWithoutGiveawayBox: false,
  };
  const renderedPrize = landingGiveaway(giveawayRules, true, policy);
  assert.equal(renderedPrize.heading, '5 bundles worth about €300 each');
  const updatedPrize = landingGiveaway(
    {
      ...giveawayRules,
      prizeCount: 7,
      prizeApproxRetailValueEur: 400,
      html: giveawayRules.html.replace('1 September', '2 September'),
    },
    true,
    policy,
  );
  assert.equal(updatedPrize.heading, '7 bundles worth about €400 each');
  assert.equal(updatedPrize.prizeCount, 7);
  assert.equal(updatedPrize.drawDate, 'Draw on 2 September 2027');
});

test('landing copy and markup carry no countdown, scarcity, position or exit-intent mechanic', async () => {
  const sources = await Promise.all([
    readFile(new URL('../src/copy/landing.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8'),
  ]);
  for (const source of sources) {
    assert.doesNotMatch(
      source,
      /countdown|limited spots|spots left|your position|exit.intent/iu,
    );
  }
});
