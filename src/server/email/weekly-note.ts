import { createWeeklyCampaignRepository } from '../db/weekly-campaign.ts';
import type { DatabaseConnection } from '../db/pool.ts';

import {
  readWeeklyNote,
  WeeklyNoteError,
  type WeeklyNote,
} from './weekly-note-content.ts';

// E11.8-03: which founder note the weekly update carries. The update goes
// out only in a week that has one (founder decision 2026-12-23).
//
// - A run starts only when `email.weekly_note` is on and a usable note is
//   deployed for its ISO week, and records the note's SHA-256. Without one,
//   nothing is queued.
// - At dispatch, a message goes out only while the deployed note for the run's
//   week still has the recorded hash. A note that a deploy changed or removed
//   during the send window withdraws the rest of the run, recorded once on the
//   run, with one P3. While the flag is off, the rest waits in the queue. One
//   run therefore never carries two notes, and no message goes without one.
//
// Who receives the update is not decided here: queueing and dispatch keep the
// E8-07 checks (docs/modules/email.md).

export type WeeklyNoteLeftOutReason =
  'changed' | 'missing' | 'invalid' | 'unreadable';

export interface WeeklyNoteP3 {
  readonly isoWeek: string;
  readonly reason: WeeklyNoteLeftOutReason;
  readonly occurredAt: Date;
}

export interface WeeklyNoteServiceDependencies {
  readonly database: DatabaseConnection;
  /** `email.weekly_note`; a failed read is off (ADR-023). */
  readonly isEnabled: () => Promise<boolean>;
  readonly clock: () => Date;
  /** Reads the deployed note for a week; the checked-in folder by default. */
  readonly read?: (isoWeek: string) => WeeklyNote | null;
  /** A P3 is a structured log line (docs/architecture/fallbacks.md). */
  readonly reportP3?: (event: WeeklyNoteP3) => void;
}

/** `unusable`: a file exists for the week but is invalid or unreadable. */
export type WeeklyNoteAtStart =
  | { readonly kind: 'ready'; readonly hash: string }
  | { readonly kind: 'none' }
  | { readonly kind: 'unusable' };

export type WeeklyNoteAtDispatch =
  | { readonly kind: 'note'; readonly note: WeeklyNote }
  | { readonly kind: 'paused' }
  | { readonly kind: 'withdrawn' };

export interface WeeklyNoteService {
  /** `email.weekly_note`, off when it cannot be read. */
  isEnabled(): Promise<boolean>;
  /** Whether a run may start for this week, and the hash it records. */
  atRunStart(isoWeek: string): Promise<WeeklyNoteAtStart>;
  /** The note one message of the run for `isoWeek` carries, or why not. */
  forDispatch(isoWeek: string): Promise<WeeklyNoteAtDispatch>;
}

function writeP3(event: WeeklyNoteP3): void {
  process.stderr.write(
    `${JSON.stringify({
      event: 'weekly_note_left_out',
      severity: 'P3',
      iso_week: event.isoWeek,
      reason: event.reason,
      occurred_at: event.occurredAt.toISOString(),
    })}\n`,
  );
}

async function enabled(isEnabled: () => Promise<boolean>): Promise<boolean> {
  try {
    return await isEnabled();
  } catch {
    return false;
  }
}

export function createWeeklyNoteService(
  dependencies: WeeklyNoteServiceDependencies,
): WeeklyNoteService {
  const read = dependencies.read ?? ((isoWeek) => readWeeklyNote(isoWeek));
  const reportP3 = dependencies.reportP3 ?? writeP3;

  function deployed(
    isoWeek: string,
  ):
    | { readonly note: WeeklyNote | null }
    | { readonly reason: 'invalid' | 'unreadable' } {
    try {
      return { note: read(isoWeek) };
    } catch (error) {
      return {
        reason: error instanceof WeeklyNoteError ? 'invalid' : 'unreadable',
      };
    }
  }

  return {
    isEnabled: () => enabled(dependencies.isEnabled),

    async atRunStart(isoWeek) {
      if (!(await enabled(dependencies.isEnabled))) return { kind: 'none' };
      const current = deployed(isoWeek);
      if ('reason' in current) {
        // The build check makes this a deploy defect. A corrected deploy
        // inside the send window still starts the run.
        reportP3({
          isoWeek,
          reason: current.reason,
          occurredAt: dependencies.clock(),
        });
        return { kind: 'unusable' };
      }
      return current.note === null
        ? { kind: 'none' }
        : { kind: 'ready', hash: current.note.hash };
    },

    async forDispatch(isoWeek) {
      if (!(await enabled(dependencies.isEnabled))) return { kind: 'paused' };
      const repository = createWeeklyCampaignRepository(dependencies.database);
      const run = await repository.run(isoWeek);
      if (
        run === null ||
        run.note_hash === null ||
        run.note_left_out_at !== null
      )
        return { kind: 'withdrawn' };
      const current = deployed(isoWeek);
      if (
        'note' in current &&
        current.note !== null &&
        current.note.hash === run.note_hash
      )
        return { kind: 'note', note: current.note };
      const reason: WeeklyNoteLeftOutReason =
        'reason' in current
          ? current.reason
          : current.note === null
            ? 'missing'
            : 'changed';
      const now = dependencies.clock();
      if (await repository.leaveNoteOut(isoWeek, now))
        reportP3({ isoWeek, reason, occurredAt: now });
      return { kind: 'withdrawn' };
    },
  };
}
