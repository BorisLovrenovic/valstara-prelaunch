import assert from 'node:assert/strict';
import test from 'node:test';
import { landingCopy } from '../src/copy/landing.ts';

import {
  agePolicyFor,
  giveawayBoxPolicy,
  holdsOwnEntries,
  referralEarnsEntry,
} from '../src/server/giveaway/age-policy.ts';
import { landingGiveaway } from '../src/server/giveaway/landing-presentation.ts';
import {
  ladderPresentationConfiguration,
  landingRewardLadder,
} from '../src/server/referral/ladder-presentation.ts';

const rules = {
  rulesVersion: 'VAL-GW-LAUNCH-20261126-r1',
  html: '<p>Winners are drawn on <strong>1 September 2027</strong> by a computer process.</p>',
  prizeCount: 5,
  prizeApproxRetailValueEur: 300,
};

test('the access and coupon rewards read independent configured member, referral and ladder thresholds', () => {
  const { access, coupon } = landingRewardLadder();
  assert.deepEqual(access, {
    members: 'Be one of the first 1,000 members',
    referrals: 'Refer 3 friends',
  });
  assert.equal(coupon.heading, 'Up to 30% extra off');
  assert.equal(coupon.equation, 'Coupon, up to 30% off');
  assert.deepEqual(
    coupon.firstSteps.map(({ count, percent }) => [count, percent]),
    [
      [3, '5%'],
      [6, '10%'],
      [9, '15%'],
      [12, '20%'],
      [15, '25%'],
      [18, '30%'],
    ],
  );
  assert.deepEqual(coupon.laterCoupons, [
    { name: 'Coupon 2', count: '21 referrals' },
    { name: 'Coupon 3', count: '39 referrals' },
  ]);

  const configuration = {
    ...ladderPresentationConfiguration,
    bands: ladderPresentationConfiguration.bands.map((band) =>
      band.window === 'wave-1'
        ? { ...band, maximumVerificationOrder: 1_250 }
        : band,
    ),
    waveOneReferrals: 7,
    ladder: {
      ...ladderPresentationConfiguration.ladder,
      unlocks: [4],
      stepPercent: 6,
      stepReferrals: 4,
      maximumPercent: 20,
      expiryYears: 6,
    },
  };
  const changed = landingRewardLadder(configuration);
  assert.deepEqual(changed.access, {
    members: 'Be one of the first 1,250 members',
    referrals: 'Refer 7 friends',
  });
  assert.equal(changed.coupon.heading, 'Up to 20% extra off');
  assert.equal(changed.coupon.equation, 'Coupon, up to 20% off');
  assert.deepEqual(changed.coupon.firstSteps, [
    { count: 4, percent: '6%', fraction: 0.3 },
    { count: 8, percent: '12%', fraction: 0.6 },
    { count: 12, percent: '18%', fraction: 0.9 },
    { count: 16, percent: '20%', fraction: 1 },
  ]);
  assert.deepEqual(changed.coupon.laterCoupons, []);
  assert.match(changed.coupon.condition, /their first order/u);
  assert.throws(
    () => landingRewardLadder({ ...configuration, bands: [] }),
    /wave 1/iu,
  );
});

test('the giveaway heading, tiles and draw date follow the active rules', () => {
  const policy = {
    boxRequiredForEveryone: false,
    referralEntryWithoutGiveawayBox: false,
  };
  const changed = landingGiveaway(
    {
      ...rules,
      html: rules.html
        .replace('<p>', '<p>The draw uses eligible entries.\n')
        .replace('1 September 2027', '2 October 2027'),
      prizeCount: 1,
      prizeApproxRetailValueEur: 349.5,
    },
    true,
    policy,
  );
  assert.equal(changed.heading, '1 bundle worth about €349.5 each');
  assert.equal(changed.prizeCount, 1);
  assert.equal(changed.drawDate, 'Draw on 2 October 2027');
  assert.throws(
    () => landingGiveaway({ ...rules, html: '' }, true, policy),
    /missing the draw date/u,
  );
});

test('the giveaway row explains legacy entry, separate opt-in and rollback', async () => {
  const cases = [
    {
      age13: false,
      ruleBox: false,
      referral: true,
      setting: false,
      entry: '1 entry when you verify, 1 more for each friend who verifies.',
      bonus:
        'Friends who joined under the 13+ policy need a giveaway opt-in by confirmation.',
    },
    {
      age13: false,
      ruleBox: false,
      referral: true,
      setting: true,
      entry: '1 entry when you verify, 1 more for each friend who verifies.',
      bonus: null,
    },
    {
      age13: false,
      ruleBox: false,
      referral: false,
      setting: true,
      entry: '1 entry when you verify.',
      bonus: null,
    },
    {
      age13: true,
      ruleBox: false,
      referral: true,
      setting: false,
      entry: 'Verify and tick the separate giveaway box to get 1 entry.',
      bonus:
        'Get 1 more per friend who verifies and has opted in by confirmation.',
    },
    {
      age13: true,
      ruleBox: false,
      referral: true,
      setting: true,
      entry: 'Verify and tick the separate giveaway box to get 1 entry.',
      bonus:
        "Get 1 more per friend who verifies. Your friend's opt-in is optional.",
    },
    {
      age13: false,
      ruleBox: true,
      referral: true,
      setting: false,
      entry: 'Verify and tick the separate giveaway box to get 1 entry.',
      bonus:
        'Get 1 more per friend who verifies and has opted in by confirmation.',
    },
    {
      age13: true,
      ruleBox: false,
      referral: false,
      setting: false,
      entry: 'Verify and tick the separate giveaway box to get 1 entry.',
      bonus: null,
    },
  ];
  for (const { age13, ruleBox, referral, setting, entry, bonus } of cases) {
    const policy = await giveawayBoxPolicy(
      { isEnabled: async () => age13 },
      { entryRequiresGiveawayBox: ruleBox },
      {
        reviewedWordingInPlace: false,
        referralEntryWithoutGiveawayBox: setting,
      },
    );
    const row = landingGiveaway(rules, referral, policy);
    assert.equal(row.entry, entry);
    assert.equal(
      row.ownEntryCondition,
      age13 || ruleBox
        ? null
        : 'Members who joined under the 13+ policy also need a giveaway opt-in.',
    );
    assert.equal(row.referralEntry, bonus);
  }
});

test('legacy rollback explains the opt-in retained by a previously admitted 13+ friend', async () => {
  const friend = {
    admissionAgePolicy: agePolicyFor(true),
    giveawayOptInAt: null,
    giveawayOptInSource: null,
  };
  const policy = await giveawayBoxPolicy({ isEnabled: async () => false }, {});
  const confirmedAt = new Date('2027-01-01T00:00:00Z');

  assert.equal(policy.boxRequiredForEveryone, false);
  assert.equal(policy.referralEntryWithoutGiveawayBox, false);
  assert.equal(holdsOwnEntries(friend, policy), false);
  assert.equal(referralEarnsEntry(friend, confirmedAt, policy), false);

  const row = landingGiveaway(rules, true, policy);
  assert.equal(
    row.referralEntry,
    'Friends who joined under the 13+ policy need a giveaway opt-in by confirmation.',
  );
  assert.equal(
    row.ownEntryCondition,
    'Members who joined under the 13+ policy also need a giveaway opt-in.',
  );
});

// Founder decision 2026-12-13: store-credit prizes, and rules that retire
// the giveaway box enter every verified member aged 13 or over.
test('store-credit rules that retire the box show the credit, the plain entry lines and 13 and over', () => {
  const storeCredit = { ...rules, prizeForm: 'store-credit' as const };
  const retired = {
    boxRequiredForEveryone: false,
    referralEntryWithoutGiveawayBox: true,
    boxRetired: true,
  };
  const copy = landingCopy.rewards;
  assert.deepEqual(landingGiveaway(storeCredit, true, retired), {
    heading: 'Giveaway: €1,500 in store credit',
    prize:
      '5 winners each get €300 to spend on anything in the Valstara store. The credit never expires.',
    prizeCount: 5,
    drawDate: copy.draw('1 September 2027'),
    entry: 'Join the waitlist and confirm your email to get 1 entry.',
    ownEntryCondition: null,
    referralEntry:
      'Want a better chance of winning? Invite friends. Each friend who joins through your referral link and confirms their email gives you 1 more entry.',
    age: '13 and over',
  });
  // Without referrals, no friend line.
  assert.equal(
    landingGiveaway(storeCredit, false, retired).referralEntry,
    null,
  );
  // Rules that keep the box keep the 18+ wording, whatever the prize.
  const legacy = landingGiveaway(storeCredit, true, {
    boxRequiredForEveryone: false,
    referralEntryWithoutGiveawayBox: false,
  });
  assert.equal(legacy.age, copy.age);
  assert.equal(legacy.heading, 'Giveaway: €1,500 in store credit');
  assert.notEqual(legacy.entry, copy.entryOwn);
  // A bundle revision keeps its bundle heading and has no prize line.
  const bundle = landingGiveaway(rules, true, retired);
  assert.equal(bundle.heading, copy.prize(rules));
  assert.equal(bundle.prize, null);
});
