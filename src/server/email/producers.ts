import type { DatabaseConnection, DatabasePool } from '../db/pool.ts';
import { createEmailRepository } from '../db/email.ts';
import { tryInSavepoint } from '../db/transaction.ts';
import { createVerificationService } from '../verification/service.ts';

import { createEmailQueue } from './queue.ts';

export interface TransactionalEmailProducers {
  /**
   * With a rules version, the member's first giveaway entry was made with
   * their confirmation, and the welcome email states it. No separate entry
   * receipt is ever sent: entries show on the member's status page (founder
   * decisions 2026-12-12 and 2026-12-13).
   */
  welcome(
    connection: DatabaseConnection,
    subscriberId: string,
    rulesVersion?: string,
  ): Promise<boolean>;
}

export function createTransactionalEmailProducers(
  database: DatabasePool,
  clock: () => Date,
  email: Pick<ReturnType<typeof createEmailQueue>, 'queue'> = createEmailQueue(
    database,
    clock,
  ),
): TransactionalEmailProducers {
  async function queue(
    connection: DatabaseConnection,
    subscriberId: string,
    template: string,
    businessKey: string,
    references: Readonly<Record<string, string | number>> = {},
  ): Promise<boolean> {
    return tryInSavepoint(connection, async () => {
      const repository = createEmailRepository(connection);
      await repository.lockBusinessKey(businessKey);
      if (await repository.findByBusinessKey(businessKey)) return false;
      const status = await createVerificationService(connection, {
        clock,
      }).issue(subscriberId, 'status');
      return email.queue(
        {
          template,
          subscriberId,
          businessKey,
          provider: 'resend',
          payload: { ...references, status_token_id: status.id },
        },
        connection,
      );
    });
  }
  return {
    welcome: (connection, subscriberId, rulesVersion) =>
      queue(
        connection,
        subscriberId,
        'welcome',
        `welcome:${subscriberId}`,
        rulesVersion === undefined ? {} : { rules_version: rulesVersion },
      ),
  };
}
