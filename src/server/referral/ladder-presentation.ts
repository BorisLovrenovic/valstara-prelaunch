import type { PageLanguage } from '../languages/routes.ts';
import { pageCopy } from '../languages/copy.ts';
import { landingCopy as englishLandingCopy } from '../../copy/landing.ts';
import { layoutCopy as englishLayoutCopy } from '../../copy/layout.ts';
import { referralLadderCopy as englishReferralLadderCopy } from '../../copy/referral-ladder.ts';

import {
  accessWindowBands,
  accessWindowForReferrals,
  assertCouponLadder,
  computeCouponLadder,
  couponLadder,
  couponLevel,
  earlyAccessDate,
  waveOneReferralThreshold,
  type AccessWindow,
  type AccessWindowBand,
  type CouponLadder,
} from './config.ts';
import type { RulesRevision } from '../giveaway/rules.ts';
import type { GiveawayBoxPolicy } from '../giveaway/age-policy.ts';
import type { PartnerWaveReason } from './status.ts';

/**
 * Everything the ladder copy states, as configuration (E11.7-04). Every
 * surface — the landing page, /verify, /me and the referral emails — reads its
 * figures through this, so changing the configuration changes the copy.
 */
export interface LadderPresentationConfiguration {
  readonly pageLanguage?: PageLanguage;
  readonly ladder: CouponLadder;
  readonly waveOneReferrals: number;
  readonly bands: readonly AccessWindowBand[];
}

export const ladderPresentationConfiguration: LadderPresentationConfiguration =
  Object.freeze({
    ladder: couponLadder,
    waveOneReferrals: waveOneReferralThreshold,
    bands: accessWindowBands,
  });

export function ladderPresentationFor(
  pageLanguage?: PageLanguage,
): LadderPresentationConfiguration {
  return pageLanguage === undefined || pageLanguage.language === 'en'
    ? ladderPresentationConfiguration
    : { ...ladderPresentationConfiguration, pageLanguage };
}

/** Illustrative progress, one confirmed referral short of wave 1. */
export function landingReferralProgress(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
) {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  const target = configuration.waveOneReferrals;
  const count = target - 1;
  return {
    count,
    target,
    line: landingCopy.how.shareLine(target, waveOneMembers(configuration)),
    label: landingCopy.how.illustration.progress(count, target),
  };
}

/** The reassurance line above both signup forms. */
export function landingHeroNote(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): string {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  return landingCopy.hero.note;
}

/** The early-access line in the landing page's banner above the header. */
export function landingEarlyAccessLine(
  referralEnabled: boolean,
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): string {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  const members = waveOneMembers(configuration);
  return referralEnabled
    ? landingCopy.hero.earlyAccess(members, configuration.waveOneReferrals)
    : landingCopy.hero.earlyAccessWithoutReferrals(members);
}

/** The closing signup's launch line, from the configured public-launch date. */
export function landingLaunchLine(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): string {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  return landingCopy.final.launch(launchDates(configuration).publicLaunch);
}

function waveOneMemberLimit(
  configuration: LadderPresentationConfiguration,
): number | null {
  return (
    configuration.bands.find(({ window }) => window === 'wave-1')
      ?.maximumVerificationOrder ?? null
  );
}

/** Wave 1's member limit as the landing page writes it: "1,000". */
function waveOneMembers(
  configuration: LadderPresentationConfiguration,
): string {
  const limit = waveOneMemberLimit(configuration);
  if (limit === null) {
    throw new RangeError('Wave 1 requires a verification-order limit.');
  }
  return limit.toLocaleString(
    configuration.pageLanguage?.language === 'en'
      ? 'en-US'
      : (configuration.pageLanguage?.language ?? 'en-US'),
  );
}

/**
 * Every count at which the member's coupons change level, ascending: the own
 * coupon, then each step until the maximum.
 */
function ladderMarks(ladder: CouponLadder): readonly number[] {
  assertCouponLadder(ladder);
  const levels = Math.ceil(ladder.maximumPercent / ladder.stepPercent);
  return Array.from(
    { length: levels },
    (_, level) => ladder.ownCouponAt + level * ladder.stepReferrals,
  );
}

export interface LadderNextStep {
  /** The count the meter starts from: the last step reached, or 0. */
  readonly from: number;
  /** The count of the next step. */
  readonly target: number;
  readonly remaining: number;
  /** The level the step brings. */
  readonly percent: number;
  /** True when the step earns the member's own coupon, not a higher level. */
  readonly ownCoupon: boolean;
}

/** Held coupons of one percent. */
export interface LadderCouponGroup {
  readonly percent: number;
  readonly count: number;
}

export interface LadderProgress {
  readonly confirmedReferrals: number;
  /** The member's level: the percent of their friends' next coupons; 0 before their own. */
  readonly level: number;
  readonly couponCount: number;
  /** The coupons the count earns, grouped by percent, lowest first. */
  readonly coupons: readonly LadderCouponGroup[];
  readonly next: LadderNextStep | null;
  /** "You have 5 referral coupons. 2 more confirmed referrals to raise your level to 15%." */
  readonly line: string;
  readonly held: string;
}

export function ladderProgress(
  confirmedReferrals: number,
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): LadderProgress {
  const { referralLadderCopy } = pageCopy(
    configuration.pageLanguage,
    'referral-ladder',
    { referralLadderCopy: englishReferralLadderCopy },
  );
  const { ladder } = configuration;
  const earned = computeCouponLadder(confirmedReferrals, ladder);
  const coupons: LadderCouponGroup[] = [];
  for (const { percent } of earned) {
    const group = coupons.at(-1);
    if (group?.percent === percent) {
      coupons[coupons.length - 1] = { percent, count: group.count + 1 };
    } else {
      coupons.push({ percent, count: 1 });
    }
  }
  const marks = ladderMarks(ladder);
  const target = marks.find((mark) => mark > confirmedReferrals);
  const next: LadderNextStep | null =
    target === undefined
      ? null
      : {
          from: marks.filter((mark) => mark <= confirmedReferrals).at(-1) ?? 0,
          target,
          remaining: target - confirmedReferrals,
          percent: couponLevel(target, ladder),
          ownCoupon: target === ladder.ownCouponAt,
        };
  const nextLine =
    next === null
      ? referralLadderCopy.complete(ladder.maximumPercent)
      : next.ownCoupon
        ? referralLadderCopy.nextOwn(next.remaining, next.percent)
        : referralLadderCopy.nextLevel(next.remaining, next.percent);
  return {
    confirmedReferrals,
    level: couponLevel(confirmedReferrals, ladder),
    couponCount: earned.length,
    coupons,
    next,
    line:
      earned.length === 0
        ? `${nextLine}.`
        : `${referralLadderCopy.holding(earned.length)}. ${nextLine}.`,
    held: referralLadderCopy.held(ladder.expiryYears),
  };
}

export type WaveOneReason =
  'first_members' | 'referrals' | PartnerWaveReason | null;

export interface EarlyAccess {
  readonly inWaveOne: boolean;
  readonly reason: WaveOneReason;
  /** Confirmed referrals still needed; 0 in wave 1. */
  readonly remaining: number;
  readonly timing: string;
  readonly line: string;
}

/**
 * Whether the member gets early access, and why or what earns it (founder,
 * 2026-11-17). It applies the recompute's own rule to the member's state.
 */
export function earlyAccess(
  state: {
    readonly accessWindow: AccessWindow | null;
    readonly partnerWaveReason?: PartnerWaveReason | undefined;
    readonly verificationOrderWindow: AccessWindow | null;
    readonly confirmedReferrals: number;
  },
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): EarlyAccess {
  const { referralLadderCopy } = pageCopy(
    configuration.pageLanguage,
    'referral-ladder',
    { referralLadderCopy: englishReferralLadderCopy },
  );
  const threshold = configuration.waveOneReferrals;
  const inWaveOne =
    state.partnerWaveReason !== undefined ||
    (state.verificationOrderWindow === null
      ? state.accessWindow === 'wave-1' || state.confirmedReferrals >= threshold
      : accessWindowForReferrals(
          state.verificationOrderWindow,
          state.confirmedReferrals,
          threshold,
        ) === 'wave-1');
  if (!inWaveOne) {
    const remaining = threshold - state.confirmedReferrals;
    return {
      inWaveOne,
      reason: null,
      remaining,
      timing: referralLadderCopy.earlyAccessOpens,
      line: referralLadderCopy.waveOne.notYet(remaining),
    };
  }
  const reason: WaveOneReason =
    state.verificationOrderWindow === 'wave-1'
      ? 'first_members'
      : state.confirmedReferrals >= threshold
        ? 'referrals'
        : (state.partnerWaveReason ?? null);
  const firstMembers = waveOneMemberLimit(configuration);
  return {
    inWaveOne,
    reason,
    remaining: 0,
    timing: referralLadderCopy.earlyAccessOpens,
    line:
      reason === 'first_members' && firstMembers !== null
        ? referralLadderCopy.waveOne.firstMembers(waveOneMembers(configuration))
        : reason === 'referrals'
          ? referralLadderCopy.waveOne.referrals(threshold)
          : reason === 'active_partner'
            ? referralLadderCopy.waveOne.activePartner
            : reason === 'partner_referral'
              ? referralLadderCopy.waveOne.partnerReferral
              : referralLadderCopy.waveOne.other,
  };
}

export interface LandingLadder {
  readonly threshold: number;
  readonly percent: number;
  /** Set when the own coupon's count also puts a member in wave 1. */
  readonly qualifiesForWaveOne: boolean;
  readonly sentence: string;
  /** How friends' coupons and the level work, in two sentences. */
  readonly steps: string;
  /**
   * When early access opens or, when wave 1's threshold differs from the
   * own coupon's, what earns it.
   */
  readonly waveOne: string;
  readonly held: string;
}

/** The referral coupons in words, from configuration alone. */
export function landingLadder(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): LandingLadder {
  const { referralLadderCopy } = pageCopy(
    configuration.pageLanguage,
    'referral-ladder',
    { referralLadderCopy: englishReferralLadderCopy },
  );
  const { ladder } = configuration;
  assertCouponLadder(ladder);
  const threshold = ladder.ownCouponAt;
  const percent = couponLevel(threshold, ladder);
  const together = configuration.waveOneReferrals === threshold;
  return {
    threshold,
    percent,
    qualifiesForWaveOne: together,
    sentence: referralLadderCopy.landing.sentence(threshold, percent, together),
    steps: referralLadderCopy.landing.steps(
      ladder.stepPercent,
      ladder.stepReferrals,
      ladder.maximumPercent,
    ),
    waveOne: together
      ? referralLadderCopy.earlyAccessOpens
      : `${referralLadderCopy.landing.waveOne(configuration.waveOneReferrals)} ${referralLadderCopy.earlyAccessOpens}`,
    held: referralLadderCopy.landing.held(ladder.expiryYears),
  };
}

/** The landing rewards: early access and the referral coupons. */
export function landingRewardLadder(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
) {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  const { referralLadderCopy } = pageCopy(
    configuration.pageLanguage,
    'referral-ladder',
    { referralLadderCopy: englishReferralLadderCopy },
  );
  const { ladder, waveOneReferrals } = configuration;
  const labels = landingCopy.rewards;
  return {
    access: {
      members: labels.firstMembers(waveOneMembers(configuration)),
      referrals: labels.referralAccess(waveOneReferrals),
    },
    coupon: {
      heading: labels.couponHeading(ladder.maximumPercent),
      line: labels.couponLine,
      equation: labels.couponEquation.coupon(ladder.maximumPercent),
      condition: referralLadderCopy.landing.condition,
    },
  };
}

/**
 * The member page's referral card (founder, 2026-12-13): what referring
 * earns, in words, from configuration and the member's own state. Below the
 * own coupon it offers that coupon, and early access with it while the member
 * lacks it; from the own coupon on it states the member's level.
 */
export function memberReferralIncentives(
  state: {
    readonly confirmedReferrals: number;
    readonly inWaveOne: boolean;
    /** Whether a confirmed referral earns its referrer a giveaway entry now. */
    readonly referralEarnsEntry: boolean;
  },
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
) {
  const { referralLadderCopy } = pageCopy(
    configuration.pageLanguage,
    'referral-ladder',
    { referralLadderCopy: englishReferralLadderCopy },
  );
  const copy = referralLadderCopy.member;
  const { ladder } = configuration;
  const presentation = landingLadder(configuration);
  const level = couponLevel(state.confirmedReferrals, ladder);
  const earlyAccessWithCoupon =
    !state.inWaveOne && presentation.qualifiesForWaveOne;
  return {
    heading: copy.heading,
    lead:
      level > 0
        ? copy.levelNow(level)
        : earlyAccessWithCoupon
          ? copy.offerWithEarlyAccess(
              presentation.threshold,
              presentation.percent,
              launchDates(configuration).earlyAccess,
            )
          : copy.offer(presentation.threshold, presentation.percent),
    points: [
      copy.ownCoupon(presentation.percent),
      copy.friendCoupons(presentation.threshold),
      copy.levels(
        ladder.stepPercent,
        ladder.stepReferrals,
        ladder.maximumPercent,
      ),
      ...(state.referralEarnsEntry ? [copy.giveawayEntry] : []),
    ],
    held: referralLadderCopy.held(ladder.expiryYears),
  };
}

/**
 * The launch dates as the copy names them: "12 September 2027" and
 * "12 December 2027" (founder, 2026-12-12, replacing D-090 Q1 A's conditional
 * early access).
 */
export interface LaunchDates {
  /** The configured early-access date. */
  readonly earlyAccess: string;
  /** The configured public-launch date. */
  readonly publicLaunch: string;
}

const dayLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function utcDay(date: string, name: string): Date {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(date);
  const day =
    parts === null
      ? null
      : new Date(
          Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])),
        );
  if (
    parts === null ||
    day === null ||
    day.getUTCDate() !== Number(parts[3]) ||
    day.getUTCMonth() !== Number(parts[2]) - 1
  ) {
    throw new RangeError(`The ${name} date must be a valid YYYY-MM-DD.`);
  }
  return day;
}

/**
 * The configured early-access and public-launch dates (founder, 2026-12-12:
 * 12 September and 12 December 2027), in the page's language.
 */
export function launchDates(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
  earlyAccess: string = earlyAccessDate,
): LaunchDates {
  const launchDate = utcDay(
    configuration.ladder.publicLaunchDate,
    'public-launch',
  );
  const earlyAccessDay = utcDay(earlyAccess, 'early-access');
  if (earlyAccessDay >= launchDate) {
    throw new RangeError('Early access must open before the public launch.');
  }
  const language = configuration.pageLanguage?.language;
  const label =
    language === undefined || language === 'en'
      ? dayLabel
      : new Intl.DateTimeFormat(language, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        });
  return {
    earlyAccess: label.format(earlyAccessDay),
    publicLaunch: label.format(launchDate),
  };
}

/** One landing-page FAQ item, as the page renders it. */
export interface LandingFaqItem {
  readonly question: string;
  readonly answer: string;
}

/**
 * The flag states and the rules revision the landing FAQ follows (E11.9-11,
 * founder decision 1 of 2026-12-01). They are required: no default shows a
 * gated question.
 */
export interface LandingFaqState {
  /** `referral.enabled`: question 5 and question 4's referral way in. */
  readonly referralEnabled: boolean;
  /** `giveaway.open`: question 6. */
  readonly giveawayOpen: boolean;
  /** The revision `currentRules()` returns, or null while the flag is off. */
  readonly rules: Pick<
    RulesRevision,
    'prizeCount' | 'prizeApproxRetailValueEur' | 'prizeForm'
  > | null;
  /** The policy the Rewards row uses, or null while the giveaway is off. */
  readonly boxPolicy: GiveawayBoxPolicy | null;
}

/**
 * The landing questions (E11.9-11), in the Build's order: ten with every flag
 * on. Each figure comes from its source: the launch date, wave 1 and the
 * coupon ladder from the configuration, the prizes from the current rules
 * revision, the delivery time from the guarantee's first promise.
 */
export function landingFaq(
  state: LandingFaqState,
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): readonly LandingFaqItem[] {
  const { landingCopy } = pageCopy(configuration.pageLanguage, 'landing', {
    landingCopy: englishLandingCopy,
  });
  const { layoutCopy } = pageCopy(configuration.pageLanguage, 'layout', {
    layoutCopy: englishLayoutCopy,
  });
  const { questions, answers } = landingCopy.faq;
  if (state.giveawayOpen && state.rules === null) {
    throw new RangeError('The open giveaway requires its rules revision.');
  }
  if (state.giveawayOpen && state.boxPolicy === null) {
    throw new RangeError('The open giveaway requires its giveaway box policy.');
  }
  const members = waveOneMemberLimit(configuration);
  if (members === null) {
    throw new RangeError('Wave 1 requires a verification-order limit.');
  }
  const ladder = landingLadder(configuration);
  const [delivery] = landingCopy.trust.promises;
  const item = (question: string, answer: string): LandingFaqItem => ({
    question,
    answer,
  });
  return [
    item(questions.price, answers.price),
    item(questions.company, answers.company(layoutCopy.legalLine)),
    item(questions.launch, answers.launch(launchDates(configuration))),
    item(
      questions.earlyAccess,
      state.referralEnabled
        ? `${answers.earlyAccess(members)} ${answers.earlyAccessReferrals(configuration.waveOneReferrals)}`
        : answers.earlyAccess(members),
    ),
    ...(state.referralEnabled
      ? [
          item(
            questions.coupons,
            [
              answers.couponsFirst(ladder.threshold, ladder.percent),
              ladder.steps,
              ladder.held,
            ].join(' '),
          ),
        ]
      : []),
    ...(state.giveawayOpen && state.rules !== null && state.boxPolicy !== null
      ? [
          item(
            questions.giveaway,
            state.boxPolicy.boxRetired === true &&
              state.rules.prizeForm === 'store-credit'
              ? answers.giveawayStoreCredit(
                  state.referralEnabled
                    ? `${landingCopy.rewards.entryOwn} ${landingCopy.rewards.entryReferral}`
                    : landingCopy.rewards.entryOwn,
                  state.rules.prizeCount,
                  state.rules.prizeApproxRetailValueEur,
                )
              : answers.giveaway(
                  state.boxPolicy.boxRequiredForEveryone
                    ? landingCopy.rewards.optInEntry
                    : `${landingCopy.rewards.legacyOwnEntry} ${landingCopy.rewards.legacyOwnEntryCondition}`,
                  state.rules.prizeCount,
                  state.rules.prizeApproxRetailValueEur,
                ),
          ),
        ]
      : []),
    item(questions.cost, answers.cost),
    item(questions.email, answers.email),
    item(questions.delivery, answers.delivery(delivery.line)),
    item(questions.leave, answers.leave),
  ];
}
