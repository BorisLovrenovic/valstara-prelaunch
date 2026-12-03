import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import {
  cp,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import { chromium } from 'playwright';
import axe from 'axe-core';

import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { renderLanding } from './helpers/landing-render.mjs';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import {
  checkRegionLayout,
  designWidths,
} from '../scripts/design/layout-checks.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';

const execFileAsync = promisify(execFile);
const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const browserContainer = `valstara-landing-rewards-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const rulesPath = 'src/content/giveaway-rules/VAL-GW-LAUNCH-20261126-r1.md';
const configPath = 'src/server/referral/config.ts';
// E11.9 design rule 2 and E11.9-10 define the live Rewards geometry.
const geometry = {
  maximumWidth: 1280,
  gutter: 24,
  splitAt: 1024,
  narrowPaddingLimit: 160,
  tolerance: 1,
};

const giveawayOn = { key: 'giveaway.open', enabled: true };
const referralOff = { key: 'referral.enabled', enabled: false };
const leaderboardOff = { key: 'leaderboard.public', enabled: false };
const age13On = { key: 'waitlist.age_13', enabled: true };

// Keep the original Switches.dc.html scenarios and check both opt-in settings
// through the real route. F is a rollback: waitlist.age_13 stays off and the
// changed current rules still require the box.
const variants = {
  A: {
    flags: [giveawayOn],
    rows: ['access', 'referral', 'giveaway'],
    leaderboard: true,
    line: 'Early access, coupons and a giveaway.',
  },
  B: {
    flags: [],
    rows: ['access', 'referral'],
    leaderboard: true,
    line: 'Early access and coupons.',
  },
  C: {
    flags: [giveawayOn, referralOff],
    rows: ['access', 'giveaway'],
    leaderboard: true,
    line: 'Early access and a giveaway.',
  },
  D: {
    flags: [giveawayOn, leaderboardOff],
    rows: ['access', 'referral', 'giveaway'],
    leaderboard: false,
    line: 'Early access, coupons and a giveaway.',
  },
  E: {
    flags: [referralOff, leaderboardOff],
    rows: ['access'],
    leaderboard: false,
    line: 'Early access.',
  },
  F: {
    flags: [giveawayOn],
    rows: ['access', 'referral', 'giveaway'],
    leaderboard: true,
    line: 'Early access, coupons and a giveaway.',
  },
  G: {
    flags: [referralOff],
    rows: ['access'],
    leaderboard: true,
    line: 'Early access.',
  },
  H: {
    flags: [giveawayOn, age13On],
    rows: ['access', 'referral', 'giveaway'],
    leaderboard: true,
    line: 'Early access, coupons and a giveaway.',
  },
  I: {
    flags: [giveawayOn, age13On, referralOff],
    rows: ['access', 'giveaway'],
    leaderboard: true,
    line: 'Early access and a giveaway.',
  },
};

let app;
let browser;
let browserOrigin;
let browserServer;
let changedRoot;
const pages = {};

function replaceOnce(source, from, to) {
  assert.equal(source.split(from).length, 2, `exactly one "${from}"`);
  return source.replace(from, to);
}

// A copy of the project built with a changed coupon ladder (unlocks at 4, 25
// and 46, a 6% step, wave 1 at 4, wave 1 for early access and a 6-year
// expiry; E11.7-04) and changed published rules (4 prizes at €350), the way
// a configuration or rules revision changes them.
async function buildChangedFixture(rulesArticle) {
  const root = await mkdtemp(join(tmpdir(), 'valstara-rewards-'));
  // E11.6-10: the price pages bundle the price data and the price-index
  // package's site-importable parts, so the build reads them too.
  for (const path of [
    'src',
    'public',
    'config',
    'data/price-index',
    'packages/price-index/src/publish',
    'packages/price-index/src/schema',
  ]) {
    await cp(join(projectRoot, path), join(root, path), { recursive: true });
  }
  for (const path of ['astro.config.mjs', 'package.json', 'tsconfig.json']) {
    await cp(join(projectRoot, path), join(root, path));
  }
  await symlink(join(projectRoot, 'node_modules'), join(root, 'node_modules'));

  const drawLead = 'The draw uses eligible entries.\n';
  const revisedArticle = replaceOnce(
    rulesArticle,
    '<p>Winners are drawn on',
    `<p>${drawLead}Winners are drawn on`,
  )
    .replace('5 prizes', '4 prizes')
    .replace('€300', '€350')
    .replace('€1,500', '€1,400')
    .replace('1 September 2027', '2 September 2027');
  assert.notEqual(revisedArticle, rulesArticle);
  const revisedHash = createHash('sha256')
    .update(revisedArticle, 'utf8')
    .digest('hex');
  let rules = await readFile(join(root, rulesPath), 'utf8');
  rules = replaceOnce(rules, 'prizeCount: 5', 'prizeCount: 4');
  rules = replaceOnce(
    rules,
    'prizeApproxRetailValueEur: 300',
    'prizeApproxRetailValueEur: 350',
  );
  rules = replaceOnce(
    rules,
    '\nWinners are drawn on',
    `\n${drawLead}Winners are drawn on`,
  );
  rules = rules
    .replace('5 prizes', '4 prizes')
    .replace('€300', '€350')
    .replace('€1,500', '€1,400')
    .replace('1 September 2027', '2 September 2027')
    .replace('prizeCount: 4', 'prizeCount: 4\nentryRequiresGiveawayBox: true')
    .replace(/sha256: '[a-f0-9]{64}'/u, `sha256: '${revisedHash}'`);
  await writeFile(join(root, rulesPath), rules);

  let config = await readFile(join(root, configPath), 'utf8');
  config = replaceOnce(
    config,
    'unlocks: Object.freeze([3, 21, 39])',
    'unlocks: Object.freeze([4, 25, 46])',
  );
  config = replaceOnce(config, 'stepPercent: 5,', 'stepPercent: 6,');
  config = replaceOnce(config, 'expiryYears: 5,', 'expiryYears: 6,');
  config = replaceOnce(
    config,
    'waveOneReferralThreshold = 3;',
    'waveOneReferralThreshold = 7;',
  );
  await writeFile(join(root, configPath), config);
  const agePath = join(root, 'src/server/giveaway/age-policy.ts');
  const settings = await readFile(agePath, 'utf8');
  await writeFile(
    agePath,
    replaceOnce(
      settings,
      'referralEntryWithoutGiveawayBox: false,',
      'referralEntryWithoutGiveawayBox: true,',
    ),
  );

  await execFileAsync(join(projectRoot, 'node_modules/.bin/astro'), ['build'], {
    cwd: root,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    timeout: 180_000,
  });
  return root;
}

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
      `${projectRoot}:/work:ro`,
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
  browserServer.stdout.on('data', (chunk) => {
    output += chunk;
  });
  browserServer.stderr.on('data', (chunk) => {
    output += chunk;
  });
  for (let attempt = 0; attempt < 720; attempt += 1) {
    if (output.includes('Listening on'))
      return `ws://127.0.0.1:${await publishedPort(browserContainer, 3000)}/`;
    if (browserServer.exitCode !== null)
      throw new Error(`Playwright server exited.\n${output}`);
    await new Promise((resolve) => globalThis.setTimeout(resolve, 250));
  }
  throw new Error(`Playwright server did not start.\n${output}`);
}

before(async () => {
  await ensureAppBuild();
  // Each variant is rendered by a server reading real campaign_flag rows.
  for (const [name, variant] of Object.entries(variants)) {
    if (name === 'F') continue;
    if (name === 'A') {
      const [landing, rulesPage] = await renderLanding({
        flags: variant.flags,
        paths: ['/', '/giveaway/rules'],
      });
      pages.A = { html: landing.body };
      pages.rulesArticle =
        /<article\b[^>]*data-rules-version="[^"]+"[^>]*data-rules-sha256="[a-f0-9]{64}"[^>]*>([\s\S]*?)<\/article>/u.exec(
          rulesPage.body,
        )?.[1];
      assert.ok(pages.rulesArticle, 'the current rules article renders');
      continue;
    }
    pages[name] = {
      html: (await renderLanding({ flags: variant.flags })).body,
    };
  }
  changedRoot = await buildChangedFixture(pages.rulesArticle);
  pages.F = {
    html: (await renderLanding({ flags: variants.F.flags, root: changedRoot }))
      .body,
    assets: join(changedRoot, 'dist/client'),
  };

  // The browser loads each variant's HTML at this app's origin, so its
  // stylesheets come from the same build (F's from its own dist).
  app = await startAppServer({
    label: 'Landing rewards test',
    env: () => ({
      ADMIN_CREDENTIAL: 'landing-rewards-admin-credential-32-chars',
      ADMIN_TOTP_SECRET: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:5434/unused-rewards',
      HOST: '0.0.0.0',
      IP_PREFIX_PEPPER: 'landing-rewards-prefix-pepper',
      REFERRAL_SIGNING_SECRET: 'landing-rewards-referral-secret',
      RESEND_API_KEY: 'landing-rewards-resend-key',
      RESEND_DKIM_EXPECTED_VALUE: 'p=test-public-key',
      RESEND_KEY_MODE: 'test',
      RESEND_RSEND_CNAME_EXPECTED_TARGET: 'rsend-euw1.forge.rmta.net',
      RESEND_SEND_CNAME_EXPECTED_TARGET: 'send.forge.rmta.net',
      RESEND_SENDING_DOMAIN: 'send.valstara.com',
      TURNSTILE_SECRET_KEY: 'landing-rewards-turnstile-secret',
    }),
  });
  browserOrigin = `http://host.docker.internal:${app.port}`;
  browser = await chromium.connect(await startBrowserServer());
});

after(async () => {
  await browser?.close();
  await execFileAsync('docker', ['rm', '--force', browserContainer]).catch(
    () => {},
  );
  if (browserServer !== undefined && browserServer.exitCode === null) {
    const exited = once(browserServer, 'exit');
    browserServer.kill('SIGTERM');
    await exited;
  }
  await app?.stop();
  if (changedRoot !== undefined)
    await rm(changedRoot, { recursive: true, force: true });
});

const contentTypes = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

// Serve each SSR variant with its own build's same-origin assets.
async function openVariant(
  name,
  {
    width,
    height = 900,
    colorScheme = 'light',
    motion = false,
    javaScriptEnabled = true,
  },
) {
  const { html, assets } = pages[name];
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    reducedMotion: motion ? 'no-preference' : 'reduce',
    javaScriptEnabled,
  });
  await context.route('https://challenges.cloudflare.com/**', (route) =>
    route.abort(),
  );
  await context.route(`${browserOrigin}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/')
      return route.fulfill({
        body: html,
        contentType: 'text/html; charset=utf-8',
      });
    if (route.request().method() !== 'GET')
      return route.fulfill({ status: 204 });
    if (assets !== undefined && url.pathname.startsWith('/_astro/')) {
      const body = await readFile(join(assets, url.pathname));
      return route.fulfill({
        body,
        contentType:
          contentTypes[extname(url.pathname)] ?? 'application/octet-stream',
      });
    }
    const response = await globalThis.fetch(
      `http://127.0.0.1:${app.port}${url.pathname}${url.search}`,
    );
    const body = Buffer.from(await response.arrayBuffer());
    return route.fulfill({
      status: response.status,
      contentType: response.headers.get('content-type') ?? undefined,
      body,
    });
  });
  const page = await context.newPage();
  await page.goto(browserOrigin);
  await page.evaluate(() => globalThis.document.fonts.ready);
  return { context, page };
}

const approvedTiming =
  'Early access opens after the giveaway awards are resolved and we verify the handover to the store.';

test('all flag variants show their ordered rows, supporting line and leaderboard link', async () => {
  for (const [name, variant] of Object.entries(variants)) {
    const { context, page } = await openVariant(name, { width: 1440 });
    try {
      const section = page.locator('#rewards');
      assert.equal(
        await section.locator('h2').innerText(),
        'Rewards for joining.',
      );
      assert.equal(
        await section.locator('[data-rewards-supporting]').innerText(),
        variant.line,
      );
      const rows = section.locator('[data-reward-row]');
      assert.deepEqual(
        await rows.evaluateAll((elements) =>
          elements.map((row) => row.getAttribute('data-reward-row')),
        ),
        variant.rows,
      );
      assert.equal(
        await section.locator('.rewards__picture').count(),
        variant.rows.length,
      );
      const access = rows.filter({
        has: page.getByRole('heading', { name: 'Early access in wave 1' }),
      });
      assert.match(
        await access.innerText(),
        /The first 1,000 verified members are in/u,
      );
      assert.equal(
        await access.locator('[data-reward-timing]').innerText(),
        approvedTiming,
      );
      assert.equal(
        await access.locator('[data-pass-referrals]').count(),
        Number(variant.rows.includes('referral')),
      );
      assert.equal(
        (await access.locator('.rewards__copy').innerText()).includes(
          'confirmed referrals',
        ),
        variant.rows.includes('referral'),
      );
      assert.equal(
        await section
          .getByRole('link', { name: 'See the leaderboard' })
          .count(),
        Number(variant.leaderboard),
      );
      assert.equal(
        await section
          .getByText('Only confirmed, verified referrals count.')
          .count(),
        Number(variant.leaderboard || variant.rows.includes('referral')),
      );
      assert.doesNotMatch(
        await section.innerText(),
        /wave [2-4]|earlier (?:confirmed )?signups|move up an access wave|15% off/iu,
      );
      assert.equal(
        await section
          .locator('[data-reveal], .landing-wave, .landing-tier')
          .count(),
        0,
      );
    } finally {
      await context.close();
    }
  }
});

test('visible giveaway variants present the active entry policy and the common disclosures', async () => {
  const retainedOwn =
    'Members who joined under the 13+ policy also need a giveaway opt-in.';
  const retainedFriend =
    'Friends who joined under the 13+ policy need a giveaway opt-in by confirmation.';
  const required =
    'Get 1 more per friend who verifies and has opted in by confirmation.';
  const optional =
    "Get 1 more per friend who verifies. Your friend's opt-in is optional.";
  const ownBox = 'Verify and tick the separate giveaway box to get 1 entry.';
  for (const [name, entry, ownCondition, bonus] of [
    [
      'A',
      '1 entry when you verify, 1 more for each friend who verifies.',
      retainedOwn,
      retainedFriend,
    ],
    ['C', '1 entry when you verify.', retainedOwn, null],
    ['F', ownBox, null, optional],
    ['H', ownBox, null, required],
    ['I', ownBox, null, null],
  ]) {
    const { context, page } = await openVariant(name, { width: 390 });
    try {
      const row = page.locator('[data-reward-row="giveaway"]');
      assert.equal(
        await row.locator('[data-giveaway-entry]').innerText(),
        entry,
      );
      assert.deepEqual(
        await row
          .locator('[data-giveaway-own-entry-condition]')
          .allInnerTexts(),
        ownCondition ? [ownCondition] : [],
      );
      assert.deepEqual(
        await row.locator('[data-giveaway-referral-entry]').allInnerTexts(),
        bonus ? [bonus] : [],
      );
      assert.equal(
        await row.getByText('No purchase necessary · 18 and over').isVisible(),
        true,
      );
      const link = row.getByRole('link', { name: 'Read the giveaway rules' });
      assert.equal(await link.getAttribute('href'), '/giveaway/rules');
      assert.equal(await link.isVisible(), true);
    } finally {
      await context.close();
    }
  }
});

test('the visible pictures reflect the initial and changed ladder and rules fixtures', async () => {
  for (const [name, expected] of [
    [
      'A',
      {
        referral: 3,
        counts: [3, 6, 9, 12, 15, 18],
        percents: [5, 10, 15, 20, 25, 30],
        unlocks: [21, 39],
        period: 5,
        prizes: 5,
        value: 300,
        day: 1,
      },
    ],
    [
      'F',
      {
        referral: 7,
        counts: [4, 7, 10, 13, 16],
        percents: [6, 12, 18, 24, 30],
        unlocks: [25, 46],
        period: 6,
        prizes: 4,
        value: 350,
        day: 2,
      },
    ],
  ]) {
    const { context, page } = await openVariant(name, { width: 1440 });
    try {
      const pass = page.locator('.rewards__pass');
      assert.match(
        await pass.innerText(),
        /First 1,000 verified[\s\S]*Wave 1 · Early access[\s\S]*After handover/u,
      );
      assert.equal(
        await pass.locator('[data-pass-referrals]').innerText(),
        `${expected.referral} confirmed referrals`,
      );
      const coupon = page.locator('[data-reward-row="referral"]');
      assert.equal(
        await coupon.getByRole('heading').innerText(),
        'Coupons up to 30%',
      );
      assert.match(
        await coupon.innerText(),
        new RegExp(
          `first order, for ${expected.period} years after launch`,
          'u',
        ),
      );
      assert.deepEqual(
        await coupon.locator('[data-coupon-step]').allInnerTexts(),
        expected.counts.map(
          (count, index) => `${expected.percents[index]}%
${count}`,
        ),
      );
      assert.deepEqual(
        await coupon.locator('[data-coupon-unlock]').allInnerTexts(),
        expected.unlocks.map(
          (count, index) => `Coupon ${index + 2}
${count} referrals`,
        ),
      );
      const bars = await coupon
        .locator('.rewards__bar')
        .evaluateAll((elements) =>
          elements.map((bar) => bar.getBoundingClientRect().height),
        );
      assert.equal(bars.length, expected.percents.length);
      assert.ok(bars.at(-1) > 0);
      for (const [index, height] of bars.entries()) {
        near(
          height,
          (bars.at(-1) * expected.percents[index]) / 30,
          `coupon step ${index + 1}`,
        );
      }
      const accessible = await coupon.ariaSnapshot();
      for (const [index, count] of expected.counts.entries()) {
        assert.ok(
          accessible.includes(
            `${expected.percents[index]}% at ${count} confirmed referrals`,
          ),
        );
      }
      const giveaway = page.locator('[data-reward-row="giveaway"]');
      assert.equal(
        await giveaway.getByRole('heading').innerText(),
        `${expected.prizes} bundles worth about €${expected.value} each`,
      );
      assert.equal(
        await giveaway.locator('[data-prize-tile] svg').count(),
        expected.prizes,
      );
      assert.equal(
        await giveaway.locator('[data-draw-date]').innerText(),
        `Draw on ${expected.day} September 2027`,
      );
    } finally {
      await context.close();
    }
  }
});

function near(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) <= geometry.tolerance,
    `${label}: ${actual} vs ${expected}`,
  );
}

test('rows fill the design grid without holes and stack at every narrow width, in both themes', async () => {
  for (const [name, { rows: expectedRows }] of Object.entries(variants)) {
    for (const colorScheme of themes) {
      const { context, page } = await openVariant(name, {
        width: designWidths[0],
        colorScheme,
      });
      try {
        for (const width of [...designWidths, geometry.splitAt - 1]) {
          await page.setViewportSize({ width, height: 900 });
          const section = page.locator('#rewards');
          const frame = await section.evaluate((node) => {
            const rect = (element) => element.getBoundingClientRect().toJSON();
            return {
              section: rect(node),
              container: rect(node.querySelector('[data-design-container]')),
              heading: rect(node.querySelector('h2')),
              rows: Array.from(
                node.querySelectorAll('[data-reward-row]'),
                (row) => ({
                  row: rect(row),
                  text: rect(row.querySelector('.rewards__copy')),
                  picture: rect(row.querySelector('.rewards__picture')),
                }),
              ),
            };
          });
          const passWays = await section
            .locator('.rewards__pass-ways')
            .boundingBox();
          const passTicket = await section
            .locator('.rewards__ticket')
            .boundingBox();
          assert.ok(
            passWays &&
              passTicket &&
              passTicket.x >= passWays.x + passWays.width,
          );
          const label = `${name}, ${colorScheme}, ${width}px`;
          const desktop = width >= geometry.splitAt;
          const { container, heading, rows } = frame;
          const edge = Math.max(
            geometry.gutter,
            (width - geometry.maximumWidth) / 2,
          );
          near(container.left, edge, label);
          near(container.right, width - edge, label);
          near(heading.left, container.left, label);
          if (desktop) assert.ok(frame.section.height >= 900, label);
          else
            assert.ok(
              frame.section.height - container.height <
                geometry.narrowPaddingLimit,
              label,
            );
          assert.equal(rows.length, expectedRows.length, label);
          for (const [index, { row, text, picture }] of rows.entries()) {
            near(text.left, container.left, label);
            near(picture.right, container.right, label);
            assert.ok(picture.width > 0 && picture.height > 0, label);
            assert.ok(
              row.bottom + geometry.tolerance >=
                Math.max(text.bottom, picture.bottom),
              label,
            );
            if (index > 0) near(row.top, rows[index - 1].row.bottom, label);
            if (desktop) {
              near(
                picture.left,
                container.left + (container.width + geometry.gutter) / 2,
                label,
              );
              near(text.top, picture.top, label);
            } else {
              near(picture.left, container.left, label);
              assert.ok(picture.top > text.bottom, label);
            }
          }
          assert.deepEqual(
            await checkRegionLayout(page, ['#rewards']),
            [],
            label,
          );
        }
      } finally {
        await context.close();
      }
    }
  }
});

test('every Rewards picture stays visible before and after scrolling with either motion preference or JavaScript disabled', async () => {
  for (const options of [{ motion: true }, {}, { javaScriptEnabled: false }]) {
    for (const width of [1440, 390]) {
      const { context, page } = await openVariant('A', { width, ...options });
      try {
        const region = page.locator('#rewards');
        const pictures = region.locator('.rewards__picture');
        for (const scrolled of [false, true]) {
          if (scrolled) await region.scrollIntoViewIfNeeded();
          assert.deepEqual(
            await pictures.evaluateAll((elements) =>
              elements.map(
                (element) => globalThis.getComputedStyle(element).opacity,
              ),
            ),
            ['1', '1', '1'],
          );
          assert.equal(
            await region.evaluate(
              (element) => element.getAnimations({ subtree: true }).length,
            ),
            0,
          );
        }
      } finally {
        await context.close();
      }
    }
  }
});

async function rewardsAxe(page) {
  return page.evaluate(async () => {
    const result = await globalThis.axe.run(
      globalThis.document.querySelector('#rewards'),
      {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    );
    return result.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target),
    }));
  });
}

test('the reward section passes WCAG axe in both themes for every variant at load, at rest and after scrolling', async () => {
  for (const name of Object.keys(variants)) {
    for (const colorScheme of themes) {
      for (const width of [1440, 390]) {
        for (const motion of [true, false]) {
          const { context, page } = await openVariant(name, {
            width,
            colorScheme,
            motion,
          });
          try {
            await page.addScriptTag({ content: axe.source });
            const label = `${name}, ${colorScheme}, ${width}px`;
            assert.deepEqual(
              await rewardsAxe(page),
              [],
              `${label}, ${motion ? 'on load' : 'at rest'}`,
            );
            if (motion) {
              await page.locator('#rewards').scrollIntoViewIfNeeded();
              assert.deepEqual(
                await rewardsAxe(page),
                [],
                `${label}, after scrolling`,
              );
            }
          } finally {
            await context.close();
          }
        }
      }
    }
  }
});
