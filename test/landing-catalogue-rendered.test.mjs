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
import productsShowcase from './fixtures/products-showcase.json' with { type: 'json' };
import { publishedPort, startAppServer } from './helpers/listen-port.mjs';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import { designWidths } from '../scripts/design/layout-checks.mjs';
import { entranceEnded } from './helpers/motion.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from './helpers/container-owner.mjs';

// Products follows E11.9-06. Steps retain the E11.5-11n canvas geometry
// measured from the pinned snapshot with a 1px tolerance.
const execFileAsync = promisify(execFile);
const browserContainer = `valstara-landing-catalogue-playwright-${process.pid}`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
const themes = ['light', 'dark'];
const tolerance = 1;

const canvas = JSON.parse(
  await readFile(
    new URL('./fixtures/final-ui/steps-geometry.json', import.meta.url),
    'utf8',
  ),
);
const canvasWidths = [1440, 1024, 768, 390, 320];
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
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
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

// Read the Steps geometry relative to its own heading block.
function measure(page) {
  return page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const relative = (element, from) => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return [
        rect.left - from.left,
        rect.top - from.top,
        rect.width,
        rect.height,
      ];
    };
    const css = (element, pseudo) => {
      const style = getComputedStyle(element, pseudo);
      return {
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing,
        color: style.color,
        background: style.backgroundColor,
        borderRadius: style.borderTopLeftRadius,
        padding: [
          style.paddingTop,
          style.paddingRight,
          style.paddingBottom,
          style.paddingLeft,
        ].map(Number.parseFloat),
        boxShadow: style.boxShadow,
        display: style.display,
        gap: Number.parseFloat(style.columnGap),
        gridColumns: style.gridTemplateColumns,
        borderStyle: style.borderTopStyle,
        borderWidth: style.borderTopWidth,
        borderColor: style.borderTopColor,
        scrollSnapType: style.scrollSnapType,
        scrollSnapAlign: style.scrollSnapAlign,
        scrollbarWidth: style.scrollbarWidth,
        scrollBehavior: style.scrollBehavior,
        overflowX: style.overflowX,
        objectFit: style.objectFit,
        stroke: style.stroke,
        fill: style.fill,
        strokeWidth: style.strokeWidth,
        strokeDasharray: style.strokeDasharray,
      };
    };
    const probe = (value, property = 'color') => {
      const element = document.createElement('span');
      element.style[property] = value;
      document.body.append(element);
      const resolved = getComputedStyle(element)[property];
      element.remove();
      return resolved;
    };
    const how = document.querySelector('#how');
    const howHead = how
      .querySelector('.section__heading')
      .getBoundingClientRect();
    return {
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      tokens: {
        ...Object.fromEntries(
          ['ink', 'ink-600', 'ink-300', 'paper', 'surface', 'well'].map(
            (name) => [name, probe(`var(--${name})`)],
          ),
        ),
        insetLine: probe('var(--inset-line)', 'boxShadow'),
        ringBadge: probe('var(--ring-badge)', 'boxShadow'),
        panelShadow: probe('var(--shadow-1), var(--edge)', 'boxShadow'),
      },
      how: {
        head: relative(how.querySelector('.section__heading'), howHead),
        panel: relative(how.querySelector('.landing-steps-panel'), howHead),
        panelStyle: css(how.querySelector('.landing-steps-panel')),
        list: relative(how.querySelector('ol'), howHead),
        listStyle: css(how.querySelector('ol')),
        steps: [...how.querySelectorAll('ol > li')].map((step) => {
          const tile = step.querySelector('.landing-step__tile');
          const badge = step.querySelector('.landing-step__badge');
          const title = step.querySelector('.landing-step__title');
          // A step's connector is drawn inside the step it leads into, so
          // it never overflows the step it leaves; it is read as the
          // leaving step's, as the canvas draws it.
          const next = step.nextElementSibling;
          const visible = [
            ...(next?.querySelectorAll('.landing-step__connector') ?? []),
          ].filter((svg) => getComputedStyle(svg).display !== 'none');
          const connector = visible[0];
          const line = connector?.querySelector('.landing-step__line');
          const head = connector?.querySelector('.landing-step__head polygon');
          return {
            box: relative(step, howHead),
            style: css(step),
            tile: relative(tile, howHead),
            tileStyle: css(tile),
            tileHidden: tile.getAttribute('aria-hidden'),
            icon: relative(tile.querySelector('svg'), howHead),
            badge: relative(badge, howHead),
            badgeStyle: css(badge),
            badgeText: badge.textContent.trim(),
            title: relative(title, howHead),
            titleText: title.textContent.trim(),
            titleStyle: css(title),
            connectors: visible.length,
            connector: connector && {
              kind: connector.classList.contains(
                'landing-step__connector--across',
              )
                ? 'across'
                : 'down',
              dashed: connector.classList.contains(
                'landing-step__connector--dashed',
              ),
              box: relative(connector, howHead),
              hidden: connector.getAttribute('aria-hidden'),
              line: css(line),
              head: head && {
                box: relative(head, howHead),
                fill: getComputedStyle(head).fill,
              },
            },
          };
        }),
      },
    };
  });
}

function nearBox(actual, expected, label) {
  assert.ok(actual && expected, `${label}: ${actual} against ${expected}`);
  for (const [index, side] of ['x', 'y', 'width', 'height'].entries())
    near(actual[index], expected[index], `${label} ${side}`);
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

test('keyboard traversal reaches the footer and finds no stops in Products or Steps', async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await openLanding({ width });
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
        };
      });
      if (stop === null) break;
      stops.push(stop);
      if (stop.inFooter) break;
    }
    assert.ok(stops.at(-1)?.inFooter, `${width}px reaches the footer`);
    assert.ok(
      stops.every(({ inProducts, inSteps }) => !inProducts && !inSteps),
      `${width}px section focus order`,
    );
    await context.close();
  }
});

test('step geometry matches the canvas at 1440, 1024, 768, 390 and 320, in both themes, at rest', async () => {
  assert.deepEqual(
    Object.keys(canvas.widths)
      .map(Number)
      .sort((a, b) => b - a),
    canvasWidths,
  );
  for (const width of canvasWidths) {
    const frame = canvas.widths[width];
    for (const colorScheme of themes) {
      const { context, page } = await openLanding({ width, colorScheme });
      const result = await measure(page);
      const label = `${width} ${colorScheme}`;
      assert.equal(result.scrollWidth, result.viewport, `${label} overflow`);
      // "How it works": the panel, the list, each step's tile, badge and
      // title, and its connector. The canvas draws a connector as a 2px CSS
      // line with a 7 × 12 arrowhead whose tip is 2px past its end; the build
      // draws it in SVG, so across it boxes the line and the arrowhead (5px
      // above the line, 12px tall, to the tip), and down it is the line.
      const how = result.how;
      nearBox(how.head, frame.how.head, `${label} how heading block`);
      nearBox(how.panel, frame.how.panel, `${label} panel`);
      nearBox(how.list, frame.how.list, `${label} steps`);
      for (const [index, step] of how.steps.entries()) {
        const drawn = frame.how.steps[index];
        const where = `${label} step ${index + 1}`;
        nearBox(step.box, drawn.box, `${where} box`);
        nearBox(step.tile, drawn.tile, `${where} tile`);
        nearBox(step.badge, drawn.badge, `${where} badge`);
        nearBox(step.title, drawn.title, `${where} title`);
        if (drawn.connector === null) {
          assert.equal(step.connectors, 0, `${where} has no connector`);
          continue;
        }
        assert.equal(step.connectors, 1, `${where} one connector`);
        const [x, y, w, h] = drawn.connector;
        if (width >= 768) {
          assert.equal(step.connector.kind, 'across', where);
          nearBox(step.connector.box, [x, y - 5, w + 2, 12], `${where} line`);
          nearBox(
            step.connector.head.box,
            [x + w - 5, y - 5, 7, 12],
            `${where} arrowhead`,
          );
        } else {
          assert.equal(step.connector.kind, 'down', where);
          assert.equal(step.connector.head, null, `${where} no arrowhead`);
          nearBox(step.connector.box, [x, y, w, h], `${where} line`);
        }
      }
      await context.close();
    }
  }
});

test('the step styles match the canvas, in both themes', async () => {
  for (const width of [1440, 1024, 768, 390]) {
    for (const colorScheme of themes) {
      const { context, page } = await openLanding({ width, colorScheme });
      const { how, tokens } = await measure(page);
      const label = `${width} ${colorScheme}`;
      const small = width < 768;
      // The steps panel, the well tile and the optional step.
      assert.equal(how.panelStyle.background, tokens.surface, label);
      assert.equal(how.panelStyle.boxShadow, tokens.panelShadow, label);
      assert.equal(how.panelStyle.borderRadius, '12px', label);
      for (const [index, step] of how.steps.entries()) {
        const where = `${label} step ${index + 1}`;
        const optional = index === 2;
        assert.equal(step.titleText, landingCopy.how.steps[index], where);
        assert.equal(step.tileHidden, 'true', where);
        assert.equal(step.tileStyle.borderRadius, '12px', where);
        near(step.icon[2], 24, `${where} icon`);
        assert.equal(step.badgeText, String(index + 1), where);
        assert.equal(step.badgeStyle.fontSize, '13px', where);
        assert.equal(step.badgeStyle.color, tokens.paper, where);
        assert.equal(step.badgeStyle.boxShadow, tokens.ringBadge, where);
        assert.equal(step.titleStyle.fontWeight, '600', where);
        assert.equal(step.titleStyle.fontSize, small ? '16px' : '20px', where);
        assert.equal(
          step.titleStyle.lineHeight,
          small ? '24px' : '28px',
          where,
        );
        assert.equal(
          step.titleStyle.letterSpacing,
          small ? 'normal' : '-0.2px',
          where,
        );
        if (optional) {
          assert.equal(step.tileStyle.background, 'rgba(0, 0, 0, 0)', where);
          assert.equal(step.tileStyle.borderStyle, 'dashed', where);
          assert.equal(step.tileStyle.borderColor, tokens['ink-300'], where);
          assert.equal(step.tileStyle.boxShadow, 'none', where);
          assert.equal(step.tileStyle.color, tokens['ink-600'], where);
          assert.equal(step.badgeStyle.background, tokens['ink-600'], where);
          assert.equal(step.titleStyle.color, tokens['ink-600'], where);
        } else {
          assert.equal(step.tileStyle.background, tokens.well, where);
          assert.equal(step.tileStyle.boxShadow, tokens.insetLine, where);
          assert.equal(step.tileStyle.color, tokens.ink, where);
          assert.equal(step.badgeStyle.background, tokens.ink, where);
          assert.equal(step.titleStyle.color, tokens.ink, where);
          const { connector } = step;
          assert.equal(connector.hidden, 'true', where);
          assert.equal(connector.dashed, index === 1, where);
          assert.equal(connector.line.stroke, tokens['ink-300'], where);
          assert.equal(connector.line.strokeWidth, '2px', where);
          assert.equal(
            connector.line.strokeDasharray,
            index === 1 ? '6px, 6px' : 'none',
            where,
          );
          if (connector.head)
            assert.equal(connector.head.fill, tokens['ink-300'], where);
        }
      }
      await context.close();
    }
  }
});

// The rest state of Products and the reveal state of the Steps.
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
        name: style.animationName,
        timeline: style.animationTimeline,
        progress: animation?.effect.getComputedTiming().progress ?? null,
        top: element.getBoundingClientRect().top,
      };
    };
    const drawn = (svg) => {
      const draw = svg.querySelector('.landing-step__draw');
      return {
        visible: getComputedStyle(svg).display !== 'none',
        offset: Number.parseFloat(getComputedStyle(draw).strokeDashoffset),
        name: getComputedStyle(draw).animationName,
        timeline: getComputedStyle(draw).animationTimeline,
      };
    };
    return {
      products: [
        ...document.querySelectorAll('#products :is(h2, article, li)'),
      ].map(state),
      steps: [...document.querySelectorAll('#how ol > li')].map((step) => ({
        ...state(step),
        index: step.style.getPropertyValue('--reveal-index').trim(),
        // The connector leaving this step, drawn inside the next one.
        connectors: [
          ...(step.nextElementSibling?.querySelectorAll(
            '.landing-step__connector',
          ) ?? []),
        ].map(drawn),
      })),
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

// What the screen shows of each connector, read from a screenshot rather than
// from the mask's own stroke (which animates whether or not anything is
// drawn through it). For the connector leaving steps 1 and 2: whether its
// line and its arrowhead are painted through the <mask> holding its
// animated .landing-step__draw; then, sampled pixel by pixel from its start
// to its end, the share of points showing its stroke (`painted`), how far
// along the last one is (`reach`, 0 to 1), whether its first 3px show it
// (`start`), and, across, whether its arrowhead does, sampled off the line
// so the line cannot stand in for it (`head`).
async function paintedConnectors(page) {
  const connectors = await page.evaluate(() => {
    const { document, getComputedStyle } = globalThis;
    const maskOf = (element, svg) => {
      for (
        let node = element;
        node !== svg.parentNode;
        node = node.parentNode
      ) {
        const id = /url\("?#([^")]+)"?\)/u.exec(
          getComputedStyle(node).maskImage,
        )?.[1];
        if (id) return document.getElementById(id);
      }
      return null;
    };
    const panel = document.querySelector('.landing-steps-panel');
    return [...document.querySelectorAll('#how ol > li')]
      .slice(1)
      .map((step) => {
        const svg = [...step.querySelectorAll('.landing-step__connector')].find(
          (each) => getComputedStyle(each).display !== 'none',
        );
        const draw = svg.querySelector('.landing-step__draw');
        const mask = svg.querySelector('mask');
        const line = svg.querySelector('.landing-step__line');
        const head = svg.querySelector('.landing-step__head polygon');
        const drawsThrough = (element) =>
          element !== null &&
          maskOf(element, svg) === mask &&
          mask.contains(draw);
        const box = svg.getBoundingClientRect();
        return {
          across: svg.classList.contains('landing-step__connector--across'),
          masked: {
            line: drawsThrough(line),
            head: head === null ? null : drawsThrough(head),
          },
          box: {
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          },
          stroke: getComputedStyle(line).stroke,
          dashes: getComputedStyle(line).strokeDasharray,
          background: getComputedStyle(panel).backgroundColor,
        };
      });
  });
  // The small-width signup dock is fixed over the bottom of the viewport; it
  // is hidden from the capture so it cannot cover, or stand in for, a line.
  const shot = await page.screenshot({
    scale: 'css',
    style: '.signup-dock { visibility: hidden !important; }',
  });
  const { data, info } = await sharp(shot)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgb = (value) => value.match(/\d+/gu).slice(0, 3).map(Number);
  return connectors.map((connector) => {
    const background = rgb(connector.background);
    const stroke = rgb(connector.stroke);
    const full = stroke.reduce(
      (sum, channel, index) => sum + Math.abs(channel - background[index]),
      0,
    );
    // A point shows the stroke when a pixel at one of the given offsets
    // from it is at least half-way from the panel's colour to the stroke's.
    const shows = (x, y, offsets) =>
      offsets.some(([dx, dy]) => {
        const px = Math.floor(x) + dx;
        const py = Math.floor(y) + dy;
        if (px < 0 || py < 0 || px >= info.width || py >= info.height)
          return false;
        const at = (py * info.width + px) * info.channels;
        const distance = background.reduce(
          (sum, channel, index) => sum + Math.abs(data[at + index] - channel),
          0,
        );
        return distance >= full / 2;
      });
    const { left, top, width, height } = connector.box;
    const length = connector.across ? width : height;
    // Along the line, each pixel is read with its neighbours across it only,
    // so nothing beyond either end (the next tile's border) can count.
    const across = [-1, 0, 1].map((spread) =>
      connector.across ? [0, spread] : [spread, 0],
    );
    const point = (along) =>
      connector.across
        ? [left + along, top + height / 2]
        : [left + width / 2, top + along];
    const samples = [];
    for (let along = 0.5; along < length; along += 1)
      samples.push(shows(...point(along), across) ? along : null);
    const shown = samples.filter((along) => along !== null);
    // The arrowhead, 7 × 12 with its tip at the line's end: two points 5.5px
    // back from the tip, 4px above and below the line.
    const near = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
    const head = connector.across
      ? shows(left + width - 5.5, top + height / 2 - 4, near) &&
        shows(left + width - 5.5, top + height / 2 + 4, near)
      : null;
    return {
      across: connector.across,
      masked: connector.masked,
      length,
      // One dash and its gap, in px; 0 for a solid line.
      period: (connector.dashes.match(/[\d.]+/gu) ?? [])
        .map(Number)
        .reduce((sum, value) => sum + value, 0),
      painted: shown.length / samples.length,
      reach: shown.length === 0 ? 0 : (Math.max(...shown) + 0.5) / length,
      start: samples.slice(0, 3).every((along) => along !== null),
      head,
    };
  });
}

// A whole connector on screen: painted from its start to its end and, across,
// its arrowhead; the solid one along its full length, the dashed one in
// dashes (about half its points).
function assertWhole(shown, dashed, label) {
  assert.deepEqual(
    shown.masked,
    { line: true, head: shown.across ? true : null },
    `${label} is drawn through its mask`,
  );
  assert.ok(shown.start, `${label} is drawn from its start`);
  assert.ok(
    shown.reach >= 0.98,
    `${label} is drawn to its end: ${shown.reach}`,
  );
  if (shown.across) assert.equal(shown.head, true, `${label} arrowhead drawn`);
  if (dashed)
    assert.ok(
      shown.painted > 0.4 && shown.painted < 0.8,
      `${label} is dashed: ${shown.painted}`,
    );
  else assert.ok(shown.painted >= 0.98, `${label} is whole: ${shown.painted}`);
}

test('"How it works" reveals its steps in order and draws each connector after its step, dash by dash, downward at small widths, at rest by 70%', async () => {
  for (const width of [1440, 768, 390]) {
    const { context, page } = await openLanding({ width, motion: true });
    const across = width >= 768;
    let motion = await readMotion(page);
    assert.deepEqual(
      motion.steps.map((step) => [step.index, step.name]),
      [
        ['0', 'motion-reveal'],
        ['1', 'motion-reveal'],
        ['2', 'motion-reveal'],
      ],
    );
    for (const [index, step] of motion.steps.slice(0, 2).entries()) {
      const visible = step.connectors.filter((connector) => connector.visible);
      assert.equal(visible.length, 1, `${width} one connector shows`);
      assert.equal(visible[0].name, 'landing-connector-draw');
      // From 48rem, the view timeline of the step it leaves; below, where
      // the steps stack, that of the step it sits in and leads into
      // (founder decision 2026-11-08).
      assert.equal(
        visible[0].timeline,
        `--landing-step-${index + (across ? 1 : 2)}`,
        `${width} same timeline`,
      );
    }
    assert.equal(motion.steps[2].connectors.length, 0, 'step 3 leads nowhere');
    // The line, and across its arrowhead, are painted only through the
    // connector's own mask, the one holding its animated stroke.
    for (const [index, connector] of (await paintedConnectors(page)).entries())
      assert.deepEqual(
        [connector.across, connector.masked],
        [across, { line: true, head: across ? true : null }],
        `${width} connector ${index + 1} is drawn through its mask`,
      );
    // While the steps are still revealing, no connector has started.
    await scrollToTop(page, '#how ol > li', 0.98);
    motion = await readMotion(page);
    assert.ok(motion.steps[0].opacity < 1, `${width} step 1 is revealing`);
    if (across)
      assert.ok(
        motion.steps[0].opacity >= motion.steps[1].opacity &&
          motion.steps[1].opacity >= motion.steps[2].opacity,
        `${width} the steps reveal in order`,
      );
    for (const step of motion.steps.slice(0, 2)) {
      const connector = step.connectors.find((each) => each.visible);
      if (step.opacity < 1)
        assert.equal(connector.offset, 1, `${width} drawn only after its step`);
    }
    // Scrolling the step it leads into up the viewport: while either step
    // it joins is still revealing, nothing is drawn; once both are at rest,
    // the screen shows it partway, from its start and not yet at its end or
    // its arrowhead, as far as its mask's stroke has reached. The dashed
    // 2 → 3 connector shows only the dashes that stroke has reached.
    for (const index of [0, 1]) {
      const label = `${width} connector ${index + 1}`;
      const dashed = index === 1;
      let partway = null;
      // In 2px scroll steps, so a 28px connector is caught partway.
      const scrollStep = 2 / motion.viewport;
      for (let at = 0.98; at >= 0.58 && partway === null; at -= scrollStep) {
        await scrollToTop(page, `#how ol > li:nth-child(${index + 2})`, at);
        motion = await readMotion(page);
        const joined = [motion.steps[index], motion.steps[index + 1]];
        const { offset } = motion.steps[index].connectors.find(
          (each) => each.visible,
        );
        if (!joined.every(atRestState)) {
          assert.equal(offset, 1, `${label} waits for both its steps`);
          continue;
        }
        if (offset < 0.25 || offset > 0.75) continue;
        const shown = (await paintedConnectors(page))[index];
        const drawn = 1 - offset;
        assert.equal(shown.period > 0, dashed, `${label} dashed`);
        // The dashed one is read once its stroke has passed a whole gap.
        if (dashed && drawn * shown.length < shown.period + 2) continue;
        partway = offset;
        assert.ok(shown.start, `${label} is drawn from its start`);
        assert.ok(
          shown.reach <= drawn + 2.5 / shown.length &&
            shown.reach >= drawn - (shown.period + 2.5) / shown.length,
          `${label} is shown as far as its mask: ${shown.reach} for ${drawn}`,
        );
        if (across)
          assert.equal(shown.head, false, `${label} arrowhead not yet drawn`);
        if (dashed)
          assert.ok(
            shown.painted <= shown.reach * 0.85,
            `${label} draws dash by dash: ${shown.painted} of ${shown.reach}`,
          );
      }
      assert.ok(partway !== null, `${label} draws after its step`);
    }
    if (!across) {
      // Downward: the visible part is the top of the line.
      const shown = await page.evaluate(() => {
        const svg = [
          ...globalThis.document.querySelectorAll(
            '#how ol > li:nth-child(3) .landing-step__connector',
          ),
        ].find((each) => globalThis.getComputedStyle(each).display !== 'none');
        const draw = svg.querySelector('.landing-step__draw');
        return [draw.getAttribute('y1'), draw.getAttribute('y2')];
      });
      assert.deepEqual(shown, ['0', '100%'], `${width} draws downward`);
    }
    // At rest by 70%: every step, and every connector, each read with its
    // own top at 70% of the viewport height; the screen shows the whole
    // connector and its arrowhead.
    for (const index of [1, 2, 3]) {
      await scrollToTop(page, `#how ol > li:nth-child(${index})`, 0.7);
      motion = await readMotion(page);
      const step = motion.steps[index - 1];
      assert.ok(atRestState(step), `${width} step ${index} at rest at 70%`);
    }
    for (const index of [0, 1]) {
      await scrollToTop(
        page,
        `#how ol > li:nth-child(${index + 2}) .landing-step__connector--${across ? 'across' : 'down'}`,
        0.7,
      );
      motion = await readMotion(page);
      const connector = motion.steps[index].connectors.find(
        (each) => each.visible,
      );
      assert.equal(
        connector.offset,
        0,
        `${width} connector ${index + 1} drawn at 70%: ${connector.offset}`,
      );
      assertWhole(
        (await paintedConnectors(page))[index],
        index === 1,
        `${width} connector ${index + 1} at 70%`,
      );
    }
    await context.close();
  }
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
      for (const step of motion.steps)
        for (const connector of step.connectors)
          assert.equal(connector.offset, 0, `${width} drawn`);
    }
    // And the screen shows each one whole.
    await scrollToTop(page, '#how ol', 0.2);
    for (const [index, shown] of (await paintedConnectors(page)).entries())
      assertWhole(shown, index === 1, `${width} connector ${index + 1}`);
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
      for (const step of motion.steps)
        for (const connector of step.connectors)
          assert.equal(connector.offset, 0, `${width} drawn`);
    }
    // And the screen shows each one whole.
    await scrollToTop(page, '#how ol', 0.2);
    for (const [index, shown] of (await paintedConnectors(page)).entries())
      assertWhole(shown, index === 1, `${width} connector ${index + 1}`);
    await context.close();
  }
});

test('Products and "How it works" pass WCAG axe in both themes', async () => {
  for (const colorScheme of themes) {
    for (const width of [1440, 390]) {
      const { context, page } = await openLanding({ width, colorScheme });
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
