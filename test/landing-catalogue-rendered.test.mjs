import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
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
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

import { chromium } from 'playwright';
import axe from 'axe-core';
import sharp from 'sharp';

import { landingCopy } from '../src/copy/landing.ts';
import { waveOneReferralThreshold } from '../src/server/referral/config.ts';
import { landingReferralProgress } from '../src/server/referral/ladder-presentation.ts';
import productsShowcase from './fixtures/products-showcase.json' with { type: 'json' };
import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import {
  checkRegionLayout,
  designWidths,
} from '../scripts/design/layout-checks.mjs';
import { entranceEnded } from './helpers/motion.mjs';
import { renderLanding } from './helpers/landing-render.mjs';
import { loopIssues } from './helpers/redesign-motion.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';

// Products follows E11.9-06. Steps follows E11.9-09 and D-121.
const execFileAsync = promisify(execFile);
const browserContainer = `valstara-landing-catalogue-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const tolerance = 1;

const stepWidths = [1440, 1024, 1023, 768, 390, 320];
let app;
let browser;
let browserOrigin;
let browserServer;

function near(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} is not ${expected}`,
  );
}

async function startBrowserServer() {
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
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
  // No reachable database: every flag falls back to its registered default.
  app = await startAppServer({
    label: 'Landing catalogue test',
    env: () => ({
      ADMIN_CREDENTIAL: 'landing-catalogue-admin-credential-32',
      ADMIN_TOTP_SECRET: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      DATABASE_URL:
        'postgresql://unused:unused@127.0.0.1:5434/unused-catalogue',
      HOST: '0.0.0.0',
      IP_PREFIX_PEPPER: 'landing-catalogue-prefix-pepper',
      REFERRAL_SIGNING_SECRET: 'landing-catalogue-referral-secret',
      RESEND_API_KEY: 'landing-catalogue-resend-key',
      RESEND_DKIM_EXPECTED_VALUE: 'p=test-public-key',
      RESEND_KEY_MODE: 'test',
      RESEND_RSEND_CNAME_EXPECTED_TARGET: 'rsend-euw1.forge.rmta.net',
      RESEND_SEND_CNAME_EXPECTED_TARGET: 'send.forge.rmta.net',
      RESEND_SENDING_DOMAIN: 'send.valstara.com',
      TURNSTILE_SECRET_KEY: 'landing-catalogue-turnstile-secret',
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
});

// Geometry is read at rest: in a reduced-motion context, which by design
// rule 12 is the at-rest layout (E11.5-11i). Motion tests open with motion
// allowed and wait for the hero's entrance to end.
async function openLanding({
  width,
  height = 900,
  colorScheme = 'light',
  motion = false,
  javaScriptEnabled = true,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    javaScriptEnabled,
    reducedMotion: motion ? 'no-preference' : 'reduce',
  });
  await context.route('https://challenges.cloudflare.com/**', (route) =>
    route.abort(),
  );
  const page = await context.newPage();
  await page.goto(browserOrigin);
  await page.evaluate(() => globalThis.document.fonts.ready);
  if (motion) await entranceEnded(page);
  return { context, page };
}

function measureSteps(page) {
  return page.locator('#how').evaluate((section) => {
    const { document, getComputedStyle } = globalThis;
    const rect = (node) => {
      const { x, y, width, height, right, bottom } =
        node.getBoundingClientRect();
      return { x, y, width, height, right, bottom };
    };
    const surface = (node) => {
      const style = getComputedStyle(node);
      return {
        background: style.backgroundColor,
        ground: style.backgroundImage,
        color: style.color,
        radius: style.borderTopLeftRadius,
        shadow: style.boxShadow,
      };
    };
    const token = (name, property) => {
      const probe = document.createElement('span');
      probe.style[property] = `var(--${name})`;
      section.append(probe);
      const value = getComputedStyle(probe)[property];
      probe.remove();
      return value;
    };
    const heading = section.querySelector('h2');
    return {
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      section: rect(section),
      heading: rect(heading),
      titleSize: getComputedStyle(heading).fontSize,
      list: rect(section.querySelector('ol')),
      cards: [...section.querySelectorAll('li')].map((card) => {
        const disc = card.querySelector('.steps__disc');
        const title = card.querySelector('h3');
        const line = card.querySelector('p');
        const panel = card.querySelector('.steps__panel');
        const mock = card.querySelector('.steps__mock');
        const arrow = card.querySelector('.steps__arrow');
        return {
          box: rect(card),
          disc: rect(disc),
          title: rect(title),
          line: rect(line),
          panel: rect(panel),
          mock: rect(mock),
          discText: disc.textContent.trim(),
          discStyle: surface(disc),
          discFont: getComputedStyle(disc).fontFamily,
          titleWeight: getComputedStyle(title).fontWeight,
          lineColor: getComputedStyle(line).color,
          panelHidden: panel.getAttribute('aria-hidden'),
          panelStyle: surface(panel),
          mockStyle: surface(mock),
          arrow: arrow && rect(arrow),
          outline:
            arrow &&
            getComputedStyle(arrow.querySelector('.steps__outline')).stroke,
          coral:
            arrow &&
            getComputedStyle(arrow.querySelector('.steps__coral')).stroke,
        };
      }),
      tokens: {
        ink: token('ink', 'color'),
        muted: token('ink-600', 'color'),
        outline: token('ink-300', 'color'),
        paper: token('paper', 'color'),
        coral: token('coral', 'color'),
        surface: token('surface', 'color'),
        ground: token('panel-ground', 'backgroundImage'),
        mock: token('shadow-mock', 'boxShadow'),
        mono: token('font-mono', 'fontFamily'),
        display: token('text-display-2', 'fontSize'),
      },
    };
  });
}

test('Products uses the redesign grid at every width in both themes', async () => {
  for (const width of [...designWidths, 820, 1023]) {
    for (const colorScheme of themes) {
      const { context, page } = await openLanding({ width, colorScheme });
      const section = page.locator('#products');
      const where = `${width}px ${colorScheme}`;
      assert.equal(
        await section
          .getByRole('heading', {
            level: 2,
            name: `${landingCopy.catalogue.heading} ${landingCopy.catalogue.body}`,
            exact: true,
          })
          .count(),
        1,
        where,
      );
      const cards = section.locator('article');
      assert.deepEqual(
        await cards.evaluateAll((items) => items.map((item) => item.id)),
        Object.keys(productsShowcase),
        where,
      );
      assert.equal(await section.locator('img').count(), 31, where);
      assert.equal(
        await section.locator('img[alt*="Perplexity" i]').count(),
        0,
        where,
      );
      assert.equal(
        await page
          .locator('#catalogue, .provider-rail, [data-provider-banner]')
          .count(),
        0,
        where,
      );
      const layout = await section.evaluate((element) => {
        const { document, getComputedStyle } = globalThis;
        const box = (item) => item.getBoundingClientRect().toJSON();
        const split = element.querySelector('.products__split');
        const heading = split.querySelector('h2');
        const style = getComputedStyle(element);
        const groups = [...split.querySelectorAll('article')];
        const tokenProbe = document.createElement('span');
        const resolved = (property, token) => {
          tokenProbe.style[property] = `var(--${token})`;
          return getComputedStyle(tokenProbe)[property];
        };
        element.append(tokenProbe);
        const result = {
          viewport: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          minHeight: style.minHeight,
          section: box(element),
          split: box(split),
          heading: box(heading),
          gutter: parseFloat(getComputedStyle(split).columnGap),
          displaySize: resolved('fontSize', 'text-display-2'),
          headingSize: getComputedStyle(heading).fontSize,
          muted: resolved('color', 'ink-600'),
          mutedHeading: getComputedStyle(heading.querySelector('span')).color,
          panels: groups.map((group) => {
            const panel = group.querySelector('ul');
            return {
              ground: getComputedStyle(panel).backgroundImage,
              inBounds: [...panel.querySelectorAll('li')].every((tile) => {
                const tileBox = box(tile);
                const panelBox = box(panel);
                const logo = box(tile.querySelector('img'));
                return (
                  tileBox.left >= panelBox.left &&
                  tileBox.right <= panelBox.right &&
                  tileBox.top >= panelBox.top &&
                  tileBox.bottom <= panelBox.bottom &&
                  logo.left >= tileBox.left &&
                  logo.right <= tileBox.right &&
                  logo.top >= tileBox.top &&
                  logo.bottom <= tileBox.bottom &&
                  logo.width > 0 &&
                  logo.height > 0
                );
              }),
              tileShadows: [...panel.querySelectorAll('li')].map(
                (tile) => getComputedStyle(tile).boxShadow,
              ),
            };
          }),
          ground: resolved('backgroundImage', 'panel-ground'),
          tileShadow: resolved('boxShadow', 'shadow-mock'),
          cards: groups.map(box),
        };
        tokenProbe.remove();
        return result;
      });
      const edge = Math.max(24, (layout.viewport - 1280) / 2);
      near(layout.split.left, edge, `${where} left edge`);
      near(layout.split.right, layout.viewport - edge, `${where} right edge`);
      near(
        layout.heading.left,
        edge,
        `${where} heading starts at the left edge`,
      );
      assert.equal(layout.scrollWidth, layout.viewport, where);
      assert.equal(layout.gutter, 24, where);
      assert.equal(layout.headingSize, layout.displaySize, where);
      assert.equal(layout.mutedHeading, layout.muted, where);
      for (const panel of layout.panels) {
        assert.equal(panel.ground, layout.ground, where);
        assert.ok(panel.inBounds, `${where} logo tiles fit without clipping`);
        assert.ok(
          panel.tileShadows.every((shadow) => shadow === layout.tileShadow),
          where,
        );
      }
      const [first, second, third, fourth] = layout.cards;
      if (width >= 1024) {
        assert.equal(layout.minHeight, '900px', where);
        assert.ok(layout.section.height >= 900, where);
        near(
          first.left,
          layout.split.left + (layout.split.width + layout.gutter) / 2,
          `${where} column 7`,
        );
        near(first.top, layout.heading.top, `${where} split top`);
        near(first.top, second.top, `${where} first row`);
        near(third.top, fourth.top, `${where} second row`);
        near(first.left, third.left, `${where} first column`);
        near(second.left, fourth.left, `${where} second column`);
        near(second.left - first.right, layout.gutter, `${where} card gutter`);
        near(third.top - first.bottom, layout.gutter, `${where} row gap`);
        near(
          fourth.bottom,
          layout.section.bottom,
          `${where} Products grid reaches the section bottom`,
        );
        near(
          second.right,
          layout.split.right,
          `${where} cards reach the right edge`,
        );
      } else {
        assert.equal(layout.minHeight, '0px', where);
        let preceding = layout.heading;
        for (const card of layout.cards) {
          near(card.left, edge, `${where} stacked left edge`);
          near(card.right, layout.split.right, `${where} stacked right edge`);
          near(
            card.top - preceding.bottom,
            layout.gutter,
            `${where} stacked row gap`,
          );
          preceding = card;
        }
      }
      await context.close();
    }
  }
});

test('Products stays visible at rest with motion enabled', async () => {
  const { context, page } = await openLanding({ width: 390, motion: true });
  await scrollToTop(page, '#products', 0.95);
  const section = page.locator('#products');
  assert.equal(
    await section
      .locator('[data-reveal], script, [tabindex], a, button, input')
      .count(),
    0,
  );
  const { products } = await readMotion(page);
  assert.equal(products.length, 36);
  assert.ok(products.every(atRestState));
  await context.close();
});

test('keyboard traversal reaches the footer and finds only the visible pause control in Steps', async () => {
  for (const [width, motion] of [
    [1440, true],
    [1440, false],
    [390, true],
    [390, false],
  ]) {
    const { context, page } = await openLanding({ width, motion });
    const stops = [];
    for (let press = 0; press < 200; press += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const { body, activeElement } = globalThis.document;
        if (!activeElement || activeElement === body) return null;
        return {
          inProducts: activeElement.closest('#products') !== null,
          inSteps: activeElement.closest('#how') !== null,
          inFooter: activeElement.closest('footer') !== null,
          id: activeElement.id,
        };
      });
      if (stop === null) break;
      stops.push(stop);
      if (stop.inFooter) break;
    }
    assert.ok(stops.at(-1)?.inFooter, `${width}px reaches the footer`);
    assert.ok(
      stops.every(({ inProducts }) => !inProducts),
      `${width}px Products has no tab stop`,
    );
    assert.deepEqual(
      stops.filter(({ inSteps }) => inSteps).map(({ id }) => id),
      width >= 1024 && motion ? ['pause-steps'] : [],
      `${width}px Steps focus order with motion ${motion}`,
    );
    await context.close();
  }
});

test('Steps uses the redesign grid at every ticket width in both themes', async () => {
  for (const width of stepWidths) {
    for (const colorScheme of themes) {
      const { context, page } = await openLanding({ width, colorScheme });
      const { viewport, scrollWidth, section, heading, list, cards } =
        await measureSteps(page);
      const where = `${width}px ${colorScheme}`;
      const desktop = width >= 1024;
      const content = Math.min(width - 48, 1280);
      const cardWidth = desktop ? (content - 48) / 3 : content;
      assert.equal(scrollWidth, viewport, `${where} overflow`);
      assert.equal(cards.length, 3, where);
      near(heading.x, (width - content) / 2, where);
      near(heading.y, section.y, where);
      if (desktop) assert.ok(section.height >= 900, where);
      near(list.x, heading.x, where);
      near(list.y, heading.bottom + 32, where);
      near(list.width, content, where);
      for (const [index, card] of cards.entries()) {
        const label = `${where} card ${index + 1}`;
        near(
          card.box.x,
          list.x + (desktop ? index * (cardWidth + 24) : 0),
          label,
        );
        near(
          card.box.y,
          desktop || index === 0 ? list.y : cards[index - 1].box.bottom + 24,
          label,
        );
        near(card.box.width, cardWidth, label);
        near(card.disc.x, card.box.x, label);
        near(card.disc.width, 32, label);
        near(card.disc.height, 32, label);
        near(card.title.y, card.disc.bottom + 8, label);
        assert.ok(card.line.y >= card.title.bottom + 7, label);
        assert.ok(card.panel.y >= card.line.bottom + 15, label);
        near(card.panel.x, card.box.x, label);
        near(card.panel.width, cardWidth, label);
        near(card.panel.height, 220, label);
        near(
          card.mock.x + card.mock.width / 2,
          card.panel.x + cardWidth / 2,
          label,
        );
        near(
          card.mock.y + card.mock.height / 2,
          card.panel.y + card.panel.height / 2,
          label,
        );
        if (desktop) {
          near(card.panel.y, cards[0].panel.y, label);
          if (index < 2) {
            near(card.arrow.x, card.disc.right + 12, label);
            near(card.arrow.y + card.arrow.height / 2, card.disc.y + 16, label);
            near(card.arrow.right, card.box.right, label);
          }
        } else if (index < 2) {
          assert.equal(card.arrow.width, 0, label);
          assert.equal(card.arrow.height, 0, label);
        }
      }
      assert.equal(cards[2].arrow, null, where);
      assert.deepEqual(await checkRegionLayout(page, ['#how']), [], where);
      await context.close();
    }
  }
});

test('Steps uses the brand tokens for its discs, cards, illustrations and arrows in both themes', async () => {
  for (const width of [1440, 1024, 768, 390]) {
    for (const colorScheme of themes) {
      const { context, page } = await openLanding({ width, colorScheme });
      const { cards, tokens, titleSize } = await measureSteps(page);
      const label = `${width}px ${colorScheme}`;
      assert.equal(titleSize, tokens.display, label);
      for (const [index, card] of cards.entries()) {
        assert.equal(card.discText, String(index + 1), label);
        assert.equal(card.discStyle.background, tokens.ink, label);
        assert.equal(card.discStyle.color, tokens.paper, label);
        assert.equal(card.discStyle.radius, '999px', label);
        assert.equal(card.discFont, tokens.mono, label);
        assert.equal(card.titleWeight, '600', label);
        assert.equal(card.lineColor, tokens.muted, label);
        assert.equal(card.panelHidden, 'true', label);
        assert.equal(card.panelStyle.ground, tokens.ground, label);
        assert.equal(card.panelStyle.radius, '12px', label);
        assert.equal(card.mockStyle.background, tokens.surface, label);
        assert.equal(card.mockStyle.radius, '12px', label);
        assert.equal(card.mockStyle.shadow, tokens.mock, label);
        if (width >= 1024 && index < 2) {
          assert.equal(card.outline, tokens.outline, label);
          assert.equal(card.coral, tokens.coral, label);
        }
      }
      await context.close();
    }
  }
});

test('Steps renders the configured threshold and uses the inbox with referrals off', async () => {
  const { context, page } = await openLanding({ width: 1440 });
  const steps = page.locator('#how');
  assert.equal(
    await steps
      .getByRole('heading', { level: 2 })
      .innerText()
      .then((text) => text.replace(/\s+/gu, ' ')),
    'Join in 3 steps. Free, with a one-click unsubscribe in every email.',
  );
  const cards = steps.locator('li');
  assert.deepEqual(await cards.locator('h3').allTextContents(), [
    'Join with your email address',
    'Confirm the email link',
    'Share your referral link',
  ]);
  assert.deepEqual(await cards.locator('p').allTextContents(), [
    'One field, nothing else. No card and no password.',
    'Your waitlist place counts once you confirm',
    `${waveOneReferralThreshold} confirmed referrals qualify you for wave 1.`,
  ]);
  const meter = steps.locator('meter');
  assert.equal(
    await meter.getAttribute('max'),
    String(waveOneReferralThreshold),
  );
  assert.equal(
    await meter.getAttribute('value'),
    String(waveOneReferralThreshold - 1),
  );
  assert.equal(
    await steps.locator('li').last().locator('.steps__subject').textContent(),
    `${waveOneReferralThreshold - 1} of ${waveOneReferralThreshold} confirmed referrals`,
  );
  await context.close();

  const { body } = await renderLanding({
    flags: [
      { key: 'referral.enabled', enabled: false },
      { key: 'giveaway.open', enabled: true },
    ],
  });
  const section = /<section\b[^>]*\bid="how"[^>]*>[\s\S]*?<\/section>/u.exec(
    body,
  )?.[0];
  assert.ok(section, 'Steps renders with referrals off');
  assert.equal([...section.matchAll(/<li\b/gu)].length, 3);
  assert.match(section, /Your waitlist place counts once you confirm/u);
  assert.match(section, /Watch your inbox/u);
  assert.match(section, /We email you when early access opens\./u);
  assert.match(section, /Early access is open/u);
  assert.doesNotMatch(
    section,
    /<meter\b|confirmed referrals|Share your referral link/u,
  );
  assert.equal([...section.matchAll(/<svg class="steps__arrow"/gu)].length, 1);
  assert.match(section, /id="pause-steps"/u);

  // Build an isolated copy so the route imports the changed configuration.
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const root = await mkdtemp(join(tmpdir(), 'valstara-steps-'));
  try {
    for (const path of [
      'src',
      'public',
      'config',
      'data/price-index',
      'packages/price-index/src/publish',
      'packages/price-index/src/schema',
      'astro.config.mjs',
      'package.json',
      'tsconfig.json',
    ]) {
      await cp(join(projectRoot, path), join(root, path), { recursive: true });
    }
    await symlink(
      join(projectRoot, 'node_modules'),
      join(root, 'node_modules'),
    );

    const configPath = join(root, 'src/server/referral/config.ts');
    const config = await readFile(configPath, 'utf8');
    const original = `waveOneReferralThreshold = ${waveOneReferralThreshold};`;
    const fixtureThreshold = waveOneReferralThreshold === 7 ? 8 : 7;
    const fixtureCount = fixtureThreshold - 1;
    assert.equal(config.split(original).length, 2);
    await writeFile(
      configPath,
      config.replace(
        original,
        `waveOneReferralThreshold = ${fixtureThreshold};`,
      ),
    );
    await execFileAsync(
      join(projectRoot, 'node_modules/.bin/astro'),
      ['build'],
      {
        cwd: root,
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
        timeout: 120_000,
      },
    );

    const changed = await renderLanding({
      flags: [{ key: 'referral.enabled', enabled: true }],
      root,
    });
    const changedSteps =
      /<section\b[^>]*\bid="how"[^>]*>[\s\S]*?<\/section>/u.exec(
        changed.body,
      )?.[0];
    assert.ok(changedSteps, 'Steps renders with the changed configuration');
    assert.deepEqual(
      {
        qualification: /<p\b[^>]*>([^<]*qualif[^<]*)<\/p>/u
          .exec(changedSteps)?.[1]
          ?.trim(),
        label:
          /<span class="steps__subject"[^>]*>([^<]*confirmed referrals[^<]*)<\/span>/u
            .exec(changedSteps)?.[1]
            ?.trim(),
        maximum: /<meter\b[^>]*\smax="([^"]*)"/u.exec(changedSteps)?.[1],
        value: /<meter\b[^>]*\svalue="([^"]*)"/u.exec(changedSteps)?.[1],
      },
      {
        qualification: `${fixtureThreshold} confirmed referrals qualify you for wave 1.`,
        label: `${fixtureCount} of ${fixtureThreshold} confirmed referrals`,
        maximum: String(fixtureThreshold),
        value: String(fixtureCount),
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('illustrative progress follows a changed wave 1 threshold in both places', () => {
  assert.deepEqual(landingReferralProgress({ waveOneReferrals: 7 }), {
    count: 6,
    target: 7,
    line: '7 confirmed referrals qualify you for wave 1.',
    label: '6 of 7 confirmed referrals',
  });
  assert.deepEqual(landingReferralProgress({ waveOneReferrals: 1 }), {
    count: 0,
    target: 1,
    line: '1 confirmed referral qualifies you for wave 1.',
    label: '0 of 1 confirmed referrals',
  });
});

// The rest state of Products and the Steps cards.
function readMotion(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const state = (element) => {
      const style = getComputedStyle(element);
      const animation = element
        .getAnimations()
        .find((running) => !(running instanceof globalThis.CSSTransition));
      return {
        opacity: Number(style.opacity),
        translate: style.translate,
        transform: style.transform,
        visibility: style.visibility,
        hasBox: element.getBoundingClientRect().height > 0,
        name: style.animationName,
        timeline: style.animationTimeline,
        progress: animation?.effect.getComputedTiming().progress ?? null,
        top: element.getBoundingClientRect().top,
      };
    };
    return {
      products: [
        ...document.querySelectorAll('#products :is(h2, article, li)'),
      ].map(state),
      steps: [
        ...document.querySelectorAll(
          '#how :is(h2, li, h3, p, .steps__panel, .steps__mock)',
        ),
      ].map(state),
      viewport: globalThis.innerHeight,
    };
  });
}

async function scrollToTop(page, selector, fraction) {
  await page.evaluate(
    ([target, at]) => {
      const element = globalThis.document.querySelector(target);
      const top = element.getBoundingClientRect().top + globalThis.scrollY;
      globalThis.scrollTo({
        top: top - globalThis.innerHeight * at,
        behavior: 'instant',
      });
    },
    [selector, fraction],
  );
  // A scroll-driven animation updates in the next rendering frames.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        globalThis.requestAnimationFrame(() =>
          globalThis.requestAnimationFrame(resolve),
        ),
      ),
  );
}

const atRestState = (element) =>
  element.opacity === 1 && element.translate === 'none';

async function arrowPaint(page) {
  const arrows = await page.locator('#how .steps__arrow:visible').all();
  return Promise.all(
    arrows.map(async (arrow) => {
      const stroke = await arrow
        .locator('.steps__coral')
        .evaluate((path) =>
          globalThis
            .getComputedStyle(path)
            .stroke.match(/\d+/gu)
            .slice(0, 3)
            .map(Number),
        );
      const image = await arrow.screenshot({ scale: 'css' });
      const { data, info } = await sharp(image)
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      let left = 0;
      let right = 0;
      let head = 0;
      for (let y = 0; y < info.height; y += 1) {
        for (let x = 0; x < info.width; x += 1) {
          const at = (y * info.width + x) * info.channels;
          if (
            stroke.some(
              (channel, index) => Math.abs(channel - data[at + index]) > 24,
            )
          )
            continue;
          if (x < info.width / 2) left += 1;
          else right += 1;
          if (x > info.width * 0.85 && Math.abs(y - info.height / 2) > 3)
            head += 1;
        }
      }
      return { left, right, head };
    }),
  );
}

function assertFilled({ left, right, head }) {
  assert.ok(
    left > 0 && right > 0 && head > 0,
    'coral stem and head paint across the arrow',
  );
}

test('only the two arrows move as the three cards stay at rest at each scroll position', async () => {
  for (const width of [1440, 1024, 1023, 768, 390, 320]) {
    const { context, page } = await openLanding({ width, motion: true });
    for (const fraction of [1.1, 0.98, 0.7, 0.2, 0, -1]) {
      await scrollToTop(page, '#how', fraction);
      const { steps } = await readMotion(page);
      assert.equal(steps.length, 16);
      assert.ok(
        steps.every(
          (step) =>
            atRestState(step) &&
            step.transform === 'none' &&
            step.visibility === 'visible' &&
            step.hasBox &&
            step.name === 'none',
        ),
        `${width} at ${fraction}`,
      );
      assert.equal(await page.locator('#how [data-reveal]').count(), 0);
    }
    const animations = await page.locator('#how').evaluate((section) =>
      section.getAnimations({ subtree: true }).map(({ effect }) => ({
        target: effect.target.classList.contains('steps__fill'),
        iterations: effect.getTiming().iterations,
        duration: effect.getTiming().duration,
        properties: [
          ...new Set(
            effect
              .getKeyframes()
              .flatMap((frame) =>
                Object.keys(frame).filter(
                  (key) =>
                    ![
                      'composite',
                      'computedOffset',
                      'easing',
                      'offset',
                    ].includes(key),
                ),
              ),
          ),
        ].sort(),
      })),
    );
    assert.deepEqual(
      animations,
      width >= 1024
        ? Array.from({ length: 2 }, () => ({
            target: true,
            iterations: Infinity,
            duration: 3200,
            properties: ['strokeDashoffset'],
          }))
        : [],
    );
    assert.deepEqual(await loopIssues(page), []);
    await context.close();
  }
});

test('the arrows cycle left to right, hold together and restart', async () => {
  const { context, page } = await openLanding({ width: 1440, motion: true });
  await scrollToTop(page, '#how ol', 0.2);
  async function paintAt(fraction) {
    await page.locator('#how').evaluate((section, progress) => {
      for (const animation of section.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime =
          animation.effect.getTiming().duration * progress;
      }
    }, fraction);
    return arrowPaint(page);
  }
  const none = { left: 0, right: 0, head: 0 };
  assert.deepEqual(await paintAt(0), [none, none]);
  const [firstDrawing, secondWaiting] = await paintAt(0.12);
  assert.ok(firstDrawing.left > 0);
  assert.equal(firstDrawing.right, 0);
  assert.equal(firstDrawing.head, 0);
  assert.deepEqual(secondWaiting, none);
  const [firstDone, secondDrawing] = await paintAt(0.42);
  assertFilled(firstDone);
  assert.ok(secondDrawing.left > 0);
  assert.equal(secondDrawing.right, 0);
  assert.equal(secondDrawing.head, 0);
  const held = await paintAt(0.7);
  held.forEach(assertFilled);
  assert.deepEqual(await paintAt(0.99), held);
  assert.deepEqual(await paintAt(1), [none, none]);
  await context.close();
});

test('the native 44px pause control pauses and resumes via keyboard and pointer without JavaScript', async () => {
  const { context, page } = await openLanding({
    width: 1440,
    motion: true,
    javaScriptEnabled: false,
  });
  const pause = page.getByRole('checkbox', { name: 'Pause animation' });
  const label = page.locator('label[for="pause-steps"]');
  assert.ok((await label.boundingBox()).height >= 44);
  assert.ok((await pause.boundingBox()).height >= 44);
  const arrowTime = () =>
    page.locator('#how .steps__fill').evaluateAll((fills) =>
      fills.map((fill) => {
        const [animation] = fill.getAnimations();
        return {
          time: animation.currentTime,
          state: animation.playState,
          pending: animation.pending,
        };
      }),
    );
  async function settledArrows(state) {
    // The browser settles a pending play or pause at its next rendering
    // tick. The context disables scripts, so poll from the test process.
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const arrows = await arrowTime();
      assert.equal(arrows.length, 2);
      if (arrows.every((arrow) => arrow.state === state && !arrow.pending))
        return arrows;
      await delay(25);
    }
    assert.fail(`arrows did not settle in the ${state} state`);
  }
  async function verifyPaused() {
    assert.equal(await pause.isChecked(), true);
    const values = await settledArrows('paused');
    await delay(50);
    assert.deepEqual(await arrowTime(), values);
    return values;
  }
  async function verifyResumed(previous) {
    assert.equal(await pause.isChecked(), false);
    const resumed = await settledArrows('running');
    assert.ok(resumed.every(({ time }, index) => time >= previous[index].time));
    await delay(50);
    assert.ok(
      (await arrowTime()).every(
        ({ time }, index) => time > resumed[index].time,
      ),
    );
  }
  // Reach it from the previous focusable element and use native Space.
  await pause.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  assert.equal(
    await pause.evaluate((input) => input.matches(':focus-visible')),
    true,
  );
  const { shadow, focusRing } = await label
    .locator('.checkbox__box')
    .evaluate(async (box) => {
      const { document, getComputedStyle } = globalThis;
      await Promise.all(
        box.getAnimations().map((animation) => animation.finished),
      );
      const probe = document.createElement('span');
      probe.style.boxShadow = 'var(--ring-focus)';
      box.after(probe);
      const focusRing = getComputedStyle(probe).boxShadow;
      probe.remove();
      return { shadow: getComputedStyle(box).boxShadow, focusRing };
    });
  assert.notEqual(focusRing, 'none', 'shared focus shadow is visible');
  assert.equal(
    shadow,
    focusRing,
    'focused checkbox box uses the shared focus shadow',
  );
  await page.keyboard.press('Space');
  const pausedByKeyboard = await verifyPaused();
  await page.keyboard.press('Space');
  await verifyResumed(pausedByKeyboard);
  await label.locator('.checkbox__text').click();
  const pausedByPointer = await verifyPaused();
  await label.locator('.checkbox__text').click();
  await verifyResumed(pausedByPointer);
  await context.close();
});

test('under reduced motion nothing in Products or "How it works" moves, and every connector is drawn', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openLanding({ width });
    for (const fraction of [0.98, 0.7]) {
      await scrollToTop(page, '#products article', fraction);
      const moving = await page.evaluate(
        () =>
          globalThis.document
            .getAnimations()
            .filter((animation) =>
              animation.effect?.target?.closest?.('#products, #how'),
            ).length,
      );
      assert.equal(moving, 0, `${width} nothing animates`);
      await scrollToTop(page, '#how ol > li', 0.98);
      const motion = await readMotion(page);
      for (const element of [...motion.products, ...motion.steps])
        assert.ok(atRestState(element), `${width} at rest`);
    }
    assert.equal(
      await page.getByRole('checkbox', { name: 'Pause animation' }).count(),
      0,
    );
    // And the screen shows each one whole.
    await scrollToTop(page, '#how ol', 0.2);
    const arrows = await arrowPaint(page);
    assert.equal(arrows.length, width >= 1024 ? 2 : 0);
    arrows.forEach(assertFilled);
    await context.close();
  }
});

test('with animations unsupported, Products and "How it works" are at rest and every connector is drawn', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openLanding({ width, motion: true });
    await page.addStyleTag({
      content: '*, *::before, *::after { animation: none !important; }',
    });
    for (const fraction of [0.98, 0.5]) {
      await scrollToTop(page, '#how ol > li', fraction);
      const motion = await readMotion(page);
      for (const element of [...motion.products, ...motion.steps])
        assert.ok(atRestState(element), `${width} at rest`);
    }
    // And the screen shows each one whole.
    await scrollToTop(page, '#how ol', 0.2);
    const arrows = await arrowPaint(page);
    assert.equal(arrows.length, width >= 1024 ? 2 : 0);
    arrows.forEach(assertFilled);
    await context.close();
  }
});

test('Products and "How it works" pass WCAG axe in both themes', async () => {
  for (const colorScheme of themes) {
    for (const [width, motion] of [
      [1440, false],
      [390, false],
      [1440, true],
    ]) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion,
      });
      await page.addScriptTag({ content: axe.source });
      for (const selector of ['#products', '#how']) {
        const violations = await page.evaluate(
          async (scope) =>
            (
              await globalThis.axe.run(
                globalThis.document.querySelector(scope),
                {
                  runOnly: {
                    type: 'tag',
                    values: [
                      'wcag2a',
                      'wcag2aa',
                      'wcag21a',
                      'wcag21aa',
                      'wcag22aa',
                    ],
                  },
                },
              )
            ).violations.map((violation) => ({
              id: violation.id,
              nodes: violation.nodes.map((node) => node.target.join(' ')),
            })),
          selector,
        );
        assert.deepEqual(violations, [], `${selector} ${width} ${colorScheme}`);
      }
      await context.close();
    }
  }
});
