import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { landingCopy } from '../src/copy/landing.ts';
import {
  couponLadder,
  waveOneEarlyAccessMonth,
} from '../src/server/referral/config.ts';
import { earlyAccessMonthLabel } from '../src/server/referral/ladder-presentation.ts';

// The landing FAQ and the About page name the launch dates in words (founder,
// 2026-11-28). The dates are configuration: early access opens on the first
// day of the configured month, and the public launch is the configured date.
// Changing either setting without changing the copy fails here.
const earlyAccess = `1 ${earlyAccessMonthLabel(waveOneEarlyAccessMonth)}`;
const publicLaunch = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}).format(new Date(`${couponLadder.publicLaunchDate}T00:00:00Z`));
const sentence = `Early access opens on ${earlyAccess}, and the public launch is on ${publicLaunch}.`;

test('the configured launch dates read as the copy states them', () => {
  assert.equal(earlyAccess, '1 September 2027');
  assert.equal(publicLaunch, '1 October 2027');
});

test('the landing FAQ states the configured launch dates', () => {
  const item = landingCopy.faq.items.find(
    ({ question }) => question === 'When does Valstara launch?',
  );
  assert.ok(item, 'The FAQ has its launch question.');
  assert.ok(
    item.answer.startsWith(sentence),
    `The FAQ answer opens with "${sentence}"`,
  );
});

test('the About page states the configured launch dates', async () => {
  const about = await readFile(
    new URL('../src/content/about.md', import.meta.url),
    'utf8',
  );
  const section = about.split('## When we open')[1] ?? '';
  assert.ok(section.includes(sentence), `"When we open" says "${sentence}"`);
});
