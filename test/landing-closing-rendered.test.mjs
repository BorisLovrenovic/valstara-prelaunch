import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import { chromium } from 'playwright';
import axe from 'axe-core';
import sharp from 'sharp';

import { landingCopy } from '../src/copy/landing.ts';
import { layoutCopy } from '../src/copy/layout.ts';
import { accessWindowBands } from '../src/server/referral/config.ts';
import {
  landingFaq,
  landingFooterLine,
} from '../src/server/referral/ladder-presentation.ts';
import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { entranceEnded, scrollSettled } from './helpers/motion.mjs';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import {
  checkRegionLayout,
  designWidths,
} from '../scripts/design/layout-checks.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';

// E11.5-11f built the guarantee band, "Get to know Valstara", the FAQ and the
// final call to action from the wireframes; E11.5-11p restyles them to the
// final-design canvas (Main.dc.html, as every landing board places it) and
// adds their motion. Every box is compared with the canvas's own, measured
// from the pinned snapshot by
// test/fixtures/final-ui/measure-closing-geometry.mjs on the self-hosted
// fonts, at rest (a reduced-motion context, design rule 12), with a 1px
// tolerance, in both themes.
//
// E11.9-11 named rewrite (founder-authorised 2026-12-01): the trust row is
// retired, and #faq is this epic's split-line section: the heading, its line,
// the support action, the support card and two trust links from the
// container's left line, and the questions, every one collapsed, from the
// start of column 7. Its boxes are checked against the container's grid
// rather than the canvas; the band and the footer close keep theirs.

const execFileAsync = promisify(execFile);
const browserContainer = `valstara-landing-closing-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const tolerance = 1;
const canvas = JSON.parse(
  await readFile(
    new URL('./fixtures/final-ui/closing-geometry.json', import.meta.url),
    'utf8',
  ),
);
const canvasWidths = [1440, 1024, 768, 390, 320];
// E11.9-02 replaces the canvas close. The other three sections still use it.
const memberLimit = accessWindowBands.find(
  ({ window }) => window === 'wave-1',
).maximumVerificationOrder;
const closeCopy = {
  heading: 'Join the Valstara waitlist',
  intro: `Free, with early access for the first ${memberLimit.toLocaleString('en-US')} verified members`,
  action: 'Join the waitlist',
};

const frameCopy = {
  bandHeading: 'The Triple Guarantee',
  bandIntro: 'Every order at launch is covered by three promises.',
  promises: [
    [
      'I',
      'Delivered within 24 hours.',
      'Every order is fulfilled by hand, Monday to Friday, within 24 hours of purchase.',
    ],
    [
      'II',
      'Protected, start to finish.',
      '256-bit encryption throughout. PCI-compliant payment handling. Your data is never sold.',
    ],
    [
      'III',
      'Resolved, replaced, or refunded.',
      'If it cannot be resolved, we replace it. If it cannot be replaced, we refund you.',
    ],
  ],
  bandLink: 'Read the guarantee',
  // E11.9-11: the questions section, from the copy layer.
  faqHeading: 'Questions',
  faqLine: 'Something else on your mind? Our support team reads every message.',
  faqEmail: ['mailto:support@valstara.com', 'Email support'],
  faqReply: [
    'Valstara support',
    'We aim to answer every message within 24–48 hours. It can take up to 7 days when a question needs investigation.',
    'support@valstara.com',
  ],
  faqLinks: [
    ['/legit', 'Is Valstara legit? See the evidence'],
    ['/about', 'Who we are'],
  ],
  // The Build's ten questions, in order, with every flag on.
  faqQuestions: [
    'How is it below list price?',
    'Is Valstara a real company?',
    'When does Valstara open?',
    'Who gets early access?',
    'How do the coupons work?',
    'How does the giveaway work?',
    'What does it cost to join?',
    'What do you do with my email?',
    'How fast is delivery after launch?',
    'Can I leave the waitlist?',
  ],
};

// This suite's app has no reachable database, so every flag is at its
// registered default: referral.enabled on and giveaway.open off. The page
// renders the questions for exactly those states (nine).
const renderedFaq = landingFaq({
  referralEnabled: true,
  giveawayOpen: false,
  rules: null,
});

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
    label: 'Landing closing sections test',
    env: () => ({
      ADMIN_CREDENTIAL: 'landing-closing-admin-credential-32-ch',
      ADMIN_TOTP_SECRET: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:5434/unused-closing',
      HOST: '0.0.0.0',
      IP_PREFIX_PEPPER: 'landing-closing-prefix-pepper',
      REFERRAL_SIGNING_SECRET: 'landing-closing-referral-secret',
      RESEND_API_KEY: 'landing-closing-resend-key',
      RESEND_DKIM_EXPECTED_VALUE: 'p=test-public-key',
      RESEND_KEY_MODE: 'test',
      RESEND_RSEND_CNAME_EXPECTED_TARGET: 'rsend-euw1.forge.rmta.net',
      RESEND_SEND_CNAME_EXPECTED_TARGET: 'send.forge.rmta.net',
      RESEND_SENDING_DOMAIN: 'send.valstara.com',
      TURNSTILE_SECRET_KEY: 'landing-closing-turnstile-secret',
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

// With `supported: false` the page and every stylesheet are served with
// their `(animation-timeline: view())` feature query renamed to a property
// no browser has, so the page renders as a browser without scroll-driven
// animations would: each `@supports` branch for them is false, and each
// `@supports not` branch true.
const scrollTimelineQuery = /\(\s*animation-timeline\s*:\s*view\(\)\s*\)/gu;
const unsupportedQuery = '(-x-unsupported-timeline: view())';
const withoutScrollTimelines = (text) =>
  text.replace(scrollTimelineQuery, unsupportedQuery);

// Opens the landing page. With `motion: true` the page allows motion and the
// hero entrance is let end; otherwise it is at rest (reduced motion, design
// rule 12).
async function openLanding({
  width,
  height = 900,
  colorScheme = 'light',
  javaScriptEnabled = true,
  motion = false,
  supported = true,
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
  if (!supported)
    await context.route(`${browserOrigin}/**`, async (route) => {
      const response = await route.fetch();
      const type = response.headers()['content-type'] ?? '';
      if (!/text\/(?:html|css)/u.test(type)) return route.fulfill({ response });
      return route.fulfill({
        response,
        body: withoutScrollTimelines(await response.text()),
      });
    });
  const page = await context.newPage();
  await page.goto(browserOrigin);
  await page.evaluate(() => globalThis.document.fonts.ready);
  if (motion) await entranceEnded(page);
  return { context, page };
}

// Every box, in the canvas fixture's shape: each section relative to the
// band, and each element relative to its own section.
function measure(page) {
  return page.evaluate(() => {
    const { document } = globalThis;
    const relative = (element, from) => {
      if (!element || element.getClientRects().length === 0) return null;
      const rect = element.getBoundingClientRect();
      return [
        rect.left - from.left,
        rect.top - from.top,
        rect.width,
        rect.height,
      ];
    };
    const all = (selector, scope, from) =>
      [...scope.querySelectorAll(selector)]
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => relative(element, from));
    const band = document.querySelector('#guarantee');
    const origin = band.getBoundingClientRect();
    const bandBox = band.getBoundingClientRect();
    return {
      sections: {
        band: relative(band, origin),
      },
      band: {
        head: relative(band.querySelector('.section__heading'), bandBox),
        heading: relative(band.querySelector('h2'), bandBox),
        intro: relative(band.querySelector('.section__heading p'), bandBox),
        list: relative(band.querySelector('.landing-guarantee'), bandBox),
        promises: all('.landing-promise', band, bandBox),
        numerals: all('.landing-promise__numeral', band, bandBox),
        titles: all('.landing-promise__title', band, bandBox),
        lines: all('.landing-promise__line', band, bandBox),
        link: relative(band.querySelector('.landing-guarantee__link'), bandBox),
        linkIcon: relative(
          band.querySelector('.landing-guarantee__link .text-link__arrow'),
          bandBox,
        ),
        star: relative(band.querySelector('.landing-band__star'), bandBox),
      },
    };
  });
}

// Compares a measured structure with the canvas's, box by box: a box within
// 1px on every side, a list item by item, and an element the canvas does not
// draw absent from the build too. Every difference is collected, so one run
// reports them all.
function canvasIssues(actual, expected, label, issues = []) {
  if (expected === null || actual === null || actual === undefined) {
    if ((actual ?? null) !== expected)
      issues.push(`${label} presence: ${JSON.stringify(actual)}`);
    return issues;
  }
  if (typeof expected === 'number') {
    if (Math.abs(actual - expected) > tolerance)
      issues.push(`${label}: ${actual} is not ${expected}`);
    return issues;
  }
  if (Array.isArray(expected) && typeof expected[0] === 'number') {
    if (actual.length !== expected.length)
      issues.push(`${label} box: ${JSON.stringify(actual)}`);
    else
      ['x', 'y', 'w', 'h'].forEach((axis, index) => {
        if (Math.abs(actual[index] - expected[index]) > tolerance)
          issues.push(
            `${label} ${axis}: ${Math.round(actual[index] * 100) / 100} is not ${expected[index]}`,
          );
      });
    return issues;
  }
  if (Array.isArray(expected)) {
    if (actual.length !== expected.length)
      issues.push(`${label} count: ${actual.length} is not ${expected.length}`);
    else
      expected.forEach((item, index) =>
        canvasIssues(actual[index], item, `${label} ${index + 1}`, issues),
      );
    return issues;
  }
  for (const [key, value] of Object.entries(expected))
    canvasIssues(actual[key], value, `${label} ${key}`, issues);
  return issues;
}

function canvasFor(width) {
  const { band, sections } = canvas.widths[width];
  return {
    band,
    sections: { band: sections.band },
  };
}

// E11.9-11: #faq on the container's grid. Every box is in page pixels.
function measureFaq(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const box = (element) => {
      if (!element || element.getClientRects().length === 0) return null;
      const rect = element.getBoundingClientRect();
      return {
        x: rect.left,
        y: rect.top + globalThis.scrollY,
        w: rect.width,
        h: rect.height,
      };
    };
    const faq = document.querySelector('#faq');
    const section = box(faq);
    const gap = Number.parseFloat(getComputedStyle(faq).marginTop);
    return {
      viewport: globalThis.innerHeight,
      gap,
      section,
      container: box(faq.querySelector('[data-design-container]')),
      shell: box(
        document.querySelector('body > header [data-design-container]'),
      ),
      support: box(faq.querySelector('.faq__support')),
      heading: box(faq.querySelector('h2')),
      line: box(faq.querySelector('.faq__line')),
      email: box(faq.querySelector('.faq__email')),
      panel: box(faq.querySelector('.faq__panel')),
      reply: box(faq.querySelector('.faq__reply')),
      links: [...faq.querySelectorAll('.faq__link')].map(box),
      list: box(faq.querySelector('.faq__list')),
      items: [...faq.querySelectorAll('details')].map(box),
      summaries: [...faq.querySelectorAll('summary')].map(box),
      footer: box(document.querySelector('body > footer')),
    };
  });
}

// The split line: the start of column 7 of the 12-column grid with 24px
// gutters, which is half the container plus half a gutter.
const gutter = 24;
function faqGeometryIssues(m, width) {
  const issues = [];
  const check = (ok, label) => {
    if (!ok) issues.push(label);
  };
  const close = (actual, expected, label) =>
    check(
      Math.abs(actual - expected) <= tolerance,
      `${label}: ${Math.round(actual * 100) / 100} is not ${Math.round(expected * 100) / 100}`,
    );
  const left = m.container.x;
  const right = m.container.x + m.container.w;
  // On the shell's container: the same edges as the header's.
  close(left, m.shell.x, 'container left');
  close(m.container.w, m.shell.w, 'container width');
  // The left column starts on the container's left line, with the heading
  // first at its top.
  close(m.support.x, left, 'support column x');
  close(m.heading.x, left, 'heading x');
  close(m.heading.y, m.support.y, 'heading at the column top');
  check(m.line.y >= m.heading.y + m.heading.h, 'line below heading');
  check(m.email.y >= m.line.y + m.line.h, 'email below line');
  check(m.panel.y >= m.email.y + m.email.h, 'card below the action');
  close(m.panel.x, left, 'panel x');
  // The card sits inside its panel, padded on every side.
  check(
    m.reply.x > m.panel.x &&
      m.reply.y > m.panel.y &&
      m.reply.x + m.reply.w < m.panel.x + m.panel.w &&
      m.reply.y + m.reply.h < m.panel.y + m.panel.h,
    'reply inside its panel',
  );
  check(m.links.length === 2, 'two trust links');
  for (const [index, link] of m.links.entries()) {
    check(link.y >= m.panel.y + m.panel.h, `link ${index + 1} below the card`);
    check(link.h >= 44 - tolerance, `link ${index + 1} is a 44px target`);
  }
  close(m.email.x, left, 'email action x');
  check(m.email.h >= 44 - tolerance, 'email action is a 44px target');
  close(m.links[0].x, left, 'first link x');
  // The questions, one under another, each as wide as the list.
  for (const [index, item] of m.items.entries()) {
    close(item.x, m.list.x, `item ${index + 1} x`);
    close(item.w, m.list.w, `item ${index + 1} width`);
    check(item.h >= 44 - tolerance, `item ${index + 1} height`);
    if (index > 0)
      close(
        item.y,
        m.items[index - 1].y + m.items[index - 1].h,
        `item ${index + 1} follows`,
      );
  }
  close(m.items[0].y, m.list.y, 'first item at the list top');
  if (width >= 1024) {
    // The split: the support column in columns 1-6, the questions from the
    // start of column 7 to the right line, both top-aligned.
    const split = left + (m.container.w + gutter) / 2;
    const column = (m.container.w - gutter) / 2;
    close(m.support.w, column, 'support column width');
    close(m.panel.w, column, 'panel width');
    close(m.list.x, split, 'list on the split line');
    close(m.list.x + m.list.w, right, 'list on the right line');
    close(m.list.y, m.support.y, 'columns top-aligned');
    // At least one screen tall, with the heading at its top.
    check(m.section.h >= m.viewport - tolerance, 'one screen tall');
    close(m.heading.y, m.section.y, 'heading at the section top');
  } else {
    // Stacked: the questions follow the support column, full width.
    close(m.support.w, m.container.w, 'support column width');
    close(m.panel.w, m.container.w, 'panel width');
    close(m.list.x, left, 'list x');
    close(m.list.w, m.container.w, 'list width');
    check(m.list.y >= m.support.y + m.support.h, 'list below the support');
  }
  // Nothing past the right line, and the footer below the section.
  for (const [label, element] of Object.entries({
    heading: m.heading,
    line: m.line,
    panel: m.panel,
    list: m.list,
  }))
    check(element.x + element.w <= right + tolerance, `${label} inside`);
  check(m.footer.y >= m.section.y + m.section.h, 'footer below #faq');
  return issues;
}

// A token resolved the way the browser resolves it, through a probe element.
function resolveTokens(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const probe = document.createElement('div');
    document.body.append(probe);
    const colour = (token) => {
      probe.style.color = `var(--${token})`;
      return getComputedStyle(probe).color;
    };
    const shadow = (value) => {
      probe.style.boxShadow = value;
      return getComputedStyle(probe).boxShadow;
    };
    const image = (value) => {
      probe.style.backgroundImage = value;
      return getComputedStyle(probe).backgroundImage;
    };
    const length = (value) => {
      probe.style.fontSize = value;
      return getComputedStyle(probe).fontSize;
    };
    const tokens = {
      panelGround: image('var(--panel-ground)'),
      display2: length('var(--text-display-2)'),
      midnight: colour('midnight'),
      midnightDeep: colour('midnight-deep'),
      onMidnight: colour('on-midnight'),
      onMidnight600: colour('on-midnight-600'),
      onMidnightLine: colour('on-midnight-line'),
      coral: colour('coral'),
      coralLift: colour('coral-lift'),
      ink: colour('ink'),
      ink600: colour('ink-600'),
      surface: colour('surface'),
      shadowBand: shadow('var(--shadow-band)'),
      card: shadow('var(--shadow-1)'),
      cardRaised: shadow('var(--shadow-2)'),
      ringNumeral: shadow('var(--ring-numeral)'),
      panelEdge: shadow('var(--inset-on-midnight-line)'),
      shadowMock: shadow('var(--shadow-mock)'),
    };
    probe.remove();
    return tokens;
  });
}

function styles(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const read = (selector) => {
      const element = document.querySelector(selector);
      const css = getComputedStyle(element);
      return {
        font: `${css.fontSize}/${css.lineHeight} ${css.fontWeight}`,
        letterSpacing: css.letterSpacing,
        color: css.color,
        background: css.backgroundColor,
        shadow: css.boxShadow,
        radius: css.borderTopLeftRadius,
        padding: [
          css.paddingTop,
          css.paddingRight,
          css.paddingBottom,
          css.paddingLeft,
        ].map(Number.parseFloat),
        decorationColor: css.textDecorationColor,
        decorationLine: css.textDecorationLine,
        image: css.backgroundImage,
        fontSize: css.fontSize,
      };
    };
    return {
      band: read('#guarantee'),
      intro: read('#guarantee .section__heading p'),
      promise: read('.landing-promise'),
      numeral: read('.landing-promise__numeral'),
      title: read('.landing-promise__title'),
      line: read('.landing-promise__line'),
      link: read('.landing-guarantee__link'),
      star: read('.landing-band__star'),
      faqHeading: read('#faq h2'),
      faqLine: read('#faq .faq__line'),
      faqPanel: read('#faq .faq__panel'),
      faqReply: read('#faq .faq__reply'),
      faqReplyTitle: read('#faq .faq__reply-title'),
      faqReplyBody: read('#faq .faq__reply-body'),
      faqLink: read('#faq .faq__link'),
      summary: read('#faq summary'),
      answer: read('#faq .accordion__content'),
      footer: read('.site-footer'),
      ctaHeading: read('.site-footer__close-title'),
      ctaIntro: read('.site-footer__close-intro'),
      ctaButton: read('.site-footer__join'),
    };
  });
}

test('the closing sections and footer close match their designs at 1440, 1024, 768, 390 and 320, in both themes, at rest', async () => {
  for (const colorScheme of themes) {
    for (const width of canvasWidths) {
      const { context, page } = await openLanding({ width, colorScheme });
      const where = `${width} ${colorScheme}`;
      assert.deepEqual(
        canvasIssues(await measure(page), canvasFor(width), where),
        [],
      );

      const tokens = await resolveTokens(page);
      const css = await styles(page);
      // The band: midnight ground, on-midnight text, the band shadow (none in
      // light, the 24px 64px band shadow plus edge in dark: its depth).
      assert.equal(css.band.background, tokens.midnight, where);
      assert.equal(css.band.color, tokens.onMidnight, where);
      assert.equal(css.band.shadow, tokens.shadowBand, where);
      if (colorScheme === 'dark') {
        assert.match(css.band.shadow, /0px 24px 64px/u, where);
        assert.match(css.band.shadow, /0px 0px 0px 1px/u, where);
      } else assert.equal(css.band.shadow, 'none', where);
      // Rule-7 rewrite (change log, token delta --on-midnight-600): the
      // supporting line and the promise text are secondary on midnight.
      assert.equal(css.intro.color, tokens.onMidnight600, where);
      assert.equal(css.intro.font, '16px/24px 400', where);
      // The promise panel: midnight-deep, radius 12, the 1px alpha edge,
      // padded 24 (32 from 64rem; 24 32 between 48rem and 64rem).
      assert.equal(css.promise.background, tokens.midnightDeep, where);
      assert.equal(css.promise.radius, '12px', where);
      assert.equal(css.promise.shadow, tokens.panelEdge, where);
      assert.equal(
        css.promise.shadow,
        `${tokens.onMidnightLine} 0px 0px 0px 1px inset`,
        where,
      );
      const panelPad =
        width >= 1024 ? [32, 32] : width >= 768 ? [24, 32] : [24, 24];
      assert.deepEqual(
        css.promise.padding,
        [panelPad[0], panelPad[1], panelPad[0], panelPad[1]],
        where,
      );
      // The numeral ring: --ring-numeral, an inset 1.5px coral ring, coral
      // 32/40 700, round.
      assert.equal(css.numeral.shadow, tokens.ringNumeral, where);
      assert.equal(
        css.numeral.shadow,
        `${tokens.coral} 0px 0px 0px 1.5px inset`,
        where,
      );
      assert.equal(css.numeral.color, tokens.coral, where);
      assert.equal(css.numeral.font, '32px/40px 700', where);
      assert.equal(css.numeral.radius, '999px', where);
      assert.equal(css.title.font, '20px/28px 600', where);
      assert.equal(css.title.letterSpacing, '-0.2px', where);
      assert.equal(css.line.font, '16px/24px 400', where);
      assert.equal(css.line.color, tokens.onMidnight600, where);
      // The on-midnight link: on-midnight text, coral-lift underline.
      assert.equal(css.link.color, tokens.onMidnight, where);
      assert.equal(css.link.decorationColor, tokens.coralLift, where);
      assert.equal(css.link.font, '16px/24px 500', where);
      assert.equal(css.star.color, tokens.coralLift, where);
      // E11.9-11 named rewrite: no trust row, and #faq on the split line.
      assert.equal(
        await page.locator('#trust-links-title, .landing-trust-card').count(),
        0,
        where,
      );
      assert.deepEqual(
        faqGeometryIssues(await measureFaq(page), width),
        [],
        where,
      );
      // The heading is Display 2, semibold; the line ink-600.
      assert.equal(css.faqHeading.fontSize, tokens.display2, where);
      assert.match(css.faqHeading.font, / 600$/u, where);
      assert.equal(css.faqHeading.color, tokens.ink, where);
      assert.equal(css.faqLine.color, tokens.ink600, where);
      assert.equal(css.faqLine.font, '16px/24px 400', where);
      // The picture: the reply on the drawn-picture ground, a surface card
      // with the mock shadow, radius 12, every word live text.
      assert.equal(css.faqPanel.image, tokens.panelGround, where);
      assert.equal(css.faqPanel.radius, '12px', where);
      assert.equal(css.faqReply.background, tokens.surface, where);
      assert.equal(css.faqReply.shadow, tokens.shadowMock, where);
      assert.equal(css.faqReply.radius, '12px', where);
      assert.equal(css.faqReplyTitle.font, '14px/20px 600', where);
      assert.equal(css.faqReplyBody.color, tokens.ink, where);
      assert.equal(css.faqLink.color, tokens.ink, where);
      assert.equal(css.faqLink.decorationLine, 'underline', where);
      assert.equal(css.summary.font, '16px/24px 500', where);
      assert.equal(css.answer.color, tokens.ink600, where);
      assert.equal(css.footer.background, tokens.midnight, where);
      assert.equal(css.ctaHeading.color, tokens.onMidnight, where);
      assert.equal(css.ctaIntro.color, tokens.onMidnight600, where);
      assert.equal(css.ctaButton.background, tokens.coral, where);
      const footer = page.locator('.site-footer__inner');
      const close = page.locator('.site-footer__close');
      const wrap = await footer.boundingBox();
      const action = await close.getByRole('link').boundingBox();
      near(action.x, wrap.x, `${where}: close starts at the footer gutter`);
      near(action.width, wrap.width, `${where}: action spans the footer track`);
      await context.close();
    }
  }
});

test('the landing has one footer close and the old card and decorative banners are absent', async () => {
  for (const width of [1440, 768, 390]) {
    const { context, page } = await openLanding({ width });
    assert.equal(
      await page.locator('.landing-final, [data-final-banner]').count(),
      0,
    );
    const close = page.locator('footer .site-footer__close');
    assert.equal(await close.count(), 1);
    const links = close.getByRole('link');
    assert.equal(await links.count(), 1);
    assert.equal(
      await close
        .getByRole('link', { name: closeCopy.action, exact: true })
        .getAttribute('href'),
      '#join',
    );
    assert.equal(await close.getByRole('img').count(), 0);
    await context.close();
  }
});

test('the numerals, and the rings drawing elements, are hidden from assistive technology, and each promise heading carries its numeral prefix', async () => {
  for (const colorScheme of themes) {
    for (const motion of [false, true]) {
      const { context, page } = await openLanding({
        width: 1440,
        colorScheme,
        motion,
      });
      const where = `${colorScheme}${motion ? ' with motion' : ''}`;
      const list = page.locator('#guarantee ol.landing-guarantee');
      assert.equal(await list.locator(':scope > li').count(), 3, where);
      for (const [numeral, title] of frameCopy.promises) {
        const name = `${numeral}. ${title}`;
        assert.equal(
          await page
            .getByRole('heading', { level: 3, name, exact: true })
            .count(),
          1,
          `${name} (${where})`,
        );
      }
      const tree = await list.ariaSnapshot();
      for (const [numeral, title] of frameCopy.promises)
        assert.ok(
          tree.includes(`heading "${numeral}. ${title}" [level=3]`),
          where,
        );
      // No numeral is read on its own, and nothing of a ring's drawing is in
      // the tree: each ring, its drawing and its digits are aria-hidden.
      const numerals = await page.$$eval('.landing-promise__numeral', (rings) =>
        rings.map((ring) => {
          const draw = ring.querySelector('.landing-promise__draw');
          return [
            ring.getAttribute('aria-hidden'),
            ring.textContent.trim(),
            draw.getAttribute('aria-hidden'),
            draw.getAttribute('focusable'),
            draw.parentElement.closest('[aria-hidden="true"]') === ring,
          ];
        }),
      );
      assert.deepEqual(
        numerals,
        [
          ['true', 'I', 'true', 'false', true],
          ['true', 'II', 'true', 'false', true],
          ['true', 'III', 'true', 'false', true],
        ],
        where,
      );
      assert.doesNotMatch(tree, /text: (I|II|III)$/mu, where);
      assert.doesNotMatch(tree, /img|graphics/u, where);
      // The prefix is clipped to nothing on screen, inside its heading's box.
      const prefixes = await page.$$eval('.landing-promise__prefix', (spans) =>
        spans.map((span) => {
          const css = globalThis.getComputedStyle(span);
          const rect = span.getBoundingClientRect();
          const heading = span.parentElement.getBoundingClientRect();
          return (
            css.clipPath === 'inset(50%)' &&
            rect.left >= heading.left &&
            rect.right <= heading.right &&
            rect.bottom <= heading.bottom
          );
        }),
      );
      assert.deepEqual(prefixes, [true, true, true], where);
      assert.equal(
        await page.getAttribute('.landing-band__star', 'aria-hidden'),
        'true',
      );
      assert.doesNotMatch(
        await page.locator('.site-footer__close').ariaSnapshot(),
        /img|graphics/u,
        where,
      );
      await context.close();
    }
  }
});

// What the numeral's ring paints: the share of each half (left and right)
// of the 64px ring box that shows the ring's coral, read from the screen.
async function ringPainted(page, index) {
  const target = await page.evaluate((at) => {
    const { document, getComputedStyle } = globalThis;
    const ring = document.querySelectorAll('.landing-promise__numeral')[at];
    const box = ring.getBoundingClientRect();
    return {
      clip: { x: box.left, y: box.top, width: box.width, height: box.height },
      coral: getComputedStyle(ring).color,
      panel: getComputedStyle(ring.closest('.landing-promise')).backgroundColor,
    };
  }, index);
  const shot = await page.screenshot({
    clip: target.clip,
    scale: 'css',
    style: '.signup-dock { visibility: hidden !important; }',
  });
  const { data, info } = await sharp(shot)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgb = (value) => value.match(/\d+/gu).slice(0, 3).map(Number);
  const coral = rgb(target.coral);
  const panel = rgb(target.panel);
  const full = coral.reduce(
    (sum, channel, at) => sum + Math.abs(channel - panel[at]),
    0,
  );
  const halves = [0, 0];
  // The ring's coverage in 24 equal sectors, clockwise from the top.
  const sectors = Array(24).fill(0);
  // Only the ring's own band of pixels, 4px in from the edge, is read.
  const centre = info.width / 2;
  for (let y = 0; y < info.height; y += 1)
    for (let x = 0; x < info.width; x += 1) {
      const dx = x + 0.5 - centre;
      const dy = y + 0.5 - centre;
      const radius = Math.hypot(dx, dy);
      if (radius < centre - 4 || radius > centre) continue;
      const at = (y * info.width + x) * info.channels;
      const distance = coral.reduce(
        (sum, channel, k) => sum + Math.abs(data[at + k] - channel),
        0,
      );
      if (distance > full / 3) continue;
      halves[x < centre ? 0 : 1] += 1;
      const turn = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
      sectors[Math.floor(turn * 24)] += 1;
    }
  return { halves, sectors };
}

test('the rings at rest are the E11.5-11f ring exactly, at every width in both themes, and the drawn stroke ends in it', async () => {
  for (const colorScheme of themes) {
    for (const width of canvasWidths) {
      const where = `${width} ${colorScheme}`;
      // Reduced motion, then motion allowed once the ring has drawn (the
      // panel's top at 70% of the viewport height).
      const still = await openLanding({ width, colorScheme });
      const moving = await openLanding({ width, colorScheme, motion: true });
      for (const { page } of [still, moving]) {
        const tokens = await resolveTokens(page);
        for (let index = 0; index < 3; index += 1) {
          await scrollToTop(page, `.landing-promise >> nth=${index}`, 0.7);
          const rest = await page.evaluate((at) => {
            const { document, getComputedStyle } = globalThis;
            const ring = document.querySelectorAll('.landing-promise__numeral')[
              at
            ];
            const circle = ring.querySelector('circle');
            return {
              shadow: getComputedStyle(ring).boxShadow,
              offset: Number.parseFloat(
                getComputedStyle(circle).strokeDashoffset,
              ),
              array: getComputedStyle(circle).strokeDasharray,
              animating: circle
                .getAnimations()
                .some(
                  (animation) =>
                    animation.effect.getComputedTiming().progress !== null,
                ),
            };
          }, index);
          assert.equal(
            rest.shadow,
            `${tokens.coral} 0px 0px 0px 1.5px inset`,
            `${where} ring ${index + 1}`,
          );
          // The drawing element covers nothing at rest.
          assert.equal(rest.offset, -1, `${where} ring ${index + 1}`);
          assert.match(rest.array, /^1(px)?$/u, where);
          assert.equal(rest.animating, false, `${where} ring ${index + 1}`);
        }
      }
      // What is on screen is the same whole ring with and without motion:
      // coral in every 15° sector of the ring's band, and the same amount of
      // it within 5%. (The moving page composites animated elements on their
      // own layers, which can shift antialiasing by a fraction of a pixel.)
      for (let index = 0; index < 3; index += 1) {
        await scrollToTop(still.page, `.landing-promise >> nth=${index}`, 0.5);
        await scrollToTop(moving.page, `.landing-promise >> nth=${index}`, 0.5);
        const a = await ringPainted(still.page, index);
        const b = await ringPainted(moving.page, index);
        const label = `${where} ring ${index + 1}`;
        for (const [name, ring] of [
          ['still', a],
          ['moving', b],
        ])
          assert.ok(
            ring.sectors.every((count) => count > 0),
            `${label} ${name}: whole ${ring.sectors}`,
          );
        const total = (ring) => ring.halves[0] + ring.halves[1];
        assert.ok(
          Math.abs(total(a) - total(b)) <= total(a) * 0.05,
          `${label}: ${total(a)} and ${total(b)} coral pixels`,
        );
      }
      await still.context.close();
      await moving.context.close();
    }
  }
});

// E11.9-11 named rewrite (founder-authorised 2026-12-01): the trust row is
// absent, and its three destinations are #faq's left-column links.
test('the trust row is absent, and each #faq left-column link is one link with a visible focus state', async () => {
  const expected = [frameCopy.faqEmail, ...frameCopy.faqLinks];
  for (const colorScheme of themes) {
    for (const width of [1440, 768, 390]) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion: true,
      });
      const tokens = await resolveTokens(page);
      assert.equal(
        await page
          .locator(
            '#trust-links-title, .landing-trust-links, .landing-trust-card',
          )
          .count(),
        0,
      );
      assert.equal(
        await page
          .getByRole('heading', { name: 'Get to know Valstara' })
          .count(),
        0,
      );
      const support = page.locator('#faq .faq__support');
      const links = support.getByRole('link');
      assert.equal(await links.count(), expected.length);
      for (const [index, [href, label]] of expected.entries()) {
        const link = links.nth(index);
        const where = `${label} at ${width} ${colorScheme}`;
        // One native anchor, named by its label, with no link inside it.
        assert.equal(
          await link.evaluate((element) => element.tagName),
          'A',
          where,
        );
        assert.equal(await link.getAttribute('href'), href, where);
        assert.equal(await link.locator('a').count(), 0, where);
        assert.equal(
          await page.getByRole('link', { name: label, exact: true }).count(),
          1,
          where,
        );
        // The coral focus outline from the keyboard.
        await link.focus();
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        const focused = await link.evaluate((element) => {
          const css = globalThis.getComputedStyle(element);
          return {
            active: globalThis.document.activeElement === element,
            outline: `${css.outlineStyle} ${css.outlineWidth} ${css.outlineColor}`,
            offset: css.outlineOffset,
          };
        });
        assert.equal(focused.active, true, where);
        assert.equal(focused.outline, `solid 2px ${tokens.coral}`, where);
        assert.equal(focused.offset, '2px', where);
        await page.evaluate(() => globalThis.document.activeElement.blur());
      }
      await context.close();
    }
  }
});

// E11.9-11 named rewrite (founder-authorised 2026-12-01): every item is
// closed on load, the count follows the flag states rendered, and each item
// opens on its own, by pointer and by keyboard.
test('every FAQ item is closed on load, the count follows the flags, each opens on its own, and every answer is at most 68ch wide', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 768, 390]) {
      const { context, page } = await openLanding({ width, colorScheme });
      const where = `${width} ${colorScheme}`;
      const items = page.locator('#faq details');
      const openState = () =>
        items.evaluateAll((details) => details.map((element) => element.open));
      assert.equal(await items.count(), renderedFaq.length, where);
      assert.deepEqual(
        await openState(),
        renderedFaq.map(() => false),
        where,
      );
      // The second opens by pointer, alone.
      await items.nth(1).locator('summary').click();
      assert.deepEqual(
        await openState(),
        renderedFaq.map((_, index) => index === 1),
        where,
      );
      // The fourth opens by keyboard, and the second stays open: each item
      // opens and closes on its own.
      await items.nth(3).locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.deepEqual(
        await openState(),
        renderedFaq.map((_, index) => index === 1 || index === 3),
        where,
      );
      await page.keyboard.press('Space');
      assert.deepEqual(
        await openState(),
        renderedFaq.map((_, index) => index === 1),
        where,
      );
      // Open every item, then measure each answer against 68ch of its own
      // font.
      await items.evaluateAll((details) => {
        for (const element of details) element.open = true;
      });
      const measures = await page.$$eval(
        '#faq .accordion__content',
        (answers) =>
          answers.map((answer) => {
            const css = globalThis.getComputedStyle(answer);
            const zero = globalThis.document.createElement('span');
            zero.textContent = '0';
            zero.style.cssText = 'position:absolute;white-space:pre';
            answer.append(zero);
            const ch = zero.getBoundingClientRect().width;
            zero.remove();
            return {
              maxWidth: Number.parseFloat(css.maxWidth),
              width: answer.getBoundingClientRect().width,
              ch,
            };
          }),
      );
      assert.equal(measures.length, renderedFaq.length, where);
      for (const { maxWidth, width: answerWidth, ch } of measures) {
        near(maxWidth, ch * 68, `68ch at ${where}`);
        assert.ok(answerWidth <= ch * 68 + tolerance, where);
      }
      await context.close();
    }
  }
});

test('primary coral appears four times at small widths and three times at medium and large widths', async () => {
  const expected = { 320: 4, 360: 4, 390: 4, 768: 3, 1024: 3, 1440: 3 };
  for (const colorScheme of themes) {
    for (const [width, count] of Object.entries(expected)) {
      const { context, page } = await openLanding({
        width: Number(width),
        height: 844,
        colorScheme,
      });
      // Past the hero and short of the footer, where the small layout's
      // sticky bar shows.
      await scrollToTop(page, '#faq', 0.8);
      if (count === 4) await page.locator('[data-dock]').waitFor();
      const tokens = await resolveTokens(page);
      const primaries = await page.$$eval('.button--primary', (buttons) =>
        buttons
          .filter((button) => button.checkVisibility())
          .map((button) => ({
            where: button.closest('[data-dock]')
              ? 'sticky bar'
              : button.closest('body > header')
                ? 'header'
                : button.closest('#join')
                  ? 'hero'
                  : button.closest('.site-footer__close')
                    ? 'final'
                    : 'other',
            background: globalThis.getComputedStyle(button).backgroundColor,
          })),
      );
      const where = `${width} ${colorScheme}`;
      assert.deepEqual(
        primaries.map((primary) => primary.where).sort(),
        (count === 4
          ? ['final', 'header', 'hero', 'sticky bar']
          : ['final', 'header', 'hero']
        ).sort(),
        where,
      );
      for (const primary of primaries)
        assert.equal(primary.background, tokens.coral, where);
      await context.close();
    }
  }
});

test('the final call to action scrolls to #join and focuses the email field, and works as an anchor without JavaScript', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openLanding({ width, motion: true });
    const action = page.locator('.site-footer__join');
    assert.equal(await action.getAttribute('href'), '#join');
    assert.equal((await action.textContent()).trim(), closeCopy.action);
    await action.click();
    await page.waitForFunction(
      () => globalThis.document.activeElement?.id === 'signup-email',
    );
    const inView = await page.evaluate(() => {
      const rect = globalThis.document
        .querySelector('#signup-email')
        .getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= globalThis.innerHeight;
    });
    assert.equal(inView, true, `field in view at ${width}`);
    await context.close();
  }
  const { context, page } = await openLanding({
    width: 390,
    javaScriptEnabled: false,
  });
  await page.locator('.site-footer__join').click();
  // E11.5-11i named rewrite: anchors scroll smoothly, so the read waits for
  // the scroll to end (polled from outside: JavaScript is disabled here).
  await scrollSettled(page);
  assert.equal(new URL(page.url()).hash, '#join');
  const top = await page.evaluate(() =>
    Math.round(
      globalThis.document.querySelector('#join').getBoundingClientRect().top,
    ),
  );
  const header = await page.getByRole('banner').boundingBox();
  assert.ok(
    Math.abs(top - header.height) <= tolerance,
    `#join below the fixed header: ${top}`,
  );
  await context.close();
});

test('every closing string matches the approved designs and comes from the copy layer', async () => {
  // The copy layer holds the canvas's strings.
  assert.equal(landingCopy.trust.heading, frameCopy.bandHeading);
  assert.equal(landingCopy.trust.intro, frameCopy.bandIntro);
  assert.deepEqual(
    landingCopy.trust.promises.map((promise) => [
      promise.numeral,
      promise.title,
      promise.line,
    ]),
    frameCopy.promises,
  );
  assert.equal(landingCopy.trust.link, frameCopy.bandLink);
  // E11.9-11 named rewrite: no trust strings; "Questions", the left
  // column's copy, and the questions and answers from the copy layer.
  assert.equal('trustLinks' in landingCopy, false);
  assert.equal(landingCopy.faq.heading, frameCopy.faqHeading);
  assert.equal(landingCopy.faq.line, frameCopy.faqLine);
  assert.equal(landingCopy.faq.emailAction, frameCopy.faqEmail[1]);
  assert.deepEqual(
    [
      landingCopy.faq.card.title,
      landingCopy.faq.card.responseTime,
      layoutCopy.supportEmail,
    ],
    frameCopy.faqReply,
  );
  assert.deepEqual(
    landingCopy.faq.links.map((link) => [link.href, link.label]),
    frameCopy.faqLinks,
  );
  assert.deepEqual(
    Object.values(landingCopy.faq.questions),
    frameCopy.faqQuestions,
  );
  assert.deepEqual(
    landingFaq({
      referralEnabled: true,
      giveawayOpen: true,
      // Only the questions are compared; any revision's figures will do.
      rules: { prizeCount: 5, prizeApproxRetailValueEur: 300 },
    }).map((item) => item.question),
    frameCopy.faqQuestions,
  );
  assert.equal(landingCopy.final.heading, closeCopy.heading);
  assert.equal(landingCopy.final.action, closeCopy.action);
  assert.equal(landingFooterLine(), closeCopy.intro);

  // The page renders the approved legacy copy and the configured footer copy.
  const { context, page } = await openLanding({ width: 1440 });
  const rendered = await page.evaluate(() => {
    const { document } = globalThis;
    const text = (element) => element.textContent.replace(/\s+/gu, ' ').trim();
    const all = (selector) =>
      [...document.querySelectorAll(selector)].map(text);
    return {
      bandHeading: text(document.querySelector('#guarantee h2')),
      bandIntro: text(document.querySelector('#guarantee .section__heading p')),
      numerals: all('.landing-promise__numeral'),
      titles: [...document.querySelectorAll('.landing-promise__title')].map(
        (title) =>
          [...title.childNodes]
            .filter(
              (node) => !node.classList?.contains('landing-promise__prefix'),
            )
            .map((node) => node.textContent)
            .join('')
            .trim(),
      ),
      prefixes: all('.landing-promise__prefix'),
      lines: all('.landing-promise__line'),
      bandLink: text(document.querySelector('.landing-guarantee__link')),
      faqHeading: text(document.querySelector('#faq h2')),
      faqLine: text(document.querySelector('#faq .faq__line')),
      faqEmail: text(document.querySelector('#faq .faq__email')),
      faqReply: all('#faq .faq__reply p'),
      faqLinks: all('#faq .faq__link'),
      questions: all('#faq summary'),
      answers: all('#faq .accordion__content'),
      ctaHeading: text(document.querySelector('.site-footer__close-title')),
      ctaIntro: text(document.querySelector('.site-footer__close-intro')),
      ctaAction: text(document.querySelector('.site-footer__join')),
      ctaText: text(document.querySelector('.site-footer__close')).replace(
        /\s+/gu,
        '',
      ),
    };
  });
  assert.deepEqual(rendered, {
    bandHeading: frameCopy.bandHeading,
    bandIntro: frameCopy.bandIntro,
    numerals: frameCopy.promises.map(([numeral]) => numeral),
    titles: frameCopy.promises.map(([, title]) => title),
    // A space after the full stop, so the heading reads "I. Delivered…".
    prefixes: frameCopy.promises.map(([numeral]) => `${numeral}.`),
    lines: frameCopy.promises.map(([, , line]) => line),
    bandLink: frameCopy.bandLink,
    faqHeading: frameCopy.faqHeading,
    faqLine: frameCopy.faqLine,
    faqEmail: frameCopy.faqEmail[1],
    faqReply: frameCopy.faqReply,
    faqLinks: frameCopy.faqLinks.map(([, label]) => label),
    questions: renderedFaq.map(({ question }) => question),
    answers: renderedFaq.map(({ answer }) => answer),
    ctaHeading: closeCopy.heading,
    ctaIntro: closeCopy.intro,
    ctaAction: closeCopy.action,
    ctaText:
      `${closeCopy.heading}${closeCopy.intro}${closeCopy.action}`.replace(
        /\s+/gu,
        '',
      ),
  });
  await context.close();
});

// Scrolls so the element's top sits at the given fraction of the viewport
// height, then lets the scroll-driven animations update.
async function scrollToTop(page, selector, fraction) {
  await page.locator(selector).evaluate((element, at) => {
    const top = element.getBoundingClientRect().top + globalThis.scrollY;
    globalThis.scrollTo({
      top: top - globalThis.innerHeight * at,
      behavior: 'instant',
    });
  }, fraction);
  await frames(page);
}

async function scrollToEnd(page) {
  await page.evaluate(() =>
    globalThis.scrollTo({
      top: globalThis.document.documentElement.scrollHeight,
      behavior: 'instant',
    }),
  );
  await frames(page);
}

function frames(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) =>
        globalThis.requestAnimationFrame(() =>
          globalThis.requestAnimationFrame(resolve),
        ),
      ),
  );
}

// The motion state of everything in the four sections that may move.
function readMotion(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const state = (element) => {
      const css = getComputedStyle(element);
      return {
        opacity: Number(css.opacity),
        translate: css.translate,
        rotate: css.rotate,
      };
    };
    const all = (selector) =>
      [...document.querySelectorAll(selector)].map(state);
    return {
      offsets: [
        ...document.querySelectorAll('.landing-promise__draw circle'),
      ].map((circle) =>
        Number.parseFloat(getComputedStyle(circle).strokeDashoffset),
      ),
      digits: all('.landing-promise__digits'),
      titles: all('.landing-promise__title'),
      lines: all('.landing-promise__line'),
      panels: all('.landing-promise'),
      band: state(document.querySelector('#guarantee')),
      star: state(document.querySelector('.landing-band__star')),
      bandHead: all('#guarantee .section__heading > *'),
      bandLink: state(document.querySelector('.landing-guarantee__link')),
      faq: all('#faq h2, #faq .faq__panel, #faq .faq__list'),
      close: all('.site-footer__close, .site-footer__close > *'),
    };
  });
}

const still = (element) =>
  element.opacity === 1 &&
  ['none', '0px', '0px 0px'].includes(element.translate) &&
  ['none', '0deg'].includes(element.rotate);

function assertAtRest(m, label) {
  assert.deepEqual(m.offsets, [-1, -1, -1], `${label}: rings whole`);
  for (const key of ['digits', 'titles', 'lines', 'panels', 'bandHead'])
    m[key].forEach((element, index) =>
      assert.ok(still(element), `${label}: ${key} ${index + 1} at rest`),
    );
  for (const key of ['band', 'star', 'bandLink'])
    assert.ok(still(m[key]), `${label}: ${key} at rest`);
  for (const key of ['faq', 'close'])
    m[key].forEach((element, index) =>
      assert.ok(still(element), `${label}: ${key} ${index + 1} at rest`),
    );
}

// E11.9-11 named rewrite (founder-authorised 2026-12-01): the trust row is
// gone, and #faq carries no data-reveal (design rule 5).
test('the guarantee reveals keep their order, #faq has no data-reveal, and the footer close stays still', async () => {
  const { context, page } = await openLanding({ width: 1440, motion: true });
  // Each reveals through data-reveal, in reading order where it shares a row.
  const reveals = await page.evaluate(() => {
    const { document } = globalThis;
    const read = (selector) =>
      [...document.querySelectorAll(selector)].map((element) => [
        element.hasAttribute('data-reveal'),
        element.style.getPropertyValue('--reveal-index').trim(),
        element
          .getAnimations()
          .map((animation) => animation.animationName)
          .join(),
      ]);
    return {
      bandHead: read('#guarantee .section__heading > *'),
      bandLink: read('.landing-guarantee__link'),
      panels: read('.landing-promise'),
      faq: document.querySelectorAll('#faq[data-reveal], #faq [data-reveal]')
        .length,
      faqAnimations: document
        .getAnimations()
        .filter((animation) => animation.effect.target.closest('#faq'))
        .map((animation) => animation.animationName),
      close: read('.site-footer__close, .site-footer__close *'),
    };
  });
  assert.deepEqual(reveals, {
    bandHead: [
      [true, '', 'motion-reveal'],
      [true, '', 'motion-reveal'],
    ],
    bandLink: [[true, '', 'motion-reveal']],
    // The band and its panels do not move.
    panels: [
      [false, '', ''],
      [false, '', ''],
      [false, '', ''],
    ],
    faq: 0,
    faqAnimations: [],
    close: Array(4).fill([false, '', '']),
  });

  // #faq is at rest as it enters, as well as at 70%.
  await scrollToTop(page, '#faq', 0.95);
  const entering = (await readMotion(page)).faq;
  assert.equal(entering.length, 3);
  assert.ok(entering.every(still), 'the FAQ stays at rest when entering');
  await scrollToTop(page, '.site-footer__close', 0.92);
  assert.ok(
    (await readMotion(page)).close.every(still),
    'the close stays at rest when entering',
  );
  // The button has the primary press state: it moves down 1px while held.
  const button = page.locator('.site-footer__join');
  await button.hover();
  await page.mouse.down();
  await page.waitForTimeout(250);
  assert.equal(
    await button.evaluate(
      (element) =>
        new globalThis.DOMMatrixReadOnly(
          globalThis.getComputedStyle(element).transform,
        ).m42,
    ),
    1,
  );
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await context.close();
});

// Sweeps the band's promises through their sequence a pixel at a time and
// returns, for each promise, the scroll steps at which its ring starts and
// finishes drawing and at which its numeral, title and line start and finish
// appearing. The step is the panel's top in pixels above the viewport's
// bottom edge.
async function sweepPromises(page, panel, from, to) {
  const height = await page.evaluate(() => globalThis.innerHeight);
  const marks = Array.from({ length: 3 }, () => ({}));
  for (let up = Math.round(height * from); up <= height * to; up += 1) {
    await scrollToTop(page, panel, 1 - up / height);
    const m = await readMotion(page);
    m.offsets.forEach((offset, index) => {
      const mark = marks[index];
      if (offset !== 0 && mark.ringStart === undefined) mark.ringStart = up;
      if (offset === -1 && mark.ringEnd === undefined) mark.ringEnd = up;
      const shown = [m.digits[index], m.titles[index], m.lines[index]];
      if (shown.some((s) => s.opacity > 0) && mark.textStart === undefined)
        mark.textStart = up;
      if (shown.every(still) && mark.textEnd === undefined) mark.textEnd = up;
      if (mark.ringEnd === undefined && shown.some((s) => s.opacity > 0))
        mark.early = up;
    });
  }
  return { height, marks };
}

test('each ring draws from the top, clockwise, then its numeral, title and line follow, in order I, II, III, at rest by 70%', async () => {
  for (const colorScheme of themes) {
    // From 64rem the panels share a row and the sequence runs across them.
    {
      const { context, page } = await openLanding({
        width: 1440,
        colorScheme,
        motion: true,
      });
      const where = `1440 ${colorScheme}`;
      await scrollToTop(page, '.landing-guarantee', 0.95);
      const before = await readMotion(page);
      assert.deepEqual(before.offsets, [0, 0, 0], `${where}: covered`);
      assert.deepEqual(
        before.digits.map((d) => d.opacity),
        [0, 0, 0],
        where,
      );
      const { height, marks } = await sweepPromises(
        page,
        '.landing-guarantee',
        0.08,
        0.3,
      );
      for (const [index, mark] of marks.entries()) {
        const label = `${where} promise ${index + 1}`;
        for (const key of ['ringStart', 'ringEnd', 'textStart', 'textEnd'])
          assert.notEqual(mark[key], undefined, `${label} ${key}`);
        assert.equal(mark.early, undefined, `${label}: text before its ring`);
        assert.ok(mark.ringEnd <= mark.textStart + 1, label);
        if (index > 0)
          assert.ok(
            marks[index - 1].textEnd <= mark.ringStart + 1,
            `${label} follows ${index}`,
          );
        // At rest by 70% of the viewport height.
        assert.ok(mark.textEnd < height * 0.3, `${label} at rest by 70%`);
      }
      // Mid-draw, the ring shows from the top along the right side only:
      // clockwise from the top. Found by scrolling a pixel at a time into
      // the first ring's step until it is between a fifth and four fifths
      // drawn.
      let found = null;
      for (
        let up = marks[0].ringStart;
        up < marks[0].ringEnd && found === null;
        up += 1
      ) {
        await scrollToTop(page, '.landing-guarantee', 1 - up / height);
        const offset = (await readMotion(page)).offsets[0];
        if (offset < -0.2 && offset > -0.8) found = offset;
      }
      assert.notEqual(found, null, `${where}: a mid-draw frame`);
      const { halves, sectors } = await ringPainted(page, 0);
      assert.ok(halves[1] > 20, `${where}: drawn on the right ${halves}`);
      assert.equal(halves[0], 0, `${where}: not yet on the left ${halves}`);
      // The drawn share is the cover's offset; the coral is one run of
      // sectors that begins at 12 o'clock (sector 0, the sectors count
      // clockwise from the top) and ends where that share does, within a
      // sector either way for the cover's antialiased edge. The sectors
      // just before 12 o'clock stay empty.
      const edge = -found * sectors.length;
      const ring = `${where}: ${sectors} at ${-found}`;
      sectors.forEach((count, sector) => {
        if (sector + 1 <= edge - 1)
          assert.ok(count > 0, `${ring}: sector ${sector} drawn`);
        if (sector >= edge + 1)
          assert.equal(count, 0, `${ring}: sector ${sector} not yet`);
      });
      const run = sectors.findIndex((count) => count === 0);
      assert.ok(Math.abs(run - edge) <= 1, `${ring}: one run from the top`);
      assert.equal(sectors.at(-1), 0, `${ring}: empty before 12 o'clock`);
      await context.close();
    }
    // Below 64rem each panel has its own two steps on its own timeline.
    for (const width of [768, 390]) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion: true,
      });
      for (let index = 0; index < 3; index += 1) {
        const where = `${width} ${colorScheme} promise ${index + 1}`;
        const panel = `.landing-promise >> nth=${index}`;
        const height = await page.evaluate(() => globalThis.innerHeight);
        let ringStart;
        let ringEnd;
        let textStart;
        let textEnd;
        for (let up = Math.round(height * 0.08); up <= height * 0.3; up += 1) {
          await scrollToTop(page, panel, 1 - up / height);
          const m = await readMotion(page);
          const offset = m.offsets[index];
          const shown = [m.digits[index], m.titles[index], m.lines[index]];
          if (offset !== 0 && ringStart === undefined) ringStart = up;
          if (offset === -1 && ringEnd === undefined) ringEnd = up;
          if (shown.some((s) => s.opacity > 0) && textStart === undefined)
            textStart = up;
          if (shown.every(still) && textEnd === undefined) textEnd = up;
        }
        for (const [key, value] of Object.entries({
          ringStart,
          ringEnd,
          textStart,
          textEnd,
        }))
          assert.notEqual(value, undefined, `${where} ${key}`);
        assert.ok(ringEnd <= textStart + 1, `${where}: ring, then text`);
        assert.ok(textEnd < height * 0.3, `${where}: at rest by 70%`);
      }
      await context.close();
    }
  }
});

test('the star turns from -45 degrees to rest once, on the band view timeline, at large widths only', async () => {
  const { context, page } = await openLanding({ width: 1440, motion: true });
  const angle = async () => {
    const rotate = (await readMotion(page)).star.rotate;
    return rotate === 'none' ? 0 : Number.parseFloat(rotate);
  };
  await scrollToTop(page, '#guarantee', 1);
  near(await angle(), -45, 'as the band enters');
  await scrollToTop(page, '#guarantee', 0.9);
  const mid = await angle();
  assert.ok(mid > -45 && mid < 0, `turning: ${mid}`);
  await scrollToTop(page, '#guarantee', 0.75);
  assert.equal(await angle(), 0, 'at rest');
  // It turns once: one animation, which runs on the band's view timeline and
  // does not repeat.
  const animation = await page.evaluate(() =>
    globalThis.document
      .querySelector('.landing-band__star')
      .getAnimations()
      .map((running) => [
        running.animationName,
        running.effect.getComputedTiming().iterations,
        running.timeline?.constructor.name,
      ]),
  );
  assert.deepEqual(animation, [['landing-star-turn', 1, 'ViewTimeline']]);
  // Nothing in the four sections loops.
  const loops = await page.evaluate(
    () =>
      globalThis.document
        .getAnimations()
        .filter(
          (running) =>
            running.effect.target.closest(
              '#guarantee, #guarantee + section, #faq, .site-footer__close',
            ) && running.effect.getComputedTiming().iterations !== 1,
        ).length,
  );
  assert.equal(loops, 0);
  await context.close();
  // Below 64rem there is no star to turn.
  const small = await openLanding({ width: 768, motion: true });
  assert.equal(
    await small.page
      .locator('.landing-band__star')
      .evaluate((star) => star.checkVisibility()),
    false,
  );
  await small.context.close();
});

test('every moving element is at rest by 70% of the viewport height, and at the page end, at every design width in both themes', async () => {
  const owners = [
    '#guarantee h2',
    '#guarantee .section__heading p',
    '.landing-promise >> nth=0',
    '.landing-promise >> nth=1',
    '.landing-promise >> nth=2',
    '.landing-guarantee__link',
    '.landing-band__star',
    '#faq h2',
    '#faq .faq__panel',
    '#faq .faq__list',
    '.site-footer__close',
  ];
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion: true,
      });
      const where = `${width} ${colorScheme}`;
      for (const owner of owners) {
        const shown = await page
          .locator(owner)
          .evaluate((element) => element.checkVisibility());
        if (!shown) continue;
        await scrollToTop(page, owner, 0.7);
        const m = await readMotion(page);
        const pick = {
          '#guarantee h2': [m.bandHead[0]],
          '#guarantee .section__heading p': [m.bandHead[1]],
          '.landing-guarantee__link': [m.bandLink],
          '.landing-band__star': [m.star],
          '#faq h2': [m.faq[0]],
          '#faq .faq__panel': [m.faq[1]],
          '#faq .faq__list': [m.faq[2]],
          '.site-footer__close': m.close,
        };
        const index = Number(/nth=(\d)/u.exec(owner)?.[1]);
        const elements = owner.startsWith('.landing-promise')
          ? [m.digits[index], m.titles[index], m.lines[index]]
          : pick[owner];
        for (const element of elements)
          assert.ok(still(element), `${owner} at 70%, ${where}`);
        if (owner.startsWith('.landing-promise'))
          assert.equal(m.offsets[index], -1, `${owner} ring at 70%, ${where}`);
      }
      await scrollToEnd(page);
      assertAtRest(await readMotion(page), `page end, ${where}`);
      await context.close();
    }
  }
});

test('the sticky bar still hides when the footer comes into view, and shows over the closing sections', async () => {
  const { context, page } = await openLanding({
    width: 390,
    height: 844,
    motion: true,
  });
  const dockShown = () =>
    page.evaluate(() =>
      globalThis.document.querySelector('[data-dock]').checkVisibility(),
    );
  await scrollToTop(page, '#faq', 0.85);
  const { faqTop, faqBottom, formBottom, footerTop, height } =
    await page.evaluate(() => {
      const faq = globalThis.document
        .querySelector('#faq')
        .getBoundingClientRect();
      return {
        faqTop: faq.top,
        faqBottom: faq.bottom,
        formBottom: globalThis.document
          .querySelector('#join form')
          .getBoundingClientRect().bottom,
        footerTop: globalThis.document
          .querySelector('.site-footer')
          .getBoundingClientRect().top,
        height: globalThis.innerHeight,
      };
    });
  assert.ok(faqTop < height && faqBottom > 0, 'the FAQ is in view');
  assert.ok(formBottom <= 0, 'the hero form is above the viewport');
  assert.ok(footerTop >= height, 'the footer has yet to enter the viewport');
  await page.waitForFunction(() =>
    globalThis.document.querySelector('[data-dock]').checkVisibility(),
  );
  assert.equal(await dockShown(), true, 'shown over the FAQ');
  await scrollToEnd(page);
  assert.equal(
    await page.locator('.site-footer').evaluate((footer) => {
      const box = footer.getBoundingClientRect();
      return box.top < globalThis.innerHeight && box.bottom > 0;
    }),
    true,
    'the footer is in view at the end of the page',
  );
  await page.waitForFunction(
    () => !globalThis.document.querySelector('[data-dock]').checkVisibility(),
  );
  assert.equal(await dockShown(), false, 'hidden with the footer in view');
  await context.close();
});

test('under reduced motion nothing in the four sections moves: every ring whole, every numeral and line shown', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const { context, page } = await openLanding({ width, colorScheme });
      const where = `${width} ${colorScheme}`;
      for (const at of [0.95, 0.85, 0.7]) {
        await scrollToTop(page, '.landing-guarantee', at);
        assertAtRest(await readMotion(page), `${where} at ${at}`);
        await scrollToTop(page, '.site-footer__close', at);
        assertAtRest(await readMotion(page), `${where} at ${at}`);
      }
      const animations = await page.evaluate(
        () =>
          globalThis.document
            .getAnimations()
            .filter((animation) =>
              animation.effect.target.closest(
                '#guarantee, #guarantee + section, #faq, .site-footer__close',
              ),
            ).length,
      );
      assert.equal(animations, 0, where);
      await context.close();
    }
  }
});

test('with scroll-driven animations unsupported, the four sections are at rest: every ring whole, every numeral and line shown', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openLanding({
      width,
      motion: true,
      supported: false,
    });
    // No live feature query is left for scroll-driven animations.
    const live = await page.evaluate(() =>
      [...globalThis.document.styleSheets].some((sheet) =>
        [...sheet.cssRules].some((rule) =>
          /animation-timeline:\s*view\(\)/u.test(rule.conditionText ?? ''),
        ),
      ),
    );
    assert.equal(live, false, `${width}`);
    for (const at of [0.95, 0.85, 0.7]) {
      await scrollToTop(page, '.landing-guarantee', at);
      assertAtRest(await readMotion(page), `${width} at ${at}`);
      await scrollToTop(page, '.site-footer__close', at);
      assertAtRest(await readMotion(page), `${width} at ${at}`);
    }
    const animated = await page.evaluate(() =>
      globalThis.document
        .getAnimations()
        .filter((animation) =>
          animation.effect.target.closest(
            '#guarantee, #guarantee + section, #faq, .site-footer__close',
          ),
        )
        .map((animation) => animation.animationName),
    );
    assert.deepEqual(animated, [], `${width}`);
    await context.close();
  }
});

test('the four closing sections pass the layout checks at every design width, in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openLanding({ width, colorScheme });
      assert.deepEqual(
        await checkRegionLayout(page, ['#guarantee', '#faq', 'body > footer']),
        [],
        `layout, ${colorScheme}, ${width}px`,
      );
      await context.close();
    }
  }
});

async function closingAxe(page) {
  await page.addScriptTag({ content: axe.source });
  const violations = [];
  for (const selector of ['#guarantee', '#faq', '.site-footer__close']) {
    const found = await page.evaluate(
      async (scope) =>
        (
          await globalThis.axe.run(globalThis.document.querySelector(scope), {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          })
        ).violations.map((violation) => ({
          id: violation.id,
          nodes: violation.nodes.map((node) => node.target.join(' ')),
        })),
      selector,
    );
    violations.push(...found.map((item) => ({ selector, ...item })));
  }
  return violations;
}

test('the four closing sections pass WCAG axe in both themes, at rest and once the motion is over', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 768, 390]) {
      for (const motion of [false, true]) {
        const { context, page } = await openLanding({
          width,
          colorScheme,
          motion,
        });
        if (motion) await scrollToEnd(page);
        assert.deepEqual(
          await closingAxe(page),
          [],
          `${width} ${colorScheme}${motion ? ' after the motion' : ''}`,
        );
        await context.close();
      }
    }
  }
});
