import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test, { after, before } from 'node:test';

import { Pool } from 'pg';

import { ensureAppBuild, inputPaths } from '../scripts/ci/app-build.mjs';
import { marketingOptInWordingByVersion } from '../src/copy/marketing.ts';
import { memberStatusCopy } from '../src/copy/member-status.ts';
import { partnersCopy } from '../src/copy/partners.ts';
import { signupFormCopy } from '../src/copy/signup.ts';
import { flagCacheTtlMilliseconds } from '../src/server/flags/service.ts';
import { currentRulesFromFiles } from '../src/server/giveaway/current-rules-file.ts';
import { deriveEmailToken } from '../src/server/verification/token-derivation.ts';
import { startAppServer } from './helpers/listen-port.mjs';

// E11.8-06: the age statement, the boxes and the giveaway status on every
// surface, served by the real built app. The published rules retire the 18+
// giveaway box (founder decision 2026-12-13): the giveaway is for people aged
// 13 and over, no form offers the box, and every verified member enters. Off,
// every signup placement is the 18+ waitlist form, stating the giveaway's
// age; with `waitlist.age_13` on, every surface that states the joining age
// says "13 and over", the 16+ marketing box carries its new version, and /me
// states each member's real entry status. A build whose rules still use the
// box keeps the partner copy for that case under test.

const execFileAsync = promisify(execFile);
const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const adminUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://valstara:valstara-local-only@127.0.0.1:5434/postgres';
const appPassword =
  process.env.VALSTARA_APP_DB_PASSWORD ?? 'valstara-app-local-only';
const thirteen = signupFormCopy.ageThirteen;
const signupPlacements = ['/', '/prices/spotify/sweden'];
// The hero form and the sticky bar; the landing also closes with the form.
const formLines = (path) => (path === '/' ? 3 : 2);

let admin;
let database;
let databaseName;
let server;
let appOptions;
const members = {};
const tokens = {};

before(async () => {
  await ensureAppBuild();
  databaseName = `valstara_age13_render_${randomUUID().replaceAll('-', '')}`;
  admin = new Pool({ connectionString: adminUrl });
  await admin.query(`CREATE DATABASE "${databaseName}"`);
  const url = new URL(adminUrl);
  url.pathname = `/${databaseName}`;
  await execFileAsync(
    'npx',
    ['tsx', 'src/server/db/run-migrations.ts', 'e11-8-06-rendered-test'],
    {
      cwd: projectRoot,
      env: {
        ...process.env,
        MIGRATION_DATABASE_URL: url.toString(),
        VALSTARA_APP_DB_PASSWORD: appPassword,
      },
    },
  );
  database = new Pool({ connectionString: url.toString() });
  // Three verified members: one admitted at 13 who skipped the box, one who
  // joined at 18 before the flag and holds an entry without it, and one who
  // ticked the box and holds an entry.
  const member = async (label, admission, optIn, entries) => {
    const id = randomUUID();
    await database.query(
      `INSERT INTO subscriber (id, email, email_normalised, email_domain, status,
         verified_at, created_at, referral_code, admission_age_policy,
         giveaway_opt_in_at, giveaway_opt_in_source)
       VALUES ($1, $2, $2, 'example.test', 'verified', $3, $3, $4, $5, $6, $7)`,
      [
        id,
        `age13-${label}@example.test`,
        new Date('2026-10-06T09:00:00.000Z'),
        `AGE${label.toUpperCase().padEnd(9, 'X').slice(0, 9)}`,
        admission,
        optIn ? new Date('2026-10-06T09:00:00.000Z') : null,
        optIn ? 'signup' : null,
      ],
    );
    for (let index = 0; index < entries; index += 1)
      await database.query(
        `INSERT INTO giveaway_entry (id, subscriber_id, method, entries,
           rules_version, rules_sha256)
         VALUES ($1, $2, 'base', 1, 'VAL-GW-LAUNCH-20261126-r1', $3)`,
        [randomUUID(), id, Buffer.alloc(32, 7)],
      );
    const tokenId = randomUUID();
    const token = deriveEmailToken(tokenId, process.env.EMAIL_TOKEN_SECRET);
    await database.query(
      `INSERT INTO verification_token (id, subscriber_id, token_hash, purpose, expires_at)
       VALUES ($1, $2, $3, 'status', '2099-01-01')`,
      [tokenId, id, createHash('sha256').update(token).digest()],
    );
    members[label] = id;
    tokens[label] = token;
  };
  await member('skipped', '13_plus', false, 0);
  await member('earlier', '18_plus', false, 1);
  await member('ticked', '13_plus', true, 1);
  appOptions = {
    label: 'E11.8-06 rendered',
    cwd: projectRoot,
    env: (port) => ({
      ADMIN_CREDENTIAL: 'age13-rendered-admin-credential-32-chars',
      ADMIN_TOTP_SECRET: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      DATABASE_URL: (() => {
        const appUrl = new URL(url);
        appUrl.username = 'valstara_app';
        appUrl.password = appPassword;
        return appUrl.toString();
      })(),
      EMAIL_BASE_URL: `http://127.0.0.1:${port}`,
      IP_PREFIX_PEPPER: 'age13-rendered-prefix-pepper',
      REFERRAL_SIGNING_SECRET: 'age13-rendered-referral-secret',
      RESEND_API_KEY: 'age13-rendered-resend-key',
      RESEND_DKIM_EXPECTED_VALUE: 'p=test-public-key',
      RESEND_KEY_MODE: 'test',
      RESEND_RSEND_CNAME_EXPECTED_TARGET: 'rsend-euw1.forge.rmta.net',
      RESEND_SEND_CNAME_EXPECTED_TARGET: 'send.forge.rmta.net',
      RESEND_SENDING_DOMAIN: 'send.valstara.com',
      TURNSTILE_SECRET_KEY: 'age13-rendered-turnstile-secret',
      HOST: '127.0.0.1',
    }),
  };
  server = await startAppServer(appOptions);
});

after(async () => {
  await server?.stop();
  await database?.end();
  if (admin !== undefined) {
    await admin.query(
      'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1',
      [databaseName],
    );
    await admin.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
    await admin.end();
  }
});

async function setFlags(values) {
  for (const [key, enabled] of Object.entries(values))
    await database.query(
      `INSERT INTO campaign_flag (key, enabled, updated_by)
       VALUES ($1, $2, 'e11-8-06-test')
       ON CONFLICT (key) DO UPDATE SET enabled = EXCLUDED.enabled`,
      [key, enabled],
    );
  await new Promise((resolve) =>
    globalThis.setTimeout(resolve, flagCacheTtlMilliseconds + 500),
  );
}

async function page(path, app = server) {
  const response = await globalThis.fetch(
    `http://127.0.0.1:${app.port}${path}`,
    { signal: globalThis.AbortSignal.timeout(15_000) },
  );
  assert.equal(response.status, 200, path);
  return response.text();
}

function decode(text) {
  return text
    .replace(/&#39;|’/gu, "'")
    .replace(/&amp;/gu, '&')
    .replace(/&quot;/gu, '"');
}

/** The text of every element matching the opening-tag pattern. */
function texts(html, opening, tag) {
  return [
    ...html.matchAll(
      new RegExp(`<${tag}\\b[^>]*${opening}[^>]*>([\\s\\S]*?)</${tag}>`, 'gu'),
    ),
  ].map((match) =>
    decode(match[1].replace(/<[^>]+>/gu, ''))
      .replace(/\s+/gu, ' ')
      .trim(),
  );
}

/** Every `<input>` tag in the signup form, as written. */
function inputs(html) {
  const start = html.indexOf('<form action="/api/signup"');
  const end = html.indexOf('</form>', start);
  assert.ok(start > 0 && end > start, 'the signup form is present');
  return [...html.slice(start, end).matchAll(/<input\b[^>]*>/gu)].map(
    (match) => match[0],
  );
}

const ageLines = (html) => texts(html, 'class="signup-age"', 'p');
const membership = (html) =>
  texts(html, 'data-partner-membership', 'p')[0] ?? '';
/** The giveaway fact's value on /me's status card, or null without one. */
const fact = (html) => {
  const match = html.match(
    /data-member-field="giveawayEntries"[^>]*>[\s\S]*?<dd\b[^>]*>([\s\S]*?)<\/dd>/u,
  );
  return match === null
    ? null
    : decode(match[1].replace(/<[^>]+>/gu, ''))
        .replace(/\s+/gu, ' ')
        .trim();
};

test('flag off: every signup placement states the 13+ age of the giveaway alone, with no giveaway box and no age field', async () => {
  await setFlags({ 'giveaway.open': true });
  for (const path of signupPlacements) {
    const html = await page(path);
    const lines = ageLines(html);
    assert.equal(lines.length, formLines(path), path);
    for (const line of lines) {
      assert.ok(
        line.startsWith(
          `${signupFormCopy.giveawayAgeStatementThirteen} ${signupFormCopy.freeEntryDisclosure}`,
        ),
        line,
      );
      assert.doesNotMatch(line, /18 and over/u);
    }
    const fields = inputs(html);
    assert.equal(
      fields.filter((tag) => /name="giveaway_opt_in"/u.test(tag)).length,
      0,
    );
    assert.equal(
      fields.filter((tag) => /name="age_policy"/u.test(tag)).length,
      0,
    );
    assert.ok(
      fields.some((tag) => /name="marketing_opt_in"[^>]*value="v4"/u.test(tag)),
    );
    assert.ok(
      decode(html).includes(marketingOptInWordingByVersion.v4),
      `${path}: the 18+ marketing wording`,
    );
    assert.doesNotMatch(decode(html), /16 or over/u);
  }
  // D-050 unchanged: confirming joins the waitlist and enters the giveaway.
  const apply = membership(await page('/partners/apply'));
  assert.ok(
    apply.startsWith(
      `${partnersCopy.apply.membership.waitlistAndGiveaway} ${partnersCopy.apply.ageStatement}`,
    ),
    apply,
  );
});

test('flag off: /me states the real entry count, offers no box, and pauses new marketing grants for a member admitted at 13', async () => {
  // A member admitted at 13 without the box is entered under rules that
  // retire it: /me never calls them not entered, and shows their count once
  // reconciliation adds their entry.
  const skipped = await page(`/me?t=${encodeURIComponent(tokens.skipped)}`);
  assert.equal(fact(skipped), null);
  assert.ok(
    !decode(skipped).includes(memberStatusCopy.authenticated.notEntered),
  );
  assert.doesNotMatch(skipped, /<form\b[^>]*data-giveaway-form/u);
  assert.match(skipped, /<p\b[^>]*data-marketing-paused/u);
  assert.doesNotMatch(skipped, /<button\b[^>]*data-marketing-switch/u);
  assert.ok(decode(skipped).includes(memberStatusCopy.marketing.grantPaused));
  const earlier = await page(`/me?t=${encodeURIComponent(tokens.earlier)}`);
  assert.equal(fact(earlier), '1');
  assert.doesNotMatch(
    earlier,
    /<form\b[^>]*data-giveaway-form|<p\b[^>]*data-marketing-paused/u,
  );
  assert.match(earlier, /<button\b[^>]*data-marketing-switch/u);
  assert.doesNotMatch(earlier, /name="marketing_age_affirmed"/u);
});

test('partner and ambassador application copy offers only a waitlist join before the giveaway entry period', async () => {
  const clock = `data:text/javascript,${encodeURIComponent(`
    import { mock } from 'node:test';
    mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-26T23:59:59.999Z') });
  `)}`;
  for (const ageThirteen of [false, true]) {
    await setFlags({ 'giveaway.open': true, 'waitlist.age_13': ageThirteen });
    const beforeEntries = await startAppServer({
      ...appOptions,
      label: 'E11.8-06 before entries open',
      nodeArguments: ['--import', clock],
      env: (port) => ({
        ...appOptions.env(port),
        WAITLIST_LIVE_AT: '2026-11-27T00:00:00.000Z',
      }),
    });
    try {
      const html = await page('/partners/apply', beforeEntries);
      assert.equal(
        membership(html),
        `${partnersCopy.apply.membership.waitlist}${ageThirteen ? '' : ` ${partnersCopy.apply.ageStatement}`}`,
      );
      assert.match(html, /name="age_confirmed"/u);
    } finally {
      await beforeEntries.stop();
    }
  }
});

test('flag off: an application promises only a waitlist join when the published rules require the box', async () => {
  await setFlags({ 'giveaway.open': true, 'waitlist.age_13': false });
  const root = await mkdtemp(join(tmpdir(), 'valstara-age-rules-'));
  let fixtureServer;
  try {
    for (const path of inputPaths) {
      const target = join(root, path);
      await mkdir(dirname(target), { recursive: true });
      await cp(join(projectRoot, path), target, { recursive: true });
    }
    await symlink(
      join(projectRoot, 'node_modules'),
      join(root, 'node_modules'),
    );
    // Set the metadata only on the isolated build: rules that require the
    // box in place of retiring it. The article and its hash remain intact.
    const rulesDirectory = join(root, 'src/content/giveaway-rules');
    const { rulesVersion } = await currentRulesFromFiles(rulesDirectory);
    const revision = join(rulesDirectory, `${rulesVersion}.md`);
    const source = await readFile(revision, 'utf8');
    assert.doesNotMatch(source, /^entryRequiresGiveawayBox:/mu);
    assert.match(source, /^entryWithoutGiveawayBox: true\n/mu);
    await writeFile(
      revision,
      // The key stays, so the translations' frontmatter still matches.
      source
        .replace(
          /^entryWithoutGiveawayBox: true\n/mu,
          'entryWithoutGiveawayBox: false\n',
        )
        .replace(
          /^---\n/u,
          '$&"entryRequiresGiveawayBox": true # required to enter\n',
        ),
    );
    await execFileAsync('npm', ['run', 'build'], {
      cwd: root,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    });
    fixtureServer = await startAppServer({
      ...appOptions,
      label: 'E11.8-06 box-required rules',
      cwd: root,
    });
    const html = await page('/partners/apply', fixtureServer);
    assert.equal(
      membership(html),
      `${partnersCopy.apply.membership.waitlist} ${partnersCopy.apply.ageStatement}`,
    );
    assert.match(html, /name="age_confirmed"/u);
  } finally {
    await fixtureServer?.stop();
    await rm(root, { recursive: true, force: true });
  }
});

test('flag on: every signup placement says 13 and over once, offers no giveaway box, and carries the unticked 16+ marketing box and its policy', async () => {
  await setFlags({ 'giveaway.open': true, 'waitlist.age_13': true });
  for (const path of signupPlacements) {
    const html = await page(path);
    const lines = ageLines(html);
    assert.equal(lines.length, formLines(path), path);
    for (const line of lines) {
      assert.ok(
        line.startsWith(
          `${thirteen.ageStatement} ${signupFormCopy.freeEntryDisclosure}`,
        ),
        line,
      );
      assert.doesNotMatch(line, /18 and over|giveaway is for people/u);
    }
    const fields = inputs(html);
    assert.equal(
      fields.filter((tag) => /name="giveaway_opt_in"/u.test(tag)).length,
      0,
      `${path}: no giveaway box`,
    );
    const marketing = fields.filter((tag) =>
      /name="marketing_opt_in"/u.test(tag),
    );
    assert.equal(marketing.length, 1, `${path}: one marketing box`);
    assert.match(marketing[0], /type="checkbox"/u);
    assert.doesNotMatch(marketing[0], /\bchecked\b|\brequired\b/u);
    assert.match(marketing[0], /value="v5"/u);
    assert.ok(
      fields.some((tag) => /name="age_policy"[^>]*value="13_plus"/u.test(tag)),
    );
    const text = decode(html);
    assert.ok(!text.includes(thirteen.giveawayOptIn), `${path}: no box label`);
    assert.ok(text.includes(marketingOptInWordingByVersion.v5), path);
    assert.ok(!text.includes(marketingOptInWordingByVersion.v4), path);
    assert.doesNotMatch(text, /Open to people aged 18 and over/u);
  }
  // The landing's giveaway card says 13 and over.
  assert.match(decode(await page('/')), /No purchase necessary · 13 and over/u);
  // The application: joining enters the giveaway, with no 18+ statement.
  const apply = membership(await page('/partners/apply'));
  assert.ok(
    apply.startsWith(partnersCopy.apply.membership.waitlistAndGiveaway),
    apply,
  );
  assert.ok(!apply.includes(partnersCopy.apply.ageStatement), apply);
});

test('flag on: /me shows each member their real entry count and offers no giveaway box', async () => {
  const skipped = decode(
    await page(`/me?t=${encodeURIComponent(tokens.skipped)}`),
  );
  assert.equal(fact(skipped), null);
  assert.doesNotMatch(skipped, /<form[^>]*action="\/api\/me\/giveaway"/u);
  assert.doesNotMatch(skipped, /<input\b[^>]*name="giveaway_opt_in"/u);
  assert.ok(!skipped.includes(memberStatusCopy.authenticated.notEntered));
  // The 16+ marketing wording and its affirmation.
  assert.ok(skipped.includes(memberStatusCopy.marketing.sixteen.wording));
  assert.match(
    skipped,
    /<input\b[^>]*name="marketing_age_affirmed"[^>]*\brequired\b/u,
  );
  assert.doesNotMatch(skipped, /<p\b[^>]*data-marketing-paused/u);

  for (const label of ['earlier', 'ticked']) {
    const html = decode(
      await page(`/me?t=${encodeURIComponent(tokens[label])}`),
    );
    assert.equal(fact(html), '1', label);
    assert.doesNotMatch(html, /<form\b[^>]*data-giveaway-form/u, label);
    assert.ok(!html.includes(memberStatusCopy.giveaway.bodyHeld), label);
  }
});
