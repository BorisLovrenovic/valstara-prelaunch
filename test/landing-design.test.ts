import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { sellerLetters } from '../src/components/landing/seller-letters.ts';
import { heroLead } from '../src/content/landing-hero.ts';
import providerShowcase from '../src/content/provider-showcase.json' with { type: 'json' };
import { landingCopy } from '../src/copy/landing.ts';
import { referralLadderCopy } from '../src/copy/referral-ladder.ts';
import { resendVerificationCopy } from '../src/copy/resend-verification.ts';
import { signupCopy, signupFormCopy } from '../src/copy/signup.ts';
import { couponLadder } from '../src/server/referral/config.ts';
import {
  ladderPresentationConfiguration,
  landingFaq,
  landingHeroNote,
  landingHeroPill,
  landingLadder,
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

// The landing card, step and badge text, by key, under the 15-word card
// budget. E11.9-03 named rewrite (founder-authorised 2026-12-01): the hero's
// trust facts left the hero, and its pill is badge text.
function landingCards(): ReadonlyArray<readonly [key: string, text: string]> {
  const figures = landingRulesFigures();
  const pill = landingHeroPill();
  return [
    ['landingHeroPill()', `${pill.launch} ${pill.wave}`],
    ...landingCopy.how.steps.map(
      (step, index) => [`landingCopy.how.steps[${index}]`, step] as const,
    ),
    ['landingCopy.rewards.accessBody', landingCopy.rewards.accessBody],
    ...[1, 2, 3, 4].map(
      (wave) =>
        [
          `landingCopy.rewards.waveLabel(${wave})`,
          landingCopy.rewards.waveLabel(wave),
        ] as const,
    ),
    ['landingLadder().sentence', landingLadder().sentence],
    ['landingLadder().steps', landingLadder().steps],
    ['landingLadder().moreCoupons', landingLadder().moreCoupons ?? ''],
    ['landingLadder().waveOne', landingLadder().waveOne],
    ['referralLadderCopy.earlyAccessPill', referralLadderCopy.earlyAccessPill],
    ['landingLadder().held', landingLadder().held],
    ['landingCopy.rewards.verifiedOnly', landingCopy.rewards.verifiedOnly],
    ['landingCopy.rewards.prize', landingCopy.rewards.prize(figures)],
    [
      'landingCopy.rewards.freeEntry · age',
      `${landingCopy.rewards.freeEntry} · ${landingCopy.rewards.age}`,
    ],
    ['landingCopy.rewards.rulesLink', landingCopy.rewards.rulesLink],
    // E11.9-11 named rewrite (founder-authorised 2026-12-01, D-119 Q2 A):
    // the support card's response-time line, with no exception.
    ['landingCopy.faq.card.responseTime', landingCopy.faq.card.responseTime],
  ];
}
// Founder-authorised 2026-11-29 (E11.8-05 decision 5, D-091 Q1): the
// referral card's early-access sentence is 17 words. It is the only
// exception, and only to the card budget.
const landingCardBudgetExceptions = ['landingLadder().waveOne'];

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
    'landingCopy.rewards.accessBody': landingCopy.rewards.accessBody,
    'landingLadder().held': landingLadder().held,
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
    landingCopy.rewards.referralHeading,
    landingCopy.rewards.giveawayHeading,
    landingCopy.trust.heading,
    landingCopy.faq.heading,
    landingCopy.final.heading,
    ...landingCopy.trust.promises.map((promise) => promise.title),
  ];
  for (const heading of headings) assert.ok(words(heading) <= 7, heading);

  assert.deepEqual(landingLinesOverBudget(landingLineBudgetExceptions), []);

  assert.deepEqual(landingCardsOverBudget(landingCardBudgetExceptions), []);
  assert.equal(words(landingLadder().waveOne), 17);
  // All ten questions, with every flag on.
  const faq = landingFaq({
    referralEnabled: true,
    giveawayOpen: true,
    rules: landingRulesFigures(),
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
  assert.deepEqual(landingCardBudgetExceptions, ['landingLadder().waveOne']);
  assert.equal(words(landingLadder().waveOne), 17);
  assert.deepEqual(landingCardsOverBudget([]), ['landingLadder().waveOne']);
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
  const ladder = landingLadder();
  assert.match(ladder.sentence, new RegExp(`^${ladder.threshold} `, 'u'));
  assert.match(ladder.sentence, new RegExp(`${ladder.percent}% coupon`, 'u'));
  const changed = landingLadder({
    ...ladderPresentationConfiguration,
    ladder: {
      ...couponLadder,
      unlocks: [4, 25, 46],
      stepPercent: 6,
      stepReferrals: 4,
    },
    waveOneReferrals: 4,
  });
  assert.notEqual(changed.sentence, ladder.sentence);
  assert.match(changed.sentence, /^4 .* 6% coupon$/u);
  assert.match(changed.steps, /6% every 4 more/u);
  assert.match(changed.moreCoupons ?? '', /at 25 and 46/u);
  const rules = { prizeCount: 5, prizeApproxRetailValueEur: 300 };
  const renderedPrize = landingCopy.rewards.prize(rules);
  assert.match(renderedPrize, /5 prizes/u);
  assert.match(renderedPrize, /€300/u);
  assert.notEqual(
    landingCopy.rewards.prize({
      ...rules,
      prizeCount: 7,
      prizeApproxRetailValueEur: 400,
    }),
    renderedPrize,
  );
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
