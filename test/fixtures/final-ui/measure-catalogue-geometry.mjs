// Measure the Steps section in the pinned E11.5-11n canvas. Products now
// have a separate live geometry contract in landing-catalogue-rendered.test.mjs.
// Run with node to regenerate steps-geometry.json. Boxes are [x, y, width,
// height] in CSS px, relative to the Steps heading block.
import { execFile, spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { chromium } from 'playwright';
import { format, resolveConfig } from 'prettier';

import { publishedPort } from '../../helpers/listen-port.mjs';
import {
  containerOwnerArguments,
  removeOrphanedContainers,
} from '../../helpers/container-owner.mjs';

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL('../../..', import.meta.url));
const project = `${root}docs/design/final-ui/project`;
const playwrightImage =
  'mcr.microsoft.com/playwright:v1.62.1-noble@sha256:dcc5531e97840b9b5e794f2814476b21571c5124a3fca2267d73041f56e7580e';
export const canvasWidths = [1440, 1024, 768, 390, 320];

function canvasMarkup(dark) {
  const step = (index, title, connector, optional) =>
    `<li class="step${optional ? ' step--optional' : ''}"><span class="step__tile"><span class="badge-step">${index}</span><svg class="icon"></svg></span>${connector}<p class="step__title">${title}</p></li>`;
  const how = [
    step(1, 'Join with your email', '<span class="step__connector"></span>'),
    step(
      2,
      'Confirm the link we send',
      '<span class="step__connector step__connector--dashed"></span>',
    ),
    step(3, 'Share your link, if you like', '', true),
  ].join('');
  return `<!doctype html><html><head><style>
@font-face { font-family: 'Instrument Sans'; font-weight: 400 700; src: url('/fonts/instrument-sans-latin-wght-normal.woff2') format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 100 800; src: url('/fonts/jetbrains-mono-latin-wght-normal.woff2') format('woff2'); }
body { margin: 0; }
</style><link rel="stylesheet" href="/valstara.css"></head><body><div class="page${dark ? ' dark' : ''}"><main>
<section class="section" id="how"><div class="wrap"><div class="section-head"><h2 class="t-h2">How it works</h2></div><div class="steps-panel"><ol class="steps">${how}</ol></div></div></section>
</main></div></body></html>`;
}

function measureCanvas() {
  const { document } = globalThis;
  const origin = (head) => head.getBoundingClientRect();
  const relative = (element, from) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return [
      rect.left - from.left,
      rect.top - from.top,
      rect.width,
      rect.height,
    ].map((value) => Math.round(value * 100) / 100);
  };
  const howHead = origin(document.querySelector('#how .section-head'));
  return {
    how: {
      head: relative(document.querySelector('#how .section-head'), howHead),
      panel: relative(document.querySelector('.steps-panel'), howHead),
      list: relative(document.querySelector('.steps'), howHead),
      steps: [...document.querySelectorAll('.step')].map((step) => ({
        box: relative(step, howHead),
        tile: relative(step.querySelector('.step__tile'), howHead),
        badge: relative(step.querySelector('.badge-step'), howHead),
        title: relative(step.querySelector('.step__title'), howHead),
        connector: relative(step.querySelector('.step__connector'), howHead),
      })),
    },
  };
}

async function main() {
  const container = `valstara-canvas-geometry-${process.pid}`;
  await removeOrphanedContainers();
  const server = spawn(
    'docker',
    [
      'run',
      ...containerOwnerArguments(),
      '--rm',
      '--name',
      container,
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
  server.stdout.on('data', (chunk) => (output += chunk));
  server.stderr.on('data', (chunk) => (output += chunk));
  const result = {
    source:
      'docs/design/final-ui/project/Main.dc.html (pin 1793367843-fe69) on valstara.css, measured by test/fixtures/final-ui/measure-catalogue-geometry.mjs',
    widths: {},
  };
  // The container is removed however the run ends, and the browser is only
  // reached once the published port accepts connections.
  let browser;
  try {
    while (!output.includes('Listening on')) {
      if (server.exitCode !== null) throw new Error(output);
      await new Promise((resolve) => globalThis.setTimeout(resolve, 250));
    }
    browser = await chromium.connect(
      `ws://127.0.0.1:${await publishedPort(container, 3000)}/`,
    );
    for (const width of canvasWidths) {
      const themes = {};
      for (const dark of [false, true]) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
        });
        const html = canvasMarkup(dark);
        await page.route('http://canvas.invalid/**', async (route) => {
          const path = new URL(route.request().url()).pathname;
          if (path === '/')
            return route.fulfill({ body: html, contentType: 'text/html' });
          const file = path.startsWith('/fonts/')
            ? `${root}public${path}`
            : `${project}${path}`;
          const type = path.endsWith('.css')
            ? 'text/css'
            : path.endsWith('.svg')
              ? 'image/svg+xml'
              : path.endsWith('.woff2')
                ? 'font/woff2'
                : 'image/webp';
          return route.fulfill({
            body: await readFile(file),
            contentType: type,
          });
        });
        await page.goto('http://canvas.invalid/');
        await page.evaluate(() => globalThis.document.fonts.ready);
        themes[dark ? 'dark' : 'light'] = await page.evaluate(measureCanvas);
        await page.close();
      }
      if (JSON.stringify(themes.light) !== JSON.stringify(themes.dark))
        throw new Error(
          `The canvas's ${width} geometry differs between themes`,
        );
      result.widths[width] = themes.light;
    }
  } finally {
    await browser?.close();
    await execFileAsync('docker', ['rm', '--force', container]).catch(() => {});
  }
  // Written in the repository's format, so a re-measure of the same pin
  // leaves the committed fixture byte-identical.
  const target = `${root}test/fixtures/final-ui/steps-geometry.json`;
  await writeFile(
    target,
    await format(JSON.stringify(result), {
      ...(await resolveConfig(target)),
      filepath: target,
    }),
  );
}

// The test runner discovers every .mjs under test/, this file included, and
// starts it with NODE_TEST_CONTEXT set. It is a measuring tool, not a test:
// under the runner it does nothing, so a test run never starts its browser
// container or rewrites the fixture.
if (process.env.NODE_TEST_CONTEXT === undefined) await main();
