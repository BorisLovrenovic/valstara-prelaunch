# E12-03 — The timed rollback drill

Run on the production host on 2026-12-10 (UTC), from `/opt/valstara/prelaunch`
at `5fd21db` with the `rollback.sh` fix from this change applied. The production
settings were loaded from `/etc/valstara/production.env` through
`valstara-run`. The raw audit records are copied unchanged from the host into
[`e12-03-deploy-audit.jsonl`](e12-03-deploy-audit.jsonl).

**Result: the measured RTO is 45 s with a warm image cache and at most 98 s
cold. Both are under the five-minute target.**

## Releases

| Name | Commit    | Image tag                                  | What it is                            |
| ---- | --------- | ------------------------------------------ | ------------------------------------- |
| A    | `2cdacc1` | `2cdacc16a918ce5d46b8ca656ca31534970d5820` | #277: the release header and its wiring |
| B    | `5fd21db` | `5fd21db14cc003928f11b8cc6e8ea99f2b681176` | #278: the proxy assertion             |

Both images send `X-Valstara-Release` (founder decision 2026-12-09 on the
E12-03 plan entry). That header is how each step below confirms which release
is serving.

## How each step was timed and confirmed

A root-only script on the host wrapped each `deploy.sh` or `rollback.sh` run:

1. It read the kernel's monotonic clock (`/proc/uptime`) before the command.
2. It ran the command.
3. It polled through Caddy every 0.5 s until `GET /` answered `200` with the
   expected release in `X-Valstara-Release`, then read the clock again.

The poll came from a throwaway container on an internal Docker network in
Cloudflare's `173.245.48.0/24` range. This is the same technique as
`assert-production-stack.mjs`, because the origin admits only Cloudflare
peers. So "serving" means the response came back through the proxy and named
its release, not that the script exited 0. The network and container were
removed after each run.

After each rollback, the script also checked:

- **The schema, as the serving app sees it.** It used the app container's own
  connection and role (`valstara_app`) to read `subscriber` and `email_send`.
- **The migration ledger, as the owner role sees it.** The app role is
  correctly denied the ledger.
- **The app's log**, for any line mentioning an error since the command.

## Results

| Step | Command                       | Script  | Command → serving through Caddy | Audit outcome        |
| ---- | ----------------------------- | ------- | ------------------------------- | -------------------- |
| 1    | `deploy.sh` A                 | 52.8 s  | 53.2 s                          | `succeeded`          |
| 2    | `deploy.sh` B                 | 36.8 s  | 37.3 s                          | `succeeded`          |
| 3    | `rollback.sh`, warm cache     | 44.4 s  | **44.8 s**                      | `rollback_succeeded` |
| 4    | `deploy.sh` B again           | 40.8 s  | 43.1 s                          | `succeeded`          |
| 5    | `rollback.sh`, A's image deleted | 47.8 s | **48.6 s**                   | `rollback_succeeded` |

After both rollbacks:

- `GET /` through Caddy returned `200` with `X-Valstara-Release: 2cdacc16…`.
- The serving app image was A.
- `valstara_app` read `subscriber` and `email_send`.
- The ledger held 78 files, the last being `0078-email-submission-release.sql`.
- No error lines appeared in the app's log.
- `rollback.sh` chose A on its own, from the audit: the newest successful
  image that differs from the serving one.

## The cold-cache figure, and why it is an upper bound

Step 5 deleted A's image from the host before rolling back, so `rollback.sh`
had to fetch A from GHCR again. That run took 48.6 s. It is not a fully cold
figure, though. B was serving, and B shares all 42 of A's layers, because #278
changed only a test script and a plan document. Docker could not delete those
layers while B used them, so it fetched the manifest and reused them.

A truly empty cache was not reproduced on the serving host:

- An empty throwaway Docker daemon needs a privileged container, which was not
  run on the production host.
- GHCR refuses anonymous downloads of this private package, and the host's
  registry credentials were not used outside Docker just to time a download.

The cold bound therefore adds the full first pull that **E12-02 measured on
this host**: **49 s** for the first image pulled onto the freshly installed
server, unpacking included, for a 649 MB image built the same way
(`docs/testing/e12-02-host-deploy.md`).

**Cold upper bound: 48.6 s + 49 s ≈ 98 s**, well under five minutes. The bound
is pessimistic: it counts the manifest fetch twice, and a real rollback reuses
any base layers the serving release shares.

## The previous image on the migrated schema

On the host, no migration separates A and B, so the rollback ran A against
the schema exactly as the latest deploy had left it. That is all 78
migrations, the newest ones applied by `d9c87d1`, a release older than both.
During the rollback, `deploy.sh` ran A's migration service against the live
ledger. It applied nothing and found no checksum mismatch, and the audit
records `migrations: []`. A then served and read its tables.

The harder case is rolling back past a migration the previous image does not
know. No throwaway migration was added to the production database to stage it.
That case is proven by the E1-07 local drill (`test/deploy.test.mjs`), which
deploys an image carrying an extra additive migration and then restores the
previous image on that schema.

## The defect the drill found

The first `rollback.sh` on the host failed at its first step and changed
nothing:

```
error while interpolating services.app.image: required variable VALSTARA_IMAGE is missing a value
```

The cause is that the host sets no `COMPOSE_PROJECT_NAME`. Compose therefore
reads the project name from the production file, and interpolates the file
before it lists any container. The file requires `VALSTARA_IMAGE` and
`VALSTARA_RELEASE`, and only `deploy.sh` exports them; the host's settings name
neither.

The E1-07 drill did not see this for two reasons. It sets
`COMPOSE_PROJECT_NAME` and both image settings, and with the project variable
set, Compose v5.1 (local) lists containers without interpolating. The host
runs v5.8.1.

The fix is that `rollback.sh` supplies inert values for the container lookup
when the two settings are unset, since `ps` uses neither. The E1-07 drill now
also runs the lookup the host's way: no image, release or project variable,
against a copy of the file under an unused name. It fails without the fix and
passes with it.

## State left on the host

- Release A (`2cdacc1`) is serving. The maintenance worker still runs
  `d9c87d1`, because `deploy.sh` recreates only the app.
- The host checkout carries this change's `rollback.sh` as a local
  modification until the change merges. It is then restored and fast-forwarded.
