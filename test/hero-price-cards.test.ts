import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  parseLandingHero,
  type LandingHeroContent,
} from '../src/content/landing-hero.ts';
import {
  validateProviderShowcase,
  type Provider,
} from '../src/content/provider-showcase.ts';
import {
  HeroCardError,
  resolveHeroCards,
  type HeroCards,
} from '../src/server/prices/hero.ts';
import {
  createPriceSite,
  type PriceSiteInputs,
} from '../src/server/prices/site.ts';
import {
  priceFixtureDirectory,
  priceFixtureInputs,
} from './helpers/price-fixture-site.mjs';

// E11.9-04: the hero's three price cards, resolved over the price-page
// fixture dataset (test/fixtures/price-index/pages/). Every figure a card
// shows must be the Valstara comparison the price pages compute for the same
// entry, floored; the "up to" figure must be the largest card saving, never
// an average; and nothing but list prices shows with the flag off.

const providers = await validateProviderShowcase(
  JSON.parse(await readFile('src/content/provider-showcase.json', 'utf8')),
);
const fixtureHero = parseLandingHero(
  JSON.parse(
    await readFile(`${priceFixtureDirectory}/landing-hero.json`, 'utf8'),
  ),
  providers,
);
const baseInputs = (await priceFixtureInputs()) as PriceSiteInputs;

type Entry = Record<string, unknown>;

function entry(
  hero: number,
  serviceId: string,
  planId: string,
  market: string,
  price: string,
  currency: string,
): Entry {
  return {
    service_id: serviceId,
    plan_id: planId,
    market,
    term_months: 1,
    price_local: price,
    currency,
    hero,
  };
}

function siteWith(prices: Entry[], inputs: Partial<PriceSiteInputs> = {}) {
  return createPriceSite({
    ...baseInputs,
    ...inputs,
    valstaraPrices: { prices },
  });
}

function cards(
  prices: Entry[],
  comparisonOn: boolean,
  content: LandingHeroContent = fixtureHero,
  inputs: Partial<PriceSiteInputs> = {},
): HeroCards {
  return resolveHeroCards({
    site: siteWith(prices, inputs),
    content,
    providers,
    comparisonOn,
    logoSize: () => null,
  });
}

// What a reader sees on each card, position by position.
function view(hero: HeroCards) {
  return hero.cards.map((card) => ({
    position: card.position,
    source: card.source,
    provider: card.provider.name,
    name: card.name,
    market: card.marketLabel,
    list: card.listText,
    valstara: card.saving?.valstaraText ?? null,
    below: card.saving?.belowText ?? null,
  }));
}

const defaultsView = [
  {
    position: 1,
    source: 'default',
    provider: 'Netflix',
    name: 'Netflix — Standard · 1 month',
    market: 'United States list price',
    list: '17.99 USD',
    valstara: null,
    below: null,
  },
  {
    position: 2,
    source: 'default',
    provider: 'Spotify',
    name: 'Spotify Premium — Individual · 1 month',
    market: 'United States list price',
    list: '12.99 USD',
    valstara: null,
    below: null,
  },
  {
    position: 3,
    source: 'default',
    provider: 'Duolingo',
    name: 'Duolingo — Super · 1 month',
    market: 'France list price',
    list: '8.99 EUR',
    valstara: null,
    below: null,
  },
];

// The rendered scenario's entries: two savings whose average (16.6%) is not
// their maximum (20.1%), and a price less than 0.1% below list. Spotify's
// 118.95 SEK against 149.00 SEK is 20.167...% below: floored 20.1, where
// rounding would say 20.2.
const savingEntries = [
  entry(1, 'spotify', 'individual', 'SE', '118.95', 'SEK'),
  entry(2, 'netflix', 'premium', 'SE', '199.00', 'SEK'),
  entry(3, 'apple-music', 'individual', 'SE', '128.90', 'SEK'),
];

test('with no hero entry, the three positions show their defaults in order, in the flag-off form, with the flag on or off', () => {
  for (const comparisonOn of [false, true]) {
    const hero = cards([], comparisonOn);
    assert.deepEqual(view(hero), defaultsView);
    assert.equal(hero.upTo, null);
  }
  // An entry without a hero position never reaches the hero, even when it
  // would show a saving on its price page.
  const noPosition: Entry = { ...savingEntries[2], price_local: '100.00' };
  delete noPosition.hero;
  const site = siteWith([noPosition]);
  const page = site.route('/prices/apple-music/sweden');
  assert.ok(page?.kind === 'generated');
  assert.equal(page.valstara?.rows[0]?.belowPercent, '22.4');
  assert.deepEqual(site.heroEntries, []);
  assert.deepEqual(view(cards([noPosition], true)), defaultsView);
});

test('with the flag on, each positioned card shows the comparison rules’ own figures, floored', () => {
  const site = siteWith(savingEntries);
  const hero = resolveHeroCards({
    site,
    content: fixtureHero,
    providers,
    comparisonOn: true,
    logoSize: () => null,
  });
  assert.deepEqual(view(hero), [
    {
      position: 1,
      source: 'entry',
      provider: 'Spotify',
      name: 'Spotify Premium — Individual · 1 month',
      market: 'Sweden list price',
      list: '149.00 SEK',
      valstara: '118.95 SEK',
      below: '20.1% below list price',
    },
    {
      position: 2,
      source: 'entry',
      provider: 'Netflix',
      name: 'Netflix — Premium (4K) · 1 month',
      market: 'Sweden list price',
      list: '229.00 SEK',
      valstara: '199.00 SEK',
      below: '13.1% below list price',
    },
    // 128.90 against 129.00 is 0.077% below: floored, 0.0%, so not shown.
    {
      position: 3,
      source: 'entry',
      provider: 'Apple Music',
      name: 'Apple Music — Individual · 1 month',
      market: 'Sweden list price',
      list: '129.00 SEK',
      valstara: null,
      below: null,
    },
  ]);
  // The same figures as the price page's Valstara comparison for each entry.
  for (const [path, position] of [
    ['/prices/spotify/sweden', 1],
    ['/prices/netflix/sweden', 2],
  ] as const) {
    const route = site.route(path);
    assert.ok(route?.kind === 'generated' && route.valstara !== null, path);
    const card = hero.cards[position - 1];
    const row = route.valstara.rows.find(
      (item) => item.planId === card.planId && item.termMonths === 1,
    );
    assert.ok(row, path);
    assert.ok(card.saving);
    assert.equal(
      card.saving.belowFigure + card.saving.belowRest,
      card.saving.belowText,
    );
    assert.deepEqual(
      {
        listAmount: card.listAmount,
        listText: card.listText,
        currency: card.currency,
        valstaraAmount: card.saving.valstaraAmount,
        valstaraText: card.saving.valstaraText,
        belowPercent: card.saving.belowPercent,
        belowText: card.saving.belowText,
      },
      {
        listAmount: row.listAmount,
        listText: row.listText,
        currency: row.currency,
        valstaraAmount: row.valstaraAmount,
        valstaraText: row.valstaraText,
        belowPercent: row.belowPercent,
        belowText: row.belowText,
      },
    );
  }
  // Exact arithmetic in minor units: (14900 - 11895) / 14900 = 20.167%.
  assert.equal(hero.cards[0].saving?.belowPercent, '20.1');
  assert.equal(hero.cards[0].saving?.belowFigure, '20.1%');
  assert.equal(hero.cards[0].saving?.belowRest, ' below list price');
  assert.equal(hero.cards[1].saving?.belowPercent, '13.1');
  // The price page shows no comparison for the 0.077% entry either.
  assert.equal(site.route('/prices/apple-music/sweden')?.kind, 'generated');
  const apple = site.route('/prices/apple-music/sweden');
  assert.ok(apple?.kind === 'generated');
  assert.equal(apple.valstara, null);
});

test('"up to" is the largest card saving, never the average, and needs two savings', () => {
  const two = cards(savingEntries, true);
  // The average of 20.1 and 13.1 is 16.6; the maximum is 20.1.
  assert.deepEqual(two.upTo, {
    percent: '20.1',
    text: 'Up to 20.1% below list price',
  });

  // Three savings, the largest at position 3: 100.00 against 129.00 SEK is
  // 22.48% below, floored 22.4 (rounding would say 22.5). Their average is
  // 18.5; neither it nor the first card's saving is "up to".
  const three = cards(
    [
      savingEntries[0],
      savingEntries[1],
      entry(3, 'apple-music', 'individual', 'SE', '100.00', 'SEK'),
    ],
    true,
  );
  assert.deepEqual(
    three.cards.map((card) => card.saving?.belowPercent),
    ['20.1', '13.1', '22.4'],
  );
  assert.deepEqual(three.upTo, {
    percent: '22.4',
    text: 'Up to 22.4% below list price',
  });

  // One saving, beside two flag-off cards: no "up to" line.
  const one = cards(
    [entry(1, 'apple-music', 'individual', 'SE', '100.00', 'SEK')],
    true,
  );
  assert.deepEqual(
    one.cards.map((card) => card.saving?.belowPercent ?? null),
    ['22.4', null, null],
  );
  assert.equal(one.upTo, null);
});

test('a price not at least 0.1% below list, or at or above it, renders its card in the flag-off form', () => {
  for (const price of ['128.90', '129.00', '139.00']) {
    const hero = cards(
      [entry(1, 'apple-music', 'individual', 'SE', price, 'SEK')],
      true,
    );
    assert.deepEqual(view(hero)[0], {
      position: 1,
      source: 'entry',
      provider: 'Apple Music',
      name: 'Apple Music — Individual · 1 month',
      market: 'Sweden list price',
      list: '129.00 SEK',
      valstara: null,
      below: null,
    });
  }
  // 128.87 is 0.1007% below: floored, exactly 0.1%, so it shows.
  const hero = cards(
    [entry(1, 'apple-music', 'individual', 'SE', '128.87', 'SEK')],
    true,
  );
  assert.equal(hero.cards[0].saving?.belowText, '0.1% below list price');
});

test('with the flag off, positioned entries show their own products in the flag-off form, and no saving or "up to"', () => {
  const hero = cards(savingEntries, false);
  assert.deepEqual(
    view(hero).map(({ source, provider, list, valstara, below }) => ({
      source,
      provider,
      list,
      valstara,
      below,
    })),
    [
      {
        source: 'entry',
        provider: 'Spotify',
        list: '149.00 SEK',
        valstara: null,
        below: null,
      },
      {
        source: 'entry',
        provider: 'Netflix',
        list: '229.00 SEK',
        valstara: null,
        below: null,
      },
      {
        source: 'entry',
        provider: 'Apple Music',
        list: '129.00 SEK',
        valstara: null,
        below: null,
      },
    ],
  );
  assert.equal(hero.upTo, null);
});

test('a positioned entry without a published list price hands its position to the default, with no error', () => {
  // DE Spotify is missing, SE Netflix Standard needs review and GB ChatGPT
  // Plus is stale in the fixture data: none publishes a list price today.
  const unpublished = [
    entry(1, 'spotify', 'individual', 'DE', '9.00', 'EUR'),
    entry(2, 'netflix', 'standard', 'SE', '119.00', 'SEK'),
    entry(3, 'chatgpt', 'plus', 'GB', '15.00', 'GBP'),
  ];
  for (const comparisonOn of [false, true]) {
    const hero = cards(unpublished, comparisonOn);
    assert.deepEqual(view(hero), defaultsView);
    assert.equal(hero.upTo, null);
  }
  // Only the unpublished position falls back; the others keep theirs.
  const mixed = cards(
    [
      entry(1, 'apple-music', 'individual', 'SE', '100.00', 'SEK'),
      unpublished[1],
    ],
    true,
  );
  assert.deepEqual(
    mixed.cards.map(({ source, provider, saving }) => [
      source,
      provider.name,
      saving?.belowPercent ?? null,
    ]),
    [
      ['entry', 'Apple Music', '22.4'],
      ['default', 'Spotify', null],
      ['default', 'Duolingo', null],
    ],
  );
  assert.equal(mixed.upTo, null, 'one saving: no "up to" line');
});

function withDefault(
  position: number,
  slot: Partial<LandingHeroContent['defaults'][number]>,
): LandingHeroContent {
  const defaults = fixtureHero.defaults.map((item, index) =>
    index === position - 1 ? { ...item, ...slot } : item,
  ) as unknown as LandingHeroContent['defaults'];
  return { ...fixtureHero, defaults };
}

test('a default that is unknown, not a launch service, unpublished or not like for like fails', () => {
  const failures: [LandingHeroContent, Partial<PriceSiteInputs>, RegExp][] = [
    [
      withDefault(1, { service_id: 'hulu' }),
      {},
      /default 1 \(hulu\/standard in US for 1 months\) names a service, plan or market the price configuration does not have/u,
    ],
    [
      withDefault(2, { plan_id: 'family' }),
      {},
      /default 2 \(spotify\/family in US for 1 months\) names a service, plan or market/u,
    ],
    [
      withDefault(3, { market: 'JP' }),
      {},
      /default 3 \(duolingo\/super in JP for 1 months\) names a service, plan or market/u,
    ],
    // US Netflix Basic is missing in the fixture data; FR Duolingo Max is
    // stale; SE Netflix Standard needs review.
    [
      withDefault(1, { plan_id: 'basic' }),
      {},
      /default 1 \(netflix\/basic in US for 1 months\) has no published list price/u,
    ],
    [
      withDefault(3, { plan_id: 'max' }),
      {},
      /default 3 \(duolingo\/max in FR for 1 months\) has no published list price/u,
    ],
    [
      withDefault(1, { market: 'SE' }),
      {},
      /default 1 \(netflix\/standard in SE for 1 months\) has no published list price/u,
    ],
    [
      withDefault(2, { term_months: 12 }),
      {},
      /default 2 \(spotify\/individual in US for 12 months\) must be 1 month on a monthly plan or 12 months on a yearly plan/u,
    ],
    [
      fixtureHero,
      {
        catalogue: {
          services: (
            baseInputs.catalogue as { services: { service_id: string }[] }
          ).services.map((service) =>
            service.service_id === 'duolingo'
              ? { ...service, status: 'planned' }
              : service,
          ),
        },
      },
      /default 3 \(duolingo\/super in FR for 1 months\) is not a launch service: its catalogue status is planned/u,
    ],
  ];
  for (const [content, inputs, message] of failures) {
    for (const comparisonOn of [false, true])
      assert.throws(() => cards([], comparisonOn, content, inputs), {
        name: 'HeroCardError',
        message,
      });
  }
  // A default fails even while a positioned entry covers its position, so a
  // data pull that unpublishes it fails the build before it is needed.
  assert.throws(
    () =>
      cards(
        [entry(1, 'apple-music', 'individual', 'SE', '100.00', 'SEK')],
        true,
        withDefault(1, { plan_id: 'basic' }),
      ),
    HeroCardError,
  );
});

test('the same provider on two cards fails the build', () => {
  // A positioned entry and another position's default for the same service.
  assert.throws(() => cards([savingEntries[0]], true), {
    name: 'HeroCardError',
    message:
      /The hero would show Spotify on two cards; change the landing hero default for position 2/u,
  });
  // Two defaults for one service.
  assert.throws(
    () =>
      cards(
        [],
        false,
        withDefault(3, {
          service_id: 'netflix',
          plan_id: 'premium',
          market: 'SE',
        }),
      ),
    { name: 'HeroCardError', message: /would show Netflix on two cards/u },
  );
  // A fallback that would repeat the entry beside it fails too: position 2's
  // entry is unpublished, and its default repeats position 1's provider.
  assert.throws(
    () =>
      cards(
        [
          entry(1, 'spotify', 'individual', 'GB', '9.00', 'GBP'),
          entry(2, 'netflix', 'standard', 'SE', '119.00', 'SEK'),
        ],
        false,
      ),
    { name: 'HeroCardError', message: /would show Spotify on two cards/u },
  );
});

test('a card shows its service’s mapped showcase logo, and an unmapped service fails', () => {
  const sizes = new Map([
    ['/images/providers/apple-music.svg', { width: 40, height: 48 }],
  ]);
  const hero = resolveHeroCards({
    site: siteWith([
      entry(1, 'apple-music', 'individual', 'SE', '100.00', 'SEK'),
    ]),
    content: fixtureHero,
    providers,
    comparisonOn: false,
    logoSize: (logo) => sizes.get(logo) ?? null,
  });
  const byName = (name: string) =>
    providers.find((provider) => provider.name === name) as Provider;
  assert.equal(hero.cards[0].provider, byName('Apple Music'));
  assert.deepEqual(
    [hero.cards[0].logoWidth, hero.cards[0].logoHeight],
    [40, 48],
  );
  // A logo without a declared size is drawn in a square.
  assert.deepEqual([hero.cards[1].logoWidth, hero.cards[1].logoHeight], [1, 1]);
  const withoutDuolingo = { ...fixtureHero.logos };
  delete withoutDuolingo.duolingo;
  assert.throws(
    () => cards([], false, { ...fixtureHero, logos: withoutDuolingo }),
    {
      name: 'HeroCardError',
      message:
        /Hero position 3 shows duolingo, which has no showcase logo in the landing hero logo map/u,
    },
  );
});
