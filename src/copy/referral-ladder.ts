// The coupon ladder and early access in words (E11.7-04). Every figure is passed in
// from the referral configuration; no number is written here.

const referrals = (count: number) =>
  `${count} more confirmed ${count === 1 ? 'referral' : 'referrals'}`;

const earlyAccessOpens = 'Early access opens on 12 September 2027.';

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}%`,
  /** How many coupons the member holds. */
  holding: (count: number) =>
    `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}`,
  /** The next step earns the member's own coupon. */
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} to your ${percent}% referral coupon`,
  /** The next step raises the member's level. */
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} to raise your level to ${percent}%`,
  complete: (percent: number) => `Your level is at its ${percent}% maximum`,
  /** ADR-012's messaging rule: what makes a coupon usable, and for how long. */
  held: (expiryYears: number) =>
    `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.`,
  nextAt: (target: number) => `At ${target} confirmed referrals`,
  /** The /verify meter's reward at its next step. */
  nextOwnPill: (percent: number) => `${percent}% referral coupon`,
  nextLevelPill: (percent: number) => `${percent}% level`,
  earlyAccessPill: 'Early access',
  // The compact early-access value on the member page's fact tile and in
  // emails: the configured early-access date with a short month, so each word
  // fits the tile at 360px (founder dates, 2026-12-12).
  afterHandover: '12 Sept 2027',
  earlyAccessOpens,
  partnerWelcome: {
    named: 'You joined through ',
    namedBenefits: (percent: number) =>
      `: early access and ${percent}% off your first order. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `You have early access as one of the first ${firstMembers} verified members.`,
    referrals: (threshold: number) =>
      `You have early access for reaching ${threshold} confirmed referrals.`,
    activePartner: 'You have early access as an active partner.',
    partnerReferral: 'You have early access through a partner referral.',
    other: 'You have early access.',
    notYet: (remaining: number) =>
      `${referrals(remaining)} to get early access.`,
  },
  landing: {
    /** Read by assistive technology. */
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `${threshold} confirmed referrals → a ${percent}% coupon`
        : `${threshold} confirmed referrals → early access and a ${percent}% coupon`,
    couponLabel: 'coupon',
    /** After the own coupon, in the 45-word coupon question. */
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.`,
    /** The card's own, shorter statement of ADR-012's condition. */
    condition: 'Coupons unlock after your referral places their first order.',
    /** The condition and the expiry, in the questions. */
    held: (expiryYears: number) =>
      `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.`,
    waveOne: (threshold: number) =>
      `${threshold} confirmed referrals also get you early access.`,
  },
  /** The member page's referral card (founder, 2026-12-13). */
  member: {
    heading: 'What you get for referring',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.`,
    offer: (threshold: number, percent: number) =>
      `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.`,
    levelNow: (percent: number) =>
      `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.`,
    ownCoupon: (percent: number) =>
      `Your first referral coupon takes an extra ${percent}% off one order.`,
    friendCoupons: (threshold: number) =>
      `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.`,
    giveawayEntry:
      'Each friend who joins through your link and confirms also gives you 1 more giveaway entry.',
  },
} as const;
