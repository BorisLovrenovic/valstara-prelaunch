import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import axe from 'axe-core';
import { Pool } from 'pg';
import { chromium } from 'playwright';

import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import {
  designThemes,
  designWidths,
  settlePage,
} from '../scripts/design/layout-checks.mjs';
import { landingCopy } from '../src/copy/landing.ts';
import { pricesCopy } from '../src/copy/prices.ts';
import { flagCacheTtlMilliseconds } from '../src/server/flags/service.ts';
import { createPriceSite } from '../src/server/prices/site.ts';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';
import { renderLanding } from './helpers/landing-render.mjs';
import { publishedPort } from './helpers/listen-port.mjs';
import { entranceEnded } from './helpers/motion.mjs';
import { startPriceAuditServer } from './helpers/price-audit.mjs';
import {
  priceFixtureInputs,
  priceFixtureSite,
} from './helpers/price-fixture-site.mjs';

// E11.9-04: the hero's price cards as the landing page renders them, over the
// price-page fixture dataset with three positioned entries
// (test/fixtures/price-index/pages/): Spotify Premium Individual at 118.95
// SEK against 149.00 SEK (20.167% below, floored 20.1, where rounding would
// say 20.2), Netflix Premium (4K) at 199.00 SEK against 229.00 SEK (13.1%),
// and Apple Music Individual at 128.90 SEK against 129.00 SEK (0.077%, under
// the 0.1% minimum). The two savings average 16.6%; "up to" must be 20.1%.
// With `prices.valstara_comparison` off, or with no qualifying entry, no
// Valstara price, saving or "up to" line renders anywhere on the page. Axe's
// WCAG 2.2 AA rules run on both forms at every design width in both themes.

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));
const browserContainer = `valstara-hero-cards-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const wcag22aaTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const comparisonOn = { key: 'prices.valstara_comparison', enabled: true };

function entry(hero, serviceId, planId, price) {
  return {
    service_id: serviceId,
    plan_id: planId,
    market: 'SE',
    term_months: 1,
    price_local: price,
    currency: 'SEK',
    hero,
  };
}

const heroPrices = {
  prices: [
    entry(1, 'spotify', 'individual', '118.95'),
    entry(2, 'netflix', 'premium', '199.00'),
    entry(3, 'apple-music', 'individual', '128.90'),
  ],
};

// The price pages' own comparison for the same data: the figures every card
// must repeat.
const inputs = await priceFixtureInputs();
const site = createPriceSite({ ...inputs, valstaraPrices: heroPrices });
const marketCurrency = new Map(
  inputs.markets.markets.map((market) => [market.code, market.currency]),
);

let fixtureRoot;
let flagOff;
let flagOn;

before(async () => {
  ({ root: fixtureRoot } = await priceFixtureSite({
    'valstara-prices.json': heroPrices,
  }));
  flagOff = (await renderLanding({ root: fixtureRoot })).body;
  flagOn = (await renderLanding({ root: fixtureRoot, flags: [comparisonOn] }))
    .body;
});

const decode = (text) =>
  text
    .replace(/<[^>]+>/gu, ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&#39;', "'")
    .replace(/\s+/gu, ' ')
    .trim();

/** The text of the first element of `className` in `html`, or null. */
function textOf(html, className) {
  const match = new RegExp(
    `<(\\w+)\\b[^>]*\\bclass="[^"]*\\b${className}\\b[^"]*"[^>]*>([\\s\\S]*?)</\\1>`,
    'u',
  ).exec(html);
  return match === null ? null : decode(match[2]);
}

function attribute(tag, name) {
  return new RegExp(`\\b${name}="([^"]*)"`, 'u').exec(tag)?.[1] ?? null;
}

/** Each rendered card, in source order, as a reader and the tests see it. */
function renderedCards(body) {
  return [
    ...body.matchAll(/(<li\b[^>]*\bhero-card\b[^>]*>)([\s\S]*?)<\/li>/gu),
  ].map(([, tag, html]) => ({
    position: Number(attribute(tag, 'data-hero-position')),
    source: attribute(tag, 'data-hero-source'),
    provider: attribute(tag, 'data-hero-banner'),
    service: attribute(tag, 'data-hero-service'),
    plan: attribute(tag, 'data-hero-plan'),
    market: attribute(tag, 'data-hero-market'),
    name: textOf(html, 'hero-card__label'),
    marketLabel: textOf(html, 'hero-card__market'),
    list: textOf(html, 'hero-card__list') ?? textOf(html, 'hero-card__price'),
    struck: /<s\b[^>]*hero-card__list/u.test(html),
    listAmount: /data-list-amount="([^"]+)"/u.exec(html)?.[1] ?? null,
    valstaraAmount: /data-valstara-amount="([^"]+)"/u.exec(html)?.[1] ?? null,
    // The Valstara price as read aloud: its hidden label, then the figure.
    valstaraRead:
      /data-valstara-amount="[^"]+"[^>]*>([\s\S]*?)<\/span>\s*<\/p>/u.exec(
        html,
      )?.[1] ?? null,
    valstaraLabel: textOf(html, 'hero-card__hidden'),
    belowPercent: /data-below-percent="([^"]+)"/u.exec(html)?.[1] ?? null,
    // The pill's text, its tabular figure span included.
    pill:
      /class="[^"]*\bhero-card__pill\b[^"]*"[^>]*>((?:<span\b[^>]*>[^<]*<\/span>|[^<])*)<\/span>/u.exec(
        html,
      )?.[1] ?? null,
    facts: [...html.matchAll(/class="hero-card__fact"[^>]*>([^<]*)</gu)].map(
      ([, text]) => decode(text),
    ),
  }));
}

/** Nothing on the page is a Valstara price, a saving or an "up to" line. */
function assertNoSavingAnywhere(body, where) {
  assert.doesNotMatch(body, /data-valstara-amount=/u, `${where}: price`);
  assert.doesNotMatch(body, /data-below-percent=/u, `${where}: saving`);
  assert.doesNotMatch(body, /data-hero-up-to=/u, `${where}: up to`);
  const text = decode(
    body
      .replace(/<script\b[\s\S]*?<\/script>/gu, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gu, ' '),
  );
  assert.doesNotMatch(text, /\d+(?:\.\d+)?% below list price/u, where);
  assert.doesNotMatch(text, /Up to \d/u, where);
  assert.ok(
    !text.includes(pricesCopy.page.valstara.columns.valstara),
    `${where}: no "${pricesCopy.page.valstara.columns.valstara}" label`,
  );
}

/** Every card names its market and is priced in that market's currency. */
function assertMarketAndCurrency(cards, where) {
  for (const card of cards) {
    const market = inputs.markets.markets.find(
      (item) => item.code === card.market,
    );
    assert.equal(
      card.marketLabel,
      landingCopy.hero.cards.marketList(market.name),
      `${where}: position ${card.position} names its market`,
    );
    const currency = marketCurrency.get(card.market);
    const valstara =
      card.valstaraRead === null
        ? null
        : decode(
            card.valstaraRead.replace(
              /<span\b[^>]*hero-card__hidden[\s\S]*?<\/span>/u,
              '',
            ),
          );
    for (const figure of [card.list, valstara].filter(Boolean))
      assert.match(
        decode(figure),
        new RegExp(`^\\d+\\.\\d{2} ${currency}$`, 'u'),
        `${where}: position ${card.position} in ${currency}`,
      );
  }
}

/** The flag-off form: the list price, unstruck, and the two lines. */
function assertListForm(card, where) {
  assert.equal(card.struck, false, where);
  assert.equal(card.valstaraAmount, null, where);
  assert.equal(card.belowPercent, null, where);
  assert.equal(card.pill, null, where);
  assert.deepEqual(
    card.facts,
    [landingCopy.hero.cards.delivered, landingCopy.hero.cards.guarantee],
    where,
  );
}

test('with prices.valstara_comparison off, the positioned entries render in the flag-off form and no Valstara price, saving or "up to" line renders anywhere', () => {
  const cards = renderedCards(flagOff);
  assert.deepEqual(
    cards.map(({ position, source, provider }) => ({
      position,
      source,
      provider,
    })),
    [
      { position: 1, source: 'entry', provider: 'Spotify' },
      { position: 2, source: 'entry', provider: 'Netflix' },
      { position: 3, source: 'entry', provider: 'Apple Music' },
    ],
  );
  for (const card of cards) {
    const route = site.route(`/prices/${card.service}/sweden`);
    assert.ok(route?.kind === 'generated');
    const row = route.rows.find((item) => item.planId === card.plan);
    assert.equal(card.list, row.priceText, `position ${card.position} list`);
    assert.equal(card.listAmount, row.amount);
    assertListForm(card, `flag off, position ${card.position}`);
  }
  assertMarketAndCurrency(cards, 'flag off');
  assertNoSavingAnywhere(flagOff, 'flag off');
});

test('with the flag on, each card repeats the comparison rules’ own figures, the pill is floored, and a price under 0.1% below list keeps the flag-off form', () => {
  const cards = renderedCards(flagOn);
  assert.deepEqual(
    cards.map((card) => card.position),
    [1, 2, 3],
  );
  for (const card of cards.slice(0, 2)) {
    const route = site.route(`/prices/${card.service}/sweden`);
    assert.ok(route?.kind === 'generated' && route.valstara !== null);
    const row = route.valstara.rows.find(
      (item) => item.planId === card.plan && item.termMonths === 1,
    );
    assert.ok(row, `${card.service} has a comparison row`);
    assert.deepEqual(
      {
        list: card.list,
        listAmount: card.listAmount,
        struck: card.struck,
        valstaraAmount: card.valstaraAmount,
        belowPercent: card.belowPercent,
        pill: card.pill === null ? null : decode(card.pill),
      },
      {
        list: row.listText,
        listAmount: row.listAmount,
        struck: true,
        valstaraAmount: row.valstaraAmount,
        belowPercent: row.belowPercent,
        pill: row.belowText,
      },
      `position ${card.position}`,
    );
    // The visually hidden label, then the price.
    assert.equal(card.valstaraLabel, pricesCopy.page.valstara.columns.valstara);
    assert.equal(
      decode(card.valstaraRead),
      `${pricesCopy.page.valstara.columns.valstara} ${row.valstaraText}`,
    );
    assert.equal(card.facts.length, 0, 'no flag-off lines beside a saving');
  }
  // Floored, not rounded: (149.00 - 118.95) / 149.00 is 20.167%.
  assert.equal(cards[0].belowPercent, '20.1');
  assert.equal(decode(cards[0].pill), '20.1% below list price');
  assert.match(
    cards[0].pill,
    /<span class="tabular-figure"[^>]*>20\.1%<\/span>/u,
  );
  assert.equal(cards[1].belowPercent, '13.1');
  // 128.90 against 129.00 SEK is 0.077% below: the flag-off form.
  assert.equal(cards[2].list, '129.00 SEK');
  assertListForm(cards[2], 'flag on, position 3');
  assertMarketAndCurrency(cards, 'flag on');
});

test('"up to" is the largest card saving, never the average', () => {
  const upTo = /data-hero-up-to="([^"]+)"[^>]*>([^<]*)</u.exec(flagOn);
  assert.ok(upTo, 'the "up to" line renders over two savings');
  const percents = renderedCards(flagOn)
    .map((card) => card.belowPercent)
    .filter(Boolean)
    .map(Number);
  assert.deepEqual(percents, [20.1, 13.1]);
  const average = percents.reduce((sum, value) => sum + value, 0) / 2;
  assert.notEqual(Number(upTo[1]), average);
  assert.equal(Number(upTo[1]), Math.max(...percents));
  assert.equal(decode(upTo[2]), landingCopy.hero.cards.upTo('20.1'));
  assert.equal(
    [...flagOn.matchAll(/data-hero-up-to=/gu)].length,
    1,
    'one "up to" line',
  );
});

test('with the flag on and no qualifying entry, the repository’s own landing page shows only list prices', async () => {
  await ensureAppBuild();
  const { body } = await renderLanding({ flags: [comparisonOn] });
  const cards = renderedCards(body);
  assert.equal(cards.length, 3);
  for (const card of cards)
    assertListForm(card, `repository data, position ${card.position}`);
  assertNoSavingAnywhere(body, 'flag on, no qualifying entry');
});

// The browser: axe on both forms in both themes at every design width, and
// below 64rem only position 1 and no "up to" line, both display: none.

let browser;
let browserServer;

async function startBrowserServer() {
  await removeOrphanedContainers();
  browserServer = spawn(
    'docker',
    [
      'run',
      ...containerOwnerArguments(),
      '--rm',
      '--name',
      browserContainer,
      '--add-host',
      'host.docker.internal:host-gateway',
      '--publish',
      '127.0.0.1::3000',
      '--volume',
      `${root}:/work:ro`,
      '--workdir',
      '/work',
      playwrightImage,
      '/work/node_modules/.bin/playwright',
      'run-server',
      '--host',
      '0.0.0.0',
      '--port',
      '3000',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let output = '';
  browserServer.stdout.setEncoding('utf8');
  browserServer.stderr.setEncoding('utf8');
  browserServer.stdout.on('data', (chunk) => (output += chunk));
  browserServer.stderr.on('data', (chunk) => (output += chunk));
  for (let attempt = 0; attempt < 720; attempt += 1) {
    if (output.includes('Listening on'))
      return `ws://127.0.0.1:${await publishedPort(browserContainer, 3000)}/`;
    if (browserServer.exitCode !== null)
      throw new Error(`The Playwright server exited.\n${output}`);
    await new Promise((resolve) => globalThis.setTimeout(resolve, 250));
  }
  throw new Error(`The Playwright server did not start.\n${output}`);
}

after(async () => {
  await browser?.close();
  await execFileAsync('docker', ['rm', '--force', browserContainer]).catch(
    (error) => {
      if (!String(error.stderr).includes('No such container')) throw error;
    },
  );
  if (browserServer !== undefined && browserServer.exitCode === null) {
    const exited = once(browserServer, 'exit');
    browserServer.kill('SIGTERM');
    await exited;
  }
});

async function axeViolations(page) {
  await entranceEnded(page);
  await settlePage(page);
  if (!(await page.evaluate(() => 'axe' in globalThis)))
    await page.addScriptTag({ content: axe.source });
  return page.evaluate(
    async (tags) =>
      (
        await globalThis.axe.run(globalThis.document, {
          resultTypes: ['violations'],
          runOnly: { type: 'tag', values: tags },
        })
      ).violations.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => node.target.join(' ')),
      })),
    wcag22aaTags,
  );
}

/** Axe and the cards' visibility at every design width, in one theme. */
async function checkWidths(origin, colorScheme, saving) {
  const context = await browser.newContext({
    colorScheme,
    viewport: { width: designWidths[0], height: 900 },
  });
  try {
    const page = await context.newPage();
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' }),
    );
    const response = await page.goto(origin, { waitUntil: 'load' });
    assert.equal(response?.status(), 200);
    const found = [];
    for (const width of designWidths) {
      await page.setViewportSize({ width, height: 900 });
      const where = `${width}px, ${colorScheme}, ${saving ? 'flag on' : 'flag off'}`;
      const shown = await page.evaluate(() => {
        const { document, getComputedStyle } = globalThis;
        const upTo = document.querySelector('.hero-offers__up-to');
        return {
          cards: [...document.querySelectorAll('.hero-card')].map((card) => ({
            position: Number(card.dataset.heroPosition),
            display: getComputedStyle(card).display,
          })),
          upTo: upTo === null ? null : getComputedStyle(upTo).display,
          pills: document.querySelectorAll('.hero-card [data-below-percent]')
            .length,
        };
      });
      assert.deepEqual(
        shown.cards
          .filter((card) => card.display !== 'none')
          .map((card) => card.position),
        width >= 1024 ? [1, 2, 3] : [1],
        `cards shown at ${where}`,
      );
      if (saving) {
        assert.equal(shown.pills, 2, where);
        assert.equal(shown.upTo, width >= 1024 ? 'block' : 'none', where);
      } else {
        assert.equal(shown.pills, 0, where);
        assert.equal(shown.upTo, null, where);
      }
      const violations = await axeViolations(page);
      if (violations.length > 0) found.push({ where, violations });
    }
    return found;
  } finally {
    await context.close();
  }
}

test(
  'both card forms pass WCAG 2.2 AA axe at every design width in both themes, and below 1024px only position 1 shows, with no "up to" line',
  { timeout: 600_000 },
  async () => {
    const server = await startPriceAuditServer({
      label: 'E11.9-04 hero price cards',
      host: '0.0.0.0',
      root: fixtureRoot,
    });
    try {
      browser = await chromium.connect(await startBrowserServer());
      const origin = `http://host.docker.internal:${server.port}/`;
      const found = [];
      for (const colorScheme of designThemes)
        found.push(...(await checkWidths(origin, colorScheme, false)));
      const database = new Pool({ connectionString: server.ownerDatabaseUrl });
      try {
        await database.query(
          "INSERT INTO campaign_flag (key, enabled, updated_by) VALUES ('prices.valstara_comparison', true, 'hero-price-cards-rendered-test')",
        );
      } finally {
        await database.end();
      }
      // The server has read the flags already: let its cache expire.
      await new Promise((resolve) =>
        globalThis.setTimeout(resolve, flagCacheTtlMilliseconds + 250),
      );
      for (const colorScheme of designThemes)
        found.push(...(await checkWidths(origin, colorScheme, true)));
      assert.deepEqual(found, [], JSON.stringify(found));
    } finally {
      await server.dispose();
    }
  },
);
