import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import fc from 'fast-check';

import { runMigrations } from '../src/server/db/migration.ts';
import { createPool, type DatabasePool } from '../src/server/db/pool.ts';
import { withTransaction } from '../src/server/db/transaction.ts';
import {
  couponLevelSql,
  couponPercentSql,
  friendCouponPercentSql,
  createReferralCouponRepository,
  referralCouponInsertBatch,
} from '../src/server/db/referral-coupon.ts';
import {
  computeCouponLadder,
  couponCount,
  couponExpiresAt,
  couponLadder,
  couponLevel,
  couponPercent,
  friendCouponPercent,
  type AccessWindow,
  type CouponLadder,
} from '../src/server/referral/config.ts';
import {
  couponTransition,
  couponTransitions,
  prelaunchRewardTransitions,
} from '../src/server/referral/reward-state.ts';
import type { ReferralRewardConfiguration } from '../src/server/referral/rewards.ts';
import { createReferralService } from '../src/server/referral/service.ts';
import { createReferralVoidService } from '../src/server/referral/void.ts';

// E11.7-03: the coupon ladder and wave 1 replace the milestone tiers; the
// founder's decision of 2026-12-13 turns the ladder into one referral coupon
// per referral, with one for the friend. Every database test runs against a
// real, freshly migrated database, with runtime calls made as the
// least-privilege application role.

const defaultDatabaseUrl =
  'postgresql://valstara:valstara-local-only@127.0.0.1:5434/postgres';
const applicationRolePassword =
  process.env.VALSTARA_APP_DB_PASSWORD ?? 'valstara-app-local-only';
const ladderMigration = '0061-coupon-ladder.sql';
const migrationDirectory = fileURLToPath(
  new URL('../src/server/db/migrations/', import.meta.url),
);
const perReferralMigration = '0079-referral-coupon-per-referral.sql';
const now = new Date('2026-11-21T12:00:00.000Z');
const founder = 'admin.operator';
// Confirmations get increasing times, so a referrer's friends rank in the
// order they confirmed (a friend's coupon depends on that order).
let clock = 0;
const tick = () => new Date(now.getTime() + (clock += 1) * 1_000);

interface Fixture {
  readonly app: DatabasePool;
  readonly owner: DatabasePool;
  dispose(): Promise<void>;
}

async function createFixture(
  beforeLadder?: (owner: DatabasePool) => Promise<void>,
  beforeMigration: string = ladderMigration,
): Promise<Fixture> {
  const databaseName = `valstara_e11703_${randomUUID().replaceAll('-', '')}`;
  const adminUrl = new URL(process.env.TEST_DATABASE_URL ?? defaultDatabaseUrl);
  const databaseUrl = new URL(adminUrl);
  databaseUrl.pathname = `/${databaseName}`;
  const admin = createPool(adminUrl.toString());
  await admin.execute({ text: `CREATE DATABASE "${databaseName}"` });
  const owner = createPool(databaseUrl.toString());

  if (beforeLadder !== undefined) {
    // Migrate to the release before the ladder, seed, then apply it and every
    // later migration.
    const directory = await mkdtemp(join(tmpdir(), 'valstara-e11703-'));
    try {
      await cp(migrationDirectory, directory, {
        filter: (source) => {
          const name = basename(source);
          return !name.endsWith('.sql') || name < beforeMigration;
        },
        recursive: true,
      });
      await runMigrations(owner, {
        applicationRolePassword,
        directory,
        release: 'e11-7-03-before',
      });
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
    await beforeLadder(owner);
  }
  await runMigrations(owner, {
    applicationRolePassword,
    release: 'e11-7-03-test',
  });

  const appUrl = new URL(databaseUrl);
  appUrl.username = 'valstara_app';
  appUrl.password = applicationRolePassword;
  const app = createPool(appUrl.toString());
  return {
    app,
    owner,
    async dispose() {
      await app.close();
      await owner.close();
      await admin.execute({
        text: `DROP DATABASE "${databaseName}" WITH (FORCE)`,
      });
      await admin.close();
    },
  };
}

/** A verified member whose verification order gave them `window`. */
async function member(
  owner: DatabasePool,
  window: AccessWindow | null = 'wave-3',
): Promise<string> {
  const id = randomUUID();
  await owner.execute({
    text: `
      INSERT INTO subscriber (
        id, email, email_normalised, email_domain, status, verified_at,
        verification_order_window, access_window
      )
      VALUES ($1, $2, $2, 'example.test', 'verified', $3, $4, $4)
    `,
    values: [id, `${id}@example.test`, now, window],
  });
  return id;
}

/** A verified friend with an attributed edge to the referrer. */
async function pendingFriend(
  owner: DatabasePool,
  referrerId: string,
): Promise<string> {
  const friendId = await member(owner, 'wave-4');
  await owner.execute({
    text: `
      INSERT INTO referral_edge (id, referrer_id, referred_id, state, reward_state)
      VALUES ($1, $2, $3, 'attributed', 'none')
    `,
    values: [randomUUID(), referrerId, friendId],
  });
  return friendId;
}

async function confirmFriends(
  f: Fixture,
  referrerId: string,
  count: number,
  rewards?: ReferralRewardConfiguration,
): Promise<string[]> {
  const service = createReferralService(f.app, { rewards });
  const friends: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const friendId = await pendingFriend(f.owner, referrerId);
    await service.confirm(friendId, tick());
    friends.push(friendId);
  }
  return friends;
}

interface StoredLadder {
  readonly confirmed: number;
  readonly window: string | null;
  readonly coupons: readonly {
    readonly number: number;
    readonly percent: number | null;
    readonly state: string;
  }[];
}

async function stored(
  database: DatabasePool,
  subscriberId: string,
): Promise<StoredLadder> {
  const row = await database.readOne<{
    confirmed_referrals: number;
    access_window: string | null;
  }>({
    text: 'SELECT confirmed_referrals, access_window FROM subscriber WHERE id = $1',
    values: [subscriberId],
  });
  const coupons = await database.list<{
    number: number;
    percent: number | null;
    state: string;
  }>(
    {
      text: `SELECT coupon_number AS number, percent, state
             FROM referral_coupon WHERE subscriber_id = $1
             ORDER BY coupon_number`,
      values: [subscriberId],
    },
    200,
  );
  return {
    confirmed: row?.confirmed_referrals ?? -1,
    window: row?.access_window ?? null,
    coupons,
  };
}

function held(...percents: number[]) {
  return percents.map((percent, index) => ({
    number: index + 1,
    percent,
    state: 'held',
  }));
}

/** The held coupons the configured ladder gives a count. */
function earned(count: number, ladder: CouponLadder = couponLadder) {
  return held(
    ...computeCouponLadder(count, ladder).map((coupon) => coupon.percent),
  );
}

/** The coupons a referrer's friends hold, keyed by friend. */
async function friendCoupons(
  database: DatabasePool,
  referrerId: string,
): Promise<Record<string, { percent: number | null; state: string }>> {
  const rows = await database.list<{
    friend: string;
    percent: number | null;
    state: string;
  }>(
    {
      text: `SELECT coupon.subscriber_id::text AS friend, coupon.percent, coupon.state
             FROM referral_friend_coupon coupon
             JOIN referral_edge edge ON edge.id = coupon.edge_id
             WHERE edge.referrer_id = $1
             ORDER BY edge.confirmed_at, edge.id`,
      values: [referrerId],
    },
    200,
  );
  return Object.fromEntries(
    rows.map(({ friend, percent, state }) => [friend, { percent, state }]),
  );
}

test('the transition enumeration: no coupon transition reaches settled, and the database refuses one', async () => {
  // Every transition a coupon can make here, enumerated as E4-06's test
  // enumerates the reward transitions into `settled`.
  assert.deepEqual(couponTransitions, [
    { from: 'none', source: 'recompute', to: 'held' },
    { from: 'held', source: 'recompute', to: 'held' },
    { from: 'held', source: 'recompute', to: 'void' },
    { from: 'void', source: 'recompute', to: 'held' },
  ]);
  assert.ok(
    couponTransitions.every(
      (transition) => (transition.to as string) !== 'settled',
    ),
  );
  for (const from of ['none', 'held', 'void'] as const) {
    assert.throws(() => couponTransition(from, 'settled'), /not allowed/u);
  }
  assert.throws(() => couponTransition('none', 'void'), /not allowed/u);
  // The reward transitions into `settled` are still only the cheap
  // confirmation reward (E4-06), so no coupon reaches it by that path either.
  assert.deepEqual(
    prelaunchRewardTransitions.filter(
      (transition) => transition.to === 'settled',
    ),
    [
      {
        classification: 'cheap',
        from: 'none',
        source: 'confirmation',
        to: 'settled',
      },
    ],
  );

  // In the application, only the coupon repository writes coupon state, the
  // member's and the friends' alike; erasure deletes rows.
  const sources: string[] = [];
  async function collect(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await collect(path);
      else if (/\.(?:ts|mjs|astro)$/u.test(entry.name)) sources.push(path);
    }
  }
  await collect(fileURLToPath(new URL('../src/', import.meta.url)));
  const writers: string[] = [];
  for (const path of sources) {
    const text = await readFile(path, 'utf8');
    if (/(?:INSERT INTO|UPDATE)\s+referral_(?:friend_)?coupon\b/u.test(text)) {
      writers.push(path.slice(path.lastIndexOf('/src/') + 1));
    }
  }
  assert.deepEqual(writers.sort(), ['src/server/db/referral-coupon.ts']);
  const repository = await readFile(
    new URL('../src/server/db/referral-coupon.ts', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(repository, /'settled'/u);

  const f = await createFixture();
  try {
    const referrerId = await member(f.owner);
    await confirmFriends(f, referrerId, 3);
    // The application role can neither store nor move a coupon to settled.
    await assert.rejects(
      f.app.execute({
        text: `UPDATE referral_coupon SET state = 'settled' WHERE subscriber_id = $1`,
        values: [referrerId],
      }),
      /check constraint/u,
    );
    await assert.rejects(
      f.app.execute({
        text: `INSERT INTO referral_coupon (id, subscriber_id, coupon_number, percent, state, created_at, updated_at)
               VALUES ($1, $2, 2, 5, 'settled', $3, $3)`,
        values: [randomUUID(), referrerId, now],
      }),
      /check constraint/u,
    );
    // A settled row with no percent passes the percent-shape check, so only
    // the state check can refuse it.
    await assert.rejects(
      f.app.execute({
        text: `UPDATE referral_coupon SET state = 'settled', percent = NULL WHERE subscriber_id = $1`,
        values: [referrerId],
      }),
      /violates check constraint "referral_coupon_state_check"/u,
    );
    await assert.rejects(
      f.app.execute({
        text: `INSERT INTO referral_coupon (id, subscriber_id, coupon_number, percent, state, created_at, updated_at)
               VALUES ($1, $2, 2, NULL, 'settled', $3, $3)`,
        values: [randomUUID(), referrerId, now],
      }),
      /violates check constraint "referral_coupon_state_check"/u,
    );
    // Nor can it change a coupon's owner or number.
    await assert.rejects(
      f.app.execute({
        text: 'UPDATE referral_coupon SET coupon_number = 9 WHERE subscriber_id = $1',
        values: [referrerId],
      }),
      /permission denied/u,
    );
    assert.deepEqual((await stored(f.owner, referrerId)).coupons, held(5));

    // A friend's coupon is held the same way: never settled, and never moved
    // to another friend or edge.
    const [fourth] = await confirmFriends(f, referrerId, 1);
    assert.deepEqual(await friendCoupons(f.owner, referrerId), {
      [fourth!]: { percent: 5, state: 'held' },
    });
    await assert.rejects(
      f.app.execute({
        text: `UPDATE referral_friend_coupon SET state = 'settled', percent = NULL
               WHERE subscriber_id = $1`,
        values: [fourth],
      }),
      /violates check constraint "referral_friend_coupon_state_check"/u,
    );
    for (const column of ['subscriber_id', 'edge_id']) {
      await assert.rejects(
        f.app.execute({
          text: `UPDATE referral_friend_coupon SET ${column} = ${column}
                 WHERE subscriber_id = $1`,
          values: [fourth],
        }),
        /permission denied/u,
      );
    }
  } finally {
    await f.dispose();
  }
});

test("the founder's table cases", () => {
  const percents = (count: number) =>
    computeCouponLadder(count).map((coupon) => coupon.percent);
  // Nothing below 3; the member's own 5% coupon at 3.
  assert.deepEqual(percents(0), []);
  assert.deepEqual(percents(2), []);
  assert.deepEqual(percents(3), [5]);
  // Referrals 4 to 6 each add a 5% coupon; 7 to 9 add 10%; and so on.
  assert.deepEqual(percents(4), [5, 5]);
  assert.deepEqual(percents(6), [5, 5, 5, 5]);
  assert.deepEqual(percents(7), [5, 5, 5, 5, 10]);
  assert.deepEqual(percents(12), [5, 5, 5, 5, 10, 10, 10, 15, 15, 15]);
  assert.equal(couponCount(12), 10);
  // The level reaches 30% at 18 and stays there.
  assert.equal(couponLevel(17), 25);
  assert.equal(couponLevel(18), 30);
  assert.equal(couponLevel(100), 30);
  assert.deepEqual(percents(21).slice(-4), [25, 30, 30, 30]);
  assert.equal(couponCount(100), 98);
  assert.equal(couponPercent(98), 30);
  // Every coupon is numbered in the order earned.
  assert.deepEqual(computeCouponLadder(5), [
    { number: 1, percent: 5 },
    { number: 2, percent: 5 },
    { number: 3, percent: 5 },
  ]);
  // A friend's coupon: none for the first 3, then the referrer's level
  // before them, the percent of the coupon the referrer earns with them.
  assert.deepEqual(
    [1, 2, 3, 4, 6, 7, 9, 10, 19, 50].map((position) =>
      friendCouponPercent(position),
    ),
    [null, null, null, 5, 5, 10, 10, 15, 30, 30],
  );
  for (let position = 4; position <= 40; position += 1) {
    assert.equal(
      friendCouponPercent(position),
      couponPercent(position - 2),
      `friend ${position} and the referrer's coupon for them`,
    );
  }
  // Five years after the configured public launch, 2027-12-12 (founder,
  // 2026-12-12).
  assert.equal(couponLadder.publicLaunchDate, '2027-12-12');
  assert.equal(couponExpiresAt().toISOString(), '2032-12-12T00:00:00.000Z');
  assert.throws(() => computeCouponLadder(-1), /non-negative/u);
  assert.throws(() => couponPercent(0), /positive/u);
  assert.throws(() => friendCouponPercent(0), /positive/u);
  assert.throws(
    () => computeCouponLadder(3, { ...couponLadder, ownCouponAt: 0 }),
    /own coupon/u,
  );
  assert.throws(
    () => computeCouponLadder(3, { ...couponLadder, maximumPercent: 101 }),
    /at most 100/u,
  );
});

test('the SQL coupon figures equal the TypeScript rule for every count and ladder', async () => {
  const f = await createFixture();
  try {
    const ladders: readonly CouponLadder[] = [
      couponLadder,
      {
        ...couponLadder,
        ownCouponAt: 2,
        stepReferrals: 1,
        stepPercent: 10,
        maximumPercent: 20,
      },
      {
        ...couponLadder,
        ownCouponAt: 5,
        stepReferrals: 4,
        stepPercent: 3,
        maximumPercent: 100,
      },
    ];
    for (const ladder of ladders) {
      const rows = await f.app.list<{
        n: number;
        level: number;
        coupon: number;
        friend: number;
      }>(
        {
          text: `SELECT n, ${couponLevelSql('n')} AS level,
                   ${couponPercentSql('n')} AS coupon,
                   ${friendCouponPercentSql('n')} AS friend
                 FROM generate_series(1, $1::int) AS n ORDER BY n`,
          values: [
            150,
            ladder.ownCouponAt,
            ladder.stepReferrals,
            ladder.stepPercent,
            ladder.maximumPercent,
          ],
        },
        150,
      );
      assert.equal(rows.length, 150);
      for (const { n, level, coupon, friend } of rows) {
        assert.equal(level, couponLevel(n, ladder), `level at ${n}`);
        assert.equal(coupon, couponPercent(n, ladder), `coupon ${n}`);
        // The repository writes a friend's coupon only past the own coupon,
        // where the SQL level of the count before is 0 below it.
        assert.equal(
          friend,
          friendCouponPercent(n, ladder) ?? 0,
          `friend at ${n}`,
        );
      }
    }
  } finally {
    await f.dispose();
  }
});

test("the seeded property test: coupons, friends' coupons and wave always equal the rule from the current non-voided referrals", async () => {
  const f = await createFixture();
  try {
    const referral = createReferralService(f.app);
    const voids = createReferralVoidService(f.app, () => now);
    // Voids and un-voids are as likely as confirmations, so the count moves
    // back and forth across a threshold rather than only climbing.
    const command = fc.oneof(
      { arbitrary: fc.constant({ kind: 'confirm' as const }), weight: 4 },
      {
        arbitrary: fc.record({
          kind: fc.constant('void' as const),
          pick: fc.nat(),
        }),
        weight: 3,
      },
      {
        arbitrary: fc.record({
          kind: fc.constant('unvoid' as const),
          pick: fc.nat(),
        }),
        weight: 3,
      },
    );
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<AccessWindow>('wave-1', 'wave-2', 'wave-4'),
        // A run starts from any count up to past the 30% level, so the own
        // coupon and wave 1 at 3, every level step and the maximum are crossed.
        fc.integer({ min: 0, max: 21 }),
        fc.array(command, { minLength: 1, maxLength: 30 }),
        async (window, start, generated) => {
          const referrerId = await member(f.owner, window);
          const active: string[] = [];
          const voided: string[] = [];
          // Each friend's confirmation order, and the friends who ever held a
          // coupon: a coupon row is never deleted, so one no longer earned
          // stays as void.
          const order = new Map<string, number>();
          const everHeld = new Set<string>();
          let highestUnlocked = 0;
          const commands = [
            ...Array.from({ length: start }, () => ({
              kind: 'confirm' as const,
            })),
            ...generated,
          ];
          for (const step of commands) {
            if (step.kind === 'confirm') {
              const friendId = await pendingFriend(f.owner, referrerId);
              await referral.confirm(friendId, tick());
              order.set(friendId, order.size);
              active.push(friendId);
            } else if (step.kind === 'void' && active.length > 0) {
              const [friendId] = active.splice(step.pick % active.length, 1);
              await voids.voidReferral(friendId!, 'Property run', founder);
              voided.push(friendId!);
            } else if (step.kind === 'unvoid' && voided.length > 0) {
              const [friendId] = voided.splice(step.pick % voided.length, 1);
              await voids.unvoidReferral(friendId!, 'Property run', founder);
              active.push(friendId!);
            }

            const count = active.length;
            const ladder = computeCouponLadder(count);
            highestUnlocked = Math.max(highestUnlocked, ladder.length);
            const actual = await stored(f.app, referrerId);
            assert.equal(actual.confirmed, count);
            assert.deepEqual(
              actual.coupons,
              Array.from({ length: highestUnlocked }, (_value, index) => {
                const earned = ladder[index];
                return earned === undefined
                  ? { number: index + 1, percent: null, state: 'void' }
                  : {
                      number: index + 1,
                      percent: earned.percent,
                      state: 'held',
                    };
              }),
            );
            assert.equal(
              actual.window,
              window === 'wave-1' || count >= 3 ? 'wave-1' : window,
            );

            const ranked = [...active].sort(
              (left, right) => order.get(left)! - order.get(right)!,
            );
            const expected: Record<
              string,
              { percent: number | null; state: string }
            > = {};
            for (const friendId of order.keys()) {
              const position = ranked.indexOf(friendId) + 1;
              const percent =
                position === 0 ? null : friendCouponPercent(position);
              if (percent !== null) {
                expected[friendId] = { percent, state: 'held' };
                everHeld.add(friendId);
              } else if (everHeld.has(friendId)) {
                expected[friendId] = { percent: null, state: 'void' };
              }
            }
            assert.deepEqual(await friendCoupons(f.app, referrerId), expected);
          }
        },
      ),
      { numRuns: 30, seed: 20_261_121 },
    );
  } finally {
    await f.dispose();
  }
});

test('void-driven decrease and restore: a void voids the latest coupon, re-ranks the friends after it and drops wave 1 below 3; an un-void restores all', async () => {
  const f = await createFixture();
  try {
    const voids = createReferralVoidService(f.app, () => now);

    // At exactly 3: coupon 1 at 5% and wave 1. One void takes both away.
    const three = await member(f.owner, 'wave-3');
    const threeFriends = await confirmFriends(f, three, 3);
    assert.deepEqual(await stored(f.owner, three), {
      confirmed: 3,
      window: 'wave-1',
      coupons: held(5),
    });
    await voids.voidReferral(threeFriends[0]!, 'Same household', founder);
    assert.deepEqual(await stored(f.owner, three), {
      confirmed: 2,
      window: 'wave-3',
      coupons: [{ number: 1, percent: null, state: 'void' }],
    });
    await voids.unvoidReferral(threeFriends[0]!, 'Cleared on appeal', founder);
    assert.deepEqual(await stored(f.owner, three), {
      confirmed: 3,
      window: 'wave-1',
      coupons: held(5),
    });
    // Each wave change is audited with the founder as the actor.
    const waveAudits = await f.owner.list<{ actor: string; detail: unknown }>(
      {
        text: `SELECT actor, detail FROM audit_log
               WHERE action = 'referral.access_window_recalculated' AND subject_id = $1
               ORDER BY at, id`,
        values: [three],
      },
      10,
    );
    assert.deepEqual(waveAudits, [
      {
        actor: 'system:referral-confirmation',
        detail: {
          confirmedReferrals: 3,
          fromWindow: 'wave-3',
          toWindow: 'wave-1',
          verificationOrderWindow: 'wave-3',
        },
      },
      {
        actor: founder,
        detail: {
          confirmedReferrals: 2,
          fromWindow: 'wave-1',
          toWindow: 'wave-3',
          verificationOrderWindow: 'wave-3',
        },
      },
      {
        actor: founder,
        detail: {
          confirmedReferrals: 3,
          fromWindow: 'wave-3',
          toWindow: 'wave-1',
          verificationOrderWindow: 'wave-3',
        },
      },
    ]);

    // At 7: coupons 5, 5, 5, 5 and 10, and friends 4 to 7 hold 5, 5, 5 and
    // 10. Voiding the first friend voids the latest coupon and moves every
    // later friend up one place: friend 4 is now third and loses their
    // coupon, and friend 7 drops to 5%. The void's audit records both
    // summaries before and after.
    const seven = await member(f.owner, 'wave-2');
    const sevenFriends = await confirmFriends(f, seven, 7);
    const friendState = (...states: ({ percent: number } | null)[]) =>
      Object.fromEntries(
        states.map((coupon, index) => [
          sevenFriends[index + 3],
          coupon === null
            ? { percent: null, state: 'void' }
            : { percent: coupon.percent, state: 'held' },
        ]),
      );
    assert.deepEqual(
      (await stored(f.owner, seven)).coupons,
      held(5, 5, 5, 5, 10),
    );
    assert.deepEqual(
      await friendCoupons(f.owner, seven),
      friendState(
        { percent: 5 },
        { percent: 5 },
        { percent: 5 },
        { percent: 10 },
      ),
    );
    await voids.voidReferral(sevenFriends[0]!, 'Duplicate person', founder);
    assert.deepEqual((await stored(f.owner, seven)).coupons, [
      ...held(5, 5, 5, 5),
      { number: 5, percent: null, state: 'void' },
    ]);
    assert.deepEqual(
      await friendCoupons(f.owner, seven),
      friendState(null, { percent: 5 }, { percent: 5 }, { percent: 5 }),
    );
    const voidAudit = await f.owner.readOne<{
      detail: {
        before: Record<string, unknown>;
        after: Record<string, unknown>;
      };
    }>({
      text: `SELECT detail FROM audit_log WHERE action = 'referral.voided'
             AND detail->>'referred_id' = $1`,
      values: [sevenFriends[0]],
    });
    assert.deepEqual(voidAudit?.detail.before.referrer_coupons, {
      held: [
        { percent: 5, count: 4 },
        { percent: 10, count: 1 },
      ],
      void: 0,
    });
    assert.deepEqual(voidAudit?.detail.after.referrer_coupons, {
      held: [{ percent: 5, count: 4 }],
      void: 1,
    });
    assert.deepEqual(voidAudit?.detail.before.referrer_friend_coupons, {
      held: [
        { percent: 5, count: 3 },
        { percent: 10, count: 1 },
      ],
      void: 0,
    });
    assert.deepEqual(voidAudit?.detail.after.referrer_friend_coupons, {
      held: [{ percent: 5, count: 3 }],
      void: 1,
    });
    assert.equal(voidAudit?.detail.before.referrer_access_window, 'wave-1');
    assert.equal(voidAudit?.detail.after.referrer_access_window, 'wave-1');
    // The un-void restores the friend's place, both coupons and the ranking.
    await voids.unvoidReferral(sevenFriends[0]!, 'Cleared on appeal', founder);
    assert.deepEqual(await stored(f.owner, seven), {
      confirmed: 7,
      window: 'wave-1',
      coupons: held(5, 5, 5, 5, 10),
    });
    assert.deepEqual(
      await friendCoupons(f.owner, seven),
      friendState(
        { percent: 5 },
        { percent: 5 },
        { percent: 5 },
        { percent: 10 },
      ),
    );
  } finally {
    await f.dispose();
  }
});

test('wave 1 at the threshold, and the first-1,000 place is never lost', async () => {
  const f = await createFixture();
  try {
    const voids = createReferralVoidService(f.app, () => now);
    const referrerId = await member(f.owner, 'wave-4');
    const friends = await confirmFriends(f, referrerId, 2);
    assert.equal((await stored(f.owner, referrerId)).window, 'wave-4');
    friends.push(...(await confirmFriends(f, referrerId, 1)));
    assert.equal((await stored(f.owner, referrerId)).window, 'wave-1');

    // One of the first 1,000 is in wave 1 with no referrals, and voiding every
    // referral they have does not remove it.
    const early = await member(f.owner, 'wave-1');
    const earlyFriends = await confirmFriends(f, early, 3);
    for (const friendId of earlyFriends) {
      await voids.voidReferral(friendId, 'Bulk signups', founder);
    }
    assert.deepEqual(await stored(f.owner, early), {
      confirmed: 0,
      window: 'wave-1',
      coupons: [{ number: 1, percent: null, state: 'void' }],
    });

    // The recorded window is write-once, so no later write can take the
    // first-1,000 place away either.
    await assert.rejects(
      f.app.execute({
        text: `UPDATE subscriber SET verification_order_window = 'wave-2' WHERE id = $1`,
        values: [early],
      }),
      /write-once/u,
    );
  } finally {
    await f.dispose();
  }
});

test('concurrent confirmations for one referrer recompute one consistent set of coupons', async () => {
  const f = await createFixture();
  try {
    const referrerId = await member(f.owner, 'wave-3');
    const friends: string[] = [];
    for (let index = 0; index < 21; index += 1) {
      friends.push(await pendingFriend(f.owner, referrerId));
    }
    await Promise.all(
      friends.map((friendId) =>
        createReferralService(f.app).confirm(friendId, now),
      ),
    );
    assert.deepEqual(await stored(f.owner, referrerId), {
      confirmed: 21,
      window: 'wave-1',
      coupons: earned(21),
    });
    // Every friend past the third holds one coupon, one per place.
    const friendPercents = Object.values(
      await friendCoupons(f.owner, referrerId),
    ).map((coupon) => (assert.equal(coupon.state, 'held'), coupon.percent));
    assert.deepEqual(
      friendPercents,
      Array.from({ length: 18 }, (_value, index) =>
        friendCouponPercent(index + 4),
      ),
    );
  } finally {
    await f.dispose();
  }
});

test('the daily repair recomputes drifted coupons and wave, and reports each correction', async () => {
  const f = await createFixture();
  try {
    const referrerId = await member(f.owner, 'wave-3');
    await confirmFriends(f, referrerId, 6);
    const repair = createReferralService(f.app);
    assert.equal((await repair.recomputeCounters(1_000)).corrected, 0);

    await f.owner.execute({
      text: `UPDATE referral_coupon SET percent = 25 WHERE subscriber_id = $1`,
      values: [referrerId],
    });
    await f.owner.execute({
      text: `UPDATE referral_friend_coupon SET percent = 25
             WHERE edge_id IN (SELECT id FROM referral_edge WHERE referrer_id = $1)`,
      values: [referrerId],
    });
    await f.owner.execute({
      text: `UPDATE subscriber SET access_window = 'wave-3' WHERE id = $1`,
      values: [referrerId],
    });
    assert.deepEqual(await repair.recomputeCounters(1_000), {
      checked: 1 + 6,
      corrected: 1,
    });
    assert.deepEqual(await stored(f.owner, referrerId), {
      confirmed: 6,
      window: 'wave-1',
      coupons: held(5, 5, 5, 5),
    });
    assert.deepEqual(
      Object.values(await friendCoupons(f.owner, referrerId)),
      [5, 5, 5].map((percent) => ({ percent, state: 'held' })),
    );
    assert.equal((await repair.recomputeCounters(1_000)).corrected, 0);

    // A friend coupon's drift alone is a correction too.
    await f.owner.execute({
      text: `UPDATE referral_friend_coupon SET state = 'void', percent = NULL
             WHERE edge_id IN (SELECT id FROM referral_edge WHERE referrer_id = $1)`,
      values: [referrerId],
    });
    assert.equal((await repair.recomputeCounters(1_000)).corrected, 1);
    assert.equal(
      Object.values(await friendCoupons(f.owner, referrerId)).filter(
        (coupon) => coupon.state === 'held',
      ).length,
      3,
    );
  } finally {
    await f.dispose();
  }
});

test('retired awards: every milestone award is voided as ladder_replaced and none is deleted', async () => {
  const promoted = randomUUID();
  const untouched = randomUUID();
  const awardIds: string[] = [];
  let alreadyVoid = '';
  const fixture = await createFixture(async (owner) => {
    // Before the ladder: a member promoted from wave 3 to wave 2 by tier 1,
    // with a settled wave upgrade, a held 15% discount and three referrals.
    for (const [id, window] of [
      [promoted, 'wave-2'],
      [untouched, 'wave-2'],
    ] as const) {
      await owner.execute({
        text: `INSERT INTO subscriber (id, email, email_normalised, email_domain, status,
                 verified_at, access_window, referral_tier, confirmed_referrals)
               VALUES ($1, $2, $2, 'example.test', 'verified', $3, $4, $5, $6)`,
        values: [
          id,
          `${id}@example.test`,
          now,
          window,
          id === promoted ? 1 : 0,
          id === promoted ? 3 : 0,
        ],
      });
    }
    await owner.execute({
      text: `INSERT INTO audit_log (id, actor, action, subject_type, subject_id, detail)
             VALUES ($1, 'system:referral-confirmation', 'referral.access_window_promoted',
               'subscriber', $2, $3::jsonb)`,
      values: [
        randomUUID(),
        promoted,
        JSON.stringify({
          fromTier: 0,
          fromWindow: 'wave-3',
          toTier: 1,
          toWindow: 'wave-2',
        }),
      ],
    });
    for (let index = 0; index < 3; index += 1) {
      const friendId = randomUUID();
      await owner.execute({
        text: `INSERT INTO subscriber (id, email, email_normalised, email_domain, status, verified_at)
               VALUES ($1, $2, $2, 'example.test', 'verified', $3)`,
        values: [friendId, `${friendId}@example.test`, now],
      });
      await owner.execute({
        text: `INSERT INTO referral_edge (id, referrer_id, referred_id, state, reward_state, confirmed_at)
               VALUES ($1, $2, $3, 'confirmed', 'settled', $4)`,
        values: [randomUUID(), promoted, friendId, now],
      });
    }
    for (const [kind, state] of [
      ['wave_upgrade', 'settled'],
      ['discount', 'held'],
    ] as const) {
      const id = randomUUID();
      awardIds.push(id);
      await owner.execute({
        text: `INSERT INTO milestone_award (id, subscriber_id, tier, reward_kind, state)
               VALUES ($1, $2, 1, $3, $4)`,
        values: [id, promoted, kind, state],
      });
    }
    alreadyVoid = randomUUID();
    await owner.execute({
      text: `INSERT INTO milestone_award (id, subscriber_id, tier, reward_kind, state)
             VALUES ($1, $2, 1, 'entries', 'void')`,
      values: [alreadyVoid, untouched],
    });
  });
  try {
    const byId = (left: { id: string }, right: { id: string }) =>
      left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
    const awards = await fixture.owner.list<{
      id: string;
      state: string;
      void_reason: string | null;
    }>(
      { text: 'SELECT id::text, state, void_reason FROM milestone_award' },
      10,
    );
    assert.deepEqual(
      [...awards].sort(byId),
      [
        ...awardIds.map((id) => ({
          id,
          state: 'void',
          void_reason: 'ladder_replaced',
        })),
        { id: alreadyVoid, state: 'void', void_reason: null },
      ].sort(byId),
    );
    const retired = await fixture.owner.list<{
      subject_id: string;
      detail: { before: { state: string }; reason: string };
    }>(
      {
        text: `SELECT subject_id, detail FROM audit_log
               WHERE action = 'referral.milestone_retired'`,
      },
      10,
    );
    assert.deepEqual(
      retired
        .map((row) => ({
          id: row.subject_id,
          reason: row.detail.reason,
          before: row.detail.before.state,
        }))
        .sort(byId),
      awardIds
        .map((id, index) => ({
          id,
          reason: 'ladder_replaced',
          before: index === 0 ? 'settled' : 'held',
        }))
        .sort(byId),
    );

    // The promoted member's verification-order window comes from the
    // recorded promotion, and three referrals now put them in wave 1 with
    // coupon 1 at 5%. Their tier cache is 0: no settled award remains.
    assert.deepEqual(await stored(fixture.owner, promoted), {
      confirmed: 3,
      window: 'wave-1',
      coupons: held(5),
    });
    const windows = await fixture.owner.list<{
      id: string;
      verification_order_window: string;
      referral_tier: number;
    }>(
      {
        text: `SELECT id::text, verification_order_window, referral_tier FROM subscriber
               WHERE id = ANY($1::uuid[])`,
        values: [[promoted, untouched]],
      },
      2,
    );
    assert.deepEqual(
      [...windows].sort(byId),
      [
        { id: promoted, verification_order_window: 'wave-3', referral_tier: 0 },
        {
          id: untouched,
          verification_order_window: 'wave-2',
          referral_tier: 0,
        },
      ].sort(byId),
    );
    // The backfill equals the recompute, so the first repair corrects nothing.
    assert.equal(
      (await createReferralService(fixture.app).recomputeCounters(1_000))
        .corrected,
      0,
    );

    // No path can create a milestone award any more, and a new confirmation
    // creates none.
    await assert.rejects(
      fixture.app.execute({
        text: `INSERT INTO milestone_award (id, subscriber_id, tier, reward_kind, state)
               VALUES ($1, $2, 2, 'discount', 'held')`,
        values: [randomUUID(), promoted],
      }),
      /permission denied/u,
    );
    await confirmFriends(fixture, untouched, 3);
    const count = await fixture.owner.readOne<{ count: number }>({
      text: 'SELECT count(*)::int AS count FROM milestone_award',
    });
    assert.equal(count?.count, 3);
  } finally {
    await fixture.dispose();
  }
});

test('configuration change without migration: a different ladder applies through the same code and schema', async () => {
  const f = await createFixture();
  try {
    const ledger = async () =>
      (
        await f.owner.readOne<{ count: number }>({
          text: 'SELECT count(*)::int AS count FROM migration_ledger',
        })
      )?.count;
    const migrations = await ledger();
    const tuned: ReferralRewardConfiguration = {
      ladder: {
        ...couponLadder,
        ownCouponAt: 2,
        stepReferrals: 1,
        stepPercent: 10,
        maximumPercent: 20,
      },
      waveOneReferrals: 2,
    };
    const referrerId = await member(f.owner, 'wave-4');
    const friends = await confirmFriends(f, referrerId, 2, tuned);
    assert.deepEqual(await stored(f.owner, referrerId), {
      confirmed: 2,
      window: 'wave-1',
      coupons: held(10),
    });
    friends.push(...(await confirmFriends(f, referrerId, 3, tuned)));
    assert.deepEqual(
      (await stored(f.owner, referrerId)).coupons,
      held(10, 10, 20, 20),
    );
    // Under the tuned ladder friends 3 to 5 hold 10, 20 and 20.
    assert.deepEqual(
      Object.values(await friendCoupons(f.owner, referrerId)),
      [10, 20, 20].map((percent) => ({ percent, state: 'held' })),
    );
    await createReferralVoidService(f.app, () => now, tuned).voidReferral(
      friends[0]!,
      'Bulk signups',
      founder,
    );
    assert.deepEqual((await stored(f.owner, referrerId)).coupons, [
      ...held(10, 10, 20),
      { number: 4, percent: null, state: 'void' },
    ]);

    // The configured ladder, restored, recomputes the same rows: 4 confirmed
    // referrals hold the own coupon and one more at 5%, and the 4th friend
    // alone holds a coupon.
    await createReferralService(f.app).recomputeCounters(1_000);
    assert.deepEqual(await stored(f.owner, referrerId), {
      confirmed: 4,
      window: 'wave-1',
      coupons: [
        ...held(5, 5),
        { number: 3, percent: null, state: 'void' },
        { number: 4, percent: null, state: 'void' },
      ],
    });
    assert.deepEqual(await friendCoupons(f.owner, referrerId), {
      [friends[2]!]: { percent: null, state: 'void' },
      [friends[3]!]: { percent: null, state: 'void' },
      [friends[4]!]: { percent: 5, state: 'held' },
    });
    assert.equal(await ledger(), migrations);
  } finally {
    await f.dispose();
  }
});

test("friends' coupons: member referrals past the third, at the level before them; partner referrals and erasure subjects get none", async () => {
  const f = await createFixture();
  try {
    const referrerId = await member(f.owner, 'wave-3');
    await confirmFriends(f, referrerId, 3);

    // The referrer is also a partner, and their 4th referral came through
    // the partner code: it counts for the referrer's coupons, but the friend
    // carries the partner welcome discount instead of a coupon.
    const partnerId = randomUUID();
    await f.owner.execute({
      text: `INSERT INTO partner (id, subscriber_id, status, status_changed_at,
               submitted_at, applied_at, full_name, country_of_residence,
               partner_type, channels, handles, audience_size, promotion_plan,
               requested_code, age_confirmed, programme_terms_agreed,
               contract_sent_at, contract_signed_at, contract_version)
             VALUES ($1, $2, 'active', $3, $3, $3, 'Test partner', 'SE',
               'standard', ARRAY['other'], ARRAY['@x'], 'under_1k', 'Plan',
               'TESTCODE', true, true, $3, '2026-11-21', 'v1')`,
      values: [partnerId, referrerId, now],
    });
    const partnerFriend = await member(f.owner, 'wave-4');
    await f.owner.execute({
      text: `INSERT INTO referral_edge (id, referrer_id, referred_id, state,
               reward_state, partner_id, welcome_discount_pct)
             VALUES ($1, $2, $3, 'attributed', 'none', $4, 10)`,
      values: [randomUUID(), referrerId, partnerFriend, partnerId],
    });
    await createReferralService(f.app).confirm(partnerFriend, tick());
    assert.deepEqual((await stored(f.owner, referrerId)).coupons, held(5, 5));
    assert.deepEqual(await friendCoupons(f.owner, referrerId), {});

    // The 5th, a member referral, holds 5%.
    const [fifth] = await confirmFriends(f, referrerId, 1);
    assert.deepEqual(await friendCoupons(f.owner, referrerId), {
      [fifth!]: { percent: 5, state: 'held' },
    });

    // A friend whose erasure is requested keeps no coupon: erasure deletes
    // it, and a later recompute neither restores it nor skips their place.
    await withTransaction(f.owner, async (connection) => {
      await connection.execute({
        text: `INSERT INTO dsr_erasure (subscriber_id, requested_at, next_attempt_at)
               VALUES ($1, $2, $2)`,
        values: [fifth, now],
      });
      await connection.execute({
        text: `UPDATE subscriber SET status = 'erasure_pending' WHERE id = $1`,
        values: [fifth],
      });
    });
    await f.owner.execute({
      text: 'DELETE FROM referral_friend_coupon WHERE subscriber_id = $1',
      values: [fifth],
    });
    const [sixth, seventh] = await confirmFriends(f, referrerId, 2);
    assert.deepEqual(await friendCoupons(f.owner, referrerId), {
      [sixth!]: { percent: 5, state: 'held' },
      [seventh!]: { percent: 10, state: 'held' },
    });
    assert.deepEqual(
      (await stored(f.owner, referrerId)).coupons,
      held(5, 5, 5, 5, 10),
    );

    // The database refuses one for an erasure subject on its own.
    const edge = await f.owner.readOne<{ id: string }>({
      text: 'SELECT id::text FROM referral_edge WHERE referred_id = $1',
      values: [fifth],
    });
    await assert.rejects(
      f.app.execute({
        text: `INSERT INTO referral_friend_coupon
                 (id, subscriber_id, edge_id, percent, state, created_at, updated_at)
               VALUES ($1, $2, $3, 5, 'held', $4, $4)`,
        values: [randomUUID(), fifth, edge?.id, now],
      }),
      /an erasure subject cannot receive a friend coupon/u,
    );
  } finally {
    await f.dispose();
  }
});

test('migration 0079 recomputes the existing coupons and gives the friends theirs', async () => {
  const referrerId = randomUUID();
  const friendIds: string[] = [];
  const fixture = await createFixture(async (owner) => {
    // Under the three-coupon ladder: 8 confirmed referrals held coupon 1 at
    // 10%, and nothing else.
    await owner.execute({
      text: `INSERT INTO subscriber (id, email, email_normalised, email_domain, status,
               verified_at, verification_order_window, access_window, confirmed_referrals)
             VALUES ($1, $2, $2, 'example.test', 'verified', $3, 'wave-3', 'wave-1', 8)`,
      values: [referrerId, `${referrerId}@example.test`, now],
    });
    for (let index = 0; index < 8; index += 1) {
      const friendId = randomUUID();
      friendIds.push(friendId);
      await owner.execute({
        text: `INSERT INTO subscriber (id, email, email_normalised, email_domain, status, verified_at)
               VALUES ($1, $2, $2, 'example.test', 'verified', $3)`,
        values: [friendId, `${friendId}@example.test`, now],
      });
      await owner.execute({
        text: `INSERT INTO referral_edge (id, referrer_id, referred_id, state,
                 reward_state, confirmed_at)
               VALUES ($1, $2, $3, 'confirmed', 'settled', $4)`,
        values: [
          randomUUID(),
          referrerId,
          friendId,
          new Date(now.getTime() + index * 1_000),
        ],
      });
    }
    await owner.execute({
      text: `INSERT INTO referral_coupon (id, subscriber_id, coupon_number, percent,
               state, created_at, updated_at)
             VALUES ($1, $2, 1, 10, 'held', $3, $3)`,
      values: [randomUUID(), referrerId, now],
    });
  }, perReferralMigration);
  try {
    // 8 referrals: the own coupon and one for each of referrals 4 to 8.
    assert.deepEqual(
      (await stored(fixture.owner, referrerId)).coupons,
      earned(8),
    );
    assert.deepEqual(
      Object.values(await friendCoupons(fixture.owner, referrerId)),
      [4, 5, 6, 7, 8].map((position) => ({
        percent: friendCouponPercent(position),
        state: 'held',
      })),
    );
    // The migration equals the recompute, so the first repair corrects nothing.
    assert.equal(
      (await createReferralService(fixture.app).recomputeCounters(1_000))
        .corrected,
      0,
    );
  } finally {
    await fixture.dispose();
  }
});

// Standing rule 13: each coupon write covers at most one batch of coupon
// numbers or friend positions; the recompute loops over the batches.
test('member and friend coupon writes refuse a range past one batch', () => {
  const unreachable = {
    execute: () => {
      throw new Error('no statement may run');
    },
  } as unknown as Parameters<typeof createReferralCouponRepository>[0];
  const coupons = createReferralCouponRepository(unreachable);
  const now = new Date('2027-01-01T00:00:00.000Z');
  for (const [from, to] of [
    [1, referralCouponInsertBatch + 1],
    [0, 1],
    [5, 4],
    [1.5, 2],
  ]) {
    assert.throws(
      () => coupons.holdCoupons(randomUUID(), from!, to!, couponLadder, now),
      RangeError,
    );
    assert.throws(
      () =>
        coupons.holdFriendCoupons(randomUUID(), from!, to!, couponLadder, now),
      RangeError,
    );
  }
});
