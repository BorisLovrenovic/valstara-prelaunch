# E12-04 — Backups to R2, and a restore proven from the remote

Run on the production host on 2026-12-10 (UTC), from `/opt/valstara/prelaunch`
at this change's commits. The production settings were loaded from
`/etc/valstara/production.env` through `valstara-run`. Production served
throughout: only the `postgres` container was recreated, twice, on its
existing data volume.

**Result: a restore from R2 alone, into a container with no access to the
production stack, was verified against known rows three times. The measured
RTO is 31.0 s, 42.7 s and 35.5 s, from an empty container to a verified
database that has passed the erasure gate.**

## Acceptance criteria

| Criterion                                                   | Evidence                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backups run on schedule and land in R2: full, diff and WAL  | The full and differential units each ran once, started by hand, and succeeded. Their timers are enabled (below). The differential timer then started its first backup on 2026-12-11 at 02:30 UTC, which succeeded and landed in R2 (under "Scheduled runs"). R2 holds two full backups, two differentials and a continuous WAL run. |
| A restore from R2 into a scratch container, verified        | Three passing runs of `infra/backups/r2-restore-drill.sh` (below).                                                                                                                                                                                                                                                  |
| Restore timing recorded: the measured RTO                   | 31.0 s, 42.7 s and 35.5 s on the monotonic clock (below).                                                                                                                                                                                                                                                           |
| The passphrase is absent from the repository, location documented | The founder's 2026-12-10 decision on the plan entry: the master copy is in the founder's password manager, and the host copy is the root-only `/etc/valstara/production.env` (`0600 root:root`). No value is in this repository. `infra/ENV.md` and `ci-cd.md#backups` document both locations.                     |
| A deliberate loss of the local repository still permits a full restore | Production keeps no local repository. `repo1` is the R2 bucket and nothing else, so every restore starts from the state this criterion describes. The drill's scratch container mounts only a new, empty volume and joins none of the stack's networks. It gets only the R2 settings and the passphrase: what an operator brings to a new host. |

## What was installed

- `postgres` now runs `valstara-postgres-pgbackrest:production`, built on the
  host from `infra/backups/postgres-pgbackrest-production.Dockerfile`. The
  base is the same `postgres:17-alpine` image digest
  (`sha256:cc4e2396…104c0`) the host ran before, with pgBackRest 2.60.1 added.
  PostgreSQL 17.12, the data volume and all 78 migrations were unchanged.
- WAL archiving is on (`archive_timeout=300`), into the EU-jurisdiction
  bucket `valstara-backups` under `/pgbackrest`, with `aes-256-cbc`
  encryption.
- The settings `BACKUP_R2_BUCKET`, `BACKUP_R2_ENDPOINT`,
  `BACKUP_R2_ACCESS_KEY_ID`, `BACKUP_R2_SECRET_ACCESS_KEY` and
  `PGBACKREST_REPO1_CIPHER_PASS` were added to `/etc/valstara/production.env`
  by a root-only helper on the host, `/usr/local/sbin/valstara-backup-secrets`.
  The founder typed in the token, the helper checked it against the bucket,
  and the founder saved all five lines to the password manager. No value was
  pasted into a chat, a ticket or this repository.
- The units in `infra/backups/systemd/` are in `/etc/systemd/system`. The
  full and differential timers are enabled:

  ```
  NEXT                          LEFT UNIT                       ACTIVATES
  Fri 2026-12-11 03:30:00 CET    13h valstara-backup-diff.timer valstara-backup-diff.service
  Sun 2026-12-13 03:30:00 CET 2 days valstara-backup-full.timer valstara-backup-full.service
  ```

  (The host clock is Europe/Berlin. The units fire at 02:30 UTC.)

## Backup timings and what is in R2

The first full backup, serial and unbundled, took **8 minutes** for a 41 MB
cluster. Each of about 1,700 small files was a separate R2 request. With
`repo1-bundle=y` and four processes, now in production Compose, a full backup
took **19 s** and a differential **18 s**. Each run includes the stanza check,
the backup, `pgbackrest check` and `info`.

`pgbackrest info` after both runs:

```
stanza: valstara
    status: ok
    cipher: aes-256-cbc

    db (current)
        wal archive min/max (17): 000000010000000000000003/00000001000000000000000C

        full backup: 20261210-125843F
            timestamp start/stop: 2026-12-10 12:58:43+00 / 2026-12-10 13:06:50+00
            database size: 41.4MB, database backup size: 41.4MB
            repo1: backup set size: 5.2MB, backup size: 5.2MB

        full backup: 20261210-131005F
            timestamp start/stop: 2026-12-10 13:10:05+00 / 2026-12-10 13:10:11+00
            database size: 41.4MB, database backup size: 41.4MB
            repo1: backup set size: 5.2MB, backup size: 5.2MB

        diff backup: 20261210-131005F_20261210-131040D
            timestamp start/stop: 2026-12-10 13:10:40+00 / 2026-12-10 13:10:44+00
            database size: 41.4MB, database backup size: 24.3KB
            repo1: backup set size: 5.2MB, backup size: 1.5KB
            backup reference total: 1 full
```

`pgbackrest repo-ls` listed both full backups, the differential,
`backup.info` and its copy, and WAL segments `…03` to `…0C` with their
backup-label files in `archive/valstara/17-1/`.

The failure path was tested on the host with
`systemctl start valstara-backup-alert@valstara-backup-diff.service`. It
delivered the `backup_failed` P1 through the operator webhook and ended
`success`.

## The off-host erasure ledger

The hourly copy runs the export command this change adds, inside the serving
`app` container. It is the container `deploy.sh` replaces; `maintenance` can
lag a release behind. The host's app was release `2cdacc1`, which predates the
command, so **the ledger timer was installed but not yet enabled**. Enabled then, it would have failed and paged the founder every hour. It was enabled after the merge and deploy (under "Scheduled runs").
For this drill, the first copy was written once by hand with this change's
code. A container from an image built on the host at this commit ran the same
export, the same line check and the same upload:

```
Erasure command completed.
uploaded erasure-ledger/2026-12-10.jsonl rows=1
<Key>erasure-ledger/2026-12-10.jsonl</Key>
```

## The restore drill

`sudo valstara-run sh infra/backups/r2-restore-drill.sh`, run three times.
The first passing run:

```
[13:18:57] Checking the R2 repository holds full and differential backups and WAL.
stanza: valstara
    status: ok
    cipher: aes-256-cbc
        wal archive min/max (17): 000000010000000000000003/00000001000000000000000E
        full backup: 20261210-125843F
        full backup: 20261210-131005F
        diff backup: 20261210-131005F_20261210-131040D
[13:18:58] Recording known rows and the restore point.
restore-point-lsn:0/F000260
Recorded 44 tables.
[13:19:00] Restoring from R2 into an empty scratch container.
[13:19:27] Verifying the restored rows against the recorded ones.
[13:19:28] Erasure gate: re-applying the union of every off-host ledger copy.
Erasure command completed.
pgBackRest restore from R2 passed.
Restore point: e12-04-restore-drill-20261210T131852Z-1953826
Verified: 44 waitlist tables (exact row counts), migration and erasure ledger digests, Umami tables.
Erasure gate: 1 ledger rows from 1 off-host copies re-applied; none left unerased.
Timing (monotonic): restore and WAL replay 25.4 s; row verification 1.2 s; erasure gate 4.3 s.
RTO, empty container to a verified database past the erasure gate: 31.0 s.
```

| Run | Restore and WAL replay | Row verification | Erasure gate | RTO    |
| --- | ---------------------- | ---------------- | ------------ | ------ |
| 1   | 25.4 s                 | 1.2 s            | 4.3 s        | 31.0 s |
| 2   | 35.5 s                 | 1.9 s            | 5.3 s        | 42.7 s |
| 3   | 29.7 s                 | 1.0 s            | 4.8 s        | 35.5 s |

After each run, no scratch container, volume or network remained, and every
production service was still healthy.

**What "verified against known rows" means here.** In one repeatable-read
transaction, the drill records every waitlist table's exact row count and
digests of `migration_ledger` and `erasure_ledger`, and writes a named
restore point. The restore replays WAL from R2 to that point. PostgreSQL's
log must show recovery stopping there, and the restored counts and digests
must equal the recorded ones. The single erasure-ledger row also proves that
WAL written after the last backup came back from R2.

**What the RTO covers, and what it does not.** It runs from starting the
empty container to a database that is verified and past the erasure gate. On
a replacement host, the operator would first install Docker, put the
settings back from the password manager and check out the repository. Then
they would build the PostgreSQL image, which took 50.6 s on this host, and
pull the app image, measured at 49 s in E12-02. Those steps scale with
provisioning, not with the data.

**A defect the drill found.** The first run on the host restored and verified
the rows, then failed closed at the erasure gate with "The off-host ledger (0
rows) is older than the live one (1 rows)". R2 returns its bucket listing as
one line with no final newline, so the last key was never read. The local S3
stand-in used in rehearsal pretty-prints its listing, which hid this. The
fix is in this change, and the three runs above use it.

## Scheduled runs

This change merged as `e9ddab0` (PR #282). `deploy.sh` deployed that release
on 2026-12-10 at 15:34 UTC: the app came up healthy, no migrations ran, and
`postgres` was not recreated. The host checkout returned to `main` at the same
commit. `valstara-erasure-ledger-copy.timer` was enabled at 15:35 UTC, and a
run started through systemd then uploaded `erasure-ledger/2026-12-10.jsonl`
(1 row).

**The first timer-started ledger copy** ran at 16:15 UTC. Every hourly run
since has succeeded, eleven up to 02:15 UTC on 2026-12-11, and the copy moved to
a new object at the UTC date change. From `journalctl -u
valstara-erasure-ledger-copy.service` (times in UTC, host name removed):

```
2026-12-10T16:15:09Z valstara-run: Erasure ledger copied to R2: erasure-ledger/2026-12-10.jsonl (1 rows).
2026-12-10T23:15:17Z valstara-run: Erasure ledger copied to R2: erasure-ledger/2026-12-10.jsonl (1 rows).
2026-12-11T00:15:17Z valstara-run: Erasure ledger copied to R2: erasure-ledger/2026-12-11.jsonl (1 rows).
2026-12-11T02:15:19Z valstara-run: Erasure ledger copied to R2: erasure-ledger/2026-12-11.jsonl (1 rows).
```

**The first timer-started differential** ran on 2026-12-11 at 02:30 UTC and
took 25 s from start to finish. From `journalctl -u
valstara-backup-diff.service` (times in UTC, host name removed):

```
2026-12-11T02:30:06Z systemd: Starting valstara-backup-diff.service - Valstara differential pgBackRest backup to R2...
2026-12-11T02:30:31Z valstara-run: pgBackRest diff backup to R2 completed.
2026-12-11T02:30:31Z systemd: Finished valstara-backup-diff.service - Valstara differential pgBackRest backup to R2.
```

`pgbackrest --stanza=valstara info` at 02:47 UTC, after it:

```
stanza: valstara
    status: ok
    cipher: aes-256-cbc

    db (current)
        wal archive min/max (17): 000000010000000000000003/0000000100000000000000B4

        full backup: 20261210-125843F
            timestamp start/stop: 2026-12-10 12:58:43+00 / 2026-12-10 13:06:50+00
            wal start/stop: 000000010000000000000003 / 000000010000000000000004
            database size: 41.4MB, database backup size: 41.4MB
            repo1: backup set size: 5.2MB, backup size: 5.2MB

        full backup: 20261210-131005F
            timestamp start/stop: 2026-12-10 13:10:05+00 / 2026-12-10 13:10:11+00
            wal start/stop: 000000010000000000000008 / 000000010000000000000008
            database size: 41.4MB, database backup size: 41.4MB
            repo1: backup set size: 5.2MB, backup size: 5.2MB

        diff backup: 20261210-131005F_20261210-131040D
            timestamp start/stop: 2026-12-10 13:10:40+00 / 2026-12-10 13:10:44+00
            wal start/stop: 00000001000000000000000B / 00000001000000000000000B
            database size: 41.4MB, database backup size: 24.3KB
            repo1: backup set size: 5.2MB, backup size: 1.5KB
            backup reference total: 1 full

        diff backup: 20261210-131005F_20261211-023013D
            timestamp start/stop: 2026-12-11 02:30:13+00 / 2026-12-11 02:30:19+00
            wal start/stop: 0000000100000000000000B0 / 0000000100000000000000B0
            database size: 41.4MB, database backup size: 1.8MB
            repo1: backup set size: 5.2MB, backup size: 302.5KB
            backup reference total: 1 full
```

No `valstara-*` unit is in a failed state. The next runs are the hourly ledger
copy, the differential on 2026-12-12 at 02:30 UTC, and the first
timer-started full backup on 2026-12-13 at 02:30 UTC.
