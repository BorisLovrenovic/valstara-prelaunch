import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  ladderPresentationConfiguration,
  landingFaq,
  launchDates,
} from '../src/server/referral/ladder-presentation.ts';

// The landing FAQ and the About page state conditional early access and the
// configured public-launch date (D-090 Q1 A, founder 2026-11-29, reconciling
// #208 of 2026-11-28 with D-089 Q4 A). No early-access date is named. The FAQ
// fills the date from the configuration; the About page is prose, so this
// checks it against the same date.
const launchQuestion = 'When does Valstara launch?';
const conditionalEarlyAccess =
  'Early access opens after the giveaway awards are resolved and we verify the handover to the store.';
const sentence = ({ publicLaunch }: ReturnType<typeof launchDates>) =>
  `${conditionalEarlyAccess} The public launch is on ${publicLaunch}.`;
// Any early-access date: "early access opens on/in/from … <year>", or a month
// named anywhere before "The public launch".
const datedEarlyAccess =
  /early access (?:opens |starts )?(?:on|in|from) [^.!?]*\d{4}/iu;
const earlyAccessPart = (text: string) =>
  text.split('The public launch')[0] ?? '';
const monthName =
  /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\b|\d{4}/u;

test('the configured launch dates are 1 September and 1 October 2027', () => {
  assert.deepEqual(launchDates(), { publicLaunch: '1 October 2027' });
});

test('the landing FAQ answer follows the configured dates', () => {
  const answer = (configuration = ladderPresentationConfiguration) =>
    landingFaq(configuration).find(
      ({ question }) => question === launchQuestion,
    )?.answer;
  assert.equal(
    answer(),
    "Early access opens after the giveaway awards are resolved and we verify the handover to the store. The public launch is on 1 October 2027. Join the waitlist and we'll email you when the store opens.",
  );
  assert.doesNotMatch(answer() ?? '', datedEarlyAccess);
  assert.doesNotMatch(earlyAccessPart(answer() ?? ''), monthName);
  const moved = {
    ...ladderPresentationConfiguration,
    ladder: {
      ...ladderPresentationConfiguration.ladder,
      publicLaunchDate: '2028-03-15',
    },
  };
  assert.ok(
    answer(moved)?.startsWith(
      `${conditionalEarlyAccess} The public launch is on 15 March 2028.`,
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
  const section = (about.split('## When we open')[1] ?? '').split('\n## ')[0];
  const expected = sentence(launchDates());
  assert.ok(section.includes(expected), `"When we open" says "${expected}"`);
  assert.doesNotMatch(section, datedEarlyAccess);
  assert.doesNotMatch(earlyAccessPart(section), monthName);
});
