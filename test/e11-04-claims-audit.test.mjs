import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test, { before } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DomUtils } from 'htmlparser2';
import productsShowcase from './fixtures/products-showcase.json' with { type: 'json' };
import { landingCopy } from '../src/copy/landing.ts';
import { referralLadderCopy } from '../src/copy/referral-ladder.ts';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import { giveawayCard, renderLanding } from './helpers/landing-render.mjs';
import {
  documentOf,
  elements,
  elementWith,
  servedPageText,
  startPriceAuditServer,
} from './helpers/price-audit.mjs';

import {
  priceFixtureInputs,
  priceFixtureSite,
} from './helpers/price-fixture-site.mjs';
import { fixtureLanguage } from './helpers/language-fixture.mjs';
import { createPriceSite } from '../src/server/prices/site.ts';
import { readPriceSiteInputs } from '../src/server/prices/files.ts';
import { publishedLanguages } from '../src/server/languages/config.ts';
import { languagePath } from '../src/server/languages/routes.ts';
import { formatLanguageDate } from '../src/server/languages/locale.ts';
import { launchDates } from '../src/server/referral/ladder-presentation.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const currentVersion = 'VAL-GW-LAUNCH-20261213-r1';
// E11.8-05's dates revision, which the 2026-12-13 revision copies.
const datesRevision = 'VAL-GW-LAUNCH-20261126-r1';
// E11-04's representative correction, superseded by E11.8-05's dates.
const representativeCorrection = 'VAL-GW-LAUNCH-20261009-r1';
const rulesDirectory = join(root, 'src/content/giveaway-rules');

before(async () => {
  await ensureAppBuild();
});

async function filesUnder(directory, extensions) {
  return (await readdir(join(root, directory), { recursive: true }))
    .filter((name) => extensions.some((extension) => name.endsWith(extension)))
    .map((name) => join(directory, name));
}

async function customerSources() {
  const paths = [
    ...(await filesUnder('src/copy', ['.ts'])),
    ...(await filesUnder('src/content', ['.md'])),
    'src/server/email/transactional-templates.ts',
    'src/server/email/weekly-template.ts',
    'src/server/email/template-layout.ts',
  ];
  return Promise.all(
    paths.map(async (path) => ({
      path,
      source: await readFile(join(root, path), 'utf8'),
    })),
  );
}

function forbiddenTermPattern(term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i');
}

function findPlaceholder(path, source) {
  if (/^src\/(?:copy|content)\/languages\/es\//u.test(path))
    return (
      source.match(/\bTODO\b/u) ??
      source.match(
        /\b(?:TBD|lorem ipsum|dummy product|insert (?:text|copy)|replace this text)\b/iu,
      )
    );

  return source.match(
    /\b(?:TODO|TBD|lorem ipsum|dummy product|insert (?:text|copy)|replace this text)\b/iu,
  );
}

test('full-site customer copy, including email templates, has no forbidden or placeholder prose', async () => {
  const policy = JSON.parse(
    await readFile(join(root, 'scripts/forbidden-copy.json'), 'utf8'),
  );
  const sources = await customerSources();
  for (const { path, source } of sources) {
    for (const { term } of policy.entries)
      assert.doesNotMatch(
        source,
        forbiddenTermPattern(term),
        `${path}: forbidden ${term}`,
      );
    const placeholder = findPlaceholder(path, source);
    assert.equal(placeholder, null, `${path}: placeholder ${placeholder?.[0]}`);
  }
  const gate = spawnSync(process.execPath, ['scripts/ci/security-gates.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(gate.status, 0, `${gate.stdout}\n${gate.stderr}`);
});

test('the claims audit distinguishes Spanish todo from placeholder markers', () => {
  for (const path of [
    'src/copy/languages/es/landing.ts',
    'src/content/languages/es/about.md',
  ]) {
    assert.equal(findPlaceholder(path, 'en todo el proceso'), null);
    assert.equal(findPlaceholder(path, 'Todo lo que hacemos'), null);
    assert.equal(findPlaceholder(path, 'TODO')?.[0], 'TODO');
    assert.equal(findPlaceholder(path, 'tbd')?.[0], 'tbd');
  }
  assert.equal(findPlaceholder('src/copy/landing.ts', 'todo')?.[0], 'todo');
});

test('the claims audit matches forbidden terms at the same word boundaries as the gate', async () => {
  const policy = JSON.parse(
    await readFile(join(root, 'scripts/forbidden-copy.json'), 'utf8'),
  );
  const matches = (source) =>
    policy.entries
      .filter(({ term }) => forbiddenTermPattern(term).test(source))
      .map(({ term }) => term);

  assert.deepEqual(matches('Supprimés 30 jours après leur expiration'), []);
  assert.deepEqual(matches('Steam'), []);
  assert.deepEqual(matches('un compte piraté'), ['pirat']);
  assert.deepEqual(matches('Team'), ['team']);
  assert.deepEqual(matches('Teams'), ['Teams']);
  assert.deepEqual(matches('schwarzmarkt'), ['Schwarzmarkt']);
});

test('the founder-approved revision changes only the representative sentence and metadata', async () => {
  const earlier = await readFile(
    join(rulesDirectory, 'VAL-GW-LAUNCH-20261001-r1.md'),
    'utf8',
  );
  const current = await readFile(
    join(rulesDirectory, `${representativeCorrection}.md`),
    'utf8',
  );
  const representativeSentence =
    'Our EU and UK data-protection representatives are listed in our [Privacy Notice](/privacy). They are not the organisers of this giveaway.\n\n';
  assert.equal(earlier.split(representativeSentence).length, 2);
  assert.doesNotMatch(current, /data-protection representatives/iu);
  const expected = earlier
    .replace(representativeSentence, '')
    .replace('VAL-GW-LAUNCH-20261001-r1', representativeCorrection)
    .replace("publishedOn: '2026-10-01'", "publishedOn: '2026-10-09'")
    .replace(
      /sha256: '[a-f0-9]{64}'/u,
      "sha256: 'd35678f459daa99560613337a923b7f2cb5f0347fceae3d77a1ad67bc8b908e4'",
    );
  assert.equal(current, expected);
});

test('E11.8-05: the dates revision changes only the dates and metadata of the revision it copies', async () => {
  const source = await readFile(
    join(rulesDirectory, `${representativeCorrection}.md`),
    'utf8',
  );
  const current = await readFile(
    join(rulesDirectory, `${datesRevision}.md`),
    'utf8',
  );
  const close = [
    'They close at **23:59:59 UTC on 1 March 2027**.',
    'They close at **23:59:59 UTC on 31 August 2027**.',
  ];
  const draw = [
    'Winners are drawn on **1 April 2027** by',
    'Winners are drawn on **1 September 2027** by',
  ];
  for (const [before] of [close, draw])
    assert.equal(source.split(before).length, 2, before);
  const sourceSha = /^sha256: '([a-f0-9]{64})'$/mu.exec(source)?.[1];
  assert.ok(sourceSha);
  const expected = source
    .replace(
      `rulesVersion: ${representativeCorrection}`,
      `rulesVersion: ${datesRevision}`,
    )
    .replace("publishedOn: '2026-10-09'", "publishedOn: '2026-11-26'")
    .replace(
      `sha256: '${sourceSha}'`,
      "sha256: '47f6a7662f6884d92498e296adf53aa69a7de4265acec0f47179bad8fbf7f722'",
    )
    .replace(close[0], close[1])
    .replace(draw[0], draw[1]);
  assert.notEqual(expected, source);
  assert.equal(current, expected);
  // The opening sentence is the one the founder kept.
  assert.ok(
    current.includes(
      'Entries open at **00:00 UTC on 1 October 2026**, or when the Valstara waitlist goes live if that is later.',
    ),
  );
});

// Founder decision 2026-12-13: store-credit prizes, the giveaway at 13 and
// over, the platform clauses (VAL-13), the "Last updated" line, and no
// sentence about later versions. Nothing else in the dates revision changes.
test('the 2026-12-13 revision changes only what the founder decided on the revision it copies', async () => {
  const source = await readFile(
    join(rulesDirectory, `${datesRevision}.md`),
    'utf8',
  );
  const current = await readFile(
    join(rulesDirectory, `${currentVersion}.md`),
    'utf8',
  );
  const changes = [
    [
      "rulesVersion: VAL-GW-LAUNCH-20261126-r1\npublishedOn: '2026-11-26'",
      "rulesVersion: VAL-GW-LAUNCH-20261213-r1\npublishedOn: '2026-12-13'",
    ],
    [
      "versionLabel: 'Rules version:'\nearlierVersionsNote: Earlier versions stay available at their own permanent addresses.",
      "versionLabel: 'Last updated:'\nupdatedOn: 13 December 2026",
    ],
    [
      "bundleContents: 'to be announced'\nsha256: '47f6a7662f6884d92498e296adf53aa69a7de4265acec0f47179bad8fbf7f722'",
      "prizeForm: store-credit\nentryWithoutGiveawayBox: true\nsha256: 'c12330761527dccee637fc03a316676ff35ae63fea8bdb46195b574574f9f97b'",
    ],
    [
      'You can enter if you are **18 or older** when you enter. You can enter from any country, subject to section 9.',
      'You can enter if you are **13 or older** when you enter. You can enter from any country, subject to section 9.',
    ],
    [
      '- **Each person you refer who joins and verifies their own email address:** 1 more entry for you.',
      "- **Each person you refer who joins through your referral link or code and verifies their own email address:** 1 more entry for you.\n\nYou can pass on your personal referral link or code however you like, but you never have to. No entry depends on sharing, posting, reposting, tagging, following, liking, subscribing or any other action on a social media platform: a referral entry is earned only when a real, separate person joins and verifies their own email address. If you share on a social media platform, you must follow that platform's rules, including its rules on disclosing commercial content.",
    ],
    [
      'There are **5 prizes**. Each prize is **a Valstara bundle of digital goods with an approximate retail value of €300**, making **€1,500** in total. Values are stated in euros.',
      'There are **5 prizes**. Each prize is **€300 of Valstara store credit**, making **€1,500** in total. Values are stated in euros.',
    ],
    [
      'The goods in the bundle will be listed on this page before the draw. No person can win more than one prize.',
      'No person can win more than one prize.',
    ],
    [
      'Prizes are delivered electronically, at no cost to you.',
      'We add the store credit to a Valstara store account under your verified email address, at no cost to you. The prize is store credit only: it is never paid out in cash, by bank transfer or in any other form.',
    ],
    ["## 6. If a product isn't available", '## 6. Using your store credit'],
    [
      'The goods we carry change over time, so a product in the bundle may no longer be available when prizes are awarded, or may not be available in your region. If that happens:',
      "You can spend your store credit on any product available in the Valstara store. You don't have to spend it all at once: whatever you don't spend stays in your account for later purchases.",
    ],
    [
      "1. **You choose replacement goods** from what we offer, so that your bundle keeps an approximate retail value of **at least €300**.\n2. **If you don't want any replacement,** we pay you the approximate retail value of the product that couldn't be supplied, **in cash**, as a last resort.\n\nWe never replace a product just to reduce what the prize costs us.",
      'Your store credit never expires.',
    ],
    [
      "- confirm you are 18 or older;\n- tell us your country of residence (we don't need your postal address; prizes are delivered electronically);",
      "- confirm you are 13 or older;\n- tell us your country of residence (we don't need your postal address; store credit is added to your account electronically);",
    ],
    [
      'Every change is published as a new version of this page, and your entries stay under the version that applied when you earned them.\n\n',
      '',
    ],
  ];
  const socialMediaSection =
    "## 16. Social media platforms\n\nThis giveaway is in no way sponsored, endorsed or administered by, or associated with, Meta (Facebook and Instagram), YouTube, TikTok, X, Reddit, Discord or Telegram. By entering, you fully release and hold harmless each of these platforms and their owners, including Meta Platforms, Google (for YouTube) and Reddit, from any liability in connection with this giveaway.\n\nValstara, not any platform, collects and uses your information, as described in our [Privacy Notice](/privacy).\n\nEntries must comply with the [YouTube Community Guidelines](https://www.youtube.com/howyoutubeworks/policies/community-guidelines/). Entries that don't comply are disqualified.";
  let expected = source;
  for (const [before, after] of changes) {
    assert.equal(expected.split(before).length, 2, before);
    expected = expected.replace(before, after);
  }
  expected = `${expected.trimEnd()}\n\n${socialMediaSection}\n`;
  assert.equal(current, expected);
  // No cash last resort, and no other way to be paid out.
  assert.doesNotMatch(current, /last resort|we pay you/iu);
  assert.doesNotMatch(current, /new version|earlier version/iu);
});

test('E11.8-05: no current surface states the superseded giveaway dates', async (t) => {
  const oldDates =
    /\b(?:1|2) March 2027\b|\b1 April 2027\b|\b(?:1|2) Mar 2027\b|\b1 Apr 2027\b|2027-03-0[12]|2027-04-01/u;
  // The copy layer, every content file except the archived revisions, and
  // the email templates.
  for (const { path, source } of await customerSources()) {
    if (
      /^src\/content\/(?:languages\/[a-z]{2}\/)?giveaway-rules\//u.test(path) &&
      !path.endsWith(`${currentVersion}.md`)
    )
      continue;
    assert.doesNotMatch(source, oldDates, path);
  }
  // Every built page, except the archived revisions, which keep their text
  // unchanged under the archived notice.
  const client = join(root, 'dist/client');
  const pages = (await readdir(client, { recursive: true })).filter((name) =>
    name.endsWith('.html'),
  );
  const versions = (await readdir(rulesDirectory))
    .filter((name) => name.endsWith('.md'))
    .map((name) => `/giveaway/rules/${name.slice(0, -3)}`);
  const archived = versions.filter((path) => !path.endsWith(currentVersion));
  assert.equal(archived.length, 4, archived.join(', '));
  let checked = 0;
  for (const name of pages) {
    const html = await readFile(join(client, name), 'utf8');
    assert.doesNotMatch(html, oldDates, name);
    checked += 1;
  }
  const { port, dispose } = await startPriceAuditServer({
    label: 'Claims audit',
  });
  t.after(dispose);
  for (const path of [
    '/about',
    '/guarantee',
    '/privacy',
    '/privacy/storage',
    '/terms',
    '/partners',
    '/giveaway/rules',
    ...versions,
  ]) {
    const html = await servedPageText(port, path);
    if (archived.includes(path)) continue;
    assert.doesNotMatch(html, oldDates, path);
    checked += 1;
  }
  assert.ok(checked > archived.length);
  const rendered = await renderLanding({
    flags: [{ key: 'giveaway.open', enabled: true }],
  });
  assert.doesNotMatch(rendered.body, oldDates);
});

test('current giveaway claims match the approved rules and prize limits', async () => {
  const rules = await readFile(
    join(rulesDirectory, `${currentVersion}.md`),
    'utf8',
  );
  const signup = await readFile(join(root, 'src/copy/signup.ts'), 'utf8');
  const award = await readFile(
    join(root, 'src/copy/giveaway-award.ts'),
    'utf8',
  );
  const adr = await readFile(
    join(root, 'docs/architecture/adr/026-global-giveaway-hong-kong-law.md'),
    'utf8',
  );
  assert.match(
    rules,
    /No purchase or payment is necessary to enter or to win/u,
  );
  assert.match(signup, /No purchase necessary/u);
  // Founder decision 2026-12-13: the giveaway is for people aged 13 and over.
  assert.match(rules, /13 or older/u);
  assert.doesNotMatch(rules, /18 or older/u);
  assert.match(signup, /giveaway is for people aged 13 and over/u);
  assert.match(award, /13 or older/u);
  assert.match(rules, /No person can win more than one prize/u);
  assert.match(rules, /Every eligible entry counts equally/u);
  assert.match(
    rules,
    /number of eligible entries you hold divided by the total number of eligible entries/u,
  );
  const count = Number(/^prizeCount: (\d+)$/mu.exec(rules)?.[1]);
  const value = Number(/^prizeApproxRetailValueEur: (\d+)$/mu.exec(rules)?.[1]);
  const rate = Number(/^conservativeUsdPerEur: (\d+)$/mu.exec(rules)?.[1]);
  assert.equal(count, 5);
  assert.equal(value, 300);
  assert.ok(value <= 449 && count * value * rate < 5000);
  assert.match(rules, /5 prizes/u);
  assert.match(rules, /€300 of Valstara store credit/u);
  assert.match(rules, /€1,500/u);
  assert.match(rules, /never paid out in cash/u);
  assert.match(rules, /never expires/u);
  const rendered = await renderLanding({
    flags: [{ key: 'giveaway.open', enabled: true }],
  });
  const card = giveawayCard(rendered.body);
  assert.equal(
    /<h3[^>]*>([^<]+)<\/h3>/u.exec(card)?.[1],
    landingCopy.rewards.storeCreditHeading(count * value),
    'the visible heading matches the current prize figures',
  );
  assert.equal([...card.matchAll(/data-prize-tile/gu)].length, count);
  const drawDate = /Winners are drawn on \*\*([^*]+)\*\*/u.exec(rules)?.[1];
  assert.ok(drawDate, 'the published rules state the draw date');
  assert.ok(card.includes(`Draw on ${drawDate}`));
  assert.ok(card.includes(landingCopy.rewards.freeEntry));
  assert.ok(card.includes(landingCopy.rewards.storeCreditPrize(count, value)));
  assert.ok(card.includes(landingCopy.rewards.ageThirteen));
  assert.ok(!card.includes(landingCopy.rewards.age));
  assert.equal(landingCopy.rewards.freeEntry, 'No purchase necessary');
  assert.equal(landingCopy.rewards.ageThirteen, '13 and over');
  assert.match(adr, /€449 or less/u);
  assert.match(adr, /below US\$5,000/u);
});

test('guarantee and sourcing claims match the founder-approved source', async () => {
  const source = await readFile(
    join(root, 'docs/prerequisites/p3b-trust-pages-copy.md'),
    'utf8',
  );
  for (const name of ['legit', 'guarantee', 'about']) {
    const content = await readFile(
      join(root, `src/content/${name}.md`),
      'utf8',
    );
    const original = source.split(`## /${name}\n`)[1]?.split('\n---\n')[0];
    assert.ok(original, `missing approved /${name} source`);
    const approvedCopy = original
      .split('### Page copy\n')[1]
      ?.split('### Source notes')[0]
      ?.split('*Widget-on variant')[0]
      ?.replace('*Pre-launch paragraph, removed at the storefront port:* ', '')
      ?.trim();
    assert.ok(approvedCopy, `missing approved /${name} page copy`);
    const body = content.split('\n---\n')[1]?.trim();
    const normalizeTables = (value) =>
      value
        .replace(/^\|.*\|$/gmu, (row) =>
          row
            .split('|')
            .slice(1, -1)
            .map((cell) => (/^-+$/u.test(cell.trim()) ? '---' : cell.trim()))
            .join('|'),
        )
        .trim();
    assert.equal(normalizeTables(body), normalizeTables(approvedCopy));
  }
});

test('landing data claim names email processors without promising exclusive processing', async () => {
  const landing = await readFile(join(root, 'src/copy/landing.ts'), 'utf8');
  assert.match(
    landing,
    /Our email providers process it to deliver those messages/u,
  );
  assert.doesNotMatch(landing, /and nowhere else/u);
});

// E11.5-12: the claims audit re-run on the redesigned surfaces.

// The P8 record's provider tables: display name, logo file, brand colour,
// under the category heading whose v2 token they sit beneath.
async function p8Providers() {
  const record = await readFile(
    join(root, 'docs/prerequisites/p8-provider-list.md'),
    'utf8',
  );
  const providers = [];
  let category;
  for (const line of record.split('\n')) {
    const heading = /^### .+ — `([a-z_]+)`$/u.exec(line);
    if (heading) {
      category = heading[1];
      continue;
    }
    const row =
      /^\| ([^|]+?) \| `([^`]+)` \| `(#[0-9a-f]{6})` \| [\d,]+ \|(?:\s*([^|]*?)\s*\|)?$/u.exec(
        line,
      );
    if (row && category)
      providers.push({
        name: row[1],
        category,
        logo: `/images/providers/${row[2]}`,
        brandColor: row[3],
        withdrawal: row[4] || null,
      });
  }
  return { record, providers };
}

function showcaseDrift(p8, showcase) {
  const key = ({ name, category, logo, brandColor }) =>
    JSON.stringify({ name, category, logo, brandColor });
  const recorded = new Set(p8.map(key));
  const built = new Set(showcase.map(key));
  return {
    unconfirmed: showcase.filter((entry) => !recorded.has(key(entry))),
    missing: p8.filter((entry) => !built.has(key(entry))),
  };
}

test('every showcase entry matches a current P8 confirmation and the landing page shows exactly those providers', async () => {
  const { record, providers } = await p8Providers();
  const p8 = providers.filter(({ withdrawal }) => withdrawal === null);
  const withdrawn = providers.filter(({ withdrawal }) => withdrawal !== null);
  const showcase = JSON.parse(
    await readFile(join(root, 'src/content/provider-showcase.json'), 'utf8'),
  );
  assert.equal(p8.length, 31, 'the P8 record lists 31 current providers');
  assert.deepEqual(
    withdrawn.map(({ name, withdrawal }) => [name, withdrawal]),
    [['Perplexity', 'Withdrawn 2026-11-25 (founder)']],
  );
  assert.match(
    record,
    /Every provider below is confirmed for the launch catalogue by \*\*Boris Lovrenovic, 2026-10-25\*\*/u,
  );
  const auditShowcase = (entries) =>
    assert.deepEqual(showcaseDrift(p8, entries), {
      unconfirmed: [],
      missing: [],
    });
  auditShowcase(showcase);
  assert.deepEqual(
    showcase.map(({ name }) => name),
    p8.map(({ name }) => name),
    'the showcase keeps the P8 order',
  );
  for (const entry of showcase) {
    assert.deepEqual(
      entry.confirmation,
      { name: 'Boris Lovrenovic', date: '2026-10-25' },
      `${entry.name}: catalogue confirmation`,
    );
    assert.deepEqual(
      entry.source,
      { kind: 'founder-supplied', date: '2026-10-25' },
      `${entry.name}: logo source`,
    );
  }
  // Planted drift in either direction is reported, so the comparison above
  // cannot pass over an unconfirmed or a dropped provider.
  assert.deepEqual(
    showcaseDrift(p8, [
      ...showcase.slice(1),
      { ...showcase[0], name: 'Unconfirmed Provider' },
    ]).unconfirmed.map(({ name }) => name),
    ['Unconfirmed Provider'],
  );
  assert.deepEqual(
    showcaseDrift(p8, showcase.slice(1)).missing.map(({ name }) => name),
    [showcase[0].name],
  );
  assert.throws(
    () => auditShowcase([...showcase, ...withdrawn]),
    { name: 'AssertionError', message: /Perplexity/u },
    'the audit rejects a planted provider matching a withdrawn P8 row',
  );

  const { body } = await renderLanding();
  const section =
    /<section\b[^>]*\bid="products"[^>]*>([\s\S]*?)<\/section>/u.exec(body);
  assert.ok(section, 'Products is rendered');
  const groups = [
    ...section[1].matchAll(
      /<article\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/article>/gu,
    ),
  ];
  assert.deepEqual(
    groups.map(([, id]) => id),
    Object.keys(productsShowcase),
  );
  for (const [, id, content] of groups) {
    const images = [...content.matchAll(/<img\b[^>]*\balt="([^"]+)"[^>]*>/gu)];
    assert.deepEqual(
      images.map(([, name]) => name.replaceAll('&amp;', '&')),
      productsShowcase[id],
      `#${id} renders just the approved group, once each`,
    );
    for (const [tag, name] of images) {
      const entry = p8.find(
        (provider) => provider.name === name.replaceAll('&amp;', '&'),
      );
      assert.ok(entry && tag.includes(`src="${entry.logo}"`), name);
    }
  }
  assert.equal([...section[1].matchAll(/<img\b/gu)].length, 31);
  // The founder withdrew in-game currency on 2026-12-03.
  for (const name of ['World of Warcraft', 'AION2']) {
    assert.ok(!providers.some((provider) => provider.name === name), name);
    assert.ok(!body.includes(name), `${name} is not on the landing`);
  }
  const logos = new Set(
    [...body.matchAll(/\/images\/providers\/[a-z0-9-]+\.(?:svg|webp)/gu)].map(
      ([path]) => path,
    ),
  );
  const confirmedLogos = new Set(p8.map(({ logo }) => logo));
  assert.deepEqual(
    [...logos].filter((logo) => !confirmedLogos.has(logo)),
    [],
    'every rendered logo is a confirmed P8 file',
  );
  assert.doesNotMatch(body, /data-final-banner=|class="[^"]*landing-final__/u);
  const heroProducts = [...body.matchAll(/data-hero-product="([^"]+)"/gu)];
  assert.ok(heroProducts.length > 0, 'hero products render');
  for (const [, name] of heroProducts)
    assert.ok(
      p8.some((provider) => provider.name === name.replaceAll('&amp;', '&')),
      `hero product ${name} is a confirmed provider`,
    );
});

// The hero (founder, 2026-12-03) publishes prices and discounts. A product
// with a Valstara price compares it with the plan's published US list price
// for the same number of months, and its percentage follows from the two.
// The other percentages are the founder's, read from landing-hero.json. With
// `landing.offers` off, no price or percentage renders in the hero.
test('every hero price and discount matches the published price data or the founder record, and none shows with landing.offers off', async () => {
  const { readPriceSiteInputs } = await import('../src/server/prices/files.ts');
  const { createPriceSite } = await import('../src/server/prices/site.ts');
  const inputs = await readPriceSiteInputs(root);
  const site = createPriceSite(inputs);
  const record = JSON.parse(
    await readFile(join(root, 'src/content/landing-hero.json'), 'utf8'),
  );
  const market = inputs.markets.markets.find(
    ({ code }) => code === record.market,
  );
  const attribute = (tag, name) =>
    new RegExp(`\\b${name}="([^"]*)"`, 'u').exec(tag)?.[1] ?? null;
  const hero = (body) => {
    const start = body.search(/<section\b[^>]*\bid="join"/u);
    const end = body.search(/<section\b[^>]*\bid="products"/u);
    assert.ok(start > 0 && end > start, 'the hero renders');
    return body.slice(start, end);
  };
  const { body } = await renderLanding();
  const products = [
    ...hero(body).matchAll(
      /(<li\b[^>]*\bhero-product\b[^>]*>)([\s\S]*?)<\/li>/gu,
    ),
  ];
  const entries = record.cards.flat();
  assert.equal(entries.length, 9);
  assert.equal(products.length, entries.length);
  for (const [index, [, tag, html]] of products.entries()) {
    const entry = entries[index];
    const label = `${entry.service_id} ${entry.plan_id}`;
    assert.equal(attribute(tag, 'data-hero-service'), entry.service_id, label);
    assert.equal(attribute(tag, 'data-hero-plan'), entry.plan_id, label);
    const percent = Number(attribute(tag, 'data-hero-percent'));
    assert.ok(html.includes(`${percent}% off`), label);
    assert.ok(
      percent >= record.discount.minimum && percent <= record.discount.maximum,
      `${label} is inside the stated range`,
    );
    // The hero shows each discount only, never a price (founder,
    // 2026-12-04).
    assert.doesNotMatch(html, /\$/u, `${label} shows no price`);
    if (entry.valstara_price === undefined) {
      assert.equal(percent, entry.percent, label);
      continue;
    }
    const route = site.route(`/prices/${entry.service_id}/${market.slug}`);
    assert.ok(route?.kind === 'generated', `${label} is published`);
    const row = route.rows.find(({ planId }) => planId === entry.plan_id);
    assert.ok(row, `${label} has a published list price`);
    assert.equal(row.currency, 'USD', label);
    const cents = (amount) => Math.round(Number(amount) * 100);
    const list = (cents(row.amount) * entry.term_months) / 100;
    const saved = cents(list) - cents(entry.valstara_price);
    assert.equal(percent, Math.floor((saved * 100) / cents(list)), label);
  }
  const off = await renderLanding({
    flags: [{ key: 'landing.offers', enabled: false }],
  });
  assert.doesNotMatch(
    hero(off.body)
      .replace(/<(style|script)\b[\s\S]*?<\/\1>/gu, ' ')
      .replace(/<[^>]+>/gu, ' '),
    /\$\d|\d% off|\d+–\d+%/u,
    'no price or discount in the hero with landing.offers off',
  );
});

test('E11.5-12: every rendered reward figure matches the referral configuration and its documented source', async () => {
  const { accessWindowBands, couponLadder, waveOneReferralThreshold } =
    await import('../src/server/referral/config.ts');
  const { landingLadder, ladderProgress } =
    await import('../src/server/referral/ladder-presentation.ts');
  const referral = await readFile(
    join(root, 'docs/modules/referral.md'),
    'utf8',
  );
  // The founder's coupon ladder (2026-11-17, rebuilt 2026-12-13), as
  // configuration and as the referral module records it; E11.7-03 retired the
  // tier-1 discount (D-047).
  assert.deepEqual(couponLadder, {
    ownCouponAt: 3,
    stepReferrals: 3,
    stepPercent: 5,
    maximumPercent: 30,
    publicLaunchDate: '2027-12-12',
    expiryYears: 5,
  });
  const first = couponLadder.ownCouponAt;
  assert.ok(
    referral.includes(
      `A member gets their own ${couponLadder.stepPercent}% coupon at ${first} confirmed, non-voided referrals; each later referral gives the referrer one more coupon and the referred friend a coupon for their first order, both at the referrer's level, which rises ${couponLadder.stepPercent}% every ${couponLadder.stepReferrals} referrals up to ${couponLadder.maximumPercent}%`,
    ),
    'the referral module states the ladder',
  );
  assert.ok(
    referral.includes(
      `**Referral coupons** (\`couponLadder\`, founder 2026-12-13): \`ownCouponAt = ${couponLadder.ownCouponAt}\`, \`stepReferrals = ${couponLadder.stepReferrals}\`, \`stepPercent = ${couponLadder.stepPercent}\`, \`maximumPercent = ${couponLadder.maximumPercent}\`, \`publicLaunchDate = '${couponLadder.publicLaunchDate}'\`, \`expiryYears = ${couponLadder.expiryYears}\``,
    ),
    'the referral module records the configured figures',
  );
  assert.doesNotMatch(
    referral,
    /qualification deadline 90 days after store launch/u,
  );
  assert.doesNotMatch(
    referral,
    /\(15% \/ 25%\) are \*\*confirmed production values\*\*/u,
  );
  // E11.7-04 (D-047): the landing card states the coupon ladder and wave 1
  // from the same configuration, and nothing states the retired tier.
  assert.equal(waveOneReferralThreshold, 3);

  const { body } = await renderLanding();
  // What a reader sees: the page's text, without its styles and scripts,
  // whose percentages are geometry rather than claims.
  const visible = body
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/gu, ' ')
    .replace(/<[^>]+>/gu, ' ')
    .replace(/\s+/gu, ' ');
  // The founder fixed early access on 12 September 2027 (2026-12-12): the
  // page names that date, as configured, and no other early-access date.
  const earlyAccessSentence = `Early access opens on ${launchDates().earlyAccess}.`;
  assert.equal(earlyAccessSentence, 'Early access opens on 12 September 2027.');
  assert.ok(visible.includes(earlyAccessSentence));
  assert.doesNotMatch(
    visible.replaceAll(earlyAccessSentence, ' '),
    /early access (?:opens |starts )?(?:in|from|on) [^.!?]*20\d\d/iu,
  );
  const row = (name) => {
    const match = new RegExp(
      `<article\\b[^>]*data-reward-row="${name}"[^>]*>([\\s\\S]*?)</article>`,
      'u',
    ).exec(body)?.[1];
    assert.ok(match, `rendered ${name} row`);
    return match;
  };
  const access = row('access');
  const waveOne = accessWindowBands.find(({ window }) => window === 'wave-1');
  assert.equal(waveOne?.maximumVerificationOrder, 1_000);
  // Either way gets in; no wave is named to a visitor.
  assert.ok(
    access.includes(
      `Be one of the first ${waveOne.maximumVerificationOrder.toLocaleString('en-US')} members`,
    ),
  );
  assert.ok(access.includes(`Refer ${waveOneReferralThreshold} friends`));
  assert.ok(access.includes('You only need one.'));
  assert.doesNotMatch(visible, /\bwave[ -]1\b/iu);

  // The card names the most a coupon is worth and its first-order condition;
  // the question states every step and the expiry.
  const coupon = row('referral');
  const ladder = landingLadder();
  assert.ok(
    coupon.includes(referralLadderCopy.landing.condition),
    referralLadderCopy.landing.condition,
  );
  assert.ok(coupon.includes(`Up to ${couponLadder.maximumPercent}% extra off`));
  assert.ok(coupon.includes('already discounted prices'));
  // The page's text carries the apostrophe as an entity.
  const said = visible.replaceAll('&#39;', "'");
  for (const sentence of [ladder.steps, ladder.held])
    assert.ok(said.includes(sentence), sentence);
  assert.ok(
    said.includes(
      `${first} confirmed referrals earn a referral coupon: ${couponLadder.stepPercent}% extra off.`,
    ),
  );
  assert.ok(
    said.includes(
      `Levels rise ${couponLadder.stepPercent}% every ${couponLadder.stepReferrals} referrals, to ${couponLadder.maximumPercent}%`,
    ),
  );
  assert.ok(
    said.includes(
      `first order, for ${couponLadder.expiryYears} years after launch`,
    ),
  );
  // The retired reward is stated nowhere a reader can see.
  assert.doesNotMatch(
    visible,
    /15% off|launch discount|move up an access wave|Tier \d|within \d+ days after/iu,
  );
  // The held condition, wherever a surface states it: the first order and
  // the configured expiry, never the retired 90-day window.
  const ladderCopy = await readFile(
    join(root, 'src/copy/referral-ladder.ts'),
    'utf8',
  );
  assert.match(
    ladderCopy,
    /place first orders, and last \$\{expiryYears\} years after launch/u,
  );
  assert.match(
    ladderCopy,
    /first order, for \$\{expiryYears\} years after launch/u,
  );
  for (const path of [
    'src/copy/landing.ts',
    'src/copy/verification.ts',
    'src/copy/member-status.ts',
    'src/copy/email.ts',
    'src/copy/referral-ladder.ts',
  ]) {
    const source = await readFile(join(root, path), 'utf8');
    assert.doesNotMatch(
      source,
      /within \d+ days after (?:store )?launch/u,
      path,
    );
  }
  assert.match(
    ladderProgress(first).held,
    new RegExp(`first orders, and last ${couponLadder.expiryYears} years`, 'u'),
  );
});

function claimSections(html) {
  const document = documentOf(html);
  const rules = elementWith(document, 'article', 'data-rules-version');
  const article = rules ?? elementWith(document, 'article');
  assert.ok(article, 'claim-bearing page has an article');
  // The English rules article also includes its revision notice before section 1.
  const start =
    rules === null
      ? 0
      : article.children.findIndex((child) => child.name === 'h2');
  assert.notEqual(start, -1, 'rules have numbered sections');
  const sections = [''];
  for (const child of article.children.slice(start)) {
    const text = DomUtils.textContent(child).replace(/\s+/gu, ' ').trim();
    if (child.name === 'h2') sections.push('');
    sections[sections.length - 1] += ` ${text}`;
  }
  return sections;
}

function claimValues(text) {
  return (
    text.match(/\b\d{2}:\d{2}(?::\d{2})?\b|\d+(?:[., ’]\d{3}(?!\d))*/gu) ?? []
  )
    .map((value) => (value.includes(':') ? value : value.replace(/\D/gu, '')))
    .sort();
}

const hourUnits = {
  en: 'hours?',
  de: 'Stunden?|Std\\.?|h',
  es: 'horas?|h',
  fr: 'heures?|h',
  it: 'or[ae]|h',
  pl: 'godzin(?:a|y|ę)?|godz\\.?|h',
  sv: 'timme|timmar|tim\\.?|h',
};

function hourAmounts(text, language) {
  const hours = new RegExp(
    `(?<![\\p{L}\\p{N}])(\\d+)[\\s-]*(?:${hourUnits[language]})(?![\\p{L}\\p{M}\\p{N}])`,
    'giu',
  );
  return Array.from(text.matchAll(hours), ([, amount]) => amount).sort();
}

function checkLocalizedClaims(path, language, english, localized) {
  const source = claimSections(english);
  const translation = claimSections(localized);
  const label = `${language} ${path}`;
  assert.equal(translation.length, source.length, `${label} claim sections`);
  for (const [index, section] of source.entries()) {
    let translated = translation[index];
    const dates = section.match(/\b\d{1,2} [A-Z][a-z]+ \d{4}\b/gu) ?? [];
    let previousDate = -1;
    for (const date of dates) {
      const iso = new Date(`${date} UTC`).toISOString().slice(0, 10);
      const longDate = formatLanguageDate(language, iso, { dateStyle: 'long' });
      const accepted = [
        longDate,
        ...(language === 'fr' && iso.endsWith('-01')
          ? [longDate.replace(/^1 /u, '1er ')]
          : []),
        ...(language === 'it' && iso.endsWith('-01')
          ? [longDate.replace(/^1 /u, '1º ')]
          : []),
        formatLanguageDate(language, iso, { dateStyle: 'short' }),
        iso,
      ];
      const displayed = accepted.find((value) => translated.includes(value));
      assert.ok(displayed, `${label} must preserve the date ${date}`);
      const position = translated.indexOf(displayed);
      assert.ok(
        position > previousDate,
        `${label} keeps the order of giveaway dates`,
      );
      previousDate = position;
      translated = translated.replace(displayed, date);
    }
    assert.deepEqual(
      claimValues(translated),
      claimValues(section),
      `${label} figures in section ${index}`,
    );
    const deliveryHours = hourAmounts(section, 'en');
    if (deliveryHours.length > 0) {
      assert.deepEqual(
        hourAmounts(translated, language),
        deliveryHours,
        `${label} preserves the delivery promise in hours in section ${index}`,
      );
    }
    for (const fact of [
      '3NITY DIGITAL LIMITED',
      'support@valstara.com',
      'PCI',
      'UTC',
    ]) {
      if (section.toLowerCase().includes(fact.toLowerCase()))
        assert.ok(
          translated.toLowerCase().includes(fact.toLowerCase()),
          `${label} preserves ${fact} in section ${index}`,
        );
    }
    if (section.includes('€')) {
      assert.equal(
        translated.match(/€|\bEUR\b/gu)?.length,
        section.match(/€/gu)?.length,
        `${label} keeps the prize amounts in euros`,
      );
    }
  }
}

// Every language with installed copy, and the fixture site that publishes it
// alone (test/helpers/price-fixture-site.mjs).
const installedLanguages = [
  { code: 'de', fixture: 'german' },
  { code: 'fr', fixture: 'french' },
  { code: 'pl', fixture: 'polish' },
  { code: 'sv', fixture: 'swedish' },
  { code: 'it', fixture: 'italian' },
  { code: 'es', fixture: 'spanish' },
];

test(
  'published language claims match the English rules, trust claims and exact source prices',
  { timeout: 180_000 },
  async (t) => {
    const fixture = await priceFixtureSite({}, { languageFixture: true });
    const fixtureSite = createPriceSite(await priceFixtureInputs());
    const audit = async (buildRoot, languages, site) => {
      const { port, dispose } = await startPriceAuditServer({
        root: buildRoot,
        flags: { 'site.languages': true },
      });
      t.after(dispose);
      const generated = site.routes.filter(
        (route) => route.kind === 'generated',
      );
      assert.ok(generated.length > 0);
      const rulesPath = '/giveaway/rules';
      const claimPaths = [
        rulesPath,
        `/giveaway/rules/${currentVersion}`,
        '/guarantee',
        '/legit',
        '/about',
      ];
      const english = new Map();
      for (const path of claimPaths)
        english.set(path, await servedPageText(port, path));
      for (const language of languages) {
        for (const path of claimPaths) {
          const localized = await servedPageText(
            port,
            languagePath(language, path),
          );
          checkLocalizedClaims(path, language, english.get(path), localized);
          if (path === rulesPath || path.startsWith(`${rulesPath}/`)) {
            assert.match(
              localized,
              new RegExp(`data-rules-version="${currentVersion}"`, 'u'),
            );
            assert.doesNotMatch(localized, /data-rules-sha256=/u);
            assert.doesNotMatch(localized, /2027-03-0[12]|2027-04-01/u);
          }
          if (buildRoot === fixture.root && path === rulesPath) {
            const deadline = elements(
              documentOf(localized),
              (node) => node.name === 'strong',
            ).find((node) =>
              DomUtils.textContent(node).includes('31. August 2027'),
            );
            assert.ok(deadline, 'the fixture renders the localized deadline');
            const changed = localized.replace(
              '31. August 2027',
              '30. August 2027',
            );
            assert.throws(
              () =>
                checkLocalizedClaims(
                  path,
                  language,
                  english.get(path),
                  changed,
                ),
              /must preserve the date 31 August 2027/u,
            );
          }
          if (buildRoot === fixture.root && path === '/guarantee') {
            const changed = localized.replace(
              'Delivered within 24 Stunden.',
              'Delivered within 24 Tage.',
            );
            assert.notEqual(changed, localized, 'fixture delivery promise');
            assert.throws(
              () =>
                checkLocalizedClaims(
                  path,
                  language,
                  english.get(path),
                  changed,
                ),
              /preserves the delivery promise in hours/u,
            );
          }
        }
        for (const route of generated) {
          const html = await servedPageText(
            port,
            languagePath(language, route.path),
          );
          for (const row of route.rows) {
            const precision = row.amount.split('.')[1]?.length ?? 0;
            const price = new Intl.NumberFormat(language, {
              style: 'currency',
              currency: row.currency,
              currencyDisplay: 'code',
              minimumFractionDigits: precision,
              maximumFractionDigits: precision,
            }).format(Number(row.amount));
            assert.ok(
              html.includes(price),
              `${language} ${route.path} preserves ${row.currency} and the published amount`,
            );
          }
        }
      }
    };
    await audit(fixture.root, [fixtureLanguage], fixtureSite);
    // One fixture site carries every published language, as production does,
    // so they share one build. One build per language made seven builds and
    // reached the time limit in CI (2026-12-22). A language that is installed
    // but not published has no page in that site, so it gets its own build.
    const published = installedLanguages.filter(({ code }) =>
      publishedLanguages.includes(code),
    );
    if (published.length > 0) {
      const { root: publishedRoot } = await priceFixtureSite();
      await audit(
        publishedRoot,
        published.map(({ code }) => code),
        fixtureSite,
      );
    }
    for (const { code, fixture: languageFixture } of installedLanguages) {
      if (publishedLanguages.includes(code)) continue;
      const { root: installedRoot } = await priceFixtureSite(
        {},
        { languageFixture },
      );
      await audit(installedRoot, [code], fixtureSite);
    }
    if (publishedLanguages.length > 0) {
      await audit(
        root,
        publishedLanguages,
        createPriceSite(await readPriceSiteInputs(root)),
      );
    }
  },
);
