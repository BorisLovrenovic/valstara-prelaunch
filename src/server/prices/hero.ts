import type {
  HeroSlot,
  LandingHeroContent,
} from '../../content/landing-hero.ts';
import type { Provider } from '../../content/provider-showcase.ts';
import { landingCopy } from '../../copy/landing.ts';
import { pricesCopy } from '../../copy/prices.ts';
import type { HeroPlan, PriceSite } from './site.ts';

// The landing hero's three price cards (E11.9-04). Position N shows the
// config/valstara-prices.json entry whose `hero` is N while its plan has a
// published list price in its market, or else default N from
// src/content/landing-hero.json, always in the flag-off form (D-112 Q1 A and
// Q2 A). An entry shows its saving only with `prices.valstara_comparison` on
// and a comparison the price pages' rules allow; every figure is that
// comparison's own output, read through `PriceSite.heroPlan`. The "up to"
// line is the largest floored saving among the cards shown, and only while
// two or more show one (decision 2). Never an average.

/** The hero data cannot be shown honestly, so the build fails. */
export class HeroCardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HeroCardError';
  }
}

export interface HeroSaving {
  readonly valstaraAmount: string;
  readonly valstaraText: string;
  /** Floored to one decimal by the comparison rules: "12.5". */
  readonly belowPercent: string;
  readonly belowText: string;
  /** belowText's leading figure, "12.5%", set in tabular figures. */
  readonly belowFigure: string;
  /** The rest of belowText after the figure: " below list price". */
  readonly belowRest: string;
}

export interface HeroCard {
  /** 1 to 3, left to right; only 1 shows below 64rem. */
  readonly position: number;
  /** The positioned entry, or the position's default. */
  readonly source: 'entry' | 'default';
  readonly serviceId: string;
  readonly planId: string;
  readonly market: string;
  readonly termMonths: number;
  /** The showcase entry whose logo the card shows. */
  readonly provider: Provider;
  readonly logoWidth: number;
  readonly logoHeight: number;
  /** "Netflix — Premium (4K) · 1 month". */
  readonly name: string;
  /** "United States list price". */
  readonly marketLabel: string;
  readonly currency: string;
  readonly listAmount: string;
  readonly listText: string;
  /** Null in the flag-off form. */
  readonly saving: HeroSaving | null;
}

export interface HeroCards {
  readonly cards: readonly HeroCard[];
  /** Null unless two or more cards show a saving. */
  readonly upTo: { readonly percent: string; readonly text: string } | null;
}

export interface HeroCardInputs {
  readonly site: Pick<PriceSite, 'heroEntries' | 'heroPlan'>;
  readonly content: LandingHeroContent;
  readonly providers: readonly Provider[];
  /** `prices.valstara_comparison`. */
  readonly comparisonOn: boolean;
  /** A logo's intrinsic size, so the image reserves its box before it loads. */
  readonly logoSize: (logo: string) => { width: number; height: number } | null;
}

function describe(slot: HeroSlot): string {
  return `${slot.service_id}/${slot.plan_id} in ${slot.market} for ${slot.term_months} months`;
}

/**
 * A default must always be showable: a known launch service and plan, like
 * for like, with a list price published for its market at build time
 * (D-112 Q2 A, D-113 Q4 A). Any other default fails the build, so a data
 * pull that unpublishes one fails CI and the founder picks another.
 */
function defaultPlan(
  site: HeroCardInputs['site'],
  slot: HeroSlot,
  position: number,
): HeroPlan & { list: NonNullable<HeroPlan['list']> } {
  const label = `Landing hero default ${position} (${describe(slot)})`;
  const plan = site.heroPlan(slot);
  if (plan === null)
    throw new HeroCardError(
      `${label} names a service, plan or market the price configuration does not have`,
    );
  if (plan.serviceStatus !== 'launch')
    throw new HeroCardError(
      `${label} is not a launch service: its catalogue status is ${plan.serviceStatus}`,
    );
  if (!plan.likeForLike)
    throw new HeroCardError(
      `${label} must be 1 month on a monthly plan or 12 months on a yearly plan`,
    );
  if (plan.list === null)
    throw new HeroCardError(`${label} has no published list price`);
  return { ...plan, list: plan.list };
}

/** Tenths of a percent, from the comparison's one-decimal figure. */
function tenths(percent: string): number {
  const match = /^(\d+)\.(\d)$/u.exec(percent);
  if (match === null)
    throw new HeroCardError(`A saving of ${percent}% is not floored to 0.1`);
  return Number(match[1]) * 10 + Number(match[2]);
}

/** The pill's figure and its words, from the comparison's own text. */
function pillParts(belowPercent: string, belowText: string) {
  const belowFigure = `${belowPercent}%`;
  if (!belowText.startsWith(belowFigure))
    throw new HeroCardError(
      `The saving text "${belowText}" does not start with ${belowFigure}`,
    );
  return { belowFigure, belowRest: belowText.slice(belowFigure.length) };
}

/** The three cards in position order, and the "up to" line. */
export function resolveHeroCards(inputs: HeroCardInputs): HeroCards {
  const { site, content, providers, comparisonOn, logoSize } = inputs;
  const defaults = content.defaults.map((slot, index) =>
    defaultPlan(site, slot, index + 1),
  );
  const cards = defaults.map((fallback, index): HeroCard => {
    const position = index + 1;
    const entry = site.heroEntries.find((item) => item.hero === position);
    const positioned = entry === undefined ? null : site.heroPlan(entry);
    // An entry whose plan has no published list price today cannot be
    // compared or shown honestly: its position shows the default.
    const shown =
      positioned !== null && positioned.list !== null
        ? { plan: positioned, list: positioned.list, source: 'entry' as const }
        : { plan: fallback, list: fallback.list, source: 'default' as const };
    const { plan, list, source } = shown;
    const name = content.logos[plan.serviceId];
    const provider = providers.find((item) => item.name === name);
    if (name === undefined || provider === undefined)
      throw new HeroCardError(
        `Hero position ${position} shows ${plan.serviceId}, which has no showcase logo in the landing hero logo map`,
      );
    const size = logoSize(provider.logo) ?? { width: 1, height: 1 };
    const valstara = comparisonOn && source === 'entry' ? plan.valstara : null;
    return {
      position,
      source,
      serviceId: plan.serviceId,
      planId: plan.planId,
      market: plan.market,
      termMonths: plan.termMonths,
      provider,
      logoWidth: size.width,
      logoHeight: size.height,
      name: landingCopy.hero.cards.name(
        pricesCopy.planLabel(plan.serviceName, plan.planName),
        plan.termText,
      ),
      marketLabel: landingCopy.hero.cards.marketList(plan.marketName),
      currency: list.currency,
      listAmount: valstara?.listAmount ?? list.amount,
      listText: valstara?.listText ?? list.text,
      saving:
        valstara === null
          ? null
          : {
              valstaraAmount: valstara.valstaraAmount,
              valstaraText: valstara.valstaraText,
              belowPercent: valstara.belowPercent,
              belowText: valstara.belowText,
              ...pillParts(valstara.belowPercent, valstara.belowText),
            },
    };
  });

  const shownProviders = new Set<string>();
  for (const card of cards) {
    if (shownProviders.has(card.provider.name))
      throw new HeroCardError(
        `The hero would show ${card.provider.name} on two cards; change the landing hero default for position ${card.position} or the entry's hero position`,
      );
    shownProviders.add(card.provider.name);
  }

  const savings = cards.flatMap((card) =>
    card.saving === null ? [] : [card.saving.belowPercent],
  );
  const largest =
    savings.length < 2
      ? null
      : savings.reduce((best, percent) =>
          tenths(percent) > tenths(best) ? percent : best,
        );
  return {
    cards,
    upTo:
      largest === null
        ? null
        : { percent: largest, text: landingCopy.hero.cards.upTo(largest) },
  };
}
