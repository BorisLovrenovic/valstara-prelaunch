import assert from 'node:assert/strict';
import test from 'node:test';

import { referralLadderCopy } from '../src/copy/referral-ladder.ts';
import { verificationCopy } from '../src/copy/verification.ts';
import { couponLadder } from '../src/server/referral/config.ts';
import { ladderPresentationConfiguration } from '../src/server/referral/ladder-presentation.ts';
import { verificationReferralFigures } from '../src/server/referral/verification-presentation.ts';
import type { ReferralStatus } from '../src/server/referral/status.ts';

const baseStatus: ReferralStatus = {
  accessWindow: 'wave-2',
  confirmedReferrals: 0,
  giveawayEntries: 1,
  ownRank: null,
  referralLink: 'https://valstara.com/?ref=TESTREF12345',
  subscriberStatus: 'verified',
  verificationOrderWindow: 'wave-2',
};

test('verification marketing copy stays within the E11.5 scan budget', () => {
  const words = (value: string) => value.trim().split(/\s+/u).length;
  for (const heading of [
    verificationCopy.confirm.body,
    verificationCopy.confirm.pending,
    verificationCopy.complete,
    verificationCopy.invalidHeading,
    verificationCopy.referral.label,
    referralLadderCopy.nextAt(39),
    verificationCopy.survey.heading,
    verificationCopy.status.label,
  ]) {
    assert.ok(words(heading) <= 7, heading);
  }
  for (const line of [
    verificationCopy.confirm.next,
    verificationCopy.completeNext,
    verificationCopy.invalid,
    referralLadderCopy.held(couponLadder.expiryYears),
  ]) {
    assert.ok(words(line) <= 20, line);
  }
  for (const cardText of [
    verificationCopy.referral.link,
    verificationReferralFigures(baseStatus).ladder.line,
    referralLadderCopy.nextOwnPill(5),
    referralLadderCopy.nextLevelPill(30),
    referralLadderCopy.earlyAccessPill,
    // Named rewrite (founder-authorised 2026-12-01, D-109): the wave line is
    // the early-access line /me shows, so every wording it can take is held
    // to the same budget.
    referralLadderCopy.waveOne.firstMembers('1,000'),
    referralLadderCopy.waveOne.referrals(3),
    referralLadderCopy.waveOne.activePartner,
    referralLadderCopy.waveOne.partnerReferral,
    referralLadderCopy.waveOne.other,
    referralLadderCopy.waveOne.notYet(3),
    referralLadderCopy.waveOne.notYet(1),
    ...verificationCopy.survey.categoryOptions.map((option) => option.label),
    ...verificationCopy.survey.frequencyOptions.map((option) => option.label),
  ]) {
    assert.ok(words(cardText) <= 15, cardText);
  }
});

test('a new member sees the first coupon and early access as the next step', () => {
  assert.deepEqual(verificationReferralFigures(baseStatus), {
    accessWindow: 'wave-2',
    ladder: {
      line: '3 more confirmed referrals to your 5% referral coupon.',
      held: 'Coupons become usable one by one, as your referred friends place first orders, and last 5 years after launch.',
      meter: {
        progress: 0,
        span: 3,
        target: 3,
        reward: { percent: 5, ownCoupon: true },
        earlyAccessTiming: 'Early access opens on 12 September 2027.',
      },
    },
  });
  assert.equal(
    verificationReferralFigures({ ...baseStatus, confirmedReferrals: 2 }).ladder
      .meter?.progress,
    2,
  );
});

test('the meter runs from the last step reached to the next', () => {
  const figures = verificationReferralFigures({
    ...baseStatus,
    accessWindow: 'wave-1',
    confirmedReferrals: 7,
  });
  assert.equal(
    figures.ladder.line,
    'You have 5 referral coupons. 2 more confirmed referrals to raise your level to 15%.',
  );
  assert.deepEqual(figures.ladder.meter, {
    progress: 1,
    span: 3,
    target: 9,
    reward: { percent: 15, ownCoupon: false },
    // Already in wave 1, so the next step promises only the coupon.
    earlyAccessTiming: null,
  });
});

test('a first-1,000 member is never promised early access they already have', () => {
  const figures = verificationReferralFigures({
    ...baseStatus,
    accessWindow: 'wave-1',
    verificationOrderWindow: 'wave-1',
  });
  assert.equal(figures.ladder.meter?.earlyAccessTiming, null);
});

test('a complete ladder has no meter', () => {
  const figures = verificationReferralFigures({
    ...baseStatus,
    accessWindow: 'wave-1',
    confirmedReferrals: 60,
  });
  assert.equal(figures.ladder.meter, null);
  assert.equal(
    figures.ladder.line,
    'You have 58 referral coupons. Your level is at its 30% maximum.',
  );
});

test('the figures follow a changed ladder configuration', () => {
  const figures = verificationReferralFigures(
    { ...baseStatus, confirmedReferrals: 5 },
    {
      ...ladderPresentationConfiguration,
      ladder: {
        ...couponLadder,
        ownCouponAt: 4,
        stepPercent: 10,
        stepReferrals: 4,
        maximumPercent: 20,
        expiryYears: 3,
      },
      waveOneReferrals: 4,
    },
  );
  assert.deepEqual(figures.ladder, {
    line: 'You have 2 referral coupons. 3 more confirmed referrals to raise your level to 20%.',
    held: 'Coupons become usable one by one, as your referred friends place first orders, and last 3 years after launch.',
    meter: {
      progress: 1,
      span: 4,
      target: 8,
      reward: { percent: 20, ownCoupon: false },
      earlyAccessTiming: null,
    },
  });
});

test('the meter ends at a wave-1 threshold that falls before the next ladder step', () => {
  const configuration = {
    ...ladderPresentationConfiguration,
    ladder: { ...couponLadder, ownCouponAt: 6 },
    waveOneReferrals: 4,
  };
  const figures = verificationReferralFigures(
    { ...baseStatus, confirmedReferrals: 2 },
    configuration,
  );
  assert.equal(
    figures.ladder.line,
    '4 more confirmed referrals to your 5% referral coupon.',
  );
  assert.deepEqual(figures.ladder.meter, {
    progress: 2,
    span: 4,
    target: 4,
    reward: null,
    earlyAccessTiming: 'Early access opens on 12 September 2027.',
  });
  // Past the threshold, the meter runs on to the ladder step.
  assert.deepEqual(
    verificationReferralFigures(
      { ...baseStatus, confirmedReferrals: 4 },
      configuration,
    ).ladder.meter,
    {
      progress: 4,
      span: 6,
      target: 6,
      reward: { percent: 5, ownCoupon: true },
      earlyAccessTiming: null,
    },
  );
});
