import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import test from 'node:test';

import { runMigrations } from '../src/server/db/migration.ts';
import { createPool, type DatabasePool } from '../src/server/db/pool.ts';
import { deriveEmailToken } from '../src/server/verification/token-derivation.ts';
import {
  createStatusLinkRecoveryBoundary,
  createStatusLinkService,
} from '../src/server/verification/status-link.ts';

const defaultDatabaseUrl =
  'postgresql://valstara:valstara-local-only@127.0.0.1:5434/postgres';
const applicationRolePassword =
  process.env.VALSTARA_APP_DB_PASSWORD ?? 'valstara-app-local-only';
const now = new Date('2026-09-22T12:00:00.000Z');
const tokenIds = new Map<string, string>();

function tokenValue(label: string): string {
  const hex = createHash('sha256').update(label).digest('hex');
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
  const token = deriveEmailToken(id, process.env.EMAIL_TOKEN_SECRET!);
  tokenIds.set(token, id);
  return token;
}

interface DatabaseFixture {
  readonly applicationDatabase: DatabasePool;
  readonly database: DatabasePool;
  dispose(): Promise<void>;
}

async function createDatabaseFixture(): Promise<DatabaseFixture> {
  const databaseName = `valstara_e604_${randomUUID().replaceAll('-', '')}`;
  const adminUrl = new URL(process.env.TEST_DATABASE_URL ?? defaultDatabaseUrl);
  const databaseUrl = new URL(adminUrl);
  databaseUrl.pathname = `/${databaseName}`;
  const applicationUrl = new URL(databaseUrl);
  applicationUrl.username = 'valstara_app';
  applicationUrl.password = applicationRolePassword;
  const admin = createPool(adminUrl.toString());

  await admin.execute({ text: `CREATE DATABASE "${databaseName}"` });
  const database = createPool(databaseUrl.toString());
  await runMigrations(database, {
    applicationRolePassword,
    release: 'e6-04-test',
  });
  const applicationDatabase = createPool(applicationUrl.toString());

  return {
    applicationDatabase,
    database,
    async dispose() {
      await applicationDatabase.close();
      await database.close();
      await admin.list(
        {
          text: 'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1',
          values: [databaseName],
        },
        10,
      );
      await admin.execute({ text: `DROP DATABASE "${databaseName}"` });
      await admin.close();
    },
  };
}

async function seedSubscriber(
  database: DatabasePool,
  label: string,
): Promise<string> {
  const id = randomUUID();
  const email = `${label}-${id}@example.test`;
  await database.execute({
    text: `
      INSERT INTO subscriber (
        id, email, email_normalised, email_domain, status, verified_at
      )
      VALUES ($1, $2, $2, 'example.test', 'verified', $3)
    `,
    values: [id, email, now],
  });
  return id;
}

async function seedStatusToken(
  database: DatabasePool,
  input: {
    readonly expiresAt: Date;
    readonly subscriberId: string;
    readonly token: string;
  },
): Promise<void> {
  const tokenId = tokenIds.get(input.token);
  assert.ok(tokenId, 'fixture token must be HMAC-derived from its recorded id');
  await database.execute({
    text: `
      INSERT INTO verification_token (
        id, subscriber_id, token_hash, purpose, expires_at
      )
      VALUES ($1, $2, $3, 'status', $4)
    `,
    values: [
      tokenId,
      input.subscriberId,
      createHash('sha256').update(input.token).digest(),
      input.expiresAt,
    ],
  });
}

test('status bearer authentication returns only the token-bound subscriber and rejects cross-subject substitution', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const firstSubscriber = await seedSubscriber(fixture.database, 'first');
    const secondSubscriber = await seedSubscriber(fixture.database, 'second');
    await seedStatusToken(fixture.database, {
      expiresAt: new Date('2026-10-22T12:00:00.000Z'),
      subscriberId: firstSubscriber,
      token: tokenValue('first-status-token'),
    });
    await seedStatusToken(fixture.database, {
      expiresAt: new Date('2026-10-22T12:00:00.000Z'),
      subscriberId: secondSubscriber,
      token: tokenValue('second-status-token'),
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });

    assert.deepEqual(
      await service.authenticate(tokenValue('first-status-token')),
      {
        kind: 'authenticated',
        subscriberId: firstSubscriber,
      },
    );
    assert.deepEqual(
      await service.authenticate(tokenValue('first-status-token')),
      {
        kind: 'authenticated',
        subscriberId: firstSubscriber,
      },
    );
    assert.notDeepEqual(
      await service.authenticate(tokenValue('first-status-token')),
      {
        kind: 'authenticated',
        subscriberId: secondSubscriber,
      },
    );
  } finally {
    await fixture.dispose();
  }
});

test('expired and tampered status tokens have the identical rejected authentication result', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const subscriberId = await seedSubscriber(fixture.database, 'expired');
    await seedStatusToken(fixture.database, {
      expiresAt: now,
      subscriberId,
      token: tokenValue('expired-status-token'),
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });

    const expired = await service.authenticate(
      tokenValue('expired-status-token'),
    );
    const tampered = await service.authenticate(
      tokenValue('tampered-status-token'),
    );
    assert.deepEqual(expired, { kind: 'rejected' });
    assert.deepEqual(expired, tampered);
  } finally {
    await fixture.dispose();
  }
});

test('a status token used before expiry is rejected once its expiry passes', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const subscriberId = await seedSubscriber(
      fixture.database,
      'used-before-expiry',
    );
    await seedStatusToken(fixture.database, {
      expiresAt: new Date('2026-09-22T12:01:00.000Z'),
      subscriberId,
      token: tokenValue('used-before-expiry-token'),
    });
    let time = now;
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => time,
      flags: { isEnabled: async () => true },
    });
    assert.equal(
      (await service.authenticate(tokenValue('used-before-expiry-token'))).kind,
      'authenticated',
    );
    time = new Date('2026-09-22T12:01:00.000Z');
    assert.deepEqual(
      await service.authenticate(tokenValue('used-before-expiry-token')),
      {
        kind: 'rejected',
      },
    );
  } finally {
    await fixture.dispose();
  }
});

test('a rejected Turnstile challenge stops recovery before flag, rate-limit, token, or email work', async () => {
  const calls: string[] = [];
  const recover = createStatusLinkRecoveryBoundary({
    async verifyTurnstile(token) {
      calls.push(`turnstile:${token}`);
      return 'rejected';
    },
    async recover() {
      calls.push('status-link-recovery');
      return 'accepted';
    },
  });

  assert.equal(await recover('rejected-token'), 'challenge_failed');
  assert.deepEqual(calls, ['turnstile:rejected-token']);
});

test('a Turnstile provider timeout reaches recovery with the strict-limit signal', async () => {
  const calls: string[] = [];
  const recover = createStatusLinkRecoveryBoundary({
    async verifyTurnstile() {
      calls.push('turnstile');
      return 'unavailable';
    },
    async recover(challengeTimedOut) {
      calls.push(`recovery:${challengeTimedOut}`);
      return 'accepted';
    },
  });

  assert.equal(await recover('provider-timeout-token'), 'accepted');
  assert.deepEqual(calls, ['turnstile', 'recovery:true']);
});

test('one-click recovery queues once for the expired token subject and rate-limits a repeat', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const subscriberId = await seedSubscriber(fixture.database, 'recovery');
    await seedStatusToken(fixture.database, {
      expiresAt: now,
      subscriberId,
      token: tokenValue('recoverable-status-token'),
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });

    assert.equal(
      await service.requestReplacement({
        challengeTimedOut: false,
        ipPrefixHash: 'hashed-prefix',
        token: tokenValue('recoverable-status-token'),
      }),
      'accepted',
    );
    assert.equal(
      await service.requestReplacement({
        challengeTimedOut: false,
        ipPrefixHash: 'hashed-prefix',
        token: tokenValue('recoverable-status-token'),
      }),
      'rate_limited',
    );
    assert.equal(
      await service.requestReplacement({
        challengeTimedOut: false,
        ipPrefixHash: 'other-hashed-prefix',
        token: tokenValue('tampered-status-token'),
      }),
      'accepted',
    );

    const sends = await fixture.database.list<{
      subscriber_id: string;
      template: string;
    }>(
      {
        text: 'SELECT subscriber_id, template FROM email_send ORDER BY created_at',
      },
      10,
    );
    assert.deepEqual(sends, [
      { subscriber_id: subscriberId, template: 'status_link' },
    ]);
  } finally {
    await fixture.dispose();
  }
});

test('provider-timeout recovery uses the strict IP bucket and flags the recognised subscriber', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const subscriberId = await seedSubscriber(
      fixture.database,
      'timeout-recovery',
    );
    await seedStatusToken(fixture.database, {
      expiresAt: now,
      subscriberId,
      token: tokenValue('timeout-recovery-status-token'),
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });

    assert.equal(
      await service.requestReplacement({
        challengeTimedOut: true,
        ipPrefixHash: 'timeout-prefix',
        token: tokenValue('timeout-recovery-status-token'),
      }),
      'accepted',
    );

    const buckets = await fixture.database.list<{ key: string }>(
      {
        text: `
          SELECT key
          FROM rate_limit_bucket
          WHERE key LIKE 'status-link-recovery:ip:%'
        `,
      },
      10,
    );
    const flags = await fixture.database.list<{
      kind: string;
      subscriber_id: string;
    }>(
      {
        text: `
          SELECT subscriber_id, kind
          FROM fraud_flag
          WHERE subscriber_id = $1
        `,
        values: [subscriberId],
      },
      10,
    );
    assert.deepEqual(buckets, [
      { key: 'status-link-recovery:ip:strict:timeout-prefix' },
    ]);
    assert.deepEqual(flags, [
      { kind: 'challenge_timeout', subscriber_id: subscriberId },
    ]);
  } finally {
    await fixture.dispose();
  }
});

test('member.dashboard off is graceful and creates no consume or recovery write', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const subscriberId = await seedSubscriber(fixture.database, 'disabled');
    await seedStatusToken(fixture.database, {
      expiresAt: new Date('2026-10-22T12:00:00.000Z'),
      subscriberId,
      token: tokenValue('disabled-status-token'),
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => false },
    });

    assert.deepEqual(
      await service.authenticate(tokenValue('disabled-status-token')),
      {
        kind: 'disabled',
      },
    );
    assert.equal(
      await service.requestReplacement({
        challengeTimedOut: false,
        ipPrefixHash: 'hashed-prefix',
        token: tokenValue('disabled-status-token'),
      }),
      'disabled',
    );
    const token = await fixture.database.readOne<{ consumed_at: Date | null }>({
      text: 'SELECT consumed_at FROM verification_token WHERE subscriber_id = $1',
      values: [subscriberId],
    });
    const sendCount = await fixture.database.readOne<{ count: string }>({
      text: 'SELECT COUNT(*)::text AS count FROM email_send',
    });
    assert.equal(token?.consumed_at, null);
    assert.equal(sendCount?.count, '0');
  } finally {
    await fixture.dispose();
  }
});

async function subscriberEmail(
  database: DatabasePool,
  subscriberId: string,
): Promise<string> {
  const row = await database.readOne<{ email: string }>({
    text: 'SELECT email FROM subscriber WHERE id = $1',
    values: [subscriberId],
  });
  assert.ok(row);
  return row.email;
}

async function statusLinkSends(database: DatabasePool) {
  return database.list<{
    subscriber_id: string;
    template: string;
    purpose: string;
    token_subscriber_id: string;
  }>(
    {
      text: `
        SELECT e.subscriber_id, e.template, t.purpose,
          t.subscriber_id AS token_subscriber_id
        FROM email_send e
        JOIN verification_token t ON t.id = (e.payload->>'token_id')::uuid
        ORDER BY e.created_at
      `,
    },
    20,
  );
}

// Founder decision 2026-12-13: "Already on the waitlist? Sign in" opens /me,
// which takes an email address and emails a status link.
test('sign-in by email sends a status link only to a confirmed member, with the same outcome for every address', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const memberId = await seedSubscriber(fixture.database, 'sign-in-member');
    const pendingId = await seedSubscriber(fixture.database, 'sign-in-pending');
    await fixture.database.execute({
      text: `UPDATE subscriber SET status = 'pending', verified_at = NULL
        WHERE id = $1`,
      values: [pendingId],
    });
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });
    const memberEmail = await subscriberEmail(fixture.database, memberId);
    const addresses = [
      // The member's address as typed differently: normalised before lookup.
      memberEmail.toUpperCase(),
      await subscriberEmail(fixture.database, pendingId),
      'nobody-here@example.test',
      'not-an-email',
    ];
    for (const [index, email] of addresses.entries()) {
      assert.equal(
        await service.requestByEmail({
          challengeTimedOut: false,
          ipPrefixHash: `sign-in-prefix-${index}`,
          email,
        }),
        'accepted',
        email,
      );
    }
    assert.deepEqual(await statusLinkSends(fixture.database), [
      {
        subscriber_id: memberId,
        template: 'status_link',
        purpose: 'status',
        token_subscriber_id: memberId,
      },
    ]);
    // A second request inside the member's window sends nothing more.
    assert.equal(
      await service.requestByEmail({
        challengeTimedOut: false,
        ipPrefixHash: 'sign-in-prefix-again',
        email: memberEmail,
      }),
      'rate_limited',
    );
    assert.equal((await statusLinkSends(fixture.database)).length, 1);
  } finally {
    await fixture.dispose();
  }
});

test('sign-in counts the network prefix for every address, member or not', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const memberId = await seedSubscriber(fixture.database, 'prefix-member');
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => true },
    });
    for (let index = 0; index < 5; index += 1) {
      assert.equal(
        await service.requestByEmail({
          challengeTimedOut: false,
          ipPrefixHash: 'one-prefix',
          email: `guess-${index}@example.test`,
        }),
        'accepted',
      );
    }
    assert.equal(
      await service.requestByEmail({
        challengeTimedOut: false,
        ipPrefixHash: 'one-prefix',
        email: await subscriberEmail(fixture.database, memberId),
      }),
      'rate_limited',
    );
    assert.deepEqual(await statusLinkSends(fixture.database), []);
    // A provider timeout uses the strict bucket and flags the member.
    assert.equal(
      await service.requestByEmail({
        challengeTimedOut: true,
        ipPrefixHash: 'timeout-prefix',
        email: await subscriberEmail(fixture.database, memberId),
      }),
      'accepted',
    );
    const flags = await fixture.database.list<{ kind: string }>(
      {
        text: 'SELECT kind FROM fraud_flag WHERE subscriber_id = $1',
        values: [memberId],
      },
      10,
    );
    assert.deepEqual(flags, [{ kind: 'challenge_timeout' }]);
    const strict = await fixture.database.readOne<{ count: string }>({
      text: `SELECT count(*)::text AS count FROM rate_limit_bucket
        WHERE key = 'status-link-recovery:ip:strict:timeout-prefix'`,
    });
    assert.equal(strict?.count, '1');
  } finally {
    await fixture.dispose();
  }
});

test('a confirmed member who joins again gets one status link per window, and none while member.dashboard is off', async () => {
  const fixture = await createDatabaseFixture();
  try {
    const memberId = await seedSubscriber(fixture.database, 'rejoin-member');
    let enabled = false;
    const service = createStatusLinkService(fixture.applicationDatabase, {
      clock: () => now,
      flags: { isEnabled: async () => enabled },
    });
    assert.equal(
      await service.requestForMember({
        challengeTimedOut: false,
        subscriberId: memberId,
      }),
      'disabled',
    );
    assert.equal(
      await service.requestByEmail({
        challengeTimedOut: false,
        ipPrefixHash: 'disabled-prefix',
        email: await subscriberEmail(fixture.database, memberId),
      }),
      'disabled',
    );
    assert.deepEqual(await statusLinkSends(fixture.database), []);
    enabled = true;
    assert.equal(
      await service.requestForMember({
        challengeTimedOut: false,
        subscriberId: memberId,
      }),
      'accepted',
    );
    assert.equal(
      await service.requestForMember({
        challengeTimedOut: false,
        subscriberId: memberId,
      }),
      'rate_limited',
    );
    assert.equal((await statusLinkSends(fixture.database)).length, 1);
  } finally {
    await fixture.dispose();
  }
});
