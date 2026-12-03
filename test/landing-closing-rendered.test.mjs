import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import { chromium } from 'playwright';
import axe from 'axe-core';

import { landingCopy } from '../src/copy/landing.ts';
import { layoutCopy } from '../src/copy/layout.ts';
import { accessWindowBands } from '../src/server/referral/config.ts';
import {
  landingFaq,
  landingFooterLine,
} from '../src/server/referral/ladder-presentation.ts';
import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { entranceEnded, scrollSettled } from './helpers/motion.mjs';
import { momentIssues } from './helpers/redesign-motion.mjs';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import {
  checkRegionLayout,
  designWidths,
} from '../scripts/design/layout-checks.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';

// The Guarantee follows the redesign prototype and D-127. #faq still uses
// the E11.9-11 split and the final call to action sits in the footer.
const execFileAsync = promisify(execFile);
const browserContainer = `valstara-landing-closing-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const tolerance = 1;
const closingWidths = [1440, 1024, 768, 390, 320];
const memberLimit = accessWindowBands.find(
  ({ window }) => window === 'wave-1',
).maximumVerificationOrder;
const closeCopy = {
  heading: 'Join the Valstara waitlist',
  intro: `Free, with early access for the first ${memberLimit.toLocaleString('en-US')} verified members`,
  action: 'Join the waitlist',
};

const frameCopy = {
  bandHeading: 'The Triple Guarantee.',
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
      'If anything goes wrong at any point during your subscription period, we resolve it. If it cannot be resolved, we replace it. If it cannot be replaced, we refund you. In that order, without argument.',
    ],
  ],
  bandLink: 'Read the guarantee',
  interfaces: [
    ['Order paid', 'Fulfilled by hand', 'Delivered within 24 hours'],
    ['256-bit encryption', 'PCI-compliant payments', 'Your data is never sold'],
    ['Resolved', 'Replaced', 'Refunded'],
  ],
  // E11.9-11: the questions section, from the copy layer.
  faqHeading: 'Questions',
  faqLine: 'Something else on your mind? We read every message.',
  faqEmail: ['mailto:support@valstara.com', 'Email support'],
  faqReply: [
    'Valstara support',
    'We aim to reply within 24–48 hours; up to 7 days if it needs investigation.',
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
  boxPolicy: null,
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

// Measure the relationships in the redesign at rest. Box heights that grow
// with wrapping copy are measured rather than fixed to one font render.
function measureGuarantee(page) {
  return page.locator('#guarantee').evaluate((band) => {
    const box = (element) => {
      const { left, top, right, bottom, width, height } =
        element.getBoundingClientRect();
      return { left, top, right, bottom, width, height };
    };
    const one = (selector) => box(band.querySelector(selector));
    const all = (selector) => [...band.querySelectorAll(selector)].map(box);
    return {
      band: box(band),
      viewport: globalThis.innerHeight,
      container: one('[data-design-container]'),
      heading: one('h2'),
      list: one('.landing-guarantee'),
      promises: all('.landing-promise'),
      numerals: all('.landing-promise__numeral'),
      titles: all('.landing-promise__title'),
      lines: all('.landing-promise__line'),
      panels: all('.guarantee__panel'),
      link: one('.landing-guarantee__link'),
    };
  });
}

function assertGuaranteeGeometry(g, width, where) {
  // E11.9 design rule 2 and D-127 define the live Guarantee geometry.
  const gap = 24;
  const gutter = Math.max(24, (width - 1280) / 2);
  const desktop = width >= 1024;
  const padding = desktop ? 80 : 64;
  const columns = desktop ? 3 : 1;
  near(g.band.left, 0, where);
  near(g.band.width, width, where);
  near(g.container.left, gutter, where);
  near(g.container.right, width - gutter, where);
  near(g.heading.top - g.band.top, padding, where);
  near(g.heading.left, gutter, where);
  near(g.list.left, gutter, where);
  near(g.list.right, width - gutter, where);
  near(g.list.top - g.heading.bottom, 32, where);
  if (columns === 3) assert.ok(g.band.height >= g.viewport, where);
  assert.equal(g.promises.length, 3, where);
  g.promises.forEach((promise, index) => {
    const column = index % columns;
    const cardWidth = (g.container.width - gap * (columns - 1)) / columns;
    near(promise.left, gutter + column * (cardWidth + gap), where);
    near(promise.width, cardWidth, where);
    const expectedTop =
      column === index ? g.list.top : g.promises[index - columns].bottom + gap;
    near(promise.top, expectedTop, where);
    for (const item of [
      g.numerals[index],
      g.titles[index],
      g.lines[index],
      g.panels[index],
    ]) {
      near(item.left, promise.left, where);
      assert.ok(
        item.top >= promise.top && item.bottom <= promise.bottom,
        where,
      );
    }
    assert.ok(g.numerals[index].bottom < g.titles[index].top, where);
    assert.ok(g.titles[index].bottom < g.lines[index].top, where);
    assert.ok(g.lines[index].bottom < g.panels[index].top, where);
    near(g.panels[index].width, promise.width, where);
    near(g.panels[index].bottom, promise.bottom, where);
    if (columns === 3) near(promise.bottom, g.promises[0].bottom, where);
  });
  near(g.link.left, gutter, where);
  assert.ok(g.link.top >= g.list.bottom && g.link.height >= 44, where);
  assert.ok(g.band.bottom - g.link.bottom >= 64, where);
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
      coral: colour('coral'),
      coralLift: colour('coral-lift'),
      ink: colour('ink'),
      ink600: colour('ink-600'),
      surface: colour('surface'),
      card: shadow('var(--shadow-1)'),
      cardRaised: shadow('var(--shadow-2)'),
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
      bandHeading: read('#guarantee h2'),
      intro: read('.guarantee__intro'),
      panel: read('.guarantee__panel'),
      numeral: read('.landing-promise__numeral'),
      title: read('.landing-promise__title'),
      line: read('.landing-promise__line'),
      link: read('.landing-guarantee__link'),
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

// Check every live text run, including the secondary heading, decorative
// numerals and the labels on both kinds of drawn interface.
function guaranteeContrast(page) {
  return page.locator('#guarantee').evaluate((band) => {
    const { getComputedStyle, NodeFilter } = globalThis;
    const rgba = (color) => {
      const [r, g, b, alpha = 1] = color.match(/[\d.]+/gu).map(Number);
      return [r, g, b, alpha];
    };
    const blend = ([r, g, b, a], background) =>
      [r, g, b].map(
        (channel, index) => channel * a + background[index] * (1 - a),
      );
    const lightness = (rgb) =>
      rgb
        .map((channel) => {
          const s = channel / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        })
        .reduce(
          (sum, channel, index) =>
            sum + channel * [0.2126, 0.7152, 0.0722][index],
          0,
        );
    const walker = band.ownerDocument.createTreeWalker(
      band,
      NodeFilter.SHOW_TEXT,
    );
    const runs = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent.trim();
      const element = node.parentElement;
      if (!text || element.matches('.landing-promise__prefix')) continue;
      const layers = [];
      for (
        let ancestor = element;
        ancestor;
        ancestor = ancestor.parentElement
      ) {
        const layer = rgba(getComputedStyle(ancestor).backgroundColor);
        layers.unshift(layer);
        if (layer[3] === 1) break;
      }
      const background = layers.reduce(
        (behind, layer) => blend(layer, behind),
        [255, 255, 255],
      );
      const foreground = blend(
        rgba(getComputedStyle(element).color),
        background,
      );
      const levels = [lightness(background), lightness(foreground)];
      runs.push({
        text,
        ratio: (Math.max(...levels) + 0.05) / (Math.min(...levels) + 0.05),
      });
    }
    return runs;
  });
}

test('the closing sections and footer close match their designs at 1440, 1024, 768, 390 and 320, in both themes, at rest', async () => {
  for (const colorScheme of themes) {
    for (const width of closingWidths) {
      const { context, page } = await openLanding({ width, colorScheme });
      const where = `${width} ${colorScheme}`;

      const tokens = await resolveTokens(page);
      const css = await styles(page);
      assert.equal(css.band.background, tokens.midnight, where);
      assert.equal(css.band.color, tokens.onMidnight, where);
      assert.equal(css.bandHeading.fontSize, tokens.display2, where);
      assert.equal(css.intro.color, tokens.onMidnight600, where);
      assert.equal(css.panel.background, tokens.midnightDeep, where);
      assert.equal(css.panel.radius, '12px', where);
      assert.equal(css.panel.shadow, tokens.panelEdge, where);
      assert.equal(css.numeral.color, tokens.coral, where);
      assert.equal(css.numeral.font, '32px/40px 600', where);
      assert.equal(css.numeral.shadow, 'none', where);
      assert.equal(css.title.font, '20px/28px 600', where);
      assert.equal(css.title.letterSpacing, '-0.2px', where);
      assert.equal(css.line.font, '16px/24px 400', where);
      assert.equal(css.line.color, tokens.onMidnight600, where);
      assert.equal(css.link.color, tokens.onMidnight, where);
      assert.equal(css.link.decorationColor, tokens.coralLift, where);
      assert.equal(css.link.font, '16px/24px 500', where);
      const contrast = await guaranteeContrast(page);
      assert.equal(contrast.length, 21, where);
      for (const { text, ratio } of contrast)
        assert.ok(ratio >= 4.5, `${where}, ${text}: ${ratio.toFixed(2)}:1`);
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

test('the decorative numerals are hidden from assistive technology, and each promise heading carries its numeral prefix', async () => {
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
      const numerals = await list
        .locator('.landing-promise__numeral')
        .evaluateAll((spans) =>
          spans.map((span) => [
            span.getAttribute('aria-hidden'),
            span.textContent.trim(),
          ]),
        );
      assert.deepEqual(
        numerals,
        [
          ['true', 'I'],
          ['true', 'II'],
          ['true', 'III'],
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
      assert.doesNotMatch(
        await page.locator('.site-footer__close').ariaSnapshot(),
        /img|graphics/u,
        where,
      );
      await context.close();
    }
  }
});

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

test('the closing action waits for a delayed anchor scroll and focuses immediately when already at the form', async () => {
  const { context, page } = await openLanding({ width: 390, motion: true });
  try {
    const action = page.locator('.site-footer__join');
    const email = page.locator('#signup-email');
    const emailState = () =>
      email.evaluate((field) => {
        const { top, bottom } = field.getBoundingClientRect();
        return {
          focused: globalThis.document.activeElement === field,
          inView: top >= 0 && bottom <= globalThis.innerHeight,
        };
      });

    await action.scrollIntoViewIfNeeded();
    await scrollSettled(page);
    await action.evaluate((link) =>
      link.addEventListener('click', (event) => event.preventDefault(), {
        once: true,
      }),
    );
    await action.click();
    await page.evaluate(async () => {
      // The former no-scroll fallback fired after three frame callbacks.
      for (let frame = 0; frame < 5; frame += 1) {
        await new Promise((resolve) =>
          globalThis.requestAnimationFrame(resolve),
        );
      }
    });
    assert.deepEqual(await emailState(), { focused: false, inView: false });

    // Release the native fragment scroll that the test held back.
    await page.evaluate(() => {
      globalThis.location.hash = '#join';
    });
    await page.waitForFunction(
      () => globalThis.document.activeElement?.id === 'signup-email',
    );
    assert.deepEqual(await emailState(), { focused: true, inView: true });

    await email.evaluate((field) => field.blur());
    assert.deepEqual(await emailState(), { focused: false, inView: true });
    // Activate the same link without Playwright scrolling it into view.
    await action.evaluate((link) => link.click());
    await page.waitForFunction(
      () => globalThis.document.activeElement?.id === 'signup-email',
    );
    assert.deepEqual(await emailState(), { focused: true, inView: true });
  } finally {
    await context.close();
  }
});

test('the closing action ignores a wheel scrollend before the fragment reaches #join', async () => {
  const { context, page } = await openLanding({ width: 390, motion: true });
  try {
    const action = page.locator('.site-footer__join');
    await action.scrollIntoViewIfNeeded();
    await scrollSettled(page);
    const trace = await page.evaluateHandle(() => {
      const { document } = globalThis;
      const email = document.querySelector('#signup-email');
      const events = [];
      // Make the wheel interrupt the smooth scroll even on Chromium builds
      // that coalesce the wheel and fragment into a single scroll sequence.
      globalThis.addEventListener(
        'wheel',
        (event) => {
          event.preventDefault();
          globalThis.scrollBy({ top: event.deltaY, behavior: 'instant' });
        },
        { once: true, passive: false },
      );
      globalThis.addEventListener('scrollend', () => {
        events.push({ type: 'scrollend', y: globalThis.scrollY });
      });
      email.addEventListener('focus', () => {
        const { top, bottom } = email.getBoundingClientRect();
        events.push({
          type: 'focus',
          inView: top >= 0 && bottom <= globalThis.innerHeight,
        });
      });
      return events;
    });
    const from = await page.evaluate(() => globalThis.scrollY);
    await action.click();
    await page.waitForFunction(
      (start) => globalThis.scrollY < start - 20,
      from,
    );
    await page.mouse.wheel(0, 150);
    await page.waitForFunction(
      ([events, start]) =>
        events.some(
          ({ type, y }) => type === 'scrollend' && y > 0 && y !== start,
        ),
      [trace, from],
    );
    const interrupted = await trace.jsonValue();
    assert.equal(new URL(page.url()).hash, '#join');
    assert.ok(
      interrupted.every(({ type }) => type !== 'focus'),
      `the wheel scrollend moved focus: ${JSON.stringify(interrupted)}`,
    );

    // Resume the fragment navigation without running the click handler again.
    await page.evaluate(() => {
      const { history, location } = globalThis;
      history.replaceState(null, '', location.pathname);
      location.hash = '#join';
    });
    await page.waitForFunction(
      () => globalThis.document.activeElement?.id === 'signup-email',
    );

    const events = await trace.jsonValue();
    const fragmentEnd = events.findIndex(
      ({ type, y }) => type === 'scrollend' && y === 0,
    );
    const focus = events.findIndex(({ type }) => type === 'focus');
    assert.ok(fragmentEnd >= 0 && focus > fragmentEnd);
    assert.equal(events[focus].inView, true);
  } finally {
    await context.close();
  }
});

test('the closing action focuses the email after scrolling to #join on a short viewport', async () => {
  for (const motion of [true, false]) {
    const { context, page } = await openLanding({
      width: 390,
      height: 360,
      motion,
    });
    try {
      const action = page.locator('.site-footer__join');
      await action.scrollIntoViewIfNeeded();
      await scrollSettled(page);
      const from = await page.evaluate(() => globalThis.scrollY);
      await action.click();
      await page.waitForFunction((start) => globalThis.scrollY < start, from);
      await scrollSettled(page);

      const state = await page.locator('#signup-email').evaluate((field) => ({
        active: globalThis.document.activeElement?.id,
        bottom: field.getBoundingClientRect().bottom,
        viewport: globalThis.innerHeight,
        joinTop: globalThis.document
          .querySelector('#join')
          .getBoundingClientRect().top,
        headerHeight: globalThis.document
          .querySelector('.site-header')
          .getBoundingClientRect().height,
      }));
      assert.equal(new URL(page.url()).hash, '#join');
      assert.ok(state.bottom > state.viewport, 'the field is below the fold');
      assert.ok(
        Math.abs(state.joinTop - state.headerHeight) <= tolerance,
        'focus must preserve the fragment scroll position',
      );
      assert.equal(state.active, 'signup-email', motion ? 'smooth' : 'instant');
    } finally {
      await context.close();
    }
  }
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
  assert.deepEqual(landingCopy.trust.interfaces, frameCopy.interfaces);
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
      boxPolicy: {
        boxRequiredForEveryone: false,
        referralEntryWithoutGiveawayBox: false,
      },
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
      bandTitle: text(document.querySelector('#guarantee h2')),
      bandHeading: text(document.querySelector('#guarantee .guarantee__name')),
      bandIntro: text(document.querySelector('#guarantee .guarantee__intro')),
      interfaces: [
        ...document.querySelectorAll('#guarantee .guarantee__panel'),
      ].map((panel) => [...panel.querySelectorAll('li')].map(text)),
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
    bandTitle: `${frameCopy.bandHeading} ${frameCopy.bandIntro}`,
    bandHeading: frameCopy.bandHeading,
    bandIntro: frameCopy.bandIntro,
    interfaces: frameCopy.interfaces,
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

// Scope motion probes to the Guarantee, FAQ and footer close. Steps has
// its own loop and its own motion suite.
function readMotion(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const state = (element) => {
      const css = getComputedStyle(element);
      return {
        opacity: Number(css.opacity),
        transform: css.transform,
        translate: css.translate,
        rotate: css.rotate,
      };
    };
    const all = (selector) =>
      [...document.querySelectorAll(selector)].map(state);
    const band = document.querySelector('#guarantee');
    const painted = (selector) =>
      [...band.querySelectorAll(selector)].filter((element) => {
        const { width, height } = element.getBoundingClientRect();
        return (
          width > 0 && height > 0 && getComputedStyle(element).opacity === '1'
        );
      }).length;
    return {
      blocks: all('#guarantee .guarantee__block'),
      copy: all(
        '#guarantee h2, #guarantee .landing-promise__numeral, #guarantee h3, #guarantee p, #guarantee .guarantee__panel li, #guarantee a',
      ),
      covers: painted('.guarantee-sweep__cover'),
      lines: painted('.guarantee-sweep__travel'),
      faq: all('#faq h2, #faq .faq__panel, #faq .faq__list'),
      close: all('.site-footer__close, .site-footer__close > *'),
    };
  });
}

const still = (element) =>
  element.opacity === 1 &&
  element.transform === 'none' &&
  ['none', '0px', '0px 0px'].includes(element.translate) &&
  ['none', '0deg'].includes(element.rotate);

function assertAtRest(m, label) {
  assert.equal(m.blocks.length, 5, label);
  assert.equal(m.copy.length, 20, label);
  assert.equal(m.covers, 0, `${label}: cover inactive`);
  assert.equal(m.lines, 0, `${label}: line inactive`);
  for (const key of ['blocks', 'copy', 'faq', 'close'])
    m[key].forEach((element, index) =>
      assert.ok(still(element), `${label}: ${key} ${index + 1} at rest`),
    );
}

async function assertGuaranteeVisible(page, where) {
  const groups = [
    ['heading text', '.guarantee__name, .guarantee__intro', 2],
    ['numerals', '.landing-promise__numeral', 3],
    ['promise titles', '.landing-promise__title', 3],
    ['promise lines', '.landing-promise__line', 3],
    ['status labels', '.guarantee__statuses li', 6],
    ['resolution labels', '.guarantee__flow li > span', 3],
    ['link', '.landing-guarantee__link', 1],
  ];
  const visibility = await page.locator('#guarantee').evaluate(
    (band, selectors) =>
      selectors.map((selector) =>
        [...band.querySelectorAll(selector)].map((element) =>
          element.checkVisibility({
            checkOpacity: true,
            checkVisibilityCSS: true,
          }),
        ),
      ),
    groups.map(([, selector]) => selector),
  );
  for (const [index, [label, , count]] of groups.entries()) {
    assert.deepEqual(
      visibility[index],
      Array(count).fill(true),
      `${where}: ${label} visible`,
    );
  }
}

// E11.9-11 named rewrite (founder-authorised 2026-12-01): the trust row is
// gone, and #faq carries no data-reveal (design rule 5).
test('the Guarantee and FAQ have no legacy reveal and the footer close stays still', async () => {
  const { context, page } = await openLanding({ width: 1440, motion: true });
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
      band: document.querySelectorAll(
        '#guarantee[data-reveal], #guarantee [data-reveal], #guarantee [style*="--reveal-index"]',
      ).length,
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
    band: 0,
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

test('the cover and coral line travel together and reveal whole blocks at every design width in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion: true,
      });
      const where = `${width} ${colorScheme}`;
      assert.deepEqual(await momentIssues(page), [], where);
      const samples = await page
        .locator('#guarantee')
        .evaluate(async (band) => {
          const { getComputedStyle, innerHeight } = globalThis;
          const start =
            band.getBoundingClientRect().top + globalThis.scrollY - innerHeight;
          const blocks = [...band.querySelectorAll('.guarantee__block')];
          const tracks = [...band.querySelectorAll('.guarantee-sweep__travel')];
          const style = (element) => getComputedStyle(element);
          const bounds = (element) => element.getBoundingClientRect();
          const samples = [];
          for (let step = 1; step < 38; step += 1) {
            globalThis.scrollTo({
              top: start + (innerHeight * step) / 50,
              behavior: 'instant',
            });
            await new Promise((resolve) =>
              globalThis.requestAnimationFrame(() =>
                globalThis.requestAnimationFrame(resolve),
              ),
            );
            const active = tracks.filter(
              (track) =>
                style(track).opacity === '1' && bounds(track).width > 0,
            );
            const line = active[0];
            const cover = line?.previousElementSibling;
            samples.push({
              count: active.length,
              line: line && {
                y: bounds(line).top - bounds(band).top,
                height: bounds(line.firstElementChild).height,
                width: bounds(line).width,
                left: bounds(line).left - bounds(band).left,
                coverWidth: bounds(cover).width,
                color: style(line.firstElementChild).backgroundColor,
                transform: style(line).transform,
                coverBottom: bounds(cover).bottom - bounds(band).top,
                coverColor: style(cover).backgroundColor,
                coverTransform: style(cover).transform,
              },
              blocks: blocks.map((block) => ({
                top: bounds(block).top - bounds(band).top,
                opacity: style(block).opacity,
                transform: style(block).transform,
              })),
              sellerGround: style(globalThis.document.body).backgroundColor,
              coral: style(band.querySelector('.landing-promise__numeral'))
                .color,
            });
          }
          return samples;
        });
      let lastLine = Infinity;
      let lastVisible = 0;
      for (const { count, line, blocks, sellerGround, coral } of samples) {
        // A phase boundary can land between two device pixels. Every
        // sampled active line must still coincide with the cover's edge.
        assert.ok(count <= 1, where);
        if (!line) continue;
        assert.equal(line.height, 1, where);
        near(line.left, 16, where);
        near(line.width, width - 32, where);
        near(line.coverWidth, line.width, where);
        assert.equal(line.color, coral, where);
        assert.equal(line.coverColor, sellerGround, where);
        assert.match(line.transform, /^matrix\(1, 0, 0, 1, 0, /u, where);
        assert.match(line.coverTransform, /^matrix\(1, 0, 0, /u, where);
        near(line.y, line.coverBottom, where);
        assert.ok(line.y < lastLine, where);
        lastLine = line.y;
        const visible = blocks.filter(({ opacity }) => opacity === '1');
        for (const block of blocks) {
          assert.ok(['0', '1'].includes(block.opacity), where);
          assert.equal(block.transform, 'none', where);
        }
        for (const block of visible) assert.ok(line.y <= block.top, where);
        assert.ok(visible.length >= lastVisible, where);
        lastVisible = visible.length;
      }
      assert.ok(samples.filter(({ line }) => line).length >= 30, where);
      const cardStates = new Set(
        samples.map(({ blocks }) =>
          blocks
            .slice(1, 4)
            .map(({ opacity }) => opacity)
            .join(''),
        ),
      );
      assert.deepEqual(
        [...cardStates],
        width >= 1024 ? ['000', '111'] : ['000', '001', '011', '111'],
        where,
      );
      await context.close();
    }
  }
});

test('the Guarantee link stays keyboard-visible and navigates without JavaScript', async () => {
  const { context, page } = await openLanding({
    width: 1440,
    motion: true,
    javaScriptEnabled: false,
  });
  const headerLink = page
    .getByRole('banner')
    .getByRole('link', { name: 'Guarantee' });
  await headerLink.focus();
  await page.keyboard.press('Enter');
  await scrollSettled(page);
  assert.equal(new URL(page.url()).hash, '#guarantee');
  const targetTop = await page.locator('#guarantee').evaluate((band) => {
    const top = band.getBoundingClientRect().top;
    const header = band.ownerDocument.querySelector('body > header');
    return top - header.getBoundingClientRect().bottom;
  });
  near(targetTop, 0, 'Guarantee anchor below the fixed header');
  await page.locator('#guarantee').evaluate((band) => {
    const top = band.getBoundingClientRect().top + globalThis.scrollY;
    globalThis.scrollTo({
      top: top - globalThis.innerHeight * 0.9,
      behavior: 'instant',
    });
  });
  await scrollSettled(page);
  assert.ok(
    (await readMotion(page)).covers > 0,
    'the sweep is active before focus',
  );
  const read = page.getByRole('link', {
    name: frameCopy.bandLink,
    exact: true,
  });
  assert.equal(await read.getAttribute('href'), '/guarantee');
  await read.evaluate((link) => link.focus({ preventScroll: true }));
  assertAtRest(await readMotion(page), 'Guarantee keyboard focus');
  const css = await read.evaluate((element) => {
    const { outlineColor, outlineStyle, outlineWidth } =
      globalThis.getComputedStyle(element);
    return [outlineColor, outlineStyle, outlineWidth];
  });
  assert.deepEqual(css, [
    (await resolveTokens(page)).coralLift,
    'solid',
    '2px',
  ]);
  await Promise.all([
    page.waitForURL('**/guarantee'),
    page.keyboard.press('Enter'),
  ]);
  await context.close();
});

test('the Guarantee finishes before 20%, and the Guarantee, FAQ and footer close are at rest at the page end at every design width in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
        motion: true,
      });
      const where = `${width} ${colorScheme}`;
      await scrollToTop(page, '#guarantee', 0.22);
      assertAtRest(await readMotion(page), `22%, ${where}`);
      for (const [index, owner] of [
        '#faq h2',
        '#faq .faq__panel',
        '#faq .faq__list',
      ].entries()) {
        await scrollToTop(page, owner, 0.7);
        assert.ok(
          still((await readMotion(page)).faq[index]),
          `${owner} at 70%, ${where}`,
        );
      }
      await scrollToTop(page, '.site-footer__close', 0.7);
      assert.ok(
        (await readMotion(page)).close.every(still),
        `close at 70%, ${where}`,
      );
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

test('with reduced motion the Guarantee, FAQ and footer close are still, with all band content shown', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const { context, page } = await openLanding({ width, colorScheme });
      const where = `${width} ${colorScheme}`;
      for (const at of [0.95, 0.85, 0.7]) {
        await scrollToTop(page, '#guarantee', at);
        assertAtRest(await readMotion(page), `${where} at ${at}`);
        await assertGuaranteeVisible(page, `${where} at ${at}`);
        await scrollToTop(page, '.site-footer__close', at);
        assertAtRest(await readMotion(page), `${where} at ${at}`);
      }
      const animations = await page.evaluate(
        () =>
          globalThis.document
            .getAnimations()
            .filter((animation) =>
              animation.effect.target.closest(
                '#guarantee, #faq, .site-footer__close',
              ),
            ).length,
      );
      assert.equal(animations, 0, where);
      await context.close();
    }
  }
});

test('without scroll-driven animation support the Guarantee, FAQ and footer close are still, with all band content shown', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const { context, page } = await openLanding({
        width,
        colorScheme,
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
        await scrollToTop(page, '#guarantee', at);
        assertAtRest(await readMotion(page), `${width} at ${at}`);
        await assertGuaranteeVisible(page, `${width} ${colorScheme} at ${at}`);
        await scrollToTop(page, '.site-footer__close', at);
        assertAtRest(await readMotion(page), `${width} at ${at}`);
      }
      const animated = await page.evaluate(() =>
        globalThis.document
          .getAnimations()
          .filter((animation) =>
            animation.effect.target.closest(
              '#guarantee, #faq, .site-footer__close',
            ),
          )
          .map((animation) => animation.animationName),
      );
      assert.deepEqual(animated, [], `${width}`);
      await context.close();
    }
  }
});

test('the four closing sections pass the layout checks at every design width, in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of designWidths) {
      const { context, page } = await openLanding({ width, colorScheme });
      assertGuaranteeGeometry(
        await measureGuarantee(page),
        width,
        `geometry, ${colorScheme}, ${width}px`,
      );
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
