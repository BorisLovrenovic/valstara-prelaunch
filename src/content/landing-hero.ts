import type { Provider } from './provider-showcase.ts';

// The banner colour and logo-size helpers moved to the shared provider banner
// module (E11.5-11d); they stay importable from here.
export {
  bannerForeground,
  bannerTone,
  relativeLuminance,
  svgIntrinsicSize,
} from '../components/provider-banner.ts';

/**
 * One product a hero card can show: a catalogue service and plan, in one
 * market, for a term in months (E11.9-04).
 */
export interface HeroSlot {
  readonly service_id: string;
  readonly plan_id: string;
  readonly market: string;
  readonly term_months: number;
}

/**
 * src/content/landing-hero.json (E11.9-04, D-112 Q1 A and Q4 A, D-113 Q3 A):
 * the default product for each hero position, 1 to 3 in order, and the
 * showcase name whose logo each launch service's card shows.
 */
export interface LandingHeroContent {
  readonly defaults: readonly [HeroSlot, HeroSlot, HeroSlot];
  readonly logos: Readonly<Record<string, string>>;
}

const heroPositions = 3;
const slotKeys = ['service_id', 'plan_id', 'market', 'term_months'];

function record(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new Error(`${label} must be an object`);
  return value as Record<string, unknown>;
}

function onlyKeys(
  entry: Record<string, unknown>,
  keys: readonly string[],
  label: string,
): void {
  for (const key of Object.keys(entry))
    if (!keys.includes(key)) throw new Error(`${label} has unknown key ${key}`);
}

function text(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '')
    throw new Error(`${label} must be a non-empty string`);
  return value;
}

function slot(value: unknown, position: number): HeroSlot {
  const label = `Landing hero default ${position}`;
  const entry = record(value, label);
  onlyKeys(entry, slotKeys, label);
  const market = text(entry.market, `${label} market`);
  if (!/^[A-Z]{2}$/u.test(market))
    throw new Error(`${label} market must be an ISO 3166-1 alpha-2 code`);
  const term = entry.term_months;
  if (typeof term !== 'number' || !Number.isInteger(term) || term < 1)
    throw new Error(`${label} term_months must be a whole number of months`);
  return {
    service_id: text(entry.service_id, `${label} service_id`),
    plan_id: text(entry.plan_id, `${label} plan_id`),
    market,
    term_months: term,
  };
}

/**
 * Reads landing-hero.json: three defaults in position order, and a logo map
 * whose every name is a showcase entry with a logo. Whether each default is
 * a published, like-for-like launch product is checked against the price
 * data when the cards are resolved (`src/server/prices/hero.ts`).
 */
export function parseLandingHero(
  input: unknown,
  providers: readonly Pick<Provider, 'name' | 'logo'>[],
): LandingHeroContent {
  const entry = record(input, 'Landing hero');
  onlyKeys(entry, ['defaults', 'logos'], 'Landing hero');
  if (
    !Array.isArray(entry.defaults) ||
    entry.defaults.length !== heroPositions
  )
    throw new Error(
      `Landing hero must name ${heroPositions} defaults, one per position`,
    );
  const defaults = entry.defaults.map((value, index) =>
    slot(value, index + 1),
  ) as unknown as LandingHeroContent['defaults'];
  const map = record(entry.logos, 'Landing hero logos');
  const logos: Record<string, string> = {};
  for (const [serviceId, value] of Object.entries(map)) {
    const name = text(value, `Landing hero logo for ${serviceId}`);
    const provider = providers.find((item) => item.name === name);
    if (provider === undefined || provider.logo.trim() === '')
      throw new Error(
        `Landing hero logo for ${serviceId} names a provider the showcase lacks: ${name}`,
      );
    logos[serviceId] = name;
  }
  return { defaults, logos };
}

/**
 * Every catalogue service with status `launch` maps to a showcase name, and
 * every key is a catalogue service, so any entry `price-index validate`
 * accepts for the hero always has its real logo (D-112 Q4 A).
 */
export function checkHeroLogoMap(
  content: Pick<LandingHeroContent, 'logos'>,
  services: readonly { service_id: string; status: string }[],
): void {
  const known = new Set(services.map((service) => service.service_id));
  for (const serviceId of Object.keys(content.logos))
    if (!known.has(serviceId))
      throw new Error(
        `Landing hero logo map names a service the catalogue lacks: ${serviceId}`,
      );
  for (const service of services)
    if (service.status === 'launch' && !(service.service_id in content.logos))
      throw new Error(
        `Landing hero logo map has no showcase name for the launch service ${service.service_id}`,
      );
}

/**
 * The hero lead's "{n} more" (E11.9-03, D-106 Q2 A): every launch provider in
 * the showcase other than the named ones. Each named provider must be a
 * distinct launch provider, and at least one other must remain, so the count
 * is never invented or zero.
 */
export function heroLeadCount(
  named: readonly string[],
  providers: readonly Pick<Provider, 'name'>[],
): number {
  if (named.length === 0) throw new Error('The hero lead names no provider');
  if (new Set(named).size !== named.length)
    throw new Error('The hero lead repeats a provider');
  const showcase = new Set(providers.map((provider) => provider.name));
  for (const name of named) {
    if (!showcase.has(name))
      throw new Error(`The hero lead names a non-launch provider: ${name}`);
  }
  const more = showcase.size - named.length;
  if (more < 1)
    throw new Error('The hero lead needs a launch provider beyond those named');
  return more;
}

/** The hero lead, with "{n} more" derived from the showcase. */
export function heroLead(
  named: readonly string[],
  providers: readonly Pick<Provider, 'name'>[],
  lead: (named: readonly string[], more: number) => string,
): string {
  return lead(named, heroLeadCount(named, providers));
}
