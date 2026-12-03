import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, URLSearchParams } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import { chromium } from 'playwright';
import axe from 'axe-core';

import { landingCopy } from '../src/copy/landing.ts';
import { pricesCopy } from '../src/copy/prices.ts';
import { signupFormCopy } from '../src/copy/signup.ts';
import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { stubTurnstileScript } from '../scripts/design/turnstile-script.mjs';
import { entranceEnded } from './helpers/motion.mjs';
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

// E11.5-11c: the #join hero from Main.dc.html, Tablet.dc.html, Phone.dc.html
// and Fold.dc.html. Every number below is the frame's, with a 1px tolerance.
//
// E11.5-11l: the final design's text column (docs/design/final-ui,
// Hero.dc.html, Fold.dc.html and Switches.dc.html), measured at rest. Under
// final-design rule 7, the E11.5-11c text-column values the form card changes
// are rewritten to the canvas's: the 600px card with 24px padding (20px on a
// phone), the 16px top padding on a phone, the divider that puts the trust
// facts 37px under the microline, and the 16px checkbox gap. The stack and
// strip assertions are unchanged.
//
// E11.9-03 (named rewrites, founder-authorised 2026-11-29 and 2026-12-01):
// the geometry and copy assertions read the redesign's centred hero, measured
// at rest in this file's pinned browser: the pill, the H1 at --text-display-1,
// the lead, the form with its label above the field-and-button row and no
// card, the note, and the midnight frame holding the approved hero banners
// (three from 1024px, the first alone below; D-106 Q3 A). E11.9-04 (named
// rewrites, founder-authorised 2026-12-01, D-113 Q1 A and Q2 A): the frame's
// reads are of the price cards that replaced the banners. The trust facts
// left the hero (D-106 Q4 A). The fold is tested 900 tall at 1024, 1280, 1440
// and 1920 wide and at 1920 × 1080 (D-106 Q5 B). Every behaviour assertion is
// unchanged.

const execFileAsync = promisify(execFile);
const browserContainer = `valstara-landing-hero-playwright-${process.pid}`;
const appServerStartupTimeoutMilliseconds = 30_000;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const tolerance = 1;

const showcase = JSON.parse(
  await readFile(
    new URL('../src/content/provider-showcase.json', import.meta.url),
    'utf8',
  ),
);
const heroList = JSON.parse(
  await readFile(
    new URL('../src/content/landing-hero.json', import.meta.url),
    'utf8',
  ),
);
const catalogue = JSON.parse(
  await readFile(new URL('../config/catalogue.json', import.meta.url), 'utf8'),
);
const markets = JSON.parse(
  await readFile(new URL('../config/markets.json', import.meta.url), 'utf8'),
);

let app;
let browser;
let browserOrigin;
let hostOrigin;
let browserServer;
let browserServerError;
let giveawayOpenPage;
let signupsPausedPage;
let referralsOffPage;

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
  browserServer.once('error', (error) => {
    browserServerError = error;
  });

  for (let attempt = 0; attempt < 720; attempt += 1) {
    if (output.includes('Listening on')) {
      return `ws://127.0.0.1:${await publishedPort(browserContainer, 3000)}/`;
    }
    if (browserServerError !== undefined) {
      throw new Error(
        `Could not start the containerized Playwright server: ${browserServerError.message}`,
        { cause: browserServerError },
      );
    }
    if (browserServer.exitCode !== null) {
      throw new Error(
        `Containerized Playwright server exited before startup.\n${output}`,
      );
    }
    await new Promise((resolve) => globalThis.setTimeout(resolve, 250));
  }

  throw new Error(
    `Containerized Playwright server did not start within three minutes.\n${output}`,
  );
}

async function waitForBrowserAppServer() {
  const deadline =
    globalThis.performance.now() + appServerStartupTimeoutMilliseconds;
  const context = await browser.newContext();
  await stubTurnstileScript(context);
  const page = await context.newPage();
  let lastError;
  try {
    while (globalThis.performance.now() < deadline) {
      try {
        const response = await page.goto(browserOrigin, { timeout: 2_000 });
        if (response?.ok()) return;
      } catch (error) {
        lastError = error;
      }
      if (app.server.exitCode !== null) break;
      await new Promise((resolve) => globalThis.setTimeout(resolve, 100));
    }
    throw new Error(
      `Landing hero browser could not reach the app server. ${String(lastError)}\n${app.output() || '(no server output)'}`,
    );
  } finally {
    await context.close();
  }
}

before(async () => {
  await ensureAppBuild();
  // The flag variants are rendered by a server reading real campaign_flag
  // rows; the browser then loads that HTML at this app's origin, so its
  // stylesheets and island come from the same build.
  const referralsOff = { key: 'referral.enabled', enabled: false };
  [giveawayOpenPage, signupsPausedPage, referralsOffPage] = [
    (
      await renderLanding({
        flags: [{ key: 'giveaway.open', enabled: true }, referralsOff],
      })
    ).body,
    (
      await renderLanding({
        flags: [{ key: 'signup.enabled', enabled: false }],
      })
    ).body,
    (await renderLanding({ flags: [referralsOff] })).body,
  ];
  // No reachable database: every flag falls back to its registered default
  // (signup on, giveaway off).
  app = await startAppServer({
    label: 'Landing hero test',
    env: () => ({
      ADMIN_CREDENTIAL: 'landing-hero-admin-credential-32-chars',
      ADMIN_TOTP_SECRET: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:5434/unused-hero',
      HOST: '0.0.0.0',
      IP_PREFIX_PEPPER: 'landing-hero-prefix-pepper',
      REFERRAL_SIGNING_SECRET: 'landing-hero-referral-secret',
      RESEND_API_KEY: 'landing-hero-resend-key',
      RESEND_DKIM_EXPECTED_VALUE: 'p=test-public-key',
      RESEND_KEY_MODE: 'test',
      RESEND_RSEND_CNAME_EXPECTED_TARGET: 'rsend-euw1.forge.rmta.net',
      RESEND_SEND_CNAME_EXPECTED_TARGET: 'send.forge.rmta.net',
      RESEND_SENDING_DOMAIN: 'send.valstara.com',
      TURNSTILE_SECRET_KEY: 'landing-hero-turnstile-secret',
    }),
  });
  hostOrigin = `http://127.0.0.1:${app.port}`;
  browserOrigin = `http://host.docker.internal:${app.port}`;
  browser = await chromium.connect(await startBrowserServer());
  await waitForBrowserAppServer();
});

after(async () => {
  await browser?.close();
  if (browserServerError === undefined) {
    await execFileAsync('docker', ['rm', '--force', browserContainer]).catch(
      (error) => {
        if (!String(error.stderr).includes('No such container')) {
          throw error;
        }
      },
    );
  }
  if (browserServer !== undefined && browserServer.exitCode === null) {
    const browserServerExited = once(browserServer, 'exit');
    browserServer.kill('SIGTERM');
    await browserServerExited;
  }
  await app?.stop();
});

// Opens the landing page, or a flag variant's HTML served at the app origin.
async function openHero({
  width,
  height = 900,
  colorScheme = 'light',
  html,
  reducedMotion,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    reducedMotion,
  });
  await context.route('https://challenges.cloudflare.com/**', (route) =>
    route.abort(),
  );
  if (html !== undefined) {
    // A document fulfilled by the test cannot load unrouted subresources in
    // the connected browser, so its same-origin requests are answered from
    // the running app server (as openRoute does for the built 500 page).
    await context.route(`${browserOrigin}/**`, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/')
        return route.fulfill({
          body: html,
          contentType: 'text/html; charset=utf-8',
        });
      if (route.request().method() !== 'GET')
        return route.fulfill({ status: 204 });
      const response = await globalThis.fetch(
        `${hostOrigin}${url.pathname}${url.search}`,
      );
      return route.fulfill({
        status: response.status,
        contentType: response.headers.get('content-type') ?? undefined,
        body: Buffer.from(await response.arrayBuffer()),
      });
    });
  }
  const page = await context.newPage();
  await page.goto(browserOrigin);
  await page.evaluate(() => globalThis.document.fonts.ready);
  // Geometry is read at rest, after the hero entrance (E11.5-11l).
  await entranceEnded(page);
  return { context, page };
}

// Every box and style the assertions read, measured once per page.
function measureHero(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const box = (element) => {
      if (element === null) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top + globalThis.scrollY,
        right: rect.right,
        bottom: rect.bottom + globalThis.scrollY,
        width: rect.width,
        height: rect.height,
      };
    };
    const pick = (selector) => box(document.querySelector(selector));
    const style = (selector) => {
      const element = document.querySelector(selector);
      if (element === null) return null;
      const computed = getComputedStyle(element);
      return {
        fontSize: computed.fontSize,
        lineHeight: computed.lineHeight,
        fontWeight: computed.fontWeight,
        letterSpacing: computed.letterSpacing,
        paddingLeft: Number.parseFloat(computed.paddingLeft),
        display: computed.display,
        textAlign: computed.textAlign,
      };
    };
    // The --hero-frame-min token, resolved to pixels through a probe.
    const probe = document.createElement('div');
    probe.style.minHeight = 'var(--hero-frame-min)';
    document.body.append(probe);
    const frameMin = Number.parseFloat(getComputedStyle(probe).minHeight);
    probe.remove();
    // E11.9-04 named rewrite (D-113 Q1 A): the frame holds the price cards.
    const cards = [
      ...document.querySelectorAll('.landing-hero__frame .hero-card'),
    ].map((card) => ({
      name: card.dataset.heroBanner,
      position: Number(card.dataset.heroPosition),
      visible: card.getClientRects().length > 0,
      box: box(card),
      padding: Number.parseFloat(getComputedStyle(card).paddingLeft),
      chip: box(card.querySelector('.hero-card__chip')),
    }));
    const upTo = document.querySelector('.hero-offers__up-to');
    return {
      viewport: document.documentElement.clientWidth,
      viewportHeight: globalThis.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      frameMin,
      header: pick('body > header'),
      hero: pick('#join'),
      heroStyle: style('#join'),
      container: pick('#join [data-design-container]'),
      pill: pick('.landing-eyebrow'),
      pillStyle: style('.landing-eyebrow'),
      pillWaveStyle: style('.landing-eyebrow__muted'),
      h1: pick('#landing-title'),
      h1Style: style('#landing-title'),
      lead: pick('.landing-hero__body'),
      leadStyle: style('.landing-hero__body'),
      form: pick('valstara-signup-form'),
      card: pick('valstara-signup-form form'),
      label: pick('.field__label'),
      hint: pick('.field__description'),
      input: pick('#signup-email'),
      submit: pick('[data-submit]'),
      submitStyle: style('[data-submit]'),
      micro: pick('form > .signup-age'),
      microStyle: style('form > .signup-age'),
      consent: pick('.signup-marketing'),
      note: pick('.landing-hero__note'),
      noteStyle: style('.landing-hero__note'),
      frame: pick('.landing-hero__frame'),
      cards,
      visibleCards: cards.filter((card) => card.visible),
      upToDisplay: upTo === null ? null : getComputedStyle(upTo).display,
      productsHeading: pick('#products h2'),
    };
  });
}

function near(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: ${actual} is not within ${tolerance}px of ${expected}`,
  );
}

// A box's horizontal centre.
const centre = (box) => box.left + box.width / 2;

// Each visible price card is whole inside the frame (E11.9-04).
function assertCardsInFrame(hero, where) {
  for (const card of hero.visibleCards) {
    assert.ok(
      card.box.left >= hero.frame.left - 0.5 &&
        card.box.right <= hero.frame.right + 0.5 &&
        card.box.top >= hero.frame.top - 0.5 &&
        card.box.bottom <= hero.frame.bottom + 0.5,
      `${card.name} is whole inside the frame, ${where}`,
    );
  }
}

// The visible cards' positions, left to right on screen.
const shownPositions = (hero) =>
  [...hero.visibleCards]
    .sort((a, b) => a.box.left - b.box.left)
    .map((card) => card.position);

// From 1024px positions 1, 2, 3 left to right with position 2 raised above
// the other two; below, position 1 alone (D-112 Q5 A).
function assertCardRow(hero, width, where) {
  if (width < 1024) {
    assert.deepEqual(shownPositions(hero), [1], `position 1 alone, ${where}`);
    return;
  }
  assert.deepEqual(shownPositions(hero), [1, 2, 3], `positions, ${where}`);
  const [first, second, third] = hero.visibleCards;
  assert.ok(
    second.box.top < first.box.top - tolerance &&
      second.box.top < third.box.top - tolerance,
    `position 2 is raised, ${where}`,
  );
}

// E11.9-03 named rewrite (founder-authorised 2026-12-01, D-106 Q5 B): with
// the form at rest, the hero fills the screen under the fixed header exactly
// at 1024, 1280, 1440 and 1920 wide, 900 tall, and at 1920 × 1080, and the
// Products heading starts at or below the bottom of the screen. The frame
// takes the rest, never less than --hero-frame-min; on a shorter screen the
// hero runs past the bottom instead of squeezing it. At 390 × 844, 768 × 1024
// and 820 × 1180 the form and its button are above the fold; at 320 nothing
// overflows. Both microline states: the giveaway-open microline wraps at
// small widths.
const foldScreens = [
  [1024, 900],
  [1280, 900],
  [1440, 900],
  [1920, 900],
  [1920, 1080],
];
const foldPhones = [
  [390, 844],
  [768, 1024],
  [820, 1180],
];

test('above the fold the hero fills the screen at 1024, 1280, 1440 and 1920 wide and 1920 × 1080, and the form is above the fold at 390, 768 and 820, in both themes and both microline states', async () => {
  for (const [colorScheme, html] of themes.flatMap((theme) => [
    [theme, referralsOffPage],
    [theme, giveawayOpenPage],
  ])) {
    const variant =
      html === referralsOffPage ? 'giveaway off' : 'giveaway open';
    for (const [width, height] of foldScreens) {
      const where = `${width} × ${height}, ${colorScheme}, ${variant}`;
      const { context, page } = await openHero({
        width,
        height,
        colorScheme,
        html,
      });
      const large = await measureHero(page);
      near(
        large.hero.top,
        large.header.bottom,
        `hero under the header, ${where}`,
      );
      near(large.hero.bottom, height, `hero fills the screen, ${where}`);
      for (const key of [
        'pill',
        'h1',
        'lead',
        'input',
        'submit',
        'micro',
        'consent',
        'note',
        'frame',
      ]) {
        assert.ok(
          large[key].top >= large.header.bottom - tolerance,
          `${key} starts under the header, ${where}`,
        );
        assert.ok(
          large[key].bottom <= height,
          `${key} ends above ${height}, ${where}: ${large[key].bottom}`,
        );
      }
      assert.ok(
        large.frame.height >= large.frameMin - tolerance,
        `frame at least ${large.frameMin}px, ${where}: ${large.frame.height}`,
      );
      near(large.hero.bottom - large.frame.bottom, 24, `frame fills, ${where}`);
      // E11.9-04 named rewrite (D-113 Q1 A): three cards from 1024px.
      assertCardRow(large, width, where);
      assertCardsInFrame(large, where);
      assert.ok(
        large.productsHeading.top >= height,
        `"${landingCopy.catalogue.heading}" starts at or below ${height}, ${where}: ${large.productsHeading.top}`,
      );
      await context.close();
    }

    // A shorter screen: the frame keeps its minimum and the hero runs past
    // the bottom, so nothing of the next section is in view there either.
    const short = await openHero({
      width: 1024,
      height: 640,
      colorScheme,
      html,
    });
    const squeezed = await measureHero(short.page);
    near(
      squeezed.frame.height,
      squeezed.frameMin,
      `short screen frame, ${variant}`,
    );
    assert.ok(squeezed.hero.bottom > 640, `hero runs past 640, ${variant}`);
    assert.ok(
      squeezed.productsHeading.top >= 640,
      `Products below 640, ${variant}`,
    );
    await short.context.close();

    for (const [width, height] of foldPhones) {
      const where = `${width} × ${height}, ${colorScheme}, ${variant}`;
      const phone = await openHero({ width, height, colorScheme, html });
      const small = await measureHero(phone.page);
      for (const key of ['input', 'submit', 'card']) {
        assert.ok(
          small[key].bottom <= height,
          `${key} ends above ${height}, ${where}: ${small[key].bottom}`,
        );
      }
      await phone.context.close();
    }

    const smallest = await openHero({
      width: 320,
      height: 568,
      colorScheme,
      html,
    });
    const narrow = await measureHero(smallest.page);
    assert.ok(
      narrow.scrollWidth <= 320,
      `no horizontal overflow at 320 in ${colorScheme}, ${variant}: ${narrow.scrollWidth}`,
    );
    assert.ok(narrow.frame.right <= 320 - 24 + tolerance, 'frame at 320');
    // E11.9-04 named rewrite (D-113 Q1 A): position 1's card alone.
    assertCardRow(narrow, 320, `320, ${variant}`);
    assertCardsInFrame(narrow, `320, ${variant}`);
    for (const card of narrow.visibleCards)
      assert.ok(
        card.chip.right <= card.box.right - card.padding + tolerance,
        `${card.name} chip fits its card at 320`,
      );
    await smallest.context.close();
  }
});

// E11.9-03 named rewrite: the centred hero at 1440, 768 and 390, every
// value a token or a calc() of tokens.
test('the large hero is centred on the redesign container at 1440, in both themes', async () => {
  for (const colorScheme of themes) {
    const { context, page } = await openHero({
      width: 1440,
      colorScheme,
      html: referralsOffPage,
    });
    const hero = await measureHero(page);
    const middle = centre(hero.container);

    near(hero.container.left, 80, 'container left edge');
    near(hero.container.width, 1280, 'container');
    assert.equal(hero.heroStyle.textAlign, 'center');
    for (const key of ['pill', 'h1', 'lead', 'card', 'note'])
      near(centre(hero[key]), middle, `${key} centred`);
    near(hero.pill.top - hero.header.bottom, 24, 'top padding');
    near(hero.pill.height, 32, 'pill height');
    assert.deepEqual(
      [
        hero.pillStyle.fontSize,
        hero.pillStyle.lineHeight,
        hero.pillStyle.fontWeight,
      ],
      ['14px', '20px', '500'],
    );
    assert.equal(hero.pillWaveStyle.display, 'inline', 'wave half shows');
    near(hero.h1.top - hero.pill.bottom, 16, 'H1 below the pill');
    assert.deepEqual(
      [
        hero.h1Style.fontSize,
        hero.h1Style.lineHeight,
        hero.h1Style.fontWeight,
        hero.h1Style.letterSpacing,
      ],
      ['72px', '74px', '600', '-1.8px'],
    );
    // One line, and the bottom padding that holds its descenders.
    near(hero.h1.height, 74 + 72 / 10, 'the H1 on one line');
    near(hero.lead.top - hero.h1.bottom, 12, 'lead below the H1');
    near(hero.lead.width, 720, 'lead at most 720px');
    assert.deepEqual(
      [hero.leadStyle.fontSize, hero.leadStyle.lineHeight],
      ['20px', '28px'],
    );
    near(hero.card.top - hero.lead.bottom, 24, 'form below the lead');
    near(hero.card.width, 560, 'form at most 560px');
    near(hero.label.top, hero.card.top, 'label opens the form');
    near(hero.hint.top - hero.label.bottom, 4, 'hint below the label');
    near(hero.input.top - hero.hint.bottom, 8, 'row below the hint');
    near(hero.input.height, 48, 'field height');
    near(hero.submit.height, 48, 'button height');
    near(hero.submit.top, hero.input.top, 'field and button share a row');
    near(hero.submit.left - hero.input.right, 8, 'row gap');
    near(hero.input.left, hero.card.left, 'field starts the row');
    near(hero.submit.right, hero.card.right, 'button ends the row');
    near(hero.submitStyle.paddingLeft, 24, 'button padding');
    near(hero.micro.top - hero.input.bottom, 12, 'microline below the row');
    assert.deepEqual(
      [
        hero.microStyle.fontSize,
        hero.microStyle.lineHeight,
        hero.microStyle.textAlign,
      ],
      ['14px', '20px', 'center'],
    );
    near(hero.consent.top - hero.micro.bottom, 16, 'checkbox below microline');
    near(hero.note.top - hero.card.bottom, 12, 'note below the form');
    assert.deepEqual(
      [hero.noteStyle.fontSize, hero.noteStyle.lineHeight],
      ['14px', '20px'],
    );

    near(hero.frame.top - hero.note.bottom, 24, 'frame below the note');
    near(hero.frame.left, hero.container.left, 'frame on the container');
    near(hero.frame.width, hero.container.width, 'frame spans it');
    near(hero.frame.bottom, hero.hero.bottom - 24, 'frame fills the screen');
    // E11.9-04 named rewrite (D-113 Q1 A): the price cards in position
    // order, 1, 2, 3 left to right, position 2 raised, each whole inside the
    // frame, the row centred on it, and the cards' geometry from the built
    // styles: equal 304px columns (the row at most 12 × --space-10, 960px)
    // 24px (--space-3) apart, equal heights, 16px (--space-2) padding, and
    // position 2 raised by 16px (--space-2).
    assertCardRow(hero, 1440, '1440');
    assertCardsInFrame(hero, '1440');
    const [first, second, third] = hero.visibleCards;
    near(second.box.left - first.box.right, 24, 'card gap');
    near(third.box.left - second.box.right, 24, 'card gap');
    near((first.box.left + third.box.right) / 2, middle, 'cards centred');
    near(first.box.top - second.box.top, 16, 'position 2 raised');
    near(third.box.top, first.box.top, 'positions 1 and 3 level');
    near(
      first.box.top - hero.frame.top,
      hero.frame.bottom - first.box.bottom,
      'the card row centred in the frame',
    );
    for (const card of hero.visibleCards) {
      near(card.box.width, 304, `${card.name} width`);
      near(card.box.height, first.box.height, `${card.name} height`);
      near(card.padding, 16, `${card.name} padding`);
    }
    await context.close();
  }
});

test('the medium hero is centred at 768, in both themes', async () => {
  for (const colorScheme of themes) {
    const { context, page } = await openHero({
      width: 768,
      colorScheme,
      html: referralsOffPage,
    });
    const hero = await measureHero(page);
    const middle = centre(hero.container);

    near(hero.container.left, 24, 'gutter');
    near(hero.container.width, 720, 'container');
    for (const key of ['pill', 'h1', 'lead', 'card', 'note'])
      near(centre(hero[key]), middle, `${key} centred`);
    near(hero.pill.top - hero.header.bottom, 24, 'top padding');
    near(hero.pill.height, 44, 'pill target');
    assert.equal(hero.pillWaveStyle.display, 'none', 'wave half hidden');
    near(hero.h1.top - hero.pill.bottom, 16, 'H1 below the pill');
    near(hero.lead.top - hero.h1.bottom, 12, 'lead below the H1');
    assert.deepEqual(
      [hero.leadStyle.fontSize, hero.leadStyle.lineHeight],
      ['20px', '28px'],
    );
    near(hero.card.top - hero.lead.bottom, 24, 'form below the lead');
    near(hero.card.width, 560, 'form at most 560px');
    near(hero.submit.top, hero.input.top, 'field and button share a row');
    near(hero.submit.left - hero.input.right, 8, 'row gap');
    near(hero.submitStyle.paddingLeft, 20, 'button padding');
    near(hero.micro.top - hero.input.bottom, 12, 'microline below the row');
    near(hero.consent.top - hero.micro.bottom, 16, 'checkbox below microline');
    near(hero.note.top - hero.card.bottom, 12, 'note below the form');

    near(hero.frame.top - hero.note.bottom, 24, 'frame below the note');
    near(hero.frame.left, hero.container.left, 'frame on the container');
    near(hero.frame.width, hero.container.width, 'frame spans it');
    near(hero.frame.height, hero.frameMin, 'frame at its minimum');
    // E11.9-04 named rewrite (D-113 Q1 A): position 1's card alone, whole
    // inside the frame and centred on it, and no "up to" line on screen.
    assertCardRow(hero, 768, '768');
    assertCardsInFrame(hero, '768');
    const [card] = hero.visibleCards;
    near(centre(card.box), centre(hero.frame), 'card centred');
    assert.ok(hero.upToDisplay === null || hero.upToDisplay === 'none');
    await context.close();
  }
});

test('the small hero is centred at 390, in both themes', async () => {
  for (const colorScheme of themes) {
    const { context, page } = await openHero({
      width: 390,
      height: 844,
      colorScheme,
      html: referralsOffPage,
    });
    const hero = await measureHero(page);

    near(hero.container.left, 24, 'gutter');
    near(hero.container.width, 342, 'single column');
    near(centre(hero.pill), centre(hero.container), 'pill centred');
    near(hero.pill.top - hero.header.bottom, 24, 'top padding');
    near(hero.pill.height, 44, 'pill target');
    assert.equal(hero.pillWaveStyle.display, 'none', 'wave half hidden');
    near(hero.h1.top - hero.pill.bottom, 16, 'H1 below the pill');
    assert.deepEqual(
      [hero.h1Style.fontSize, hero.h1Style.lineHeight],
      ['38px', '40px'],
    );
    near(hero.h1.width, 342, 'H1 full width');
    near(hero.lead.top - hero.h1.bottom, 12, 'lead below the H1');
    assert.deepEqual(
      [hero.leadStyle.fontSize, hero.leadStyle.lineHeight],
      ['16px', '24px'],
    );
    near(hero.card.top - hero.lead.bottom, 24, 'form below the lead');
    near(hero.input.width, 342, 'field full width');
    near(hero.submit.top - hero.input.bottom, 12, 'button below the field');
    near(hero.submit.width, 342, 'button full width');
    near(hero.submit.height, 48, 'button height');
    near(hero.micro.top - hero.submit.bottom, 12, 'microline below button');
    near(hero.consent.top - hero.micro.bottom, 16, 'checkbox below microline');
    near(hero.note.top - hero.card.bottom, 12, 'note below the form');
    near(hero.frame.top - hero.note.bottom, 24, 'frame below the note');
    near(hero.frame.width, 342, 'frame full width');
    near(hero.frame.height, hero.frameMin, 'frame at its minimum');
    // E11.9-04 named rewrite (D-113 Q1 A): position 1's card alone, whole
    // inside the frame and centred on it, and no "up to" line on screen.
    assertCardRow(hero, 390, '390');
    assertCardsInFrame(hero, '390');
    const [card] = hero.visibleCards;
    near(centre(card.box), centre(hero.frame), 'card centred');
    assert.ok(hero.upToDisplay === null || hero.upToDisplay === 'none');
    await context.close();
  }
});

// A stand-in for Cloudflare's api.js, served at its real URL, so the island's
// own render call mounts it. Like the real widget with appearance:
// 'interaction-only', it mounts a 0px child on the first keystroke and grows
// to its drawn size (300 × 65, or 150 × 140 compact) only between its before- and after-interactive
// callbacks.
const turnstileStandIn = `
  globalThis.turnstile = {
    render(container, options) {
      const widget = globalThis.document.createElement('div');
      widget.style.cssText = 'width: 0; height: 0';
      container.append(widget);
      globalThis.turnstileStandIn = {
        size: options.size,
        open() {
          options['before-interactive-callback']?.();
          // Cloudflare's sizes: normal 300 × 65, compact 150 × 140.
          widget.style.cssText =
            options.size === 'compact'
              ? 'width: 150px; height: 140px'
              : 'width: 300px; height: 65px';
        },
        close() {
          widget.style.cssText = 'width: 0; height: 0';
          options['after-interactive-callback']?.();
        },
      };
      return 'stand-in';
    },
    reset() {},
  };
`;

// E11.9-03 named rewrite: the trust facts left the hero, so the slot's gap is
// read to the marketing box, 16px under the microline.
test('the Turnstile slot sits 12px under the microline only while Cloudflare shows the widget', async () => {
  for (const colorScheme of themes) {
    for (const [width, consentGap] of [
      [1440, 16],
      [390, 16],
    ]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme,
      });
      await context.route('https://challenges.cloudflare.com/**', (route) =>
        route.fulfill({
          body: turnstileStandIn,
          contentType: 'text/javascript',
        }),
      );
      const page = await context.newPage();
      await page.goto(browserOrigin);
      const slot = () =>
        page.evaluate(() => {
          const { document } = globalThis;
          const bottom = (selector) =>
            document.querySelector(selector).getBoundingClientRect().bottom;
          const top = (selector) =>
            document.querySelector(selector).getBoundingClientRect().top;
          return {
            micro: bottom('form > .signup-age'),
            slotTop: top('[data-turnstile-container]'),
            slotBottom: bottom('[data-turnstile-container]'),
            consent: top('.signup-marketing'),
          };
        });
      const label = `${width}px, ${colorScheme}`;

      // The first keystroke mounts the hidden widget: no gap appears.
      await page.locator('#signup-email').fill('a');
      await page.waitForFunction(
        () => globalThis.turnstileStandIn !== undefined,
      );
      const hidden = await slot();
      near(
        hidden.consent - hidden.micro,
        consentGap,
        `hidden widget, ${label}`,
      );

      // Cloudflare needs interaction: the widget opens under the microline.
      await page.evaluate(() => globalThis.turnstileStandIn.open());
      const open = await slot();
      near(open.slotTop - open.micro, 12, `widget under microline, ${label}`);
      near(open.slotBottom - open.slotTop, 65, `widget height, ${label}`);
      near(
        open.consent - open.slotBottom,
        consentGap,
        `checkbox below, ${label}`,
      );

      // The challenge is done: the slot gives its space back.
      await page.evaluate(() => globalThis.turnstileStandIn.close());
      const closed = await slot();
      near(
        closed.consent - closed.micro,
        consentGap,
        `widget closed, ${label}`,
      );
      await context.close();
    }
  }
});

// E11.5-12: Cloudflare's normal widget is a fixed 300px wide. On a screen
// too narrow for it (320px), the island asks for the compact widget, so the
// open check never overflows the page. E11.9-03 named rewrite: the form has
// no card padding, so its content box is 312px at 360 and the normal widget
// fits there; the rule (compact below a 300px content box) is unchanged.
test('the open Turnstile widget fits the form card at every design width', async () => {
  for (const width of designWidths) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    await context.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({ body: turnstileStandIn, contentType: 'text/javascript' }),
    );
    const page = await context.newPage();
    await page.goto(browserOrigin);
    await page.locator('#signup-email').fill('a');
    await page.waitForFunction(() => globalThis.turnstileStandIn !== undefined);
    await page.evaluate(() => globalThis.turnstileStandIn.open());
    const fit = await page.evaluate(() => {
      const { document } = globalThis;
      const form = document.querySelector('#join form');
      const widget = document.querySelector('[data-turnstile-container] > div');
      const box = form.getBoundingClientRect();
      const style = globalThis.getComputedStyle(form);
      return {
        size: globalThis.turnstileStandIn.size,
        contentWidth:
          box.width -
          Number.parseFloat(style.paddingLeft) -
          Number.parseFloat(style.paddingRight),
        contentRight: box.right - Number.parseFloat(style.paddingRight),
        widgetRight: widget.getBoundingClientRect().right,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      };
    });
    assert.equal(
      fit.size,
      width < 360 ? 'compact' : 'normal',
      `widget size at ${width}px`,
    );
    assert.equal(
      fit.size,
      fit.contentWidth < 300 ? 'compact' : 'normal',
      `widget size follows the form's content box at ${width}px`,
    );
    assert.ok(
      fit.widgetRight <= fit.contentRight + 0.5,
      `widget inside the form at ${width}px`,
    );
    assert.ok(
      fit.scrollWidth <= fit.clientWidth,
      `no horizontal overflow at ${width}px`,
    );
    assert.deepEqual(
      await checkRegionLayout(page, ['#join']),
      [],
      `open-widget hero layout at ${width}px`,
    );
    await context.close();
  }
});

// E11.9-04 named rewrite (D-113 Q1 A): the frame holds the price cards,
// positions 1 to 3 from 1024px with position 2 raised, and position 1 alone
// below, each whole inside it.
test('the frame shows the three price cards from 1024px, position 2 raised, and position 1 alone below, inside the frame, at every design width', async () => {
  for (const width of designWidths) {
    const { context, page } = await openHero({ width });
    const hero = await measureHero(page);
    assertCardRow(hero, width, `${width}px`);
    assertCardsInFrame(hero, `${width}px`);
    assert.ok(
      hero.frame.left >= hero.container.left - 0.5 &&
        hero.frame.right <= hero.container.right + 0.5,
      `the frame stays on the container at ${width}`,
    );
    await context.close();
  }
});

// E11.9-04 named rewrite (D-113 Q2 A): the frame is not aria-hidden; the
// cards are a list of live text in position order. Each logo is decorative
// (alt=""), the provider's real same-origin showcase logo through the
// landing-hero.json map; each card names its product and plan as the
// catalogue does, its term and its market; a Valstara price, when one shows,
// carries the visually hidden "Valstara price" label.
test('the frame is a list of live price cards in position order, with the real providers’ logos, names, terms and markets', async () => {
  const byName = new Map(showcase.map((provider) => [provider.name, provider]));
  const services = new Map(
    catalogue.services.map((service) => [service.service_id, service]),
  );
  const marketNames = new Map(
    markets.markets.map((market) => [market.code, market.name]),
  );
  for (const width of [1440, 390]) {
    const { context, page } = await openHero({ width });
    const hero = await measureHero(page);
    const frame = await page.evaluate(() => {
      const { document } = globalThis;
      const root = document.querySelector('.landing-hero__frame');
      return {
        hidden: root.getAttribute('aria-hidden'),
        hiddenInside: root.querySelectorAll('[aria-hidden]').length,
        items: [...root.querySelectorAll('ul > li.hero-card')].map((card) => ({
          position: Number(card.dataset.heroPosition),
          name: card.dataset.heroBanner,
          service: card.dataset.heroService,
          plan: card.dataset.heroPlan,
          market: card.dataset.heroMarket,
          term: Number(card.dataset.heroTerm),
          visible: card.getClientRects().length > 0,
          label: card.querySelector('.hero-card__label').textContent.trim(),
          marketLabel: card
            .querySelector('.hero-card__market')
            .textContent.trim(),
          valstara: card.querySelector('[data-valstara-amount]') !== null,
          valstaraLabel:
            card
              .querySelector('[data-valstara-amount] .hero-card__hidden')
              ?.textContent.trim() ?? null,
          logo: card.querySelector('img').getAttribute('src'),
        })),
      };
    });
    assert.equal(frame.hidden, null, 'the frame is not aria-hidden');
    assert.equal(frame.hiddenInside, 0, 'nothing in the frame is aria-hidden');
    assert.deepEqual(
      frame.items.map((item) => item.position),
      [1, 2, 3],
      'one list item per card, in position order',
    );
    assert.deepEqual(
      frame.items.filter((item) => item.visible).map((item) => item.position),
      shownPositions(hero),
    );
    const accessible = await page
      .locator('.landing-hero__frame')
      .ariaSnapshot({ timeout: 5_000 });
    assert.match(accessible, /^- list:/mu, 'the cards are a list');
    for (const item of frame.items) {
      const service = services.get(item.service);
      const plan = service.plans.find((entry) => entry.plan_id === item.plan);
      assert.equal(item.name, heroList.logos[item.service], 'mapped provider');
      assert.equal(
        item.label,
        landingCopy.hero.cards.name(
          pricesCopy.planLabel(service.name, plan.name),
          pricesCopy.page.valstara.term(item.term),
        ),
      );
      assert.equal(
        item.marketLabel,
        landingCopy.hero.cards.marketList(marketNames.get(item.market)),
      );
      assert.equal(item.logo, byName.get(item.name).logo);
      assert.equal(
        item.valstaraLabel,
        item.valstara ? pricesCopy.page.valstara.columns.valstara : null,
      );
      // A card on screen reaches assistive technology as live text; one
      // hidden below 64rem does not. Its name is unique to it; its market
      // label may repeat another card's, so it is read only when shown.
      assert.equal(accessible.includes(item.label), item.visible, item.label);
      if (item.visible)
        assert.ok(accessible.includes(item.marketLabel), item.marketLabel);
    }
    const logos = await page.evaluate(() =>
      [...globalThis.document.querySelectorAll('.hero-card img')]
        .filter((image) => image.getClientRects().length > 0)
        .map((image) => ({
          alt: image.getAttribute('alt'),
          loaded: image.complete && image.naturalWidth > 0,
          sameOrigin:
            new URL(image.currentSrc).origin === globalThis.location.origin,
          // The exact rendered box: image.width and image.height round to
          // whole pixels, which at a 24px logo alone moves the ratio by 0.06.
          ratio:
            image.getBoundingClientRect().width /
            image.getBoundingClientRect().height,
          natural: image.naturalWidth / image.naturalHeight,
        })),
    );
    assert.equal(logos.length, hero.visibleCards.length);
    for (const logo of logos) {
      assert.equal(logo.alt, '');
      assert.ok(logo.loaded, 'the same-origin logo loads');
      assert.ok(logo.sameOrigin, 'the logo is same-origin');
      // The declared size reserves the logo's box before it loads.
      assert.ok(Math.abs(logo.ratio - logo.natural) < 0.05);
    }
    await context.close();
  }
});

test('the microline is the full sentence with the giveaway open, and only the 18+ line without it', async () => {
  const full = `${signupFormCopy.ageStatement} ${signupFormCopy.freeEntryDisclosure} ${signupFormCopy.giveawayRulesLink}${signupFormCopy.giveawayRulesLinkEnd}`;
  assert.equal(
    full,
    'Open to people aged 18 and over. No purchase necessary. See the giveaway rules.',
  );
  for (const width of [1440, 390]) {
    const open = await openHero({ width, html: giveawayOpenPage });
    const microline = open.page.locator('form > .signup-age');
    assert.equal(await microline.textContent(), full);
    const link = microline.locator('a');
    assert.equal(await link.getAttribute('href'), '/giveaway/rules');
    assert.equal(await link.textContent(), signupFormCopy.giveawayRulesLink);
    // The microline sits directly under the field row, before the marketing
    // box (E11.9-03: the trust facts left the hero).
    const order = await open.page.evaluate(() => {
      const form = globalThis.document.querySelector(
        'valstara-signup-form form',
      );
      const at = (selector) =>
        form.querySelector(selector).getBoundingClientRect().top;
      return [at('[data-submit]'), at('.signup-age'), at('.signup-marketing')];
    });
    assert.deepEqual(
      order,
      [...order].sort((a, b) => a - b),
    );
    await open.context.close();

    const closed = await openHero({ width });
    const line = closed.page.locator('form > .signup-age');
    assert.equal(await line.textContent(), signupFormCopy.ageStatement);
    assert.equal(await line.locator('a').count(), 0);
    const box = await line.boundingBox();
    near(box.height, 20, 'the 18+ line is one line');
    await closed.context.close();
  }
});

test('with signups paused the panel replaces the form, and the header Join and final call to action scroll to it', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openHero({
      width,
      height: width === 1440 ? 900 : 844,
      html: signupsPausedPage,
    });
    assert.equal(await page.locator('valstara-signup-form').count(), 0);
    assert.equal(await page.locator('input[name="email"]').count(), 0);
    assert.equal(await page.locator('.landing-facts').count(), 0);
    assert.equal(await page.locator('[name="marketing_opt_in"]').count(), 0);
    const panel = page.locator('#join .landing-paused');
    assert.equal(
      await panel.getByRole('heading', { level: 2 }).textContent(),
      landingCopy.paused.heading,
    );
    // E11.9-03: the frame stays; the note under the form leaves with it.
    assert.ok(await page.locator('#join .landing-hero__frame').isVisible());
    assert.equal(await page.locator('.landing-hero__note').count(), 0);

    for (const trigger of [
      'body > header a[href="#join"]',
      '.site-footer__join',
    ]) {
      await page.evaluate(() =>
        globalThis.scrollTo(0, globalThis.document.body.scrollHeight),
      );
      await page.locator(trigger).click();
      await page.waitForFunction(() => {
        const rect = globalThis.document
          .querySelector('#join .landing-paused')
          .getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= globalThis.innerHeight;
      });
      assert.equal(new URL(page.url()).hash, '#join');
    }
    await context.close();
  }
});

// The enforced landing check renders the default flags, where the microline
// has no link. With the giveaway open, the rules link's 44px hit area must
// neither fall short nor stick out of the microline at any design width.
test('with the giveaway open, the hero passes the layout checks at every design width, in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openHero({
        width,
        colorScheme,
        html: giveawayOpenPage,
      });
      assert.deepEqual(
        await checkRegionLayout(page, ['#join']),
        [],
        `giveaway-open hero layout, ${colorScheme}, ${width}px`,
      );
      if (width < 768) {
        const link = await page
          .locator('#join form .signup-age a[href="/giveaway/rules"]')
          .boundingBox();
        assert.ok(link.height >= 44, `rules link target ${link.height}px`);
      }
      await context.close();
    }
  }
});

async function heroAxeViolations(page) {
  return page.evaluate(async () => {
    const result = await globalThis.axe.run(
      globalThis.document.querySelector('#join'),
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

test('the hero and its flag variants pass WCAG axe in both themes', async () => {
  for (const [variant, html] of [
    ['default', undefined],
    ['giveaway open', giveawayOpenPage],
    ['signups paused', signupsPausedPage],
  ]) {
    for (const colorScheme of themes) {
      for (const width of [1440, 390]) {
        const { context, page } = await openHero({ width, colorScheme, html });
        await page.addScriptTag({ content: axe.source });
        assert.deepEqual(
          await heroAxeViolations(page),
          [],
          `hero axe, ${variant}, ${colorScheme}, ${width}px`,
        );
        await context.close();
      }
    }
  }
});

// E11.9-03 named rewrite: the centred hero's boxes, relative to the H1's
// top-left, at each test width, measured at rest in this file's pinned
// browser with the referral disclosure off and a 900px-tall screen. `top` is
// the H1's distance below the header: the hero's top padding, the pill and
// its 16px gap. From 1024px the frame takes the rest of the screen. The
// note, sized to its text, renders at its exact size (D-108).
const heroText = {
  1440: {
    top: 72,
    pill: [345.02, -48, 387, 32],
    h1: [0, 0, 1077.02, 81.19],
    lead: [178.52, 93.19, 720, 56],
    form: [258.52, 173.19, 560, 188],
    label: [258.52, 173.19, 560, 20],
    hint: [258.52, 197.19, 560, 20],
    input: [258.52, 225.19, 385, 48],
    button: [651.52, 225.19, 167, 48],
    micro: [258.52, 285.19, 560, 20],
    consent: [258.52, 321.19, 560, 40],
    note: [342.09, 373.19, 392.84, 20],
    frame: [-101.48, 417.19, 1280, 306.81],
  },
  1024: {
    top: 72,
    pill: [242.41, -48, 387, 32],
    h1: [0, 0, 871.8, 66.38],
    lead: [75.91, 78.38, 720, 56],
    form: [155.91, 158.38, 560, 188],
    label: [155.91, 158.38, 560, 20],
    hint: [155.91, 182.38, 560, 20],
    input: [155.91, 210.38, 385, 48],
    button: [548.91, 210.38, 167, 48],
    micro: [155.91, 270.38, 560, 20],
    consent: [155.91, 306.38, 560, 40],
    note: [239.48, 358.38, 392.84, 20],
    frame: [-52.09, 402.38, 976, 321.63],
  },
  768: {
    top: 84,
    pill: [249, -60, 222, 44],
    h1: [0, 0, 720, 109.48],
    lead: [0, 121.48, 720, 56],
    form: [80, 201.48, 560, 188],
    label: [80, 201.48, 560, 20],
    hint: [80, 225.48, 560, 20],
    input: [80, 253.48, 393, 48],
    button: [481, 253.48, 159, 48],
    micro: [80, 313.48, 560, 20],
    consent: [80, 349.48, 560, 40],
    note: [163.58, 401.48, 392.84, 20],
    frame: [0, 445.48, 720, 240],
  },
  390: {
    top: 84,
    pill: [60, -60, 222, 44],
    h1: [0, 0, 342, 83.8],
    lead: [0, 95.8, 342, 72],
    form: [0, 191.8, 342, 268],
    label: [0, 191.8, 342, 20],
    hint: [0, 215.8, 342, 20],
    input: [0, 243.8, 342, 48],
    button: [0, 303.8, 342, 48],
    micro: [0, 363.8, 342, 20],
    consent: [0, 399.8, 342, 60],
    note: [0, 471.8, 342, 40],
    frame: [0, 535.8, 342, 240],
  },
  320: {
    top: 84,
    pill: [25, -60, 222, 44],
    h1: [0, 0, 272, 123.8],
    lead: [0, 135.8, 272, 96],
    form: [0, 255.8, 272, 308],
    label: [0, 255.8, 272, 20],
    hint: [0, 279.8, 272, 40],
    input: [0, 327.8, 272, 48],
    button: [0, 387.8, 272, 48],
    micro: [0, 447.8, 272, 20],
    consent: [0, 483.8, 272, 80],
    note: [0, 575.8, 272, 40],
    frame: [0, 639.8, 272, 240],
  },
};

// The hero's boxes relative to the H1, and its finish.
function measureTextColumn(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const base = document
      .querySelector('#landing-title')
      .getBoundingClientRect();
    const box = (selector) => {
      const element = document.querySelector(selector);
      if (element === null) return null;
      const rect = element.getBoundingClientRect();
      return [
        rect.left - base.left,
        rect.top - base.top,
        rect.width,
        rect.height,
      ];
    };
    // The tokens as this theme resolves them, through a probe element.
    const probe = document.createElement('div');
    document.body.append(probe);
    const resolve = (property, value) => {
      probe.style.setProperty(property, value);
      return getComputedStyle(probe).getPropertyValue(property);
    };
    const tokens = {
      surface: resolve('background-color', 'var(--surface)'),
      midnight: resolve('color', 'var(--midnight)'),
      shadowMock: resolve('box-shadow', 'var(--shadow-mock)'),
      frameMin: resolve('min-height', 'var(--hero-frame-min)'),
      focusOutline: resolve('outline', 'var(--focus-width) solid var(--coral)'),
    };
    probe.remove();
    const form = getComputedStyle(
      document.querySelector('valstara-signup-form form'),
    );
    const frame = getComputedStyle(
      document.querySelector('.landing-hero__frame'),
    );
    const pill = getComputedStyle(document.querySelector('.landing-eyebrow'));
    return {
      top:
        base.top -
        document.querySelector('body > header').getBoundingClientRect().bottom,
      pill: box('.landing-eyebrow'),
      h1: box('#landing-title'),
      lead: box('.landing-hero__body'),
      form: box('valstara-signup-form form'),
      label: box('.field__label'),
      hint: box('.field__description'),
      input: box('#signup-email'),
      button: box('[data-submit]'),
      micro: box('form > .signup-age'),
      consent: box('label.signup-marketing'),
      note: box('.landing-hero__note'),
      frame: box('.landing-hero__frame'),
      finish: {
        formBackground: form.backgroundColor,
        formShadow: form.boxShadow,
        formPadding: form.paddingTop,
        frameBackground: frame.backgroundColor,
        frameImage: frame.backgroundImage,
        frameRadius: frame.borderTopLeftRadius,
        frameShadow: frame.boxShadow,
        pillBackground: pill.backgroundColor,
        pillRadius: pill.borderTopLeftRadius,
        h1Wrap: getComputedStyle(document.querySelector('#landing-title'))
          .textWrapStyle,
        heroAlign: getComputedStyle(document.querySelector('#join')).textAlign,
      },
      tokens,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
}

test('the centred hero matches its boxes at 1440, 1024, 768, 390 and 320, in both themes, at rest', async () => {
  for (const colorScheme of themes) {
    for (const [width, frame] of Object.entries(heroText)) {
      const { context, page } = await openHero({
        width: Number(width),
        colorScheme,
        html: referralsOffPage,
      });
      assert.equal(await page.locator('.signup-referral').count(), 0);
      const where = `${width}px, ${colorScheme}`;
      const column = await measureTextColumn(page);
      near(column.top, frame.top, `H1 below the header, ${where}`);
      for (const [key, expected] of Object.entries(frame)) {
        if (key === 'top') continue;
        expected.forEach((value, axis) =>
          near(column[key][axis], value, `${key} ${'xywh'[axis]}, ${where}`),
        );
      }
      // The form has no card: it stands on the hero's ground. The frame is
      // midnight with its coral-lift glow, radius 12 and the mock shadow,
      // never smaller than --hero-frame-min. The pill is a surface pill.
      assert.equal(column.finish.formBackground, 'rgba(0, 0, 0, 0)', where);
      assert.equal(column.finish.formShadow, 'none', where);
      assert.equal(column.finish.formPadding, '0px', where);
      assert.equal(
        column.finish.frameBackground,
        column.tokens.midnight,
        where,
      );
      assert.match(column.finish.frameImage, /^radial-gradient\(/u, where);
      assert.equal(column.finish.frameRadius, '12px', where);
      assert.equal(column.finish.frameShadow, column.tokens.shadowMock, where);
      assert.ok(
        column.frame[3] >=
          Number.parseFloat(column.tokens.frameMin) - tolerance,
        `frame minimum, ${where}`,
      );
      assert.equal(column.finish.pillBackground, column.tokens.surface, where);
      assert.equal(column.finish.pillRadius, '999px', where);
      assert.equal(column.finish.h1Wrap, 'balance', where);
      assert.equal(column.finish.heroAlign, 'center', where);
      assert.ok(column.scrollWidth <= Number(width), `no overflow, ${where}`);
      await context.close();
    }
  }
});

// E11.9-03 named rewrite: the disclosure adds its height to the form. Below
// 1024px the note, the frame and the Products heading move down by exactly
// that; from 1024px the frame gives it up, down to its minimum, and the hero
// grows only by what the frame cannot give.
test('the enabled referral disclosure fits the hero collapsed and expanded at all five canvas widths in both themes', async () => {
  for (const colorScheme of themes) {
    for (const [fixtureWidth, frame] of Object.entries(heroText)) {
      const width = Number(fixtureWidth);
      const options = { width, colorScheme, reducedMotion: 'reduce' };
      const off = await openHero({ ...options, html: referralsOffPage });
      const baseline = await measureHero(off.page);
      await off.context.close();
      const { context, page } = await openHero(options);
      try {
        const summary = page.locator('.signup-referral > summary');
        const disclosure = page.locator('.signup-referral');
        const field = page.getByRole('textbox', {
          name: signupFormCopy.referralLabel,
          exact: true,
        });
        await page.addScriptTag({ content: axe.source });

        for (const expanded of [false, true]) {
          const where = `${width}px, ${colorScheme}, ${expanded ? 'expanded' : 'collapsed'}`;
          const column = await measureTextColumn(page);
          const hero = await measureHero(page);
          const box = await summary.boundingBox();
          const scroll = await page.evaluate(() => globalThis.scrollY);
          // --space-1, --tap-min, then (when open) --space-1 + the
          // Field label's --leading-1, --space-1 and --control-height.
          const extra = 8 + 44 + (expanded ? 8 + 20 + 8 + 48 : 0);
          near(column.top, frame.top, `H1 below header, ${where}`);
          frame.form.forEach((value, axis) =>
            near(
              column.form[axis],
              value + (axis === 3 ? extra : 0),
              `form ${'xywh'[axis]}, ${where}`,
            ),
          );
          near(box.x, hero.card.left, `summary alignment, ${where}`);
          near(box.width, hero.card.width, `summary width, ${where}`);
          near(box.height, 44, `summary target, ${where}`);
          near(
            box.y + scroll - hero.consent.bottom,
            8,
            `space below the marketing field, ${where}`,
          );
          const last = expanded ? await field.boundingBox() : box;
          near(
            hero.card.bottom - last.y - last.height - scroll,
            0,
            `the form ends at its last control, ${where}`,
          );
          near(hero.card.width, baseline.card.width, `form width, ${where}`);
          near(
            hero.note.top - baseline.note.top,
            extra,
            `note position, ${where}`,
          );
          near(
            hero.frame.top - baseline.frame.top,
            extra,
            `frame position, ${where}`,
          );
          const given =
            width >= 1024
              ? Math.min(extra, baseline.frame.height - baseline.frameMin)
              : 0;
          near(
            hero.frame.height,
            baseline.frame.height - given,
            `frame height, ${where}`,
          );
          near(
            hero.productsHeading.top - baseline.productsHeading.top,
            extra - given,
            `Products position, ${where}`,
          );
          assert.ok(
            column.scrollWidth <= width,
            `no horizontal overflow, ${where}`,
          );
          if (expanded) {
            const label = await page
              .locator('label[for="signup-referral"]')
              .boundingBox();
            const input = await field.boundingBox();
            near(label.x, box.x, `label alignment, ${where}`);
            near(
              label.y - box.y - box.height,
              8,
              `space above label, ${where}`,
            );
            near(input.x, box.x, `input alignment, ${where}`);
            near(input.width, box.width, `input width, ${where}`);
            near(
              input.y - label.y - label.height,
              8,
              `spacing inside Field, ${where}`,
            );
            near(input.height, 48, `input target, ${where}`);
          } else {
            assert.equal(
              await field.count(),
              0,
              `collapsed field excluded, ${where}`,
            );
          }
          assert.deepEqual(await checkRegionLayout(page, ['#join']), [], where);
          assert.deepEqual(await heroAxeViolations(page), [], where);

          await page.locator('#signup-marketing').focus();
          await page.keyboard.press('Tab');
          assert.equal(
            await summary.evaluate((node) => node.matches(':focus-visible')),
            true,
            where,
          );
          assert.equal(
            await summary.evaluate(
              (node) => globalThis.getComputedStyle(node).outline,
            ),
            column.tokens.focusOutline,
            `visible summary focus outline, ${where}`,
          );
          await page.keyboard.press(expanded ? 'Space' : 'Enter');
          assert.equal(
            await disclosure.evaluate((node) => node.open),
            !expanded,
            where,
          );
          if (!expanded) {
            await page.keyboard.press('Tab');
            assert.equal(
              await field.evaluate((node) => node.matches(':focus-visible')),
              true,
              where,
            );
            assert.notEqual(
              await field.evaluate(
                (node) => globalThis.getComputedStyle(node).boxShadow,
              ),
              'none',
              where,
            );
            await page.keyboard.press('Shift+Tab');
            assert.equal(
              await summary.evaluate((node) => node.matches(':focus-visible')),
              true,
              where,
            );
          }
        }
      } finally {
        await context.close();
      }
    }
  }
});

test('the cached hero prefills each request and the no-JS native POST reaches the real Turnstile rejection', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    await context.route('https://challenges.cloudflare.com/**', (route) =>
      route.abort(),
    );
    const page = await context.newPage();
    for (const code of ['MAYA', 'OTHER']) {
      const landing = await page.goto(`${browserOrigin}/?ref=${code}`);
      assert.ok(landing?.ok());
      assert.equal((await landing.allHeaders())['set-cookie'], undefined);
      assert.equal(
        await page.locator('input[name="referral_prefill"]').inputValue(),
        code,
      );
      assert.equal(await page.locator('#signup-referral').inputValue(), code);
      assert.equal(
        await page.locator('.signup-referral').getAttribute('open'),
        null,
      );
    }
    const notice = page.locator('noscript > .signup-notice');
    assert.equal(await notice.isVisible(), true);
    assert.equal(
      (await notice.textContent()).trim(),
      signupFormCopy.javaScriptRequired,
    );
    assert.equal(await page.locator('[data-dock]').isHidden(), true);
    // The form's CSS entrance moves the disclosure even with JavaScript off.
    await page.evaluate(() => globalThis.document.fonts.ready);
    await entranceEnded(page);
    await page
      .getByText(signupFormCopy.referralToggle, { exact: true })
      .click();
    await page
      .getByLabel(signupFormCopy.referralLabel, { exact: true })
      .fill('TYPED');
    await page.locator('#signup-email').fill('no-script@example.test');
    const [response] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url() === `${browserOrigin}/api/signup` &&
          response.request().method() === 'POST',
      ),
      page.locator('[data-submit]').click(),
    ]);
    const submitted = new URLSearchParams(response.request().postData());
    assert.equal(submitted.get('referral_code'), 'TYPED');
    assert.equal(submitted.get('referral_prefill'), 'OTHER');
    assert.ok(submitted.get('referral_capture'));
    assert.equal(submitted.get('turnstile_token'), '');
    assert.equal(response.status(), 400);
    assert.equal((await response.json()).error.code, 'challenge_failed');
  } finally {
    await context.close();
  }
});

// E11.9-03 named rewrite: the variants in the centred hero, relative to the
// H1, measured at rest.
test('the giveaway-off and signups-off variants render in the centred hero', async () => {
  // Giveaway open (variant A): the microline wraps at small widths and pushes
  // the marketing box down by its extra line.
  const giveawayOpen = {
    1440: {
      micro: [258.52, 285.19, 560, 20],
      consent: [258.52, 321.19, 560, 40],
    },
    390: {
      micro: [0, 363.8, 342, 52],
      consent: [0, 419.8, 342, 60],
    },
  };
  // Signups off (variant G): the paused panel takes the form's place, at
  // most 560px wide and centred.
  const paused = { 1440: [258.52, 173.19, 560], 390: [0, 191.8, 342] };
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const where = `${width}px, ${colorScheme}`;
      const open = await openHero({
        width,
        colorScheme,
        html: giveawayOpenPage,
      });
      const column = await measureTextColumn(open.page);
      for (const [key, expected] of Object.entries(giveawayOpen[width])) {
        expected.forEach((value, axis) => {
          if (value !== null)
            near(column[key][axis], value, `giveaway open ${key}, ${where}`);
        });
      }
      await open.context.close();

      // Giveaway off (variant B) is the default page: the 18+ line alone.
      const closed = await openHero({ width, colorScheme });
      const line = await measureTextColumn(closed.page);
      near(line.micro[3], 20, `the 18+ line is one line, ${where}`);
      near(
        line.consent[1] - line.micro[1] - line.micro[3],
        16,
        `the marketing box 16px under it, ${where}`,
      );
      await closed.context.close();

      const off = await openHero({
        width,
        colorScheme,
        html: signupsPausedPage,
      });
      const panel = await off.page.evaluate(() => {
        const base = globalThis.document
          .querySelector('#landing-title')
          .getBoundingClientRect();
        const rect = globalThis.document
          .querySelector('#join .landing-paused')
          .getBoundingClientRect();
        return [rect.left - base.left, rect.top - base.top, rect.width];
      });
      paused[width].forEach((value, axis) =>
        near(panel[axis], value, `paused panel ${'xyw'[axis]}, ${where}`),
      );
      await off.context.close();
    }
  }
});

// The injected clock: the page's animation timeline is stopped before it
// loads, so every entrance is still at its first frame when the test reads
// it, however long the load takes. The test then sets each animation's time.
async function frozenPage(context) {
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  await session.send('Animation.enable');
  await session.send('Animation.setPlaybackRate', { playbackRate: 0 });
  await page.goto(browserOrigin);
  await page.evaluate(() => globalThis.document.fonts.ready);
  return page;
}

// The hero's entrance, read in the page. Every animation is held at its
// first frame (as first paint draws it), or at `time` ms, and each entering
// element reports its kind, timing, resting travel and effective opacity.
function heroEntrance(page, time = 0) {
  return page.evaluate((at) => {
    const { document, getComputedStyle } = globalThis;
    const animations = document.getAnimations();
    const rest = new Map();
    // The resting boxes, read with every animation held off.
    const hold = document.createElement('style');
    hold.textContent = '#join * { animation: none !important; }';
    document.head.append(hold);
    const watched = {
      pill: '.landing-eyebrow',
      h1: '#landing-title',
      lede: '.landing-hero__body',
      form: 'valstara-signup-form form',
      input: '#signup-email',
      button: '[data-submit]',
      micro: 'form > .signup-age',
      consent: '.signup-consent',
      note: '.landing-hero__note',
      frame: '.landing-hero__frame',
    };
    for (const [name, selector] of Object.entries(watched))
      rest.set(
        name,
        document.querySelector(selector).getBoundingClientRect().top,
      );
    hold.remove();
    // Only time-based animations hold a frame of the entrance. The
    // catalogue's scroll-driven reveals (E11.5-11n) are on a view timeline,
    // which takes no time value, and are outside the hero.
    for (const animation of document.getAnimations()) {
      if (!(animation.timeline instanceof globalThis.DocumentTimeline))
        continue;
      animation.pause();
      animation.currentTime = at;
    }
    const opacity = (element) => {
      let value = 1;
      for (let node = element; node !== null; node = node.parentElement)
        value *= Number(getComputedStyle(node).opacity);
      return value;
    };
    const entering = [...document.querySelectorAll('#join [data-enter]')].map(
      (element) => {
        const [animation] = element.getAnimations();
        if (animation === undefined)
          return { kind: element.getAttribute('data-enter'), name: null };
        const keyframes = animation.effect.getKeyframes();
        return {
          kind: element.getAttribute('data-enter'),
          name: animation.animationName,
          endTime: Math.round(animation.effect.getComputedTiming().endTime),
          properties: [
            ...new Set(
              keyframes
                .flatMap((keyframe) => Object.keys(keyframe))
                .filter(
                  (key) =>
                    ![
                      'offset',
                      'easing',
                      'composite',
                      'computedOffset',
                    ].includes(key),
                ),
            ),
          ].sort(),
          from: keyframes[0],
        };
      },
    );
    const state = {};
    for (const [name, selector] of Object.entries(watched)) {
      const element = document.querySelector(selector);
      state[name] = {
        translate: getComputedStyle(element).translate,
        travel: element.getBoundingClientRect().top - rest.get(name),
        opacity: opacity(element),
        animations: element.getAnimations().length,
      };
    }
    return { entering, state, total: animations.length };
  }, time);
}

test('the entrance runs once, ends by 580ms, keeps the H1 and form usable, and travels as specified', async () => {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 1440 ? 900 : 844 },
    });
    await context.route('https://challenges.cloudflare.com/**', (route) =>
      route.abort(),
    );
    const page = await frozenPage(context);
    const first = await heroEntrance(page, 0);
    const where = `${width}px`;

    // E11.9-03 named rewrite: the entering elements in document order: index
    // 0 the pill, 1 the H1, 2 the lead, 3 the form and the microline and
    // checkbox row inside it. The note and the frame never wait.
    assert.deepEqual(
      first.entering.map(({ kind, name, endTime, properties }) => [
        kind,
        name,
        endTime,
        properties.join(' '),
      ]),
      [
        ['', 'motion-enter', 400, 'opacity translate'],
        ['shift', 'motion-enter-shift', 460, 'translate'],
        ['', 'motion-enter', 520, 'opacity translate'],
        ['shift', 'motion-enter-shift', 580, 'translate'],
        ['fade', 'motion-enter-fade', 580, 'opacity'],
        ['fade', 'motion-enter-fade', 580, 'opacity'],
      ],
      where,
    );
    assert.ok(
      Math.max(...first.entering.map((entry) => entry.endTime)) <= 580,
      `the hero entrance ends by 580ms, ${where}`,
    );

    // At first paint the H1, the field and the button are fully opaque.
    for (const name of ['h1', 'input', 'button'])
      assert.equal(first.state[name].opacity, 1, `${name} opaque, ${where}`);
    // Everything that enters starts --enter-distance (12px) low. The
    // microline and checkbox row ride the form and travel exactly as far as
    // the H1, no further. The note and the frame never move.
    const travel = (name) => first.state[name].travel;
    near(travel('h1'), 12, `H1 travel, ${where}`);
    for (const name of ['pill', 'lede', 'form', 'micro', 'consent'])
      near(
        travel(name),
        travel('h1'),
        `${name} travels as far as the H1, ${where}`,
      );
    for (const name of ['micro', 'consent'])
      assert.equal(first.state[name].opacity, 0, `${name} fades in, ${where}`);
    for (const name of ['note', 'frame']) {
      assert.equal(travel(name), 0, `${name} never waits, ${where}`);
      assert.equal(first.state[name].opacity, 1, `${name} shown, ${where}`);
      assert.equal(first.state[name].animations, 0, `${name}, ${where}`);
    }
    await context.close();
  }
});

test('typing into the field during the entrance works, and focus leaves nothing to replay', async () => {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    await context.route('https://challenges.cloudflare.com/**', (route) =>
      route.abort(),
    );
    const page = await frozenPage(context);
    // Held mid-entrance, after the card has started to rise.
    const mid = await heroEntrance(page, 300);
    assert.ok(mid.state.form.travel > 0, 'the card is still rising');
    await page.locator('#signup-email').click();
    await page.keyboard.type('alex@example.com');
    assert.equal(
      await page.locator('#signup-email').inputValue(),
      'alex@example.com',
    );
    // Focus put the card and everything in it at rest at once.
    const focused = await heroEntrance(page, 300);
    for (const name of ['form', 'input', 'button'])
      assert.deepEqual(
        [focused.state[name].travel, focused.state[name].animations],
        [0, 0],
        `${name} at rest while focused, ${width}px`,
      );
    // Focus leaves while the entrance would still be running: the card and
    // its field and button stay at rest, and nothing that focus entered
    // starts again.
    await page.locator('#landing-title').click();
    const left = await heroEntrance(page, 300);
    for (const name of ['form', 'input', 'button'])
      assert.deepEqual(
        [left.state[name].travel, left.state[name].animations],
        [0, 0],
        `${name} still at rest after focus leaves mid-entrance, ${width}px`,
      );
    assert.equal(
      await page.evaluate(
        () =>
          globalThis.document.querySelector('.signup-entry').getAnimations()
            .length,
      ),
      0,
      `the card's entrance does not resume, ${width}px`,
    );
    await context.close();

    // On a fresh page whose entrance has run, focus in and out of the card
    // starts nothing again.
    const fresh = await openHero({ width });
    await fresh.page.locator('#signup-email').focus();
    await fresh.page.locator('#landing-title').click();
    const after = await fresh.page.evaluate(() =>
      [...globalThis.document.querySelectorAll('#join [data-enter]')].map(
        (element) => [
          element.getAnimations().length,
          globalThis.getComputedStyle(element).opacity,
          globalThis.getComputedStyle(element).translate,
        ],
      ),
    );
    for (const entry of after)
      assert.deepEqual(entry, [0, '1', 'none'], `no replay, ${width}px`);
    await fresh.context.close();
  }
});

test('with reduced motion the hero renders at rest, with no entrance, in the same boxes', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme,
        reducedMotion: 'reduce',
      });
      await context.route('https://challenges.cloudflare.com/**', (route) =>
        route.abort(),
      );
      const page = await context.newPage();
      await page.goto(browserOrigin);
      const where = `${width}px, ${colorScheme}`;
      const state = await page.evaluate(() =>
        [...globalThis.document.querySelectorAll('#join [data-enter]')].map(
          (element) => {
            const style = globalThis.getComputedStyle(element);
            return [
              element.getAnimations().length,
              style.opacity,
              style.translate,
              style.rotate,
              style.scale,
            ];
          },
        ),
      );
      assert.equal(state.length, 6, where);
      for (const entry of state)
        assert.deepEqual(entry, [0, '1', 'none', 'none', 'none'], where);
      assert.equal(
        await page.evaluate(() => globalThis.document.getAnimations().length),
        0,
        where,
      );
      await page.evaluate(() => globalThis.document.fonts.ready);
      const reduced = await measureTextColumn(page);
      await context.close();

      const moving = await openHero({ width, colorScheme });
      const rested = await measureTextColumn(moving.page);
      for (const key of [
        'pill',
        'lead',
        'form',
        'input',
        'button',
        'micro',
        'consent',
        'note',
        'frame',
      ])
        reduced[key].forEach((value, axis) =>
          near(rested[key][axis], value, `${key} at rest, ${where}`),
        );
      near(rested.top, reduced.top, `H1 at rest, ${where}`);
      await moving.context.close();
    }
  }
});
