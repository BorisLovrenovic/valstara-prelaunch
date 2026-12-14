import { presentReferralStatus } from '../src/server/referral/status-presentation.ts';
import assert from 'node:assert/strict';
import test from 'node:test';

import frenchCopy from '../src/copy/languages/fr.ts';
import { couponLadder } from '../src/server/referral/config.ts';
import {
  earlyAccess,
  ladderPresentationConfiguration,
  ladderPresentationFor,
  ladderProgress,
  landingLadder,
  memberReferralIncentives,
} from '../src/server/referral/ladder-presentation.ts';

// E11.7-04: the ladder copy every surface shows, from configuration; since
// the founder's decision of 2026-12-13, one referral coupon per referral.

test('the progress line follows the founder’s figures at every step', () => {
  const cases: readonly (readonly [number, string])[] = [
    [0, '3 more confirmed referrals to your 5% referral coupon.'],
    [2, '1 more confirmed referral to your 5% referral coupon.'],
    [
      3,
      'You have 1 referral coupon. 3 more confirmed referrals to raise your level to 10%.',
    ],
    [
      4,
      'You have 2 referral coupons. 2 more confirmed referrals to raise your level to 10%.',
    ],
    [
      7,
      'You have 5 referral coupons. 2 more confirmed referrals to raise your level to 15%.',
    ],
    [
      12,
      'You have 10 referral coupons. 3 more confirmed referrals to raise your level to 25%.',
    ],
    [
      17,
      'You have 15 referral coupons. 1 more confirmed referral to raise your level to 30%.',
    ],
    [18, 'You have 16 referral coupons. Your level is at its 30% maximum.'],
    [20, 'You have 18 referral coupons. Your level is at its 30% maximum.'],
  ];
  for (const [count, line] of cases)
    assert.equal(ladderProgress(count).line, line, `${count} referrals`);
});

test('the progress names the level, the coupons and the next step', () => {
  assert.deepEqual(ladderProgress(0).next, {
    from: 0,
    target: 3,
    remaining: 3,
    percent: 5,
    ownCoupon: true,
  });
  const seven = ladderProgress(7);
  assert.equal(seven.level, 10);
  assert.equal(seven.couponCount, 5);
  assert.deepEqual(seven.coupons, [
    { percent: 5, count: 4 },
    { percent: 10, count: 1 },
  ]);
  assert.deepEqual(seven.next, {
    from: 6,
    target: 9,
    remaining: 2,
    percent: 15,
    ownCoupon: false,
  });
  assert.equal(ladderProgress(18).next, null);
  assert.equal(ladderProgress(2).level, 0);
});

test('every ladder progress carries the first-order condition and the configured expiry', () => {
  for (const count of [0, 3, 25, 60]) {
    const { held } = ladderProgress(count);
    assert.match(held, /as your referred friends place first orders/u);
    assert.match(
      held,
      new RegExp(`last ${couponLadder.expiryYears} years after launch`, 'u'),
    );
  }
  assert.match(
    ladderProgress(3, {
      ...ladderPresentationConfiguration,
      ladder: { ...couponLadder, expiryYears: 7 },
    }).held,
    /last 7 years/u,
  );
});

test('a changed ladder changes the progress line, with no figure fixed in copy', () => {
  const configuration = {
    ...ladderPresentationConfiguration,
    ladder: {
      ...couponLadder,
      ownCouponAt: 2,
      stepReferrals: 2,
      stepPercent: 7,
      maximumPercent: 20,
    },
  };
  // Levels 7, 14, then capped at 20.
  assert.equal(
    ladderProgress(0, configuration).line,
    '2 more confirmed referrals to your 7% referral coupon.',
  );
  assert.equal(
    ladderProgress(5, configuration).line,
    'You have 4 referral coupons. 1 more confirmed referral to raise your level to 20%.',
  );
  assert.equal(
    ladderProgress(6, configuration).line,
    'You have 5 referral coupons. Your level is at its 20% maximum.',
  );
});

test('early access says why a member is in wave 1, or exactly what earns it', () => {
  assert.deepEqual(
    earlyAccess({
      accessWindow: 'wave-1',
      verificationOrderWindow: 'wave-1',
      confirmedReferrals: 0,
    }),
    {
      inWaveOne: true,
      reason: 'first_members',
      remaining: 0,
      timing: 'Early access opens on 12 September 2027.',
      line: 'You have early access as one of the first 1,000 verified members.',
    },
  );
  assert.equal(
    earlyAccess({
      accessWindow: 'wave-1',
      verificationOrderWindow: 'wave-3',
      confirmedReferrals: 5,
    }).line,
    'You have early access for reaching 3 confirmed referrals.',
  );
  // The founder's example (2026-11-17).
  assert.equal(
    earlyAccess({
      accessWindow: 'wave-3',
      verificationOrderWindow: 'wave-3',
      confirmedReferrals: 1,
    }).line,
    '2 more confirmed referrals to get early access.',
  );
  assert.equal(
    earlyAccess({
      accessWindow: 'wave-2',
      verificationOrderWindow: 'wave-2',
      confirmedReferrals: 2,
    }).line,
    '1 more confirmed referral to get early access.',
  );
  // The first-1,000 place outlasts a void that drops the count to zero.
  assert.equal(
    earlyAccess({
      accessWindow: 'wave-1',
      verificationOrderWindow: 'wave-1',
      confirmedReferrals: 0,
    }).inWaveOne,
    true,
  );
  // Stored wave 1 with no recorded reason still says wave 1, without a why.
  assert.equal(
    earlyAccess({
      accessWindow: 'wave-1',
      verificationOrderWindow: null,
      confirmedReferrals: 0,
    }).line,
    'You have early access.',
  );
});

test('early access figures come from configuration', () => {
  const changed = earlyAccess(
    {
      accessWindow: 'wave-2',
      verificationOrderWindow: 'wave-2',
      confirmedReferrals: 1,
    },
    {
      ...ladderPresentationConfiguration,
      waveOneReferrals: 5,
    },
  );
  assert.equal(changed.line, '4 more confirmed referrals to get early access.');
  assert.match(
    earlyAccess(
      {
        accessWindow: 'wave-1',
        verificationOrderWindow: 'wave-1',
        confirmedReferrals: 0,
      },
      {
        ...ladderPresentationConfiguration,
        bands: [
          { maximumVerificationOrder: 2_500, window: 'wave-1' },
          { maximumVerificationOrder: 5_000, window: 'wave-2' },
          { maximumVerificationOrder: 15_000, window: 'wave-3' },
          { maximumVerificationOrder: null, window: 'wave-4' },
        ],
      },
    ).line,
    /first 2,500 verified members/u,
  );
});

test('early-access timing is conditional for qualified and unqualified members', () => {
  for (const confirmedReferrals of [0, 3]) {
    const access = earlyAccess({
      accessWindow: 'wave-2',
      verificationOrderWindow: 'wave-2',
      confirmedReferrals,
    });
    assert.equal(access.inWaveOne, confirmedReferrals === 3);
    assert.equal(access.timing, 'Early access opens on 12 September 2027.');
  }
});

test('only a qualified member sees the compact handover label', () => {
  for (const confirmedReferrals of [0, 3]) {
    const view = presentReferralStatus({
      subscriberStatus: 'verified',
      accessWindow: 'wave-2',
      verificationOrderWindow: 'wave-2',
      confirmedReferrals,
      giveawayEntries: 0,
      ownRank: null,
      referralLink: 'https://valstara.com/?ref=FIXTURE',
    });
    assert.equal(
      view.fields.find(({ key }) => key === 'earlyAccess')?.value,
      confirmedReferrals === 3 ? '12 Sept 2027' : 'Not yet',
    );
  }
});

test("the landing ladder states the own coupon, the friends' coupons, the level and wave 1 from configuration", () => {
  assert.deepEqual(landingLadder(), {
    threshold: 3,
    percent: 5,
    qualifiesForWaveOne: true,
    sentence: '3 confirmed referrals → early access and a 5% coupon',
    steps:
      'Then each friend gets a first-order coupon at your level, and so do you. Levels rise 5% every 3 referrals, to 30%.',
    waveOne: 'Early access opens on 12 September 2027.',
    held: "Your coupons unlock one per friend's first order, for 5 years after launch.",
  });
  // A wave-1 threshold apart from the own coupon gets its own line.
  const apart = landingLadder({
    ...ladderPresentationConfiguration,
    ladder: { ...couponLadder, ownCouponAt: 4 },
    waveOneReferrals: 3,
  });
  assert.equal(apart.qualifiesForWaveOne, false);
  assert.equal(apart.sentence, '4 confirmed referrals → a 5% coupon');
  assert.equal(
    apart.waveOne,
    '3 confirmed referrals also get you early access. Early access opens on 12 September 2027.',
  );
});

test('the member referral card offers early access only to a member without it, then states the level', () => {
  const friendCoupons =
    'After your first 3, each new friend who confirms gets a first-order coupon at your level, and so do you.';
  const levels =
    'Your level starts at 5% and rises 5% every 3 confirmed referrals, up to 30%.';
  const entry =
    'Each friend who joins through your link and confirms also gives you 1 more giveaway entry.';
  const held =
    'Coupons become usable one by one, as your referred friends place first orders, and last 5 years after launch.';
  assert.deepEqual(
    memberReferralIncentives({
      confirmedReferrals: 1,
      inWaveOne: false,
      referralEarnsEntry: true,
    }),
    {
      heading: 'What you get for referring',
      lead: 'Refer 3 friends who join and confirm: early access on 12 September 2027 and a 5% referral coupon.',
      points: [
        'Your first referral coupon takes an extra 5% off one order.',
        friendCoupons,
        levels,
        entry,
      ],
      held,
    },
  );
  // A member who already has early access is offered the coupon alone, and
  // no entry is promised while a referral earns none.
  const early = memberReferralIncentives({
    confirmedReferrals: 0,
    inWaveOne: true,
    referralEarnsEntry: false,
  });
  assert.equal(
    early.lead,
    'Refer 3 friends who join and confirm, and you get a 5% referral coupon.',
  );
  assert.equal(early.points.includes(entry), false);
  // From the own coupon on, the card states the member's level.
  for (const [count, percent] of [
    [3, 5],
    [7, 10],
    [30, 30],
  ] as const) {
    assert.equal(
      memberReferralIncentives({
        confirmedReferrals: count,
        inWaveOne: true,
        referralEarnsEntry: true,
      }).lead,
      `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.`,
    );
  }
  // When wave 1 needs a different count, the coupon offer stands alone.
  assert.equal(
    memberReferralIncentives(
      { confirmedReferrals: 0, inWaveOne: false, referralEarnsEntry: false },
      {
        ...ladderPresentationConfiguration,
        ladder: { ...couponLadder, ownCouponAt: 4 },
        waveOneReferrals: 3,
      },
    ).lead,
    'Refer 4 friends who join and confirm, and you get a 5% referral coupon.',
  );
});

test('early access formats the first-members limit in French', () => {
  const configuration = ladderPresentationFor({
    language: 'fr',
    published: ['fr'],
    copy: frenchCopy,
  });
  const status = earlyAccess(
    {
      accessWindow: 'wave-1',
      verificationOrderWindow: 'wave-1',
      confirmedReferrals: 0,
    },
    configuration,
  );
  assert.equal(status.reason, 'first_members');
  assert.equal(
    status.line,
    frenchCopy['referral-ladder'].referralLadderCopy.waveOne.firstMembers(
      '1\u202f000',
    ),
  );
});
