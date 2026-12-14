export const accessWindows = ['wave-1', 'wave-2', 'wave-3', 'wave-4'] as const;
export type AccessWindow = (typeof accessWindows)[number];
export interface AccessWindowBand {
  readonly maximumVerificationOrder: number | null;
  readonly window: AccessWindow;
}

/**
 * The referral coupons (founder, 2026-12-13, replacing the three-coupon ladder
 * of 2026-11-17; ADR-025 as amended). At `ownCouponAt` confirmed referrals a
 * member earns their own coupon at the first level. Each later confirmed
 * referral earns one more coupon for the member and one for the friend, both
 * at the member's level when that friend confirmed. The level starts at
 * `stepPercent` and rises by it every `stepReferrals` confirmed referrals, up
 * to `maximumPercent`. This is configuration, not schema: changing a figure or
 * the launch date needs no migration.
 */
export interface CouponLadder {
  /** Confirmed referrals that earn the member's own coupon. */
  readonly ownCouponAt: number;
  /** Confirmed referrals between one level and the next. */
  readonly stepReferrals: number;
  /** The first level, and what every step adds. */
  readonly stepPercent: number;
  readonly maximumPercent: number;
  /** The configured public-launch date, `YYYY-MM-DD` in UTC. */
  readonly publicLaunchDate: string;
  /** A coupon expires this many years after the public-launch date. */
  readonly expiryYears: number;
}

export const couponLadder: CouponLadder = Object.freeze({
  ownCouponAt: 3,
  stepReferrals: 3,
  stepPercent: 5,
  maximumPercent: 30,
  publicLaunchDate: '2027-12-12',
  expiryYears: 5,
});

/**
 * The configured early-access date, `YYYY-MM-DD` in UTC (founder, 2026-12-12:
 * early access opens on 12 September 2027 for every member who holds it, three
 * months before the public launch on 12 December 2027).
 */
export const earlyAccessDate = '2027-09-12';

/** One coupon a member holds: its place in the order earned, and its percent. */
export interface LadderCoupon {
  readonly number: number;
  readonly percent: number;
}

function assertCount(count: number, name: string): void {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`A ${name} must be a non-negative integer.`);
  }
}

/**
 * The member's coupon level at a confirmed, non-voided referral count: 0 below
 * `ownCouponAt`, then the first level, rising every `stepReferrals`.
 */
export function couponLevel(
  confirmedReferrals: number,
  ladder: CouponLadder = couponLadder,
): number {
  assertCount(confirmedReferrals, 'confirmed referral count');
  assertCouponLadder(ladder);
  if (confirmedReferrals < ladder.ownCouponAt) return 0;
  const steps = Math.floor(
    (confirmedReferrals - ladder.ownCouponAt) / ladder.stepReferrals,
  );
  return Math.min(ladder.maximumPercent, ladder.stepPercent * (steps + 1));
}

/** How many coupons a member holds at a confirmed, non-voided count. */
export function couponCount(
  confirmedReferrals: number,
  ladder: CouponLadder = couponLadder,
): number {
  assertCount(confirmedReferrals, 'confirmed referral count');
  assertCouponLadder(ladder);
  return Math.max(0, confirmedReferrals - ladder.ownCouponAt + 1);
}

/**
 * The percent of a member's coupon by its number. Coupon 1 is their own, at
 * the first level; coupon n after it was earned by their referral number
 * `ownCouponAt + n - 1`, at the level they held before that referral.
 */
export function couponPercent(
  number: number,
  ladder: CouponLadder = couponLadder,
): number {
  if (!Number.isInteger(number) || number < 1) {
    throw new RangeError('A coupon number must be a positive integer.');
  }
  return couponLevel(ladder.ownCouponAt + Math.max(number - 2, 0), ladder);
}

/**
 * Every coupon a confirmed, non-voided referral count earns the member, in the
 * order earned. The count is the only input, so a void that lowers it voids
 * the latest coupons, and an un-void restores them exactly.
 */
export function computeCouponLadder(
  confirmedReferrals: number,
  ladder: CouponLadder = couponLadder,
): readonly LadderCoupon[] {
  return Array.from(
    { length: couponCount(confirmedReferrals, ladder) },
    (_, index) => ({
      number: index + 1,
      percent: couponPercent(index + 1, ladder),
    }),
  );
}

/**
 * The coupon a referred friend gets, by their place in the member's confirmed,
 * non-voided referrals in confirmation order: none up to `ownCouponAt`, then
 * the member's level before them, which is the percent of the coupon the
 * member earns for them.
 */
export function friendCouponPercent(
  position: number,
  ladder: CouponLadder = couponLadder,
): number | null {
  if (!Number.isInteger(position) || position < 1) {
    throw new RangeError('A referral position must be a positive integer.');
  }
  assertCouponLadder(ladder);
  return position <= ladder.ownCouponAt
    ? null
    : couponLevel(position - 1, ladder);
}

/**
 * Every coupon's expiry: five years (configured) after the configured
 * public-launch date, at 00:00 UTC. The founder sets the real date in the
 * configuration at handoff, and the export carries the computed instant.
 */
export function couponExpiresAt(ladder: CouponLadder = couponLadder): Date {
  assertCouponLadder(ladder);
  const [year, month, day] = ladder.publicLaunchDate.split('-').map(Number);
  return new Date(Date.UTC(year! + ladder.expiryYears, month! - 1, day!));
}

export function assertCouponLadder(ladder: CouponLadder): void {
  if (!Number.isInteger(ladder.ownCouponAt) || ladder.ownCouponAt < 1) {
    throw new RangeError(
      'The own coupon must need a positive whole number of referrals.',
    );
  }
  if (!Number.isInteger(ladder.stepReferrals) || ladder.stepReferrals < 1) {
    throw new RangeError(
      'A coupon step must be a positive whole number of referrals.',
    );
  }
  if (
    !Number.isInteger(ladder.stepPercent) ||
    !Number.isInteger(ladder.maximumPercent) ||
    ladder.stepPercent < 1 ||
    ladder.maximumPercent < ladder.stepPercent ||
    ladder.maximumPercent > 100
  ) {
    throw new RangeError(
      'Coupon percents must be whole numbers from the step up to at most 100.',
    );
  }
  if (!Number.isInteger(ladder.expiryYears) || ladder.expiryYears < 1) {
    throw new RangeError(
      'A coupon expiry must be a positive whole number of years.',
    );
  }
  const launch = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(ladder.publicLaunchDate);
  if (
    launch === null ||
    new Date(`${ladder.publicLaunchDate}T00:00:00.000Z`)
      .toISOString()
      .slice(0, 10) !== ladder.publicLaunchDate
  ) {
    throw new RangeError(
      'The public-launch date must be a valid YYYY-MM-DD date.',
    );
  }
}

/**
 * Confirmed, non-voided referrals that put a member in wave 1 (founder,
 * 2026-11-17). Configuration, like the ladder.
 */
export const waveOneReferralThreshold = 3;

/**
 * A member's access window: wave 1 when their verification-order window is
 * wave 1 (the first 1,000, which no void removes) or their confirmed,
 * non-voided referrals reach the threshold; otherwise the window their
 * verification order gave them. Partner-based wave 1 is added by E11.7-07.
 */
export function accessWindowForReferrals(
  verificationOrderWindow: AccessWindow,
  confirmedReferrals: number,
  threshold: number = waveOneReferralThreshold,
): AccessWindow {
  if (!Number.isInteger(confirmedReferrals) || confirmedReferrals < 0) {
    throw new RangeError(
      'A confirmed referral count must be a non-negative integer.',
    );
  }
  if (!Number.isInteger(threshold) || threshold < 1) {
    throw new RangeError('The wave-1 threshold must be a positive integer.');
  }
  return confirmedReferrals >= threshold ? 'wave-1' : verificationOrderWindow;
}

export const referralCodeAlphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const referralCodeLength = 12;

/**
 * Founder-confirmed ADR-025 distribution. The final band has no upper bound.
 * Keeping the thresholds as data makes campaign tuning a configuration-only
 * change while the handoff values remain closed by AccessWindow.
 */
export const accessWindowBands: readonly AccessWindowBand[] = Object.freeze([
  { maximumVerificationOrder: 1_000, window: 'wave-1' },
  { maximumVerificationOrder: 5_000, window: 'wave-2' },
  { maximumVerificationOrder: 15_000, window: 'wave-3' },
  { maximumVerificationOrder: null, window: 'wave-4' },
]);

/**
 * The window a member's verification order gives them, assigned once at
 * verification and never changed (ADR-025's bands; founder D1, 2026-11-17).
 */
export function accessWindowForVerificationOrder(
  verificationOrder: number,
  bands: readonly AccessWindowBand[] = accessWindowBands,
): AccessWindow {
  if (!Number.isInteger(verificationOrder) || verificationOrder < 1) {
    throw new RangeError('Verification order must be a positive integer.');
  }
  assertAccessWindowBands(bands);

  const band = bands.find(
    ({ maximumVerificationOrder }) =>
      maximumVerificationOrder === null ||
      verificationOrder <= maximumVerificationOrder,
  );
  if (band === undefined) {
    throw new RangeError('Access-window configuration must cover every order.');
  }

  return band.window;
}

function assertAccessWindowBands(bands: readonly AccessWindowBand[]): void {
  if (
    bands.length !== accessWindows.length ||
    bands.some((band, index) => band.window !== accessWindows[index])
  ) {
    throw new RangeError(
      'Access-window configuration must contain each handoff wave in order.',
    );
  }

  let previousMaximum = 0;
  for (const [index, band] of bands.entries()) {
    if (band.maximumVerificationOrder === null) {
      if (index !== bands.length - 1) {
        throw new RangeError(
          'Only the final access-window band may be unbounded.',
        );
      }
      continue;
    }
    if (
      !Number.isInteger(band.maximumVerificationOrder) ||
      band.maximumVerificationOrder <= previousMaximum
    ) {
      throw new RangeError(
        'Access-window thresholds must be increasing positive integers.',
      );
    }
    previousMaximum = band.maximumVerificationOrder;
  }
}
