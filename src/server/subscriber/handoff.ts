import { isDeepStrictEqual } from 'node:util';

import { createAuditService } from '../audit/service.ts';
import {
  findVerifiedSubscribersForRecompute,
  handoffBatchSize,
  handoffRecomputeBatchSize,
  ineligibleDiscountVoidBatchSize,
  legacyBonusVoidBatchSize,
  lockVerifiedSubscriberForRecompute,
  openHandoffSnapshot,
  openUnsubscribeTokenSnapshot,
  voidIneligibleDiscountBatch,
  voidLegacyBonusBatch,
} from '../db/handoff.ts';
import type { DatabaseConnection, DatabasePool } from '../db/pool.ts';
import {
  createReferralCouponRepository,
  type CouponSummary,
} from '../db/referral-coupon.ts';
import { withTransaction } from '../db/transaction.ts';
import { couponExpiresAt, type AccessWindow } from '../referral/config.ts';
import {
  recomputeReferralRewards,
  referralRewardConfiguration,
  type ReferralRewardConfiguration,
} from '../referral/rewards.ts';

export interface HandoffCustomer {
  readonly type: 'customer';
  readonly email: string;
  readonly email_normalised: string;
  readonly referral_tier: number;
  readonly referral_code: string | null;
  readonly confirmed_referrals: number;
  readonly category_preference: readonly string[] | null;
  readonly survey_version: string | null;
  readonly source: string | null;
  readonly marketing_consent_at: string | null;
  readonly marketing_consent_version: string | null;
  readonly marketing_consent_source: string | null;
  readonly access_window: AccessWindow;
  readonly subslush_customer: boolean;
  readonly groups: readonly string[];
}

/**
 * One held coupon a member earned by referring (E11.7-03, as amended by the
 * founder on 2026-12-13). The main platform makes the owner's coupons usable
 * one at a time, in `coupon_number` order, as each of the owner's exported
 * confirmed referred people places a first order, until `expires_at`: five
 * years after the configured public-launch date (ADR-012, as amended).
 */
export interface HandoffCoupon {
  readonly type: 'held_coupon';
  readonly coupon_id: string;
  readonly subscriber_id: string;
  readonly email_normalised: string;
  readonly coupon_number: number;
  readonly percent: number;
  readonly state: 'held';
  readonly outcome: 'carried_to_storefront';
  readonly expires_at: string;
}

/**
 * One held coupon a referred friend got for joining through a member's link
 * (founder, 2026-12-13). The main platform applies it to the friend's own
 * order, until `expires_at`.
 */
export interface HandoffFriendCoupon {
  readonly type: 'friend_coupon';
  readonly coupon_id: string;
  readonly subscriber_id: string;
  readonly email_normalised: string;
  readonly percent: number;
  readonly state: 'held';
  readonly outcome: 'carried_to_storefront';
  readonly expires_at: string;
}

export interface HandoffConfirmedReferral {
  readonly type: 'confirmed_referral';
  readonly referrer_email_normalised: string;
  readonly referred_email_normalised: string;
}

export interface HandoffUnsubscribeToken {
  readonly type: 'unsubscribe_token';
  readonly token_sha256: string;
  readonly email_normalised: string;
  readonly origin_kind: 'marketing' | 'transactional';
  readonly expires_at: string;
}

export type HandoffRecord =
  | HandoffCustomer
  | HandoffCoupon
  | HandoffFriendCoupon
  | HandoffConfirmedReferral
  | HandoffUnsubscribeToken;

export interface HandoffCounts {
  readonly customers: number;
  readonly heldCoupons: number;
  readonly heldFriendCoupons: number;
  readonly confirmedReferrals: number;
  readonly unsubscribeTokens: number;
  readonly voidedIneligibleDiscounts: number;
  readonly voidedLegacyBonusEntries: number;
  /** Verified subscribers whose coupons or access window the recompute changed. */
  readonly recomputedRewards: number;
}

interface RewardState {
  readonly coupons: CouponSummary;
  readonly friend_coupons: CouponSummary;
  readonly access_window: AccessWindow | null;
}

function couponState(summary: CouponSummary): CouponSummary {
  return {
    held: summary.held.map(({ percent, count }) => ({ percent, count })),
    void: summary.void,
  };
}

/**
 * Recomputes one verified subscriber's coupons and wave from their confirmed,
 * non-voided edges under the configured ladder (D-047), under the row lock the
 * caller holds. A change to the coupons or the access window is audited with
 * the handoff actor and both states; the first-1,000 place is kept by the
 * recompute itself.
 */
async function recomputeForHandoff(
  connection: DatabaseConnection,
  subscriberId: string,
  actor: string,
  rewards: ReferralRewardConfiguration,
  now: Date,
): Promise<boolean> {
  const coupons = createReferralCouponRepository(connection);
  const before: RewardState = {
    coupons: couponState(await coupons.summariseCoupons(subscriberId)),
    friend_coupons: couponState(
      await coupons.summariseFriendCoupons(subscriberId),
    ),
    access_window:
      (await coupons.findWaves(subscriberId))?.access_window ?? null,
  };
  const recomputed = await recomputeReferralRewards(connection, subscriberId, {
    actor,
    configuration: rewards,
    now,
  });
  const after: RewardState = {
    coupons: couponState(recomputed.coupons),
    friend_coupons: couponState(recomputed.friendCoupons),
    access_window: recomputed.accessWindow,
  };
  if (isDeepStrictEqual(before, after)) return false;
  await createAuditService(connection).record({
    action: 'handoff.rewards_recomputed',
    actor,
    subjectType: 'subscriber',
    subjectId: subscriberId,
    detail: {
      before: {
        coupons: couponState(before.coupons),
        friend_coupons: couponState(before.friend_coupons),
        access_window: before.access_window,
      },
      after: {
        coupons: couponState(after.coupons),
        friend_coupons: couponState(after.friend_coupons),
        access_window: after.access_window,
      },
    },
  });
  return true;
}

export async function exportHandoff(
  database: DatabasePool,
  actor: string,
  writeRecord: (record: HandoffRecord) => Promise<void>,
  finishOutput: () => Promise<void>,
  clock: () => Date = () => new Date(),
  rewards: ReferralRewardConfiguration = referralRewardConfiguration,
): Promise<HandoffCounts> {
  if (actor.trim() === '') throw new Error('A handoff actor is required.');
  // Every coupon expires five years after the configured public-launch date;
  // the founder sets the real date in configuration at handoff (E11.7-03).
  const expiresAt = couponExpiresAt(rewards.ladder).toISOString();
  const audit = createAuditService(database);
  let voidedLegacyBonusEntries = 0;
  for (;;) {
    const voided = await voidLegacyBonusBatch(
      database,
      async (connection, row) => {
        await createAuditService(connection).record({
          action: 'handoff.bonus_entries_voided',
          actor,
          subjectType: 'milestone_award',
          subjectId: row.id,
          detail: {
            reason: 'bonus_entries_unqualifiable_under_published_rules',
          },
        });
      },
    );
    voidedLegacyBonusEntries += voided;
    if (voided < legacyBonusVoidBatchSize) break;
  }

  let voidedIneligibleDiscounts = 0;
  for (;;) {
    const voided = await voidIneligibleDiscountBatch(
      database,
      async (connection, row) => {
        await createAuditService(connection).record({
          action: 'handoff.discount_voided',
          actor,
          subjectType: 'milestone_award',
          subjectId: row.id,
          detail: { reason: row.reason },
        });
      },
    );
    voidedIneligibleDiscounts += voided;
    if (voided < ineligibleDiscountVoidBatchSize) break;
  }

  // D-047: the daily repair reaches at most 1,000 subscribers a run, so before
  // the snapshot every verified subscriber's coupons and wave are recomputed
  // under the configured ladder, read in keyset pages of at most 1,000. Each
  // subscriber is locked and recomputed in its own transaction: a recompute
  // share-locks the subscriber's confirmed friends, so a transaction that held
  // one subscriber while it waited for the next could hold a friend that a
  // confirmation's recompute needs while waiting for that confirmation's
  // referrer, and deadlock with it.
  let recomputedRewards = 0;
  let recomputeAfter: string | null = null;
  for (;;) {
    const ids = await findVerifiedSubscribersForRecompute(
      database,
      recomputeAfter,
    );
    const now = clock();
    for (const id of ids) {
      const changed = await withTransaction(
        database,
        async (connection) =>
          (await lockVerifiedSubscriberForRecompute(connection, id)) &&
          recomputeForHandoff(connection, id, actor, rewards, now),
      );
      if (changed) recomputedRewards += 1;
    }
    if (ids.length < handoffRecomputeBatchSize) break;
    recomputeAfter = ids[ids.length - 1]!;
  }

  const snapshot = await openHandoffSnapshot(database);
  try {
    await audit.record({
      action: 'export.run',
      actor,
      subjectType: 'handoff',
      subjectId: null,
      detail: {
        customer_count: snapshot.customerCount,
        held_coupon_count: snapshot.couponCount,
        held_friend_coupon_count: snapshot.friendCouponCount,
        confirmed_referral_count: snapshot.referralCount,
        coupon_expires_at: expiresAt,
        voided_ineligible_discounts: voidedIneligibleDiscounts,
        voided_legacy_bonus_entries: voidedLegacyBonusEntries,
      },
    });
    let customers = 0;
    let customerAfter: string | null = null;
    while (customers < snapshot.customerCount) {
      const page = await snapshot.customers(customerAfter);
      if (page.length === 0)
        throw new Error('Handoff customer snapshot ended early.');
      if (
        page.length > handoffBatchSize ||
        customers + page.length > snapshot.customerCount
      )
        throw new Error(
          'Handoff customer page exceeded its count or batch cap.',
        );
      for (const row of page) {
        if (
          row.access_window === null ||
          !['wave-1', 'wave-2', 'wave-3', 'wave-4'].includes(row.access_window)
        ) {
          throw new Error(
            'Verified handoff customer has no valid access wave.',
          );
        }
        const accessWindow = row.access_window as AccessWindow;
        await writeRecord({
          type: 'customer',
          email: row.email,
          email_normalised: row.email_normalised,
          referral_tier: row.referral_tier,
          referral_code: row.referral_code,
          confirmed_referrals: row.confirmed_referrals,
          category_preference: row.category_preference,
          survey_version: row.survey_version,
          source: row.source,
          marketing_consent_at: row.marketing_consent_at?.toISOString() ?? null,
          marketing_consent_version: row.marketing_consent_version,
          marketing_consent_source: row.marketing_consent_source,
          access_window: accessWindow,
          subslush_customer: row.subslush_customer,
          groups: row.subslush_customer
            ? [accessWindow, 'subslush-legacy']
            : [accessWindow],
        });
        customers += 1;
        customerAfter = row.id;
      }
    }
    let heldCoupons = 0;
    let couponAfter: string | null = null;
    while (heldCoupons < snapshot.couponCount) {
      const page = await snapshot.coupons(couponAfter);
      if (page.length === 0)
        throw new Error('Handoff coupon snapshot ended early.');
      if (
        page.length > handoffBatchSize ||
        heldCoupons + page.length > snapshot.couponCount
      )
        throw new Error('Handoff coupon page exceeded its count or batch cap.');
      for (const row of page) {
        await writeRecord({
          type: 'held_coupon',
          coupon_id: row.id,
          subscriber_id: row.subscriber_id,
          email_normalised: row.email_normalised,
          coupon_number: row.coupon_number,
          percent: row.percent,
          state: 'held',
          outcome: 'carried_to_storefront',
          expires_at: expiresAt,
        });
        heldCoupons += 1;
        couponAfter = row.id;
      }
    }
    let heldFriendCoupons = 0;
    let friendCouponAfter: string | null = null;
    while (heldFriendCoupons < snapshot.friendCouponCount) {
      const page = await snapshot.friendCoupons(friendCouponAfter);
      if (page.length === 0)
        throw new Error('Handoff friend coupon snapshot ended early.');
      if (
        page.length > handoffBatchSize ||
        heldFriendCoupons + page.length > snapshot.friendCouponCount
      )
        throw new Error(
          'Handoff friend coupon page exceeded its count or batch cap.',
        );
      for (const row of page) {
        await writeRecord({
          type: 'friend_coupon',
          coupon_id: row.id,
          subscriber_id: row.subscriber_id,
          email_normalised: row.email_normalised,
          percent: row.percent,
          state: 'held',
          outcome: 'carried_to_storefront',
          expires_at: expiresAt,
        });
        heldFriendCoupons += 1;
        friendCouponAfter = row.id;
      }
    }
    let confirmedReferrals = 0;
    let referralAfter: string | null = null;
    while (confirmedReferrals < snapshot.referralCount) {
      const page = await snapshot.referrals(referralAfter);
      if (page.length === 0)
        throw new Error('Handoff referral snapshot ended early.');
      if (
        page.length > handoffBatchSize ||
        confirmedReferrals + page.length > snapshot.referralCount
      )
        throw new Error(
          'Handoff referral page exceeded its count or batch cap.',
        );
      for (const row of page) {
        await writeRecord({
          type: 'confirmed_referral',
          referrer_email_normalised: row.referrer_email_normalised,
          referred_email_normalised: row.referred_email_normalised,
        });
        confirmedReferrals += 1;
        referralAfter = row.id;
      }
    }
    const tokens = await openUnsubscribeTokenSnapshot(database, clock());
    let unsubscribeTokens = 0;
    try {
      let tokenAfter: string | null = null;
      while (unsubscribeTokens < tokens.count) {
        const page = await tokens.page(tokenAfter);
        if (
          page.length === 0 ||
          page.length > handoffBatchSize ||
          unsubscribeTokens + page.length > tokens.count
        )
          throw new Error(
            'Unsubscribe token snapshot count or batch cap changed.',
          );
        for (const row of page) {
          if (row.provider !== 'brevo' && row.provider !== 'resend')
            throw new Error(
              'Unsubscribe token has an unknown origin provider.',
            );
          await writeRecord({
            type: 'unsubscribe_token',
            token_sha256: row.token_hash.toString('hex'),
            email_normalised: row.email_normalised,
            origin_kind:
              row.provider === 'brevo' ? 'marketing' : 'transactional',
            expires_at: row.expires_at.toISOString(),
          });
          unsubscribeTokens += 1;
          tokenAfter = row.id;
        }
      }
    } finally {
      await tokens.close();
    }
    await finishOutput();
    await withTransaction(database, async (connection) => {
      const carryAudit = createAuditService(connection);
      let audited = 0;
      let auditAfter: string | null = null;
      while (audited < snapshot.couponCount) {
        const page = await snapshot.coupons(auditAfter);
        if (
          page.length === 0 ||
          page.length > handoffBatchSize ||
          audited + page.length > snapshot.couponCount
        )
          throw new Error(
            'Handoff coupon audit snapshot did not match the export.',
          );
        for (const row of page) {
          await carryAudit.record({
            action: 'handoff.coupon_carried',
            actor,
            subjectType: 'referral_coupon',
            subjectId: row.id,
            detail: {
              outcome: 'carried_to_storefront',
              expires_at: expiresAt,
            },
          });
          audited += 1;
          auditAfter = row.id;
        }
      }
      let friendAudited = 0;
      let friendAuditAfter: string | null = null;
      while (friendAudited < snapshot.friendCouponCount) {
        const page = await snapshot.friendCoupons(friendAuditAfter);
        if (
          page.length === 0 ||
          page.length > handoffBatchSize ||
          friendAudited + page.length > snapshot.friendCouponCount
        )
          throw new Error(
            'Handoff friend coupon audit snapshot did not match the export.',
          );
        for (const row of page) {
          await carryAudit.record({
            action: 'handoff.friend_coupon_carried',
            actor,
            subjectType: 'referral_friend_coupon',
            subjectId: row.id,
            detail: {
              outcome: 'carried_to_storefront',
              expires_at: expiresAt,
            },
          });
          friendAudited += 1;
          friendAuditAfter = row.id;
        }
      }
    });
    return {
      customers,
      heldCoupons,
      heldFriendCoupons,
      confirmedReferrals,
      unsubscribeTokens,
      voidedIneligibleDiscounts,
      voidedLegacyBonusEntries,
      recomputedRewards,
    };
  } finally {
    await snapshot.close();
  }
}
