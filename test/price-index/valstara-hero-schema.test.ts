import assert from 'node:assert/strict';
import test from 'node:test';

import {
  configIssues,
  type ConfigFileKey,
} from '../../packages/price-index/src/schema/index.ts';

// E11.9-04 (D-112 Q3 A and Q4 A): a config/valstara-prices.json entry's
// `hero` position, 1 to 3, is allowed once per position, only on a service
// whose catalogue status is `launch`, and only like for like: 1 month on a
// monthly plan or 12 months on a yearly one. Each red path breaks one rule;
// the green paths are the nearest permitted shapes, so the rules cannot pass
// by refusing every hero entry.

type Json = Record<string, unknown>;

function plan(planId: string, billingPeriod: 'month' | 'year'): Json {
  return {
    plan_id: planId,
    name: planId,
    billing_period: billingPeriod,
    is_student: false,
    is_family: false,
  };
}

function service(serviceId: string, status: string, plans: Json[]): Json {
  return {
    service_id: serviceId,
    name: serviceId,
    category: 'music',
    website_url: `https://${serviceId}.example.com/`,
    status,
    plans,
    source_aliases: { service: [serviceId], plans: {} },
  };
}

const services = [
  service('spotify', 'launch', [plan('individual', 'month')]),
  service('netflix', 'launch', [
    plan('premium', 'month'),
    plan('premium-annual', 'year'),
  ]),
  service('tidal', 'planned', [plan('hifi', 'month')]),
  service('deezer', 'selling_now', [plan('premium', 'month')]),
];

function entry(overrides: Json = {}): Json {
  return {
    service_id: 'spotify',
    plan_id: 'individual',
    market: 'US',
    term_months: 1,
    price_local: '9.99',
    currency: 'USD',
    ...overrides,
  };
}

function config(prices: Json[]): Record<ConfigFileKey, unknown> {
  return {
    markets: {
      markets: [
        {
          code: 'US',
          name: 'United States',
          slug: 'united-states',
          currency: 'USD',
          enabled: true,
        },
      ],
    },
    catalogue: { services },
    valstaraPrices: { prices },
  };
}

function messages(prices: Json[]): string[] {
  return configIssues(config(prices)).issues.map(
    (issue) => `${issue.file} ${issue.path}: ${issue.message}`,
  );
}

test('a hero position on a like-for-like launch entry is accepted, at 1, 2 and 3', () => {
  assert.deepEqual(
    messages([
      entry({ hero: 1 }),
      entry({ service_id: 'netflix', plan_id: 'premium', hero: 2 }),
      entry({
        service_id: 'netflix',
        plan_id: 'premium-annual',
        term_months: 12,
        price_local: '99.00',
        hero: 3,
      }),
      // An entry without a position is untouched by the hero rules.
      entry({ term_months: 6, price_local: '50.00' }),
    ]),
    [],
  );
});

test('a hero position outside 1 to 3, or not a whole number, is rejected', () => {
  for (const hero of [0, 4, -1, 1.5, '1', null]) {
    const found = messages([entry({ hero })]);
    assert.ok(
      found.some((message) =>
        /^config\/valstara-prices\.json prices\.0\.hero: /u.test(message),
      ),
      `hero ${JSON.stringify(hero)}: ${found.join('; ') || '(no issue)'}`,
    );
  }
});

test('two entries with the same hero position are rejected', () => {
  assert.deepEqual(
    messages([
      entry({ hero: 2 }),
      entry({ service_id: 'netflix', plan_id: 'premium', hero: 2 }),
    ]),
    [
      'config/valstara-prices.json prices: duplicate Valstara price hero position 2',
    ],
  );
});

test('a hero position on a service whose catalogue status is not launch is rejected', () => {
  assert.deepEqual(
    messages([
      entry({ service_id: 'tidal', plan_id: 'hifi', hero: 1 }),
      entry({ service_id: 'deezer', plan_id: 'premium', hero: 2 }),
    ]),
    [
      'config/valstara-prices.json prices.0: Valstara price hero position 1 is on tidal, whose catalogue status is planned, not launch',
      'config/valstara-prices.json prices.1: Valstara price hero position 2 is on deezer, whose catalogue status is selling_now, not launch',
    ],
  );
  // The same entries without a position are valid price-page entries.
  assert.deepEqual(
    messages([
      entry({ service_id: 'tidal', plan_id: 'hifi' }),
      entry({ service_id: 'deezer', plan_id: 'premium' }),
    ]),
    [],
  );
});

test('a hero position that is not like for like is rejected', () => {
  assert.deepEqual(
    messages([
      // 12 months of a monthly plan: the price pages compare it with the
      // monthly price × 12 and say so, but the card has no room for that.
      entry({ term_months: 12, price_local: '99.00', hero: 1 }),
      // 1 month of a yearly plan: no basis at all.
      entry({
        service_id: 'netflix',
        plan_id: 'premium-annual',
        term_months: 1,
        hero: 2,
      }),
    ]),
    [
      "config/valstara-prices.json prices.0: Valstara price hero position 1 must be 1 month on a monthly plan or 12 months on a yearly plan, but spotify/individual is billed per month and the entry's term_months is 12",
      "config/valstara-prices.json prices.1: Valstara price hero position 2 must be 1 month on a monthly plan or 12 months on a yearly plan, but netflix/premium-annual is billed per year and the entry's term_months is 1",
    ],
  );
  // Without a position, the 12-month entry stays a valid price-page entry.
  assert.deepEqual(
    messages([entry({ term_months: 12, price_local: '99.00' })]),
    [],
  );
});

test('the committed config/valstara-prices.json passes the hero rules', async () => {
  const { readFile } = await import('node:fs/promises');
  const read = async (path: string) =>
    JSON.parse(await readFile(path, 'utf8')) as unknown;
  assert.deepEqual(
    configIssues({
      markets: await read('config/markets.json'),
      catalogue: await read('config/catalogue.json'),
      valstaraPrices: await read('config/valstara-prices.json'),
    }).issues,
    [],
  );
});
