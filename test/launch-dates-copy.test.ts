import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  ladderPresentationConfiguration,
  landingFaq,
  launchDates,
} from '../src/server/referral/ladder-presentation.ts';

// The landing FAQ and the About page name the launch dates (founder,
// 2026-11-28): early access on the first day of the configured month, and the
// configured public-launch date. The FAQ fills them from the configuration;
// the About page is prose, so this checks it against the same dates.
const launchQuestion = 'When does Valstara launch?';
const sentence = ({
  earlyAccess,
  publicLaunch,
}: ReturnType<typeof launchDates>) =>
  `Early access opens on ${earlyAccess}, and the public launch is on ${publicLaunch}.`;

test('the configured launch dates are 1 September and 1 October 2027', () => {
  assert.deepEqual(launchDates(), {
    earlyAccess: '1 September 2027',
    publicLaunch: '1 October 2027',
  });
});

test('the landing FAQ answer follows the configured dates', () => {
  const answer = (configuration = ladderPresentationConfiguration) =>
    landingFaq(configuration).find(
      ({ question }) => question === launchQuestion,
    )?.answer;
  assert.equal(
    answer(),
    "Early access opens on 1 September 2027, and the public launch is on 1 October 2027. Join the waitlist and we'll email you when the store opens.",
  );
  const moved = {
    ...ladderPresentationConfiguration,
    earlyAccessMonth: '2028-02',
    ladder: {
      ...ladderPresentationConfiguration.ladder,
      publicLaunchDate: '2028-03-15',
    },
  };
  assert.ok(
    answer(moved)?.startsWith(
      'Early access opens on 1 February 2028, and the public launch is on 15 March 2028.',
    ),
  );
});

test('the other FAQ answers are unchanged by the dates', () => {
  const questions = landingFaq().map(({ question }) => question);
  assert.deepEqual(questions, [
    'What happens when I sign up?',
    'What do you do with my email?',
    launchQuestion,
    'Can I leave the waitlist?',
  ]);
});

test('an invalid public-launch date is refused', () => {
  assert.throws(
    () =>
      launchDates({
        ...ladderPresentationConfiguration,
        ladder: {
          ...ladderPresentationConfiguration.ladder,
          publicLaunchDate: '2027-02-30',
        },
      }),
    /valid YYYY-MM-DD/u,
  );
});

test('the About page states the configured launch dates', async () => {
  const about = await readFile(
    new URL('../src/content/about.md', import.meta.url),
    'utf8',
  );
  const section = about.split('## When we open')[1] ?? '';
  const expected = sentence(launchDates());
  assert.ok(section.includes(expected), `"When we open" says "${expected}"`);
});
