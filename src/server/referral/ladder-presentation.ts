import { landingCopy } from '../../copy/landing.ts';
import { layoutCopy } from '../../copy/layout.ts';
import { referralLadderCopy } from '../../copy/referral-ladder.ts';

import {
  accessWindowBands,
  accessWindowForReferrals,
  assertCouponLadder,
  computeCouponLadder,
  couponLadder,
  waveOneReferralThreshold,
  type AccessWindow,
  type AccessWindowBand,
  type CouponLadder,
  type LadderCoupon,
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

/** Illustrative progress, one confirmed referral short of wave 1. */
export function landingReferralProgress(
  configuration: Pick<
    LadderPresentationConfiguration,
    'waveOneReferrals'
  > = ladderPresentationConfiguration,
) {
  const target = configuration.waveOneReferrals;
  const count = target - 1;
  return {
    count,
    target,
    line: landingCopy.how.shareLine(target),
    label: landingCopy.how.illustration.progress(count, target),
  };
}

export function landingFooterLine(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): string {
  const limit = waveOneMemberLimit(configuration);
  if (limit === null) {
    throw new RangeError('Wave 1 requires a verification-order limit.');
  }
  return landingCopy.final.intro(limit);
}

/**
 * The note under the hero form (E11.9-03): the wave-1 verification-order
 * limit, from the configuration.
 */
export function landingHeroNote(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): string {
  const limit = waveOneMemberLimit(configuration);
  if (limit === null) {
    throw new RangeError('Wave 1 requires a verification-order limit.');
  }
  return landingCopy.hero.note(limit);
}

/**
 * The hero pill (E11.9-03): the configured public-launch date, then the muted
 * wave-1 half. No early-access date is named (D-088, D-089).
 */
export function landingHeroPill(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): { readonly launch: string; readonly wave: string } {
  return {
    launch: landingCopy.hero.pillLaunch(
      launchDates(configuration).publicLaunch,
    ),
    wave: landingCopy.hero.pillWave,
  };
}

function waveOneMemberLimit(
  configuration: LadderPresentationConfiguration,
): number | null {
  return (
    configuration.bands.find(({ window }) => window === 'wave-1')
      ?.maximumVerificationOrder ?? null
  );
}

/** Every count at which the ladder changes, ascending. */
function ladderMarks(ladder: CouponLadder): readonly number[] {
  assertCouponLadder(ladder);
  const levels = Math.ceil(ladder.maximumPercent / ladder.stepPercent);
  const marks = ladder.unlocks.flatMap((unlock) =>
    Array.from(
      { length: levels },
      (_, level) => unlock + level * ladder.stepReferrals,
    ),
  );
  return [...new Set(marks)].sort((left, right) => left - right);
}

export interface LadderNextStep {
  /** The count the meter starts from: the last step reached, or 0. */
  readonly from: number;
  /** The count of the next step. */
  readonly target: number;
  readonly remaining: number;
  readonly coupon: LadderCoupon;
  /** True when the next step unlocks a coupon rather than raising one. */
  readonly unlocksCoupon: boolean;
}

export interface LadderProgress {
  readonly confirmedReferrals: number;
  readonly coupons: readonly LadderCoupon[];
  readonly next: LadderNextStep | null;
  /** The founder's form: "Coupon 1: 30% · Coupon 2: 10% · 2 more confirmed referrals to 15%." */
  readonly line: string;
  readonly held: string;
}

export function ladderProgress(
  confirmedReferrals: number,
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): LadderProgress {
  const { ladder } = configuration;
  const coupons = computeCouponLadder(confirmedReferrals, ladder);
  const marks = ladderMarks(ladder);
  const target = marks.find((mark) => mark > confirmedReferrals);
  let next: LadderNextStep | null = null;
  if (target !== undefined) {
    const reached = computeCouponLadder(target, ladder);
    const coupon = reached.find(
      (candidate) =>
        coupons.find(({ number }) => number === candidate.number)?.percent !==
        candidate.percent,
    );
    if (coupon === undefined) {
      throw new Error('A ladder step must change one coupon.');
    }
    next = {
      from: marks.filter((mark) => mark <= confirmedReferrals).at(-1) ?? 0,
      target,
      remaining: target - confirmedReferrals,
      coupon,
      unlocksCoupon: !coupons.some(({ number }) => number === coupon.number),
    };
  }
  const parts = [
    ...coupons.map(({ number, percent }) =>
      referralLadderCopy.coupon(number, percent),
    ),
    next === null
      ? referralLadderCopy.complete
      : next.unlocksCoupon
        ? referralLadderCopy.nextCoupon(
            next.remaining,
            next.coupon.number,
            next.coupon.percent,
          )
        : referralLadderCopy.nextPercent(next.remaining, next.coupon.percent),
  ];
  return {
    confirmedReferrals,
    coupons,
    next,
    line: `${parts.join(referralLadderCopy.separator)}.`,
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
        ? referralLadderCopy.waveOne.firstMembers(
            firstMembers.toLocaleString('en-US'),
          )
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
  /** Set when the first coupon's unlock also puts a member in wave 1. */
  readonly qualifiesForWaveOne: boolean;
  readonly sentence: string;
  readonly steps: string;
  readonly moreCoupons: string | null;
  /**
   * When early access opens or, when wave 1's threshold differs from the
   * first unlock, what earns it.
   */
  readonly waveOne: string;
  readonly held: string;
}

/** The landing page's referral card, from configuration alone. */
export function landingLadder(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): LandingLadder {
  const { ladder } = configuration;
  assertCouponLadder(ladder);
  const [threshold, ...later] = ladder.unlocks as [number, ...number[]];
  const together = configuration.waveOneReferrals === threshold;
  return {
    threshold,
    percent: ladder.stepPercent,
    qualifiesForWaveOne: together,
    sentence: referralLadderCopy.landing.sentence(
      threshold,
      ladder.stepPercent,
      together,
    ),
    steps: referralLadderCopy.landing.steps(
      ladder.stepPercent,
      ladder.stepReferrals,
      ladder.maximumPercent,
    ),
    moreCoupons:
      later.length === 0
        ? null
        : referralLadderCopy.landing.moreCoupons(
            later.map((_, index) => index + 2),
            later,
          ),
    waveOne: together
      ? referralLadderCopy.earlyAccessOpens
      : `${referralLadderCopy.landing.waveOne(configuration.waveOneReferrals)} ${referralLadderCopy.earlyAccessOpens}`,
    held: referralLadderCopy.landing.held(ladder.expiryYears),
  };
}

/** The landing Rewards pass and first coupon's picture (E11.9-10). */
export function landingRewardLadder(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
) {
  const firstMembers = waveOneMemberLimit(configuration);
  if (firstMembers === null) {
    throw new RangeError('Wave 1 requires a verification-order limit.');
  }
  const { ladder, waveOneReferrals } = configuration;
  const labels = landingCopy.rewards;
  const members = firstMembers.toLocaleString('en-US');
  const presentation = landingLadder(configuration);
  return {
    access: {
      members: labels.firstMembers(members),
      referrals: labels.referralAccess(waveOneReferrals),
      timing: referralLadderCopy.earlyAccessOpens,
      passMembers: labels.passMembers(members),
      passReferrals: labels.passReferrals(waveOneReferrals),
    },
    coupon: {
      heading: labels.couponHeading(ladder.maximumPercent),
      steps: presentation.steps,
      moreCoupons: presentation.moreCoupons,
      held: presentation.held,
      firstName: referralLadderCopy.couponName(1),
      firstSteps: Array.from(
        { length: Math.ceil(ladder.maximumPercent / ladder.stepPercent) },
        (_, index) => {
          const count = presentation.threshold + index * ladder.stepReferrals;
          const percent = Math.min(
            (index + 1) * ladder.stepPercent,
            ladder.maximumPercent,
          );
          return {
            count,
            percent: referralLadderCopy.percent(percent),
            fraction: percent / ladder.maximumPercent,
          };
        },
      ),
      laterCoupons: ladder.unlocks.slice(1).map((count, index) => ({
        name: referralLadderCopy.couponName(index + 2),
        count: labels.couponAt(count),
      })),
    },
  };
}

/**
 * The launch date as the copy names it: "1 October 2027". No surface names an
 * early-access date (D-090 Q1 A): early access opens after the giveaway awards
 * are resolved and the store handover is verified.
 */
export interface LaunchDates {
  /** The configured public-launch date. */
  readonly publicLaunch: string;
}

const dayLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * The configured public-launch date (founder, 2026-11-28: 1 October 2027;
 * kept by D-090 Q1 A, 2026-11-29).
 */
export function launchDates(
  configuration: LadderPresentationConfiguration = ladderPresentationConfiguration,
): LaunchDates {
  const launch = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(
    configuration.ladder.publicLaunchDate,
  );
  const launchDate =
    launch === null
      ? null
      : new Date(
          Date.UTC(Number(launch[1]), Number(launch[2]) - 1, Number(launch[3])),
        );
  if (
    launch === null ||
    launchDate === null ||
    launchDate.getUTCDate() !== Number(launch[3]) ||
    launchDate.getUTCMonth() !== Number(launch[2]) - 1
  ) {
    throw new RangeError('The public-launch date must be a valid YYYY-MM-DD.');
  }
  return { publicLaunch: dayLabel.format(launchDate) };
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
    'prizeCount' | 'prizeApproxRetailValueEur'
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
              ladder.moreCoupons,
              ladder.held,
            ]
              .filter((sentence) => sentence !== null)
              .join(' '),
          ),
        ]
      : []),
    ...(state.giveawayOpen && state.rules !== null && state.boxPolicy !== null
      ? [
          item(
            questions.giveaway,
            answers.giveaway(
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
