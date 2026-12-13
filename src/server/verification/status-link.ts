import { randomUUID, timingSafeEqual } from 'node:crypto';

import type { DatabaseConnection, DatabasePool } from '../db/pool.ts';
import { createFraudFlagRepository } from '../db/fraud-flag.ts';
import { createRateLimitBucketRepository } from '../db/rate-limit-bucket.ts';
import { createStatusLinkRepository } from '../db/status-link.ts';
import { createSubscriberRepository } from '../db/subscriber.ts';
import { withTransaction } from '../db/transaction.ts';
import { createEmailQueue } from '../email/queue.ts';
import type { FlagService } from '../flags/types.ts';
import { normaliseEmail } from '../subscriber/normalise-email.ts';
import type { TurnstileOutcome } from '../turnstile/verify.ts';

import { createVerificationService } from './service.ts';
import {
  deriveEmailToken,
  emailTokenSecret,
  hashEmailToken,
} from './token-derivation.ts';

export const statusLinkRecoveryWindowMilliseconds = 15 * 60 * 1_000;
export const statusLinkRecoverySubscriberLimit = 1;
export const statusLinkRecoveryIpPrefixLimit = 5;
export const statusLinkRecoveryStrictIpPrefixLimit = 2;

export type StatusLinkAuthentication =
  | { readonly kind: 'authenticated'; readonly subscriberId: string }
  | { readonly kind: 'disabled' }
  | { readonly kind: 'rejected' };

export type StatusLinkRecoveryOutcome =
  'accepted' | 'disabled' | 'rate_limited';

export type StatusLinkRecoveryBoundaryOutcome =
  StatusLinkRecoveryOutcome | 'challenge_failed';

export interface StatusLinkService {
  authenticate(token: string): Promise<StatusLinkAuthentication>;
  requestReplacement(input: {
    readonly challengeTimedOut: boolean;
    readonly ipPrefixHash: string;
    readonly token: string;
  }): Promise<StatusLinkRecoveryOutcome>;
  /**
   * Sign-in from the website (founder decision 2026-12-13): a confirmed
   * member who enters their email address gets a new status link by email.
   * Every other address gets the same outcome and no email, so the form
   * cannot tell anyone who is on the waitlist.
   */
  requestByEmail(input: {
    readonly challengeTimedOut: boolean;
    readonly ipPrefixHash: string;
    readonly email: string;
  }): Promise<StatusLinkRecoveryOutcome>;
  /**
   * A confirmed member who joins again gets their status link by email
   * (founder decision 2026-12-13). The signup route has already checked the
   * challenge and the network prefix; the member's own window still applies.
   */
  requestForMember(input: {
    readonly challengeTimedOut: boolean;
    readonly subscriberId: string;
  }): Promise<StatusLinkRecoveryOutcome>;
}

export interface StatusLinkRecoveryBoundaryDependencies {
  readonly recover: (
    challengeTimedOut: boolean,
  ) => Promise<StatusLinkRecoveryOutcome>;
  readonly verifyTurnstile: (token: string) => Promise<TurnstileOutcome>;
}

export interface StatusLinkServiceDependencies {
  readonly clock?: () => Date;
  readonly flags: Pick<FlagService, 'isEnabled'>;
}

/**
 * Public recovery requests cross this boundary before any flag, rate-limit,
 * token or email dependency is constructed or called. Provider unavailability
 * keeps ADR-006's accept-and-flag fallback, signalled to the recovery service
 * so it can apply the strict IP limit.
 */
export function createStatusLinkRecoveryBoundary(
  dependencies: StatusLinkRecoveryBoundaryDependencies,
): (turnstileToken: string) => Promise<StatusLinkRecoveryBoundaryOutcome> {
  return async (turnstileToken) => {
    const challenge = await dependencies.verifyTurnstile(turnstileToken);
    if (challenge === 'rejected') return 'challenge_failed';
    return dependencies.recover(challenge === 'unavailable');
  };
}

export function createStatusLinkService(
  database: DatabasePool,
  dependencies: StatusLinkServiceDependencies,
): StatusLinkService {
  const clock = dependencies.clock ?? (() => new Date());

  return {
    async authenticate(token) {
      if (!(await dependencies.flags.isEnabled('member.dashboard'))) {
        return { kind: 'disabled' };
      }
      if (token === '') return { kind: 'rejected' };

      const authenticated = await createVerificationService(database, {
        clock,
      }).consumeForPurpose(token, 'status');
      if (
        (authenticated.outcome !== 'verified' &&
          authenticated.outcome !== 'already') ||
        authenticated.subscriberId === null
      ) {
        return { kind: 'rejected' };
      }
      return {
        kind: 'authenticated',
        subscriberId: authenticated.subscriberId,
      };
    },

    async requestReplacement(input) {
      if (!(await dependencies.flags.isEnabled('member.dashboard'))) {
        return 'disabled';
      }
      if (input.token === '' || input.ipPrefixHash === '') return 'accepted';

      return withTransaction(database, async (connection) => {
        const statusLinks = createStatusLinkRepository(connection);
        const token = await statusLinks.findToken(hashEmailToken(input.token));
        const now = clock();

        // Recovery deliberately recognises only an expired status token. The
        // result remains the same for a forged, cross-purpose or unknown token,
        // so this lookup cannot become a subscriber-existence oracle.
        if (
          token === null ||
          token.purpose !== 'status' ||
          token.expires_at > now ||
          !validCurrentToken(input.token, token.id)
        ) {
          return 'accepted';
        }

        const limited = await consumeRecoveryLimits(connection, {
          now,
          ipPrefixHash: input.ipPrefixHash,
          challengeTimedOut: input.challengeTimedOut,
          subscriberId: token.subscriber_id,
        });
        if (limited) return 'rate_limited';
        await queueStatusLink(connection, {
          clock,
          database,
          subscriberId: token.subscriber_id,
          challengeTimedOut: input.challengeTimedOut,
        });
        return 'accepted';
      });
    },

    async requestByEmail(input) {
      if (!(await dependencies.flags.isEnabled('member.dashboard'))) {
        return 'disabled';
      }
      const email = normaliseEmail(input.email);
      if (email === null || input.ipPrefixHash === '') return 'accepted';

      return withTransaction(database, async (connection) => {
        const now = clock();
        // The address's network prefix is counted before the lookup, so a
        // run of guesses is limited whether or not any address is a member.
        if (
          await consumeRecoveryLimits(connection, {
            now,
            ipPrefixHash: input.ipPrefixHash,
            challengeTimedOut: input.challengeTimedOut,
            subscriberId: null,
          })
        )
          return 'rate_limited';
        const subscriber = await createSubscriberRepository(
          connection,
        ).findByNormalised(email.normalised);
        if (subscriber?.status !== 'verified') return 'accepted';
        if (
          await consumeRecoveryLimits(connection, {
            now,
            ipPrefixHash: null,
            challengeTimedOut: input.challengeTimedOut,
            subscriberId: subscriber.id,
          })
        )
          return 'rate_limited';
        await queueStatusLink(connection, {
          clock,
          database,
          subscriberId: subscriber.id,
          challengeTimedOut: input.challengeTimedOut,
        });
        return 'accepted';
      });
    },

    async requestForMember(input) {
      if (!(await dependencies.flags.isEnabled('member.dashboard'))) {
        return 'disabled';
      }
      return withTransaction(database, async (connection) => {
        const now = clock();
        if (
          await consumeRecoveryLimits(connection, {
            now,
            ipPrefixHash: null,
            challengeTimedOut: input.challengeTimedOut,
            subscriberId: input.subscriberId,
          })
        )
          return 'rate_limited';
        await queueStatusLink(connection, {
          clock,
          database,
          subscriberId: input.subscriberId,
          challengeTimedOut: input.challengeTimedOut,
        });
        return 'accepted';
      });
    },
  };
}

/**
 * Counts one request against the network prefix's window, the member's, or
 * both, and reports whether either is past its limit. Expired-link renewal
 * and sign-in share both windows, so neither path adds to the other's
 * allowance.
 */
async function consumeRecoveryLimits(
  connection: DatabaseConnection,
  input: {
    readonly now: Date;
    readonly ipPrefixHash: string | null;
    readonly challengeTimedOut: boolean;
    readonly subscriberId: string | null;
  },
): Promise<boolean> {
  const windowThreshold = new Date(
    input.now.getTime() - statusLinkRecoveryWindowMilliseconds,
  );
  const rateLimits = createRateLimitBucketRepository(connection);
  let limited = false;
  if (input.ipPrefixHash !== null) {
    const ipCount = await rateLimits.consume(
      `status-link-recovery:ip:${input.challengeTimedOut ? 'strict:' : ''}${input.ipPrefixHash}`,
      input.now,
      windowThreshold,
    );
    limited ||=
      ipCount >
      (input.challengeTimedOut
        ? statusLinkRecoveryStrictIpPrefixLimit
        : statusLinkRecoveryIpPrefixLimit);
  }
  if (input.subscriberId !== null) {
    const subscriberCount = await rateLimits.consume(
      `status-link-recovery:subscriber:${input.subscriberId}`,
      input.now,
      windowThreshold,
    );
    limited ||= subscriberCount > statusLinkRecoverySubscriberLimit;
  }
  return limited;
}

/** Issues a status link and queues the email that carries it. */
async function queueStatusLink(
  connection: DatabaseConnection,
  input: {
    readonly clock: () => Date;
    readonly database: DatabasePool;
    readonly subscriberId: string;
    readonly challengeTimedOut: boolean;
  },
): Promise<void> {
  const emailId = randomUUID();
  const issued = await createVerificationService(connection, {
    clock: input.clock,
  }).issue(input.subscriberId, 'status');
  await createEmailQueue(input.database, input.clock).queue(
    {
      businessKey: `status-link:${input.subscriberId}:${emailId}`,
      subscriberId: input.subscriberId,
      template: 'status_link',
      provider: 'resend',
      payload: { token_id: issued.id },
    },
    connection,
  );
  if (input.challengeTimedOut) {
    await createFraudFlagRepository(connection).insertChallengeTimeoutFlag({
      id: randomUUID(),
      subscriberId: input.subscriberId,
    });
  }
}

function validCurrentToken(token: string, id: string): boolean {
  const expected = Buffer.from(deriveEmailToken(id, emailTokenSecret()));
  const supplied = Buffer.from(token);
  return (
    expected.length === supplied.length && timingSafeEqual(expected, supplied)
  );
}
