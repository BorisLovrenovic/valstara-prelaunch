import { createAuditService } from '../audit/service.ts';
import type { DatabaseConnection } from '../db/pool.ts';
import { createReferralRepository } from '../db/referral.ts';
import { createPartnerAttributionRepository } from '../db/partner-attribution.ts';
import {
  createReferralCouponRepository,
  referralCouponInsertBatch,
  type CouponSummary,
} from '../db/referral-coupon.ts';

import {
  accessWindowForReferrals,
  assertCouponLadder,
  couponCount,
  couponLadder,
  waveOneReferralThreshold,
  type AccessWindow,
  type CouponLadder,
} from './config.ts';

// E11.7-03, as amended by the founder on 2026-12-13: the referral coupons (the
// member's and their friends') and wave 1 are derived state. This is their one recompute, called inside the
// transaction of every confirmation (ReferralService.confirm), every void and
// un-void (ReferralVoidService), every retroactive partner attribution
// (createPartnerActivationJob), the daily repair (recomputeCounters) and the
// handoff's recompute of every verified subscriber (exportHandoff, D-047), so
// the stored coupons and wave always equal what the current confirmed,
// non-voided count gives.

/** The figures the recompute applies: configuration, not schema. */
export interface ReferralRewardConfiguration {
  readonly ladder: CouponLadder;
  /** Confirmed, non-voided referrals that put a member in wave 1. */
  readonly waveOneReferrals: number;
}

export const referralRewardConfiguration: ReferralRewardConfiguration =
  Object.freeze({
    ladder: couponLadder,
    waveOneReferrals: waveOneReferralThreshold,
  });

export interface ReferralRewardRecompute {
  readonly confirmedReferrals: number;
  /** The member's own coupons after the recompute. */
  readonly coupons: CouponSummary;
  /** The coupons their friends hold through their referrals, after it. */
  readonly friendCoupons: CouponSummary;
  /** The access window after the recompute; null before verification. */
  readonly accessWindow: AccessWindow | null;
  /** True when any stored value differed and was rewritten. */
  readonly changed: boolean;
}

export interface ReferralRewardRecomputeOptions {
  /** Who caused the change, recorded on any wave change. */
  readonly actor: string;
  readonly now: Date;
  readonly configuration?: ReferralRewardConfiguration;
}

/**
 * Recomputes one referrer's confirmed count, tier cache, coupons, their
 * friends' coupons and their access window from their confirmed, non-voided
 * edges. The caller holds the referrer's row lock in the same transaction, so
 * concurrent confirmations and voids for one referrer serialise and each
 * recompute sees the others.
 *
 * Coupons only ever move along `couponTransitions`: a coupon is created held,
 * changes its percent when the configuration does, falls to void when the
 * count falls below it, and returns to held. The SQL writes no other state,
 * and the database refuses `settled` (ADR-012).
 */
export async function recomputeReferralRewards(
  connection: DatabaseConnection,
  subscriberId: string,
  options: ReferralRewardRecomputeOptions,
): Promise<ReferralRewardRecompute> {
  const configuration = options.configuration ?? referralRewardConfiguration;
  const { ladder } = configuration;
  assertCouponLadder(ladder);
  const referrals = createReferralRepository(connection);
  const coupons = createReferralCouponRepository(connection);

  const confirmedReferrals = await referrals.countConfirmedEdges(subscriberId);
  const tier = await referrals.findSettledReferralTier(subscriberId);
  let changed = await referrals.repairReferralCounterAndTier(
    subscriberId,
    confirmedReferrals,
    tier,
  );

  const target = couponCount(confirmedReferrals, ladder);
  if ((await coupons.voidCouponsAbove(subscriberId, target, options.now)) > 0) {
    changed = true;
  }
  // Every held coupon is checked, so a drifted percent or a configuration
  // change is corrected too; one statement per bounded batch.
  for (let start = 1; start <= target;) {
    const end = Math.min(target, start + referralCouponInsertBatch - 1);
    if (
      (await coupons.holdCoupons(
        subscriberId,
        start,
        end,
        ladder,
        options.now,
      )) > 0
    ) {
      changed = true;
    }
    start = end + 1;
  }
  // The friends' coupons by position, after the member's own: voids first,
  // then one statement per bounded batch of positions.
  if (
    (await coupons.voidFriendCoupons(subscriberId, ladder, options.now)) > 0
  ) {
    changed = true;
  }
  for (let start = ladder.ownCouponAt + 1; start <= confirmedReferrals;) {
    const end = Math.min(
      confirmedReferrals,
      start + referralCouponInsertBatch - 1,
    );
    if (
      (await coupons.holdFriendCoupons(
        subscriberId,
        start,
        end,
        ladder,
        options.now,
      )) > 0
    ) {
      changed = true;
    }
    start = end + 1;
  }

  const waves = await coupons.findWaves(subscriberId);
  if (waves === null) {
    throw new Error('A referral recompute subscriber could not be read.');
  }
  let accessWindow = waves.access_window;
  // A member with no recorded verification-order window has not verified
  // through E3-07; their window is assigned at verification, not here.
  if (waves.verification_order_window !== null) {
    const perks =
      await createPartnerAttributionRepository(connection).findPerks(
        subscriberId,
      );
    const window =
      perks?.active_partner || perks?.welcome_discount_pct != null
        ? 'wave-1'
        : accessWindowForReferrals(
            waves.verification_order_window,
            confirmedReferrals,
            configuration.waveOneReferrals,
          );
    if (window !== waves.access_window) {
      await requireOne(coupons.setAccessWindow(subscriberId, window));
      await createAuditService(connection).record({
        action: 'referral.access_window_recalculated',
        actor: options.actor,
        detail: {
          confirmedReferrals,
          fromWindow: waves.access_window,
          toWindow: window,
          verificationOrderWindow: waves.verification_order_window,
        },
        subjectId: subscriberId,
        subjectType: 'subscriber',
      });
      accessWindow = window;
      changed = true;
    }
  }

  return {
    accessWindow,
    changed,
    confirmedReferrals,
    coupons: await coupons.summariseCoupons(subscriberId),
    friendCoupons: await coupons.summariseFriendCoupons(subscriberId),
  };
}

async function requireOne(write: Promise<number>): Promise<void> {
  if ((await write) !== 1) {
    throw new Error('A referral reward recompute write did not apply.');
  }
}
