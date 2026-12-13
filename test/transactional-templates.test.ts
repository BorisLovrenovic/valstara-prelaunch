import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import type { QueuedEmailRow } from '../src/server/db/email.ts';
import { emailCopy } from '../src/copy/email.ts';
import { memberStatusCopy } from '../src/copy/member-status.ts';
import { ladderPresentationConfiguration } from '../src/server/referral/ladder-presentation.ts';
import { presentReferralStatus } from '../src/server/referral/status-presentation.ts';
import { presentPartnerWelcomePerk } from '../src/server/referral/partner-welcome-presentation.ts';
import type { ReferralStatus } from '../src/server/referral/status.ts';
import { prepareDispatchMessage } from '../src/server/email/service.ts';
import {
  createTransactionalRenderers,
  type TransactionalTemplateData,
} from '../src/server/email/transactional-templates.ts';

const baseUrl = 'https://valstara.test';
const rulesVersion = 'VAL-GW-LAUNCH-20260925-r1';
const awardId = '11111111-1111-4111-8111-111111111111';
const deadline = new Date('2027-04-15T09:00:00.000Z');
const drawDate = '1 April 2027';
const referralStatus: ReferralStatus = {
  accessWindow: 'wave-1',
  confirmedReferrals: 4,
  giveawayEntries: 6,
  ownRank: 4,
  referralLink: 'https://valstara.com/?ref=ABCDEF234567',
  subscriberStatus: 'verified',
  verificationOrderWindow: 'wave-2',
};

function data(
  overrides: Partial<TransactionalTemplateData> = {},
): TransactionalTemplateData {
  return {
    referralStatus: async () => referralStatus,
    memberReferral: async () => false,
    entriesUnderRules: async () => 6,
    drawDate: async () => drawDate,
    winnerDetails: async () => ({ deadline, rulesVersion }),
    ...overrides,
  };
}

const renderers = createTransactionalRenderers({
  baseUrl,
  sendingDomain: 'send.valstara.com',
  data: data(),
});

test('a retained friend entitlement presents the perks without the erased partner code', () => {
  assert.equal(presentPartnerWelcomePerk(undefined), null);
  assert.deepEqual(presentPartnerWelcomePerk({ code: null, discount: 20 }), {
    lead: 'Your partner referral gives you early access and 20% off your first order. Early access opens on 12 September 2027.',
    code: null,
    benefits: '',
  });
});

const cases = [
  {
    template: 'verification_test',
    payload: { token_id: 'verify-id' },
    verified: false,
  },
  {
    template: 'verification_reminder',
    payload: { token_id: 'verify-id' },
    verified: false,
  },
  {
    template: 'welcome',
    payload: { status_token_id: 'status-id' },
    verified: true,
  },
  {
    template: 'status_link',
    payload: { token_id: 'status-id' },
    verified: true,
  },
  {
    template: 'giveaway_winner',
    payload: { token_id: 'status-id', award_id: awardId },
    verified: true,
    // Founder decision 2026-12-12: the award page is the one destination.
    statusLink: false,
  },
] as const;

function queuedRow(
  template: string,
  payload: Record<string, unknown>,
): QueuedEmailRow {
  return {
    id: 'send-id',
    subscriber_id: 'subscriber-id',
    template,
    provider: 'resend',
    business_key: `fixture:${template}`,
    payload,
    unsubscribe_token_id: 'unsubscribe-id',
    attempts: 0,
  };
}

const token = async (id: string): Promise<string> => {
  const tokens: Record<string, string> = {
    'verify-id': 'verify-signature',
    'status-id': 'status-signature',
    'unsubscribe-id': 'unsubscribe-signature',
  };
  const value = tokens[id];
  if (value === undefined) throw new Error('Fixture token missing.');
  return value;
};

function renderWelcome(
  overrides: Partial<TransactionalTemplateData>,
  payload: Record<string, unknown> = { status_token_id: 'status-id' },
) {
  return createTransactionalRenderers({
    baseUrl,
    sendingDomain: 'send.valstara.com',
    data: data(overrides),
  })
    .get('welcome')!
    .render({
      email: 'reader@example.test',
      payload,
      token,
      unsubscribePageUrl: `${baseUrl}/unsubscribe?t=unsubscribe-signature`,
    });
}

// Founder decision 2026-12-12 deleted the milestone email: six remain.
test('E8-03 registers six real transactional renderers with HTML and plain text', () => {
  assert.deepEqual(
    [...renderers.keys()],
    cases.map(({ template }) => template),
  );
  assert.ok(
    [...renderers.values()].every(
      (renderer) => renderer.kind === 'transactional',
    ),
  );
});

test('E8-03 required links and plain-text parity hold for each template', async () => {
  const view = presentReferralStatus(referralStatus);
  // Founder decision 2026-12-12: each message opens with its heading (the
  // HTML's h1, the plain text's first line), then its paragraphs.
  const expected: Record<
    string,
    { readonly heading: string; readonly paragraphs: readonly string[] }
  > = {
    verification_test: {
      heading: emailCopy.verify.firstLine,
      paragraphs: [emailCopy.verify.body, emailCopy.verify.ignore],
    },
    verification_reminder: {
      heading: emailCopy.reminder.firstLine,
      paragraphs: [emailCopy.reminder.body, emailCopy.reminder.ignore],
    },
    welcome: {
      heading: emailCopy.welcome.firstLine,
      paragraphs: [
        emailCopy.welcome.body,
        `${view.earlyAccess.line} ${view.earlyAccess.timing}`,
        emailCopy.welcome.referral(
          ladderPresentationConfiguration.ladder.maximumPercent,
        ),
        emailCopy.welcome.status,
      ],
    },
    status_link: {
      heading: emailCopy.statusLink.firstLine,
      paragraphs: [emailCopy.statusLink.body, emailCopy.statusLink.ignore],
    },
    giveaway_winner: {
      heading: emailCopy.winner.firstLine,
      paragraphs: [emailCopy.winner.body, emailCopy.winner.deadline(deadline)],
    },
  };
  for (const testCase of cases) {
    const { template, payload, verified } = testCase;
    const statusLink =
      'statusLink' in testCase ? testCase.statusLink : verified;
    const renderer = renderers.get(template);
    assert.ok(renderer, template);
    const { message, headers } = await prepareDispatchMessage({
      row: queuedRow(template, payload),
      recipient: 'reader@example.test',
      renderer,
      baseUrl,
      token,
    });
    assert.equal(message.to, 'reader@example.test');
    assert.match(message.from, /^Valstara <hello@send\.valstara\.com>$/u);
    assert.ok(message.subject.length > 8);
    assert.ok(message.html);
    const { heading, paragraphs } = expected[template] ?? {};
    assert.ok(heading !== undefined && paragraphs !== undefined, template);
    assert.equal(message.text.split('\n\n')[0], heading, template);
    assert.ok(
      message.html.includes(`>${heading.replaceAll("'", '&#39;')}</h1>`),
      `${template} HTML heading`,
    );
    assert.deepEqual(
      message.text.split('\n\n').filter((line) => paragraphs.includes(line)),
      paragraphs,
      `${template} plain-text prose`,
    );
    assert.deepEqual(
      [...message.html.matchAll(/<p>([^<]*)<\/p>/gu)].map((match) =>
        match[1].replaceAll('&#39;', "'"),
      ),
      paragraphs,
      `${template} HTML prose`,
    );
    const pageUrl = new URL('/unsubscribe', baseUrl);
    pageUrl.searchParams.set('t', 'unsubscribe-signature');
    assert.ok(message.text.includes(pageUrl.toString()), template);
    assert.ok(message.html.includes(`href="${pageUrl.toString()}"`), template);
    const headerValue = headers['List-Unsubscribe'];
    assert.ok(headerValue);
    const headerUrl = new URL(headerValue.slice(1, -1));
    assert.equal(headerUrl.pathname, '/api/unsubscribe');
    assert.equal(
      headerUrl.searchParams.get('token'),
      pageUrl.searchParams.get('t'),
    );
    assert.equal(
      headers['List-Unsubscribe-Post'],
      'List-Unsubscribe=One-Click',
    );
    for (const match of message.html.matchAll(/<a href="([^"]+)">/gu)) {
      const url = match[1].replaceAll('&amp;', '&');
      assert.ok(
        message.text.includes(url),
        `${template} plain text lost ${url}`,
      );
    }
    assert.equal(message.text.includes('/me?t='), statusLink, template);
    assert.equal(message.html.includes('/me?t='), statusLink, template);
    if (!verified) {
      assert.ok(message.text.includes('/verify?token=verify-signature'));
      assert.ok(message.html.includes('/verify?token=verify-signature'));
    }
  }
});

test('E8-03 verification begins with its purpose; the welcome shows no figures (founder decision 2026-12-12)', async () => {
  const verification = await renderers.get('verification_test')!.render({
    email: 'reader@example.test',
    payload: { token_id: 'verify-id' },
    token,
    unsubscribePageUrl: `${baseUrl}/unsubscribe?t=unsubscribe-signature`,
  });
  assert.equal(verification.text.split('\n')[0], 'Confirm your email address');
  const welcome = await renderWelcome({});
  const { authenticated } = memberStatusCopy;
  for (const part of [welcome.text, welcome.html ?? '']) {
    for (const label of [
      authenticated.status,
      authenticated.confirmedReferrals,
      authenticated.rank,
      authenticated.wave,
      authenticated.entries,
    ])
      assert.ok(!part.includes(`${label}:`), `the welcome shows ${label}`);
    for (const retired of [
      /tier/iu,
      /Coupon 1/u,
      /Access-wave upgrade/u,
      /Launch discount/u,
      /Settled/u,
      /within 90 days/u,
      /\/legit\b/u,
    ])
      assert.doesNotMatch(part, retired);
  }
  assert.ok(
    welcome.text.includes(
      `${emailCopy.welcome.referralLabel}: ${referralStatus.referralLink}`,
    ),
  );
  assert.ok(welcome.html?.includes(`>${referralStatus.referralLink}</div>`));
});

test('E8-03 the welcome states early access from the same presentation as /me', async () => {
  const states: readonly ReferralStatus[] = [
    // One of the first members, with no referrals.
    {
      ...referralStatus,
      confirmedReferrals: 0,
      verificationOrderWindow: 'wave-1',
    },
    // Early access through referrals.
    referralStatus,
    // Not yet: one referral short of the threshold.
    {
      ...referralStatus,
      accessWindow: 'wave-2',
      confirmedReferrals: 2,
      verificationOrderWindow: 'wave-2',
    },
  ];
  const lines = [];
  for (const status of states) {
    const message = await renderWelcome({
      referralStatus: async () => status,
    });
    const { earlyAccess } = presentReferralStatus(status);
    const line = earlyAccess.inWaveOne
      ? `${earlyAccess.line} ${earlyAccess.timing}`
      : emailCopy.welcome.earlyAccessNotYet(earlyAccess.remaining);
    assert.ok(message.text.includes(line), line);
    lines.push(line);
  }
  assert.deepEqual(lines, [
    'You have early access as one of the first 1,000 verified members. Early access opens on 12 September 2027.',
    'You have early access for reaching 3 confirmed referrals. Early access opens on 12 September 2027.',
    'Early access opens on 12 September 2027. Refer 1 friend to get it.',
  ]);
  const memberPage = readFileSync('src/pages/me.astro', 'utf8');
  assert.match(memberPage, /presentReferralStatus\(dashboardStatus, ladder\)/u);
});

// Founder decisions 2026-12-12 and 2026-12-13: the welcome states the entry
// made at confirmation, and no email is a receipt for entries.
test('the welcome states the entry made at confirmation, and no receipt template exists', async () => {
  assert.equal(renderers.has('giveaway_entry_receipt'), false);
  // The rules page itself, never a version address (founder decision
  // 2026-12-13): no reader sees a version string or an archived notice.
  const rulesUrl = `${baseUrl}/giveaway/rules`;
  const entered = await renderWelcome(
    { entriesUnderRules: async () => 1 },
    { status_token_id: 'status-id', rules_version: rulesVersion },
  );
  assert.ok(
    entered.text.includes(
      'You also have 1 entry in the giveaway. The draw is on 1 April 2027.',
    ),
  );
  assert.ok(entered.text.includes(`${emailCopy.rules}: ${rulesUrl}`));
  assert.ok(entered.html?.includes(`<a href="${rulesUrl}">`));
  for (const message of [
    await renderWelcome({ entriesUnderRules: async () => 1 }),
    await renderWelcome(
      { entriesUnderRules: async () => 0 },
      { status_token_id: 'status-id', rules_version: rulesVersion },
    ),
  ]) {
    assert.ok(!message.text.includes('giveaway'), message.text);
    assert.ok(!message.text.includes('/giveaway/rules'));
  }
  assert.ok(!entered.text.includes('/giveaway/rules/'));
  await assert.rejects(
    renderWelcome(
      {},
      { status_token_id: 'status-id', rules_version: 'not-a-version' },
    ),
    /email_template_rules_version_invalid/u,
  );
});

test('E8-03 the winner email links the rules page, with no version address, and a readable deadline', async () => {
  const winner = await renderers.get('giveaway_winner')!.render({
    email: 'reader@example.test',
    payload: { token_id: 'status-id', award_id: awardId },
    token,
    unsubscribePageUrl: `${baseUrl}/unsubscribe?t=unsubscribe-signature`,
  });
  assert.ok(winner.text.includes(`${baseUrl}/giveaway/rules\n`));
  assert.ok(winner.html?.includes(`<a href="${baseUrl}/giveaway/rules">`));
  assert.ok(!winner.text.includes('/giveaway/rules/'));
  assert.ok(!winner.text.includes(rulesVersion));
  // Founder decision 2026-12-12: a plain date, no ISO time.
  assert.ok(
    winner.text.includes('Please respond by 15 April 2027, 09:00 UTC.'),
  );
  assert.ok(!winner.text.includes(deadline.toISOString()));
  assert.ok(winner.text.includes('/giveaway/award?'));
  assert.ok(winner.html?.includes('/giveaway/award?'));
});

test('E8-03 rendered subjects and bodies contain no forbidden copy', async () => {
  const policy = JSON.parse(
    readFileSync('scripts/forbidden-copy.json', 'utf8'),
  ) as {
    entries: { term: string }[];
  };
  for (const { template, payload } of cases) {
    const message = await renderers.get(template)!.render({
      email: 'reader@example.test',
      payload,
      token,
      unsubscribePageUrl: `${baseUrl}/unsubscribe?t=unsubscribe-signature`,
    });
    const copy =
      `${message.subject}\n${message.text}\n${message.html}`.toLowerCase();
    for (const { term } of policy.entries) {
      assert.doesNotMatch(
        copy,
        new RegExp(`\\b${term}\\b`, 'iu'),
        `${template}: ${term}`,
      );
    }
  }
});

test('E11.8-04 the friend line leads the referral link for a member-referred member, and yields to the partner line', async () => {
  const render = (status: ReferralStatus, memberReferral: boolean) =>
    renderWelcome({
      referralStatus: async () => status,
      memberReferral: async () => memberReferral,
    });
  const line = emailCopy.welcome.referredByMember;
  assert.equal(
    line,
    "You joined because a friend invited you. If you'd like to do the same, here's your own link.",
  );
  const referralLine = `${emailCopy.welcome.referralLabel}: ${referralStatus.referralLink}`;

  const friend = await render(referralStatus, true);
  const lines = friend.text.split('\n\n');
  assert.equal(lines.filter((entry) => entry === line).length, 1);
  assert.equal(lines[lines.indexOf(line) + 1], referralLine);
  // In the HTML, the line is the paragraph directly before the link's panel.
  assert.match(
    friend.html ?? '',
    new RegExp(
      `<p>${line.replaceAll("'", '&#39;').replaceAll('.', '\\.')}</p></td></tr><tr><td style="[^"]*"><table role="presentation"[^>]*><tr><td class="v-callout"`,
      'u',
    ),
  );
  assert.ok(
    friend.html!.indexOf(line.replaceAll("'", '&#39;')) <
      friend.html!.indexOf(`>${referralStatus.referralLink}</div>`),
  );

  const plain = await render(referralStatus, false);
  assert.equal(friend.text.replace(`${line}\n\n`, ''), plain.text);
  assert.ok(!plain.text.includes(line));

  // A partner perk wins: the partner line only, never both.
  const partnerStatus: ReferralStatus = {
    ...referralStatus,
    partnerWelcomePerk: { code: 'MAYA', discount: 15 },
  };
  const partner = await render(partnerStatus, true);
  assert.ok(!partner.text.includes(line));
  assert.ok(!partner.html?.includes(line.replaceAll("'", '&#39;')));
  assert.ok(partner.text.includes('You joined through MAYA'));
  assert.deepEqual(partner, await render(partnerStatus, false));
});
