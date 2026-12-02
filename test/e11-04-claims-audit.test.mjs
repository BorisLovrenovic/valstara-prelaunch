import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test, { before } from 'node:test';
import { fileURLToPath } from 'node:url';
import productsShowcase from './fixtures/products-showcase.json' with { type: 'json' };
import { landingCopy } from '../src/copy/landing.ts';
import { ensureAppBuild } from '../scripts/ci/app-build.mjs';
import { giveawayCard, renderLanding } from './helpers/landing-render.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const currentVersion = 'VAL-GW-LAUNCH-20261126-r1';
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

test('full-site customer copy, including email templates, has no forbidden or placeholder prose', async () => {
  const policy = JSON.parse(
    await readFile(join(root, 'scripts/forbidden-copy.json'), 'utf8'),
  );
  const sources = await customerSources();
  for (const { path, source } of sources) {
    for (const { term } of policy.entries)
      assert.ok(
        !source.toLowerCase().includes(term),
        `${path}: forbidden ${term}`,
      );
    assert.doesNotMatch(
      source,
      /\b(?:TODO|TBD|lorem ipsum|dummy product|insert (?:text|copy)|replace this text)\b/iu,
      path,
    );
  }
  const gate = spawnSync(process.execPath, ['scripts/ci/security-gates.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(gate.status, 0, `${gate.stdout}\n${gate.stderr}`);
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

test('E11.8-05: the current revision changes only the dates and metadata of the revision it copies', async () => {
  const source = await readFile(
    join(rulesDirectory, `${representativeCorrection}.md`),
    'utf8',
  );
  const current = await readFile(
    join(rulesDirectory, `${currentVersion}.md`),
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
      `rulesVersion: ${currentVersion}`,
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

test('E11.8-05: no current surface states the superseded giveaway dates', async () => {
  const oldDates =
    /\b(?:1|2) March 2027\b|\b1 April 2027\b|\b(?:1|2) Mar 2027\b|\b1 Apr 2027\b|2027-03-0[12]|2027-04-01/u;
  // The copy layer, every content file except the archived revisions, and
  // the email templates.
  for (const { path, source } of await customerSources()) {
    if (
      path.startsWith(join('src/content/giveaway-rules')) &&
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
  const archived = pages.filter(
    (name) =>
      name.includes('giveaway/rules/VAL-GW-') && !name.includes(currentVersion),
  );
  assert.equal(archived.length, 3, archived.join(', '));
  let checked = 0;
  for (const name of pages) {
    if (archived.includes(name)) continue;
    const html = await readFile(join(client, name), 'utf8');
    assert.doesNotMatch(html, oldDates, name);
    checked += 1;
  }
  assert.ok(
    pages.some((name) => name === join('giveaway/rules/index.html')),
    'the current rules page is built',
  );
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
  assert.match(rules, /18 or older/u);
  assert.match(signup, /aged 18 and over/u);
  assert.match(award, /18 or older/u);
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
  assert.match(rules, /€300/u);
  assert.match(rules, /€1,500/u);
  const rendered = await renderLanding({
    flags: [{ key: 'giveaway.open', enabled: true }],
  });
  const card = giveawayCard(rendered.body);
  assert.equal(
    /<h3[^>]*>([^<]+)<\/h3>/u.exec(card)?.[1],
    `${count} bundles worth about €${value} each`,
    'the visible heading matches the current prize figures',
  );
  assert.equal([...card.matchAll(/data-prize-tile/gu)].length, count);
  const drawDate = /Winners are drawn on \*\*([^*]+)\*\*/u.exec(rules)?.[1];
  assert.ok(drawDate, 'the published rules state the draw date');
  assert.ok(card.includes(`Draw on ${drawDate}`));
  assert.ok(card.includes(landingCopy.rewards.freeEntry));
  assert.ok(card.includes(landingCopy.rewards.age));
  assert.equal(landingCopy.rewards.freeEntry, 'No purchase necessary');
  assert.equal(landingCopy.rewards.age, '18 and over');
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
  assert.equal(p8.length, 33, 'the P8 record lists 33 current providers');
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
  for (const name of ['World of Warcraft', 'AION2']) {
    const entry = p8.find((provider) => provider.name === name);
    assert.ok(entry);
    assert.ok(!body.includes(entry.logo), `${name} has no landing logo`);
    assert.ok(!body.includes(`alt="${name}"`), `${name} has no tile`);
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
  const heroBanners = [...body.matchAll(/data-hero-banner="([^"]+)"/gu)];
  assert.ok(heroBanners.length > 0, 'hero banners render');
  for (const [, name] of heroBanners)
    assert.ok(
      p8.some((provider) => provider.name === name.replaceAll('&amp;', '&')),
      `hero banner ${name} is a confirmed provider`,
    );
});

// E11.9-04: the hero's price cards publish prices and savings claims. Each
// card's list price is the plan's published list price for its market, in
// that market's currency; a Valstara price and its saving appear only with
// `prices.valstara_comparison` on and equal the price page's own comparison;
// and with the flag off no Valstara price, saving or "up to" line renders.
test('E11.9-04: every hero price card figure matches the published price data, in its market and currency, with no saving while the flag is off', async () => {
  const { readPriceSiteInputs } = await import('../src/server/prices/files.ts');
  const { createPriceSite } = await import('../src/server/prices/site.ts');
  const inputs = await readPriceSiteInputs(root);
  const site = createPriceSite(inputs);
  const attribute = (tag, name) =>
    new RegExp(`\\b${name}="([^"]*)"`, 'u').exec(tag)?.[1] ?? null;
  for (const comparisonOn of [false, true]) {
    const { body } = await renderLanding({
      flags: comparisonOn
        ? [{ key: 'prices.valstara_comparison', enabled: true }]
        : [],
    });
    const cards = [
      ...body.matchAll(/(<li\b[^>]*\bhero-card\b[^>]*>)([\s\S]*?)<\/li>/gu),
    ];
    assert.equal(cards.length, 3, 'three hero price cards');
    let savings = 0;
    for (const [, tag, html] of cards) {
      const service = attribute(tag, 'data-hero-service');
      const plan = attribute(tag, 'data-hero-plan');
      const term = Number(attribute(tag, 'data-hero-term'));
      const market = inputs.markets.markets.find(
        (item) => item.code === attribute(tag, 'data-hero-market'),
      );
      assert.ok(market, `${service} names a configured market`);
      const route = site.route(`/prices/${service}/${market.slug}`);
      assert.ok(route?.kind === 'generated', `${service} is published`);
      const row = route.rows.find((item) => item.planId === plan);
      assert.ok(row, `${service} ${plan} has a published list price`);
      assert.equal(row.currency, market.currency);
      assert.match(
        html,
        new RegExp(`>${market.name} list price<`, 'u'),
        `${service} names its market`,
      );
      assert.ok(
        html.includes(`data-list-amount="${row.amount}"`) &&
          html.includes(`${row.priceText}<`),
        `${service} shows its published list price, ${row.priceText}`,
      );
      const valstara = /data-valstara-amount="([^"]+)"/u.exec(html);
      if (valstara === null) {
        assert.doesNotMatch(html, /data-below-percent=/u);
        assert.ok(html.includes(landingCopy.hero.cards.delivered));
        assert.ok(html.includes(landingCopy.hero.cards.guarantee));
        continue;
      }
      savings += 1;
      assert.ok(comparisonOn, 'a saving shows only with the flag on');
      const comparison = route.valstara?.rows.find(
        (item) => item.planId === plan && item.termMonths === term,
      );
      assert.ok(comparison, `${service}'s saving is the page's comparison`);
      assert.equal(valstara[1], comparison.valstaraAmount);
      assert.ok(
        html.includes(`data-below-percent="${comparison.belowPercent}"`),
      );
    }
    if (!comparisonOn) {
      assert.equal(savings, 0);
      assert.doesNotMatch(
        body,
        /data-valstara-amount=|data-below-percent=|data-hero-up-to=/u,
        'no Valstara price, saving or "up to" line with the flag off',
      );
    }
    if (savings < 2) assert.doesNotMatch(body, /data-hero-up-to=/u);
  }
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
  // The founder's coupon ladder (2026-11-17), as configuration and as the
  // referral module records it; E11.7-03 retired the tier-1 discount (D-047).
  assert.deepEqual(couponLadder, {
    unlocks: [3, 21, 39],
    stepReferrals: 3,
    stepPercent: 5,
    maximumPercent: 30,
    publicLaunchDate: '2027-10-01',
    expiryYears: 5,
  });
  const [first, second, third] = couponLadder.unlocks;
  assert.ok(
    referral.includes(
      `Coupons unlock at ${first}, ${second} and ${third} confirmed, non-voided referrals, start at ${couponLadder.stepPercent}%, rise ${couponLadder.stepPercent}% every ${couponLadder.stepReferrals} referrals and stop at ${couponLadder.maximumPercent}%`,
    ),
    'the referral module states the ladder',
  );
  assert.ok(
    referral.includes(
      `**Coupon ladder** (\`couponLadder\`): unlocks at \`[${couponLadder.unlocks.join(', ')}]\` (one coupon each), \`stepReferrals = ${couponLadder.stepReferrals}\`, \`stepPercent = ${couponLadder.stepPercent}\`, \`maximumPercent = ${couponLadder.maximumPercent}\`, \`publicLaunchDate = '${couponLadder.publicLaunchDate}'\`, \`expiryYears = ${couponLadder.expiryYears}\``,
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
  assert.ok(
    visible.includes(
      'Early access opens after the giveaway awards are resolved and we verify the handover to the store.',
    ),
  );
  assert.doesNotMatch(
    visible,
    /early access (?:opens |starts )?(?:in|from|on) [^.!?]*2027/iu,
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
  assert.ok(
    access.includes(
      `The first ${waveOne.maximumVerificationOrder.toLocaleString('en-US')} verified members are in.`,
    ),
  );
  assert.ok(
    access.includes(
      `After that, ${waveOneReferralThreshold} confirmed referrals get you in.`,
    ),
  );
  assert.ok(
    access.includes(
      `First ${waveOne.maximumVerificationOrder.toLocaleString('en-US')} verified`,
    ),
  );
  assert.ok(access.includes('Wave 1 · Early access'));
  assert.ok(access.includes('After handover'));
  assert.ok(
    access.includes(
      'Early access opens after the giveaway awards are resolved and we verify the handover to the store.',
    ),
  );

  const coupon = row('referral');
  const ladder = landingLadder();
  for (const sentence of [ladder.steps, ladder.moreCoupons, ladder.held]) {
    assert.ok(coupon.includes(sentence), sentence);
  }
  assert.ok(coupon.includes(`Coupons up to ${couponLadder.maximumPercent}%`));
  assert.ok(
    coupon.includes(
      `${couponLadder.stepPercent}% every ${couponLadder.stepReferrals} more confirmed referrals, up to ${couponLadder.maximumPercent}%`,
    ),
  );
  assert.ok(coupon.includes(`at ${second} and ${third}`));
  assert.ok(
    coupon.includes(
      `first order, for ${couponLadder.expiryYears} years after launch`,
    ),
  );
  const levels = Math.ceil(
    couponLadder.maximumPercent / couponLadder.stepPercent,
  );
  assert.equal([...coupon.matchAll(/data-coupon-step/gu)].length, levels);
  for (let level = 0; level < levels; level += 1) {
    const count = first + level * couponLadder.stepReferrals;
    const percent = Math.min(
      (level + 1) * couponLadder.stepPercent,
      couponLadder.maximumPercent,
    );
    assert.ok(coupon.includes(`${percent}% at ${count} confirmed referrals`));
  }
  for (const count of [second, third])
    assert.ok(coupon.includes(`${count} referrals`));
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
    /places their first order, and last \$\{expiryYears\} years after launch/u,
  );
  assert.match(
    ladderCopy,
    /places a first order, for \$\{expiryYears\} years after launch/u,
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
    new RegExp(`first order, and last ${couponLadder.expiryYears} years`, 'u'),
  );
});
