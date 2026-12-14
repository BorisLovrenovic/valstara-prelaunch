import type { DatabaseConnection } from './pool.ts';
import type { AccessWindow } from '../referral/config.ts';
import type { CouponState } from '../referral/reward-state.ts';

// E11.7-03: the SQL behind the coupon ladder and wave 1. The recompute
// (src/server/referral/rewards.ts) owns the rules; this file only reads and
// writes the rows.

/**
 * The ladder's figures as the SQL reads them: the recompute passes the
 * configured ladder, and a test holds these expressions to the TypeScript
 * rule in `src/server/referral/config.ts` for every count.
 */
export interface CouponLadderParameters {
  readonly ownCouponAt: number;
  readonly stepReferrals: number;
  readonly stepPercent: number;
  readonly maximumPercent: number;
}

/**
 * The level at a confirmed count, as SQL: 0 below the own coupon, then the
 * first level, rising every step. `$2`..`$5` are the four parameters, in the
 * order `ladderValues` gives them.
 */
export function couponLevelSql(count: string): string {
  return `(CASE WHEN ${count} < $2::int THEN 0 ELSE LEAST($5::int, $4::int * (1 + (${count} - $2::int) / $3::int)) END)`;
}

/** A member's coupon `number` percent, as SQL: `couponPercent`. */
export function couponPercentSql(number: string): string {
  return couponLevelSql(`($2::int + GREATEST(${number} - 2, 0))`);
}

/** A friend's coupon percent at `position`, as SQL: `friendCouponPercent`. */
export function friendCouponPercentSql(position: string): string {
  return couponLevelSql(`(${position} - 1)`);
}

function ladderValues(ladder: CouponLadderParameters): readonly number[] {
  return [
    ladder.ownCouponAt,
    ladder.stepReferrals,
    ladder.stepPercent,
    ladder.maximumPercent,
  ];
}

/**
 * Coupons a recompute inserts in one statement. A referrer's count rises one
 * confirmation at a time, so a recompute normally inserts one; a repair or the
 * handoff after a configuration change may insert more, in batches of this.
 */
export const referralCouponInsertBatch = 500;

/** A member's coupons or their friends', counted by state and percent. */
export type CouponSummary = {
  /** Held coupons per percent, lowest percent first. */
  readonly held: readonly {
    readonly percent: number;
    readonly count: number;
  }[];
  readonly void: number;
};

export interface ReferralWaveRow {
  readonly access_window: AccessWindow | null;
  readonly verification_order_window: AccessWindow | null;
}

export interface ReferralCouponRepository {
  /** The member's own coupons, counted. */
  summariseCoupons(subscriberId: string): Promise<CouponSummary>;
  /** The coupons the member's friends hold through the member's referrals. */
  summariseFriendCoupons(referrerId: string): Promise<CouponSummary>;
  /** Voids every held coupon past `count`. Returns the rows changed. */
  voidCouponsAbove(
    subscriberId: string,
    count: number,
    now: Date,
  ): Promise<number>;
  /**
   * Holds coupons `from`..`to` at their percent: inserts a missing one, and
   * corrects a void one or a wrong percent. Returns the rows changed. At most
   * `referralCouponInsertBatch` numbers per call.
   */
  holdCoupons(
    subscriberId: string,
    from: number,
    to: number,
    ladder: CouponLadderParameters,
    now: Date,
  ): Promise<number>;
  /**
   * Voids every held friend coupon of one referrer's referrals that no
   * longer earns one: a voided referral, a moved position, or a friend whose
   * erasure is requested or done. Returns the rows changed.
   */
  voidFriendCoupons(
    referrerId: string,
    ladder: CouponLadderParameters,
    now: Date,
  ): Promise<number>;
  /**
   * Holds the friend coupons of positions `from`..`to` in one referrer's
   * confirmation order at their percent: inserts a missing one, and corrects
   * a void one or a wrong percent. Returns the rows changed. At most
   * `referralCouponInsertBatch` positions per call.
   */
  holdFriendCoupons(
    referrerId: string,
    from: number,
    to: number,
    ladder: CouponLadderParameters,
    now: Date,
  ): Promise<number>;
  findWaves(subscriberId: string): Promise<ReferralWaveRow | null>;
  setAccessWindow(subscriberId: string, window: AccessWindow): Promise<number>;
  /** Records the verification-order window once, with the access window it gives. */
  assignVerificationOrderWindow(
    subscriberId: string,
    window: AccessWindow,
  ): Promise<number>;
}

async function summarise(
  database: DatabaseConnection,
  text: string,
  id: string,
): Promise<CouponSummary> {
  // One row per state and percent: at most one void row and one per level.
  const rows = await database.list<{
    state: CouponState;
    percent: number | null;
    count: number;
  }>({ text, values: [id] }, 102);
  return {
    held: rows
      .filter((row) => row.state === 'held' && row.percent !== null)
      .map((row) => ({ percent: row.percent!, count: row.count }))
      .sort((left, right) => left.percent - right.percent),
    void: rows
      .filter((row) => row.state === 'void')
      .reduce((total, row) => total + row.count, 0),
  };
}

/** Coupon numbers or friend positions `from`..`to`, at most one batch. */
function assertBoundedRange(from: number, to: number): void {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 1 ||
    to < from ||
    to - from + 1 > referralCouponInsertBatch
  ) {
    throw new RangeError('A coupon batch must be a bounded range.');
  }
}

/**
 * The friend coupons one referrer's confirmed, non-voided member referrals
 * earn, by position in confirmation order ($1 the referrer, $2..$5 the
 * ladder). A window function cannot sit beside a row lock, so the friends are
 * locked in their own step; a friend whose erasure is requested or done is
 * skipped under that share lock. The query sits inside each statement, which
 * starts as a command, not a result set.
 */
function friendCouponTarget(positions: string): string {
  return `
    WITH ranked AS MATERIALIZED (
      SELECT edge.id, edge.referred_id, edge.partner_id,
        row_number() OVER (ORDER BY edge.confirmed_at, edge.id)::int AS position
      FROM referral_edge edge
      WHERE edge.referrer_id = $1 AND edge.state = 'confirmed'
        AND edge.voided_at IS NULL
    ), friends AS MATERIALIZED (
      SELECT friend.id
      FROM subscriber friend
      WHERE friend.id IN (SELECT referred_id FROM ranked)
        AND friend.status NOT IN ('erasure_pending', 'erased')
      FOR SHARE
    )
    SELECT ranked.id AS edge_id, ranked.referred_id,
      ${friendCouponPercentSql('ranked.position')} AS percent
    FROM ranked JOIN friends ON friends.id = ranked.referred_id
    WHERE ranked.position > $2::int AND ranked.partner_id IS NULL ${positions}`;
}

export function createReferralCouponRepository(
  database: DatabaseConnection,
): ReferralCouponRepository {
  return {
    summariseCoupons(subscriberId) {
      return summarise(
        database,
        `
          SELECT state, percent, count(*)::int AS count
          FROM referral_coupon
          WHERE subscriber_id = $1
          GROUP BY state, percent
        `,
        subscriberId,
      );
    },

    summariseFriendCoupons(referrerId) {
      return summarise(
        database,
        `
          SELECT coupon.state, coupon.percent, count(*)::int AS count
          FROM referral_friend_coupon coupon
          JOIN referral_edge edge ON edge.id = coupon.edge_id
          WHERE edge.referrer_id = $1
          GROUP BY coupon.state, coupon.percent
        `,
        referrerId,
      );
    },

    voidCouponsAbove(subscriberId, count, now) {
      return database.execute({
        text: `
          UPDATE referral_coupon
          SET state = 'void', percent = NULL,
            updated_at = GREATEST($3, created_at)
          WHERE subscriber_id = $1 AND coupon_number > $2 AND state = 'held'
        `,
        values: [subscriberId, count, now],
      });
    },

    holdCoupons(subscriberId, from, to, ladder, now) {
      assertBoundedRange(from, to);
      return database.execute({
        text: `
          INSERT INTO referral_coupon (
            id, subscriber_id, coupon_number, percent, state, created_at, updated_at
          )
          SELECT gen_random_uuid(), $1, number, ${couponPercentSql('number')},
            'held', $8, $8
          FROM generate_series($6::int, $7::int) AS number
          ON CONFLICT (subscriber_id, coupon_number) DO UPDATE
          SET state = 'held', percent = EXCLUDED.percent,
            updated_at = GREATEST(EXCLUDED.updated_at, referral_coupon.created_at)
          WHERE referral_coupon.state <> 'held'
            OR referral_coupon.percent <> EXCLUDED.percent
        `,
        values: [subscriberId, ...ladderValues(ladder), from, to, now],
      });
    },

    voidFriendCoupons(referrerId, ladder, now) {
      return database.execute({
        text: `
          UPDATE referral_friend_coupon coupon
          SET state = 'void', percent = NULL,
            updated_at = GREATEST($6, coupon.created_at)
          FROM referral_edge edge
          WHERE edge.id = coupon.edge_id AND edge.referrer_id = $1
            AND coupon.state = 'held'
            AND coupon.edge_id NOT IN (
              SELECT target.edge_id FROM (${friendCouponTarget('')}) target
            )
        `,
        values: [referrerId, ...ladderValues(ladder), now],
      });
    },

    holdFriendCoupons(referrerId, from, to, ladder, now) {
      assertBoundedRange(from, to);
      return database.execute({
        text: `
          INSERT INTO referral_friend_coupon (
            id, subscriber_id, edge_id, percent, state, created_at, updated_at
          )
          SELECT gen_random_uuid(), target.referred_id, target.edge_id,
            target.percent, 'held', $6, $6
          FROM (${friendCouponTarget('AND ranked.position BETWEEN $7::int AND $8::int')}) target
          ON CONFLICT (edge_id) DO UPDATE
          SET state = 'held', percent = EXCLUDED.percent,
            updated_at = GREATEST(EXCLUDED.updated_at, referral_friend_coupon.created_at)
          WHERE referral_friend_coupon.state <> 'held'
            OR referral_friend_coupon.percent <> EXCLUDED.percent
        `,
        values: [referrerId, ...ladderValues(ladder), now, from, to],
      });
    },

    findWaves(subscriberId) {
      return database.readOne<ReferralWaveRow>({
        text: `
          SELECT access_window, verification_order_window
          FROM subscriber
          WHERE id = $1
        `,
        values: [subscriberId],
      });
    },

    setAccessWindow(subscriberId, window) {
      return database.execute({
        text: `
          UPDATE subscriber
          SET access_window = $2, updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
        `,
        values: [subscriberId, window],
      });
    },

    assignVerificationOrderWindow(subscriberId, window) {
      return database.execute({
        text: `
          UPDATE subscriber
          SET verification_order_window = $2, access_window = $2,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $1 AND verification_order_window IS NULL
        `,
        values: [subscriberId, window],
      });
    },
  };
}
