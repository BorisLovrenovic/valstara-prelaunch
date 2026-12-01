import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';
import {
  bannerForeground,
  bannerTone,
  checkHeroLogoMap,
  heroLead,
  heroLeadCount,
  parseLandingHero,
  relativeLuminance,
  svgIntrinsicSize,
  type LandingHeroContent,
} from '../src/content/landing-hero.ts';
import { validateProviderShowcase } from '../src/content/provider-showcase.ts';
import { landingCopy } from '../src/copy/landing.ts';
import { readPriceSiteInputs } from '../src/server/prices/files.ts';
import { resolveHeroCards } from '../src/server/prices/hero.ts';
import { createPriceSite } from '../src/server/prices/site.ts';
import { couponLadder } from '../src/server/referral/config.ts';
import {
  ladderPresentationConfiguration,
  landingHeroNote,
  landingHeroPill,
} from '../src/server/referral/ladder-presentation.ts';

const executeFile = promisify(execFile);
const heroFile: unknown = JSON.parse(
  await readFile('src/content/landing-hero.json', 'utf8'),
);
const providers = await validateProviderShowcase(
  JSON.parse(await readFile('src/content/provider-showcase.json', 'utf8')),
);
// E11.9-04 named rewrite (founder-authorised 2026-12-01, D-113 Q3 A): the
// retired banner list's tests become the defaults and logo-map tests, read
// against the repository's own catalogue and price data.
const priceInputs = await readPriceSiteInputs(process.cwd());
const site = createPriceSite(priceInputs);
const catalogueServices = (
  priceInputs.catalogue as {
    services: { service_id: string; name: string; status: string }[];
  }
).services;
const hero = parseLandingHero(heroFile, providers);

function resolve(content: LandingHeroContent, comparisonOn = false) {
  return resolveHeroCards({
    site,
    content,
    providers,
    comparisonOn,
    logoSize: () => null,
  });
}

function withDefault(
  position: number,
  slot: Partial<LandingHeroContent['defaults'][number]>,
): LandingHeroContent {
  const defaults = hero.defaults.map((item, index) =>
    index === position - 1 ? { ...item, ...slot } : item,
  ) as unknown as LandingHeroContent['defaults'];
  return { ...hero, defaults };
}

test('the defaults name three launch services in position order: ChatGPT Plus, Netflix Premium (4K) and Spotify Premium Individual, United States, 1 month', () => {
  assert.deepEqual(hero.defaults, [
    { service_id: 'chatgpt', plan_id: 'plus', market: 'US', term_months: 1 },
    { service_id: 'netflix', plan_id: 'premium', market: 'US', term_months: 1 },
    {
      service_id: 'spotify',
      plan_id: 'individual',
      market: 'US',
      term_months: 1,
    },
  ]);
  for (const slot of hero.defaults)
    assert.equal(
      catalogueServices.find((item) => item.service_id === slot.service_id)
        ?.status,
      'launch',
      slot.service_id,
    );
  // config/valstara-prices.json has no hero entry yet (P13), so every
  // position shows its default, in the flag-off form, with the flag on too.
  for (const comparisonOn of [false, true]) {
    const cards = resolve(hero, comparisonOn);
    assert.deepEqual(
      cards.cards.map((card) => ({
        position: card.position,
        source: card.source,
        provider: card.provider.name,
        name: card.name,
        market: card.marketLabel,
        list: card.listText,
        saving: card.saving,
      })),
      [
        {
          position: 1,
          source: 'default',
          provider: 'ChatGPT',
          name: 'ChatGPT — Plus · 1 month',
          market: 'United States list price',
          list: '20.00 USD',
          saving: null,
        },
        {
          position: 2,
          source: 'default',
          provider: 'Netflix',
          name: 'Netflix — Premium (4K) · 1 month',
          market: 'United States list price',
          list: '26.99 USD',
          saving: null,
        },
        {
          position: 3,
          source: 'default',
          provider: 'Spotify',
          name: 'Spotify Premium — Individual · 1 month',
          market: 'United States list price',
          list: '12.99 USD',
          saving: null,
        },
      ],
    );
    assert.equal(cards.upTo, null);
  }
});

test('an unknown, non-launch, unpublished or non-like-for-like default, one provider on two cards, or a malformed file fails', () => {
  for (const [content, message] of [
    [
      withDefault(1, { service_id: 'hulu' }),
      /default 1 \(hulu\/plus in US for 1 months\) names a service, plan or market the price configuration does not have/u,
    ],
    [
      withDefault(2, { plan_id: 'ultra' }),
      /default 2 \(netflix\/ultra in US for 1 months\) names a service, plan or market/u,
    ],
    [
      withDefault(3, { market: 'ZZ' }),
      /default 3 \(spotify\/individual in ZZ for 1 months\) names a service, plan or market/u,
    ],
    // Perplexity Pro is a catalogue service with status planned.
    [
      withDefault(1, { service_id: 'perplexity', plan_id: 'pro' }),
      /default 1 \(perplexity\/pro in US for 1 months\) is not a launch service: its catalogue status is planned/u,
    ],
    // US Netflix Basic publishes no list price in data/price-index/latest.json.
    [
      withDefault(2, { plan_id: 'basic' }),
      /default 2 \(netflix\/basic in US for 1 months\) has no published list price/u,
    ],
    [
      withDefault(3, { term_months: 12 }),
      /default 3 \(spotify\/individual in US for 12 months\) must be 1 month on a monthly plan or 12 months on a yearly plan/u,
    ],
    [
      withDefault(3, { service_id: 'netflix', plan_id: 'standard' }),
      /The hero would show Netflix on two cards/u,
    ],
  ] as const) {
    assert.throws(() => resolve(content), { name: 'HeroCardError', message });
  }
  const file = heroFile as { defaults: unknown[]; logos: unknown };
  for (const [input, message] of [
    [[], /Landing hero must be an object/u],
    [{ ...file, stack: [] }, /Landing hero has unknown key stack/u],
    [
      { ...file, defaults: file.defaults.slice(0, 2) },
      /must name 3 defaults, one per position/u,
    ],
    [
      {
        ...file,
        defaults: [
          {
            service_id: 'chatgpt',
            plan_id: 'plus',
            market: 'us',
            term_months: 1,
          },
          ...file.defaults.slice(1),
        ],
      },
      /default 1 market must be an ISO 3166-1 alpha-2 code/u,
    ],
    [
      {
        ...file,
        defaults: [
          ...file.defaults.slice(0, 2),
          {
            service_id: 'spotify',
            plan_id: 'individual',
            market: 'US',
            term_months: 0,
          },
        ],
      },
      /default 3 term_months must be a whole number of months/u,
    ],
    [
      { ...file, logos: { chatgpt: 'OpenAI' } },
      /logo for chatgpt names a provider the showcase lacks: OpenAI/u,
    ],
  ] as const) {
    assert.throws(() => parseLandingHero(input, providers), message);
  }
});

test('the prebuild check fails the build on a mapped name the showcase lacks', async () => {
  const root = await mkdtemp(join(tmpdir(), 'valstara-landing-hero-'));
  try {
    await cp('src', join(root, 'src'), { recursive: true });
    await cp('public/images/providers', join(root, 'public/images/providers'), {
      recursive: true,
    });
    const check = join(process.cwd(), 'scripts/ci/provider-showcase-check.ts');
    const tsx = join(process.cwd(), 'node_modules/.bin/tsx');
    await executeFile(tsx, [check], { cwd: root });
    const file = heroFile as { logos: Record<string, string> };
    await writeFile(
      join(root, 'src/content/landing-hero.json'),
      JSON.stringify({
        ...file,
        logos: { ...file.logos, spotify: 'Spotify Premium' },
      }),
    );
    await assert.rejects(
      executeFile(tsx, [check], { cwd: root }),
      /logo for spotify names a provider the showcase lacks: Spotify Premium/u,
    );
    // A launch service left out of the map fails it too.
    const rest = Object.fromEntries(
      Object.entries(file.logos).filter(([key]) => key !== 'youtube-premium'),
    );
    await writeFile(
      join(root, 'src/content/landing-hero.json'),
      JSON.stringify({ ...file, logos: rest }),
    );
    await assert.rejects(
      executeFile(tsx, [check], { cwd: root }),
      /no showcase name for the launch service youtube-premium/u,
    );
    // So does an unpublished default.
    await writeFile(
      join(root, 'src/content/landing-hero.json'),
      JSON.stringify(withDefault(2, { plan_id: 'basic' })),
    );
    await assert.rejects(
      executeFile(tsx, [check], { cwd: root }),
      /default 2 \(netflix\/basic in US for 1 months\) has no published list price/u,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('every launch service maps to a showcase entry with a logo, so any hero entry has its real logo', async () => {
  const launch = catalogueServices
    .filter((service) => service.status === 'launch')
    .map((service) => service.service_id)
    .sort();
  assert.equal(launch.length, 18);
  assert.deepEqual(Object.keys(hero.logos).sort(), launch);
  for (const [serviceId, name] of Object.entries(hero.logos)) {
    const provider = providers.find((item) => item.name === name);
    assert.ok(provider, `${serviceId} maps to the showcase entry ${name}`);
    assert.match(provider.logo, /^\/images\/providers\/[a-z0-9-]+\.svg$/u);
    await readFile(join('public', provider.logo));
  }
  // Decision 4's examples.
  assert.equal(hero.logos.spotify, 'Spotify');
  assert.equal(hero.logos['amazon-prime'], 'Prime Video');
  assert.equal(hero.logos['linkedin-premium'], 'LinkedIn');
  checkHeroLogoMap(hero, catalogueServices);
  // A launch service without a mapping, or a key the catalogue lacks, fails.
  const withoutNotion = Object.fromEntries(
    Object.entries(hero.logos).filter(([key]) => key !== 'notion'),
  );
  assert.throws(
    () => checkHeroLogoMap({ logos: withoutNotion }, catalogueServices),
    /no showcase name for the launch service notion/u,
  );
  assert.throws(
    () =>
      checkHeroLogoMap(
        { logos: { ...hero.logos, hulu: 'Netflix' } },
        catalogueServices,
      ),
    /names a service the catalogue lacks: hulu/u,
  );
  // A planned service needs no mapping.
  assert.ok(!('perplexity' in hero.logos));
});

test('banner colours follow luminance and contrast, as the wireframe computes them', () => {
  assert.equal(relativeLuminance('#000000'), 0);
  assert.equal(relativeLuminance('#ffffff'), 1);
  // Near-black takes the 13% white layer; white text sits on it.
  assert.equal(bannerTone('#000000'), 'dark');
  assert.equal(bannerForeground('#000000'), 'white');
  // Mid and saturated colours keep white text and take the 16% layer.
  for (const colour of ['#2d3f80', '#d81f26']) {
    assert.equal(bannerTone(colour), 'light', colour);
    assert.equal(bannerForeground(colour), 'white', colour);
  }
  // Light brands take ink text and the 10% ink layer.
  for (const colour of ['#ffcc00', '#3186ff', '#c7daff']) {
    assert.equal(bannerTone(colour), 'ink', colour);
    assert.equal(bannerForeground(colour), 'ink', colour);
  }
  // The near-black boundary sits at a luminance of 0.03.
  assert.ok(relativeLuminance('#303030') < 0.03);
  assert.equal(bannerTone('#303030'), 'dark');
  assert.ok(relativeLuminance('#323232') > 0.03);
  assert.equal(bannerTone('#323232'), 'light');
});

test('an SVG logo reports its declared size; one without a size reports none', () => {
  assert.deepEqual(
    svgIntrinsicSize('<svg width="1024" height="277" viewBox="0 0 1 1">'),
    { width: 1024, height: 277 },
  );
  assert.equal(svgIntrinsicSize('<svg viewBox="0 0 1 1">'), null);
  assert.equal(svgIntrinsicSize('<svg width="0" height="10">'), null);
});

test('swapping a default changes the resolved card', () => {
  const swapped = resolve(
    withDefault(2, { service_id: 'youtube-premium', plan_id: 'individual' }),
  );
  const card = swapped.cards[1];
  assert.equal(card.provider.name, 'YouTube Premium');
  assert.equal(card.provider.logo, '/images/providers/youtube-premium.svg');
  assert.equal(card.name, 'YouTube Premium — Individual · 1 month');
  assert.equal(card.listText, '15.99 USD');
  // The other positions keep their defaults.
  assert.deepEqual(
    swapped.cards.map((item) => item.provider.name),
    ['ChatGPT', 'YouTube Premium', 'Spotify'],
  );
});

// E11.9-03: the hero's figures are derived, never written into the copy. Each
// assertion changes its source fixture and reads the copy again.
test('the hero lead counts every other launch provider in the showcase', () => {
  const named = landingCopy.hero.leadProviders;
  assert.deepEqual(named, ['ChatGPT', 'Netflix', 'Spotify']);
  assert.equal(heroLeadCount(named, providers), providers.length - 3);
  assert.equal(
    heroLead(named, providers, landingCopy.hero.lead),
    `ChatGPT, Netflix, Spotify and ${providers.length - 3} more, below list price. Valstara is the seller, so the Triple Guarantee covers every order.`,
  );
  // A provider joins or leaves the showcase: the count follows it.
  const joined = [...providers, { name: 'Fixture Provider' }];
  assert.equal(heroLeadCount(named, joined), providers.length - 2);
  assert.match(
    heroLead(named, joined, landingCopy.hero.lead),
    new RegExp(`Spotify and ${providers.length - 2} more,`, 'u'),
  );
  const left = providers.filter((provider) => provider.name !== 'Discord');
  assert.equal(left.length, providers.length - 1);
  assert.equal(heroLeadCount(named, left), providers.length - 4);
  // A fixed showcase gives an exact figure.
  const five = ['ChatGPT', 'Netflix', 'Spotify', 'Notion', 'Figma'].map(
    (name) => ({ name }),
  );
  assert.equal(
    heroLead(named, five, landingCopy.hero.lead),
    'ChatGPT, Netflix, Spotify and 2 more, below list price. Valstara is the seller, so the Triple Guarantee covers every order.',
  );
});

test('the hero lead names only distinct launch providers, with at least one more', () => {
  const named = landingCopy.hero.leadProviders;
  const withoutNetflix = providers.filter(
    (provider) => provider.name !== 'Netflix',
  );
  assert.throws(
    () => heroLeadCount(named, withoutNetflix),
    /non-launch provider: Netflix/u,
  );
  assert.throws(
    () => heroLeadCount(['ChatGPT', 'ChatGPT', 'Spotify'], providers),
    /repeats a provider/u,
  );
  assert.throws(() => heroLeadCount([], providers), /names no provider/u);
  assert.throws(
    () =>
      heroLeadCount(
        named,
        named.map((name) => ({ name })),
      ),
    /beyond those named/u,
  );
});

test('the prebuild check fails the build on a hero lead provider the showcase lacks', async () => {
  const root = await mkdtemp(join(tmpdir(), 'valstara-landing-lead-'));
  try {
    await cp('src', join(root, 'src'), { recursive: true });
    await cp('public/images/providers', join(root, 'public/images/providers'), {
      recursive: true,
    });
    const check = join(process.cwd(), 'scripts/ci/provider-showcase-check.ts');
    const tsx = join(process.cwd(), 'node_modules/.bin/tsx');
    await executeFile(tsx, [check], { cwd: root });
    const showcase = JSON.parse(
      await readFile(join(root, 'src/content/provider-showcase.json'), 'utf8'),
    ) as { name: string }[];
    await writeFile(
      join(root, 'src/content/provider-showcase.json'),
      JSON.stringify(showcase.filter(({ name }) => name !== 'Spotify')),
    );
    await assert.rejects(
      executeFile(tsx, [check], { cwd: root }),
      /non-launch provider: Spotify/u,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('the hero pill and note read the launch date and the wave-1 limit from configuration', () => {
  assert.deepEqual(landingHeroPill(), {
    launch: 'Public launch 1 October 2027',
    wave: 'Wave 1 gets early access',
  });
  assert.equal(
    landingHeroNote(),
    'Free to join. The first 1,000 verified members get early access.',
  );
  // A moved launch date moves the pill; the wave half names no date.
  const moved = landingHeroPill({
    ...ladderPresentationConfiguration,
    ladder: { ...couponLadder, publicLaunchDate: '2028-02-29' },
  });
  assert.equal(moved.launch, 'Public launch 29 February 2028');
  assert.doesNotMatch(moved.wave, /\d{4}|January|February|October/u);
  assert.throws(
    () =>
      landingHeroPill({
        ...ladderPresentationConfiguration,
        ladder: { ...couponLadder, publicLaunchDate: '2027-02-30' },
      }),
    /valid YYYY-MM-DD/u,
  );
  // A changed wave-1 limit changes the note; without one there is no note.
  const bands = ladderPresentationConfiguration.bands.map((band) =>
    band.window === 'wave-1'
      ? { ...band, maximumVerificationOrder: 2_500 }
      : band,
  );
  assert.equal(
    landingHeroNote({ ...ladderPresentationConfiguration, bands }),
    'Free to join. The first 2,500 verified members get early access.',
  );
  assert.throws(
    () =>
      landingHeroNote({
        ...ladderPresentationConfiguration,
        bands: ladderPresentationConfiguration.bands.filter(
          ({ window }) => window !== 'wave-1',
        ),
      }),
    /verification-order limit/u,
  );
});
