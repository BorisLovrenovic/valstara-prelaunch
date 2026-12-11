# E12-06 — Chaos drills and the capacity run on the real box

Run on the production host on 2026-12-11 (UTC): the Contabo VPS of E12-01,
6 shared vCPUs (AMD EPYC, KVM), 12 GB memory, no swap. Production served
throughout, on release `4900d13` behind Cloudflare. The host's addresses stay
out of this public repository.

**Result: every drill behaves as the matrix claims on the host, after two
fixes this ticket makes. The capacity run FAILED: the box does not hold 10×
expected peak. A waiting room now turns that collapse into honest answers,
and with eight slots 94% of the 10× signup load was signed up, with no server
errors. Page traffic still does not hold 200/s, because one Node process uses
one core. The founder accepted that for go-live on 2026-12-11, and E13-01
fixes it after launch
([below](#the-waiting-room-and-the-edge-rule)).**

The two fixes, each a finding under the ticket's "fix the system or fix the
matrix" rule:

1. **Nothing watched for out-of-memory kills**, although the matrix claimed a
   P1 on recurrence. A host timer now sends one P1 per kill (founder decision
   2026-12-11; [below](#drill-9-an-out-of-memory-kill-on-production)).
2. **Caddy's health check took the site out about once an hour, even at
   idle.** The host's vCPUs stall, so the one-second check failed on a cached
   page. It now allows five seconds and three strikes
   ([below](#caddys-health-check-and-the-hosts-stalls)).

A third failure, drill 6's first run, was the drill harness measuring Docker's
container teardown instead of the kill switch; the harness was fixed and the
drill passed ([below](#drills-16-8-and-11)).

## Acceptance criteria

| Criterion | Evidence |
| --- | --- |
| Drills 7, 9 and 10 executed on the host and recorded | [Drill 7](#drill-7-restore-from-r2), [drill 9](#drill-9-an-out-of-memory-kill-on-production) and [drill 10](#drill-10-cloudflare-out-of-the-path) below |
| Drills 1–6 and 8 re-run on the host, behaving the same | All passed, with drill 11 too ([below](#drills-16-8-and-11)); figures in [`e12-06-chaos-results.json`](e12-06-chaos-results.json) |
| A drill that does not behave as the matrix claims is a blocking finding | Drill 6's first failure, the missing OOM alert and Caddy's health check: each fixed and re-run here |
| The signup endpoint holds at 10× expected peak on the real box, with correct behaviour | **Not met.** [Capacity run](#the-capacity-run) and [the waiting room](#the-waiting-room-and-the-edge-rule): signups degrade honestly (94% signed up, no errors); referral landings hold about 104/s of 200. **Accepted for go-live by the founder (2026-12-11); E13-01 runs the app on every core and re-measures** |
| The leaderboard serves from cache under spike load and never touches `subscriber` | **Met.** [The leaderboard API spike](#the-leaderboard-api-spike-run-5d52ec4a): `/api/leaderboard` 24,000 of 24,000 at 200/s, all from the cached snapshot, no `subscriber` query; the `/leaderboard` page 24,000 of 24,000 at 200/s, no `subscriber` query ([eight-slot run](#the-full-profile-with-eight-slots-run-ef503752)) |
| An OOM kill restarts the service, is visible in monitoring, and recurrence is recorded | [Drill 9](#drill-9-an-out-of-memory-kill-on-production) |
| Memory headroom under full load recorded against E12-01's baseline | [Memory](#memory-against-the-e12-01-baseline) |

## Drills 1–6, 8 and 11

`scripts/chaos/e11-02-run.mjs` ran on the host from a scratch checkout, as a
throwaway production-Compose project with its own database, with the image
production serves (`ghcr.io/borislovrenovic/valstara-prelaunch:4900d13…`,
image ID `sha256:43f805c2…5b79`). Drills 2, 4, 5 and 11 ran through that
project's own `maintenance` container. The record is the run that started at
07:58:43 UTC; its results are in
[`e12-06-chaos-results.json`](e12-06-chaos-results.json).

| Drill | Observed on the host | Elapsed |
| --- | --- | ---: |
| 1. PostgreSQL stopped mid-signup | Insert reached; HTTP 503; zero partial rows after restart | 23,316 ms, including the database restart |
| 2. Resend key revoked | Row committed; the worker's first send failed, its own loop sent it on the second attempt after restoration; nothing left queued | 82,701 ms |
| 3. Turnstile invalid, replayed, then secret fault | Invalid and replayed tokens rejected with zero rows; under the broken secret two signups passed the strict bucket, both flagged `challenge_timeout`, a third got 429; one P1; restored secret resumed | 4,848 ms |
| 4. Maintenance worker stopped | The stale snapshot served with its timestamp through 305,885 ms stopped; a fresh one followed the restart | 336,646 ms |
| 5. Referral counter corrupted | The worker's scheduled repair restored it, wrote one audit row and raised one P2 | 8,589 ms |
| 6. `leaderboard.public` off | Section gone **489 ms** after the flag committed, and stayed gone; restored after | 29,671 ms including restoration |
| 8. Replays | Verification replay succeeded with no state change; Turnstile replay rejected; duplicate webhook left one event and one suppression | 2,426 ms |
| 11. Maintenance worker paused | Exactly one `maintenance_heartbeat_stale` P1, 95,197 ms after the pause, carrying only `loop_key` and `age_seconds`; cleared 1,017 ms after unpausing | 170,694 ms |

The earlier run that day (07:46 UTC) passed drills 1–5 with the same outcomes
and **failed drill 6: "kill switch took 6886 ms"**, against the five-second
window. The harness started polling `/leaderboard` only after the one-shot
container that flips the flag had returned. On this host `docker run --rm`
takes 3.4 to 6.8 seconds, so the figure was Docker's teardown. The harness now
polls from before the flip and times the first poll that started after the
commit and no longer shows the section; it also asserts the section stays
gone. In the recorded run the one-shot returned 4,918 ms after the commit,
while the section had been gone since 489 ms. The application was not
changed.

Drills 1 and 4 took longer than on a laptop (E11-02: 6,967 and 305,732 ms)
because container stops and starts are slow on this host; the behaviour is
the same.

## Drill 7: restore from R2

`sudo valstara-run sh infra/backups/r2-restore-drill.sh`, from 08:12:10 UTC.
It marked a restore point on the live cluster, restored the newest full and
differential backup from R2 into an empty scratch container with no access to
the stack, replayed WAL from R2 to the restore point, and verified 44 waitlist
tables by exact row count, the migration and erasure-ledger digests and the
Umami tables. The erasure gate re-applied 3 ledger rows from 2 off-host
copies, leaving none unerased.

| Step | Time |
| --- | ---: |
| Restore and WAL replay | 156.9 s |
| Row verification | 21.9 s |
| Erasure gate | 20.1 s |
| **RTO, empty container to a verified database past the erasure gate** | **198.8 s** |

E12-04 measured 31–43 s just after its backups. **The restore time grows
through the day**, because every WAL segment since the last backup is fetched
and replayed. `archive_timeout=300` closes a segment every five minutes even
when idle. This run replayed 70 segments (`…B0` to `…F6`), about six hours
after the 02:30 differential. Just before the next nightly backup there would
be about 290, so the RTO then is roughly 10 minutes, extrapolated rather than
measured.

## Drill 9: an out-of-memory kill on production

Founder decision 2026-12-11: the drill kills the production `maintenance`
worker, whose loss visitors do not see. The new host timer
`valstara-oom-watch` (`infra/monitoring/`) was installed first. It reads
Docker's `oom` events for the production project every minute and sends one
P1 per kill through the existing operator webhook, carrying only the service
and its kill count in the last 24 hours. The drill lowered the running
container's limit with `docker update --memory 48m --memory-swap 48m` while it
used 76.8 MiB of its 128 MiB, then restored 128 MiB.

| Kill | Kernel kill after the limit dropped | Exit | Restarted by Compose | Healthy again | P1 | Restart count |
| --- | ---: | --- | ---: | ---: | --- | --- |
| 1, 07:53:48 UTC | 0.4 s | 137 | 8.5 s | 27.4 s | 07:54:28, `kills_24h: 1` | 2 → 3 |
| 2, 07:54:46 UTC | 0.7 s | 137 | 6.2 s | 12.6 s | 07:55:31, `kills_24h: 2` | 3 → 4 |

The second alert's count is the capacity signal: the runbook's
["A container was killed out of memory"](../ops/runbook.md#a-container-was-killed-out-of-memory)
says to raise that service's limit or reduce its load. `State.OOMKilled`
reads `false` again once Docker restarts the container, which is why the
watch reads Docker's events rather than that flag. The webhook accepted both
sends, and the founder confirmed that both Telegram notices arrived at those
times (2026-12-11).

## Drill 10: Cloudflare out of the path

From the operator's machine at 07:46:36 UTC, with the site's name presented to
the origin's address over TLS and plain HTTP: **IPv4 ports 443 and 80 both
timed out after 10 seconds.** The host firewall drops the connection, so
nothing is served around the proxy. The operator's machine has no IPv6 route.
On the host, Caddy's ports 80 and 443 listen on IPv4 only, the
`VALSTARA-ORIGIN` chain ends in `DROP`, and `valstara-origin-firewall` is
active. Through Cloudflare the same request returned HTTP 200 with
`X-Valstara-Release: 4900d13…`. SSH is unaffected.

## Caddy's health check and the host's stalls

E12-05 saw Caddy answer `503` "no upstreams available" for seconds at a time
under a four-browser crawl. On the host the check also failed at idle: 43 such
episodes in Caddy's 43-hour log, and 15 failed checks in seven idle minutes on
2026-12-11.

The cause is the VPS, not the app. Over 90 seconds inside the app container,
with production otherwise idle:

| Probe | p50 | p90 | p99 | Max |
| --- | ---: | ---: | ---: | ---: |
| `GET /` (served from the render cache) | 34 ms | 245 ms | 758 ms | 1,295 ms |
| A static `/_astro/*.css` file | 11 ms | 130 ms | 470 ms | 670 ms |
| `SELECT 1` | 3 ms | 41 ms | 139 ms | 229 ms |
| A zero-delay timer in a fresh process | 1 ms | 15 ms | 83 ms | 262 ms |

A six-minute run of `GET /` alone reached p99 1,211 ms and a maximum of
2,670 ms. Two busy loops on the host for 30 seconds, with the box about 90%
idle, lost 24% and 47% of their time in pauses of up to 474 ms, while the
kernel reported no steal time. The shared vCPUs are paused by the hypervisor.
Everything on the box sees this tail, and two consecutive one-second checks
took the only upstream out.

**Fix:** `health_timeout 5s` and `health_fails 3` in `infra/compose/Caddyfile`,
pinned by `test/production-infrastructure.test.mjs`. An app that stops
answering is still removed within about ten seconds, so the matrix's
"Unhandled server error" row still holds. Applied to production at 11:56:43 UTC on 2026-12-11 by
restarting the Caddy container, which was healthy again 15 seconds later
(founder approval the same day).

## The capacity run

**Failed, 2026-12-11 UTC.** This first run collapsed; the waiting room below followed, and the founder closed the finding on 2026-12-11 (decision 6). Run `3bccd287` used the
unchanged authorised profile `scripts/load/e11-01-profile.json` and the
unchanged runner, against a throwaway production-Compose project on the host
with the load overlay and the image production serves. It ran from 08:40 to
09:24 UTC beside the live site. The result is
[`e12-06-load-results.json`](e12-06-load-results.json).

| Phase | Scheduled | Took | Outcome |
| --- | ---: | ---: | --- |
| Signups, 20/s for 600 s then 50/s for 60 s | 15,000 | ~18.5 min | **243 HTTP 200**, 10,988 HTTP 503, 2,079 HTTP 500, 1,690 transport errors; p95 96,178 ms |
| Referral landings alone, 200/s for 120 s | 24,000 | 503 s | 13,753 HTTP 200, all correct; **10,247 had no response within 30 s**; p95 31,560 ms |
| `/leaderboard` page alone, 200/s for 120 s | 24,000 | 302 s | 20,012 HTTP 200, all correct; 3,988 unanswered; p95 22,805 ms |
| Both pages at 200/s with signups at 20/s | 50,400 | ~11 min | Pages: 22,056 HTTP 200, 25,944 unanswered. Signups: 399 of 2,400 HTTP 200, 896 unanswered |
| Leaderboard API spike | 24,000 | — | Not reached: the run stopped on a timeout |

The signup 503s are `unavailable`: requests queued behind a saturated app
until the database pool's five-second wait ran out. **No query touched
`subscriber` during either page phase**; the only query in each was one
`leaderboard_snapshot` read by the background refresh. The row and
business-key invariants were not reached.

A short probe at 10 signups/s for 90 seconds (run `c295e98f`,
[`e12-06-load-probe-10-results.json`](e12-06-load-probe-10-results.json))
also failed: 76 of 874 HTTP 200, p95 43,407 ms, with the load app at 300–334%
CPU. A 5/s probe did not start, because its Umami container was not healthy
in time on the loaded box.

**Cause.** The same profile passed on a laptop (E11-01: signup p95 590 ms,
page p95 28 ms). This box's shared vCPUs stall, as measured
[below](#caddys-health-check-and-the-hosts-stalls), and the app is one Node
process. **Production felt the run**: Caddy's health check failed 100 times
between 08:38 and 09:25 UTC, under its old one-second setting.

**What it does not show.** Real visitors arrive through Cloudflare, which
serves the ref-less landing and price pages from its cache; this run hits the
origin directly with every request. Expected peak is 1.7 signups/s; the box's
sustainable rate lies below 10/s and was not pinned down.

## The waiting room and the edge rule

Founder decision 2026-12-11, after the failed run: rather than let every
signup in at once, the app lets a fixed number work at a time. The rest wait
in arrival order for up to 15 seconds, then get the existing `503` "We can't
take signups right now — try again in a few minutes." with `Retry-After: 180`.
Nobody is told to check their inbox before their signup is made
(`src/server/ratelimit/admission.ts`, `test/signup-admission.test.ts`). The
same runner and the same throwaway stack measured images built from this
branch, differing only in the number of slots. Two minutes of signups each:

| Slots, rate, time (UTC) | Signed up | Turned away, honestly | 500s and timeouts | p95 |
| --- | ---: | ---: | ---: | ---: |
| none, 20/s (run `3bccd287`, whole 11-minute run) | 243 of 15,000 | — | 2,079 and 1,690 | 96,178 ms |
| 4, 20/s, 12:53 (`d6ed39f6`) | 316 | 2,083 | 0 and 2 | 22,115 ms |
| 4, 3/s, 12:59 (`584b845a`) | 278 | 80 | 0 and 3 | 18,814 ms |
| 8, 20/s, 14:01 (`4b8d4334`) | **2,400 of 2,401** | 0 | 0 and 1 | **1,037 ms** |
| 12, 20/s, 14:04 (`e6753e36`) | 2,401 of 2,401 | 0 | 0 and 0 | 1,727 ms |
| 4, 20/s, 14:10, the 12:53 image again | 2,401 of 2,401 | 0 | 0 and 0 | 7,595 ms |

Results: [`e12-06-waiting-room-20-results.json`](e12-06-waiting-room-20-results.json),
[`e12-06-waiting-room-3-results.json`](e12-06-waiting-room-3-results.json),
[`e12-06-slots-8-results.json`](e12-06-slots-8-results.json),
[`e12-06-slots-12-results.json`](e12-06-slots-12-results.json),
[`e12-06-slots-4-results.json`](e12-06-slots-4-results.json). The runner marks
every short probe failed: it expects every signup to succeed, and its
duplicate-address count (90% of those sent) is not a whole number for these
probe sizes.

**The same four-slot image did eight times worse at 12:53 than at 14:10.**
The host's ten-minute CPU history (`sar`) shows 33% busy and a load of 7.7 in
the slow window against 30% and about 2 in the fast one, and reports 0% steal
in both, as it always does on this box. The cause of the slow window is not
identified. Four slots sat at the edge even in the good run (p95 7.6 s), and
at the edge a small slowdown lets waits run out and the room fill. **Eight
slots** gave twice the margin and the fastest answers; twelve was slower than
eight, being more than the database pool's ten connections. The app now uses
eight.

### The leaderboard API spike (run `5d52ec4a`)

No full run reached the runner's `/api/leaderboard` phase, which comes after
every signup check. This run gave it the full spike, 200 requests a second
for 120 seconds, with light signups (30) and page traffic (20/s for 10 s) so
the checks before it pass, on the eight-slot image from this branch
([`e12-06-leaderboard-api-results.json`](e12-06-leaderboard-api-results.json)):

- **24,000 of 24,000 answered 200, every one from the cached snapshot**
  (`wrongSnapshot` 0), with no 5xx anywhere in the run.
- **No `subscriber` query** during the phase, from `pg_stat_statements`
  reset just before it, and at most five `leaderboard_snapshot` reads: the
  bounded background refresh, not a read per request.
- The 30 signups were each signed up once, verified in the database and
  drained to the test mail sink: the row, business-key and drain checks
  passed at this small scale.

The runner then failed its last check: 5 of the 200 hostile-prefix requests,
an earlier phase, ended in a transport error (the other 195 were 5 accepted
and 190 `429`s). The eight-slot full run had none; the cause is not
identified, and it does not touch the leaderboard.

### The full profile with eight slots (run `ef503752`)

The ticket's full profile, the one that collapsed this morning, on an image
built from commit `d05b596`
([`e12-06-load-8-slots-results.json`](e12-06-load-8-slots-results.json)):

| Phase | Result | p95 |
| --- | --- | ---: |
| Signups, 10 min at 20/s then 60 s at 50/s | **14,074 of 15,000 signed up**; 920 turned away honestly; 0 server errors; 6 transport errors | 15,259 ms |
| `/leaderboard` page alone at 200/s | **24,000 of 24,000** | 501 ms |
| Referral landings alone at 200/s | 20,472 served (about 104/s); **3,528 timed out** | 19,301 ms |
| Both pages at 200/s each with 20 signups/s | pages: about 16% timed out; signups: 1,234 signed up, 875 turned away, 291 transport errors | about 24,600 ms (pages), 66,498 ms (signups) |
| Export, hostile prefix | as before: export complete; the hostile prefix got 5 accepted and 195 `429`s with honest waits | — |
| `/api/leaderboard` at 200/s | not reached: the runner stops at its all-succeed signup check first; measured in [its own run](#the-leaderboard-api-spike-run-5d52ec4a) | — |

Signups now degrade instead of collapsing, with no server errors. **The
runner's row, business-key and email-drain checks ("no duplicate rows, no
dropped emails") were not reached in this or any full run on the host**: it
stops at its first check, which expects every signup to succeed and counts an
honest turn-away as a failure. The short probes stopped at the first
row-count check (see above). E13-01 measures them on the host, with the
runner counting an honest turn-away as correct; locally, E11-01 passed them
at this rate. **Page
traffic does not hold 200/s on this box.** The app ran at 115–160% CPU of six
vCPUs throughout. A landing-only probe sampling each thread every three
seconds found the app's main thread at 70–100% of one core: **one Node process
renders on one core, so the app cannot use the box's other cores.** The load
driver, itself one Node process on the same box, ran at 55–100% of a core and
fell behind its schedule (120 seconds of landings took 197 to send), so the
measured ceiling is a lower bound. Locally the same pages held 200/s
([E11-01 report](e11-01-load-report.md#qa-gate-7-the-uncacheable-page-renders))
on faster cores.

**Founder decision 2026-12-11: the measured capacity is accepted for
go-live, and the fix moves to E13-01.** Launch traffic is friends and family,
far below even the expected peak, and no campaign drives traffic before
E13-01 runs the app as more than one process and re-runs this profile. The
criterion is closed by that decision, not by measurement.

**The Cloudflare rule** (`E12-06:` in `infra/cloudflare/zone.mjs`) blocks one
address for ten seconds past five signups in ten seconds. It was applied on
2026-12-11 after the founder gave the zone script's token the Zone WAF
permission, and a second apply changed nothing. A live test sent bursts of
empty signups, which the origin answers `400` before any write. The first 12
passed; in the next burst Cloudflare answered `429` to 11 of 12. Cloudflare
counts approximately, so a burst gets a little past five before the block.

## The uptime monitor

Founder decision 2026-12-11: an external Better Stack monitor (free plan) on
`https://valstara.com/`, checking every three minutes from all its regions with
a 30-second timeout and an e-mail alert, other settings at their defaults. The
founder set it up on 2026-12-11 and it reported the site up. It checks through
Cloudflare from outside, so it catches the box being gone, which nothing on the
box can.

## Memory against the E12-01 baseline

Memory was never the limit. Sampled on the host during each full run,
against E12-01's 10,987 MiB available at idle:

| Reading | Run `3bccd287` (collapsed, every ten seconds) | Run `ef503752` (eight slots, every five seconds) |
| --- | ---: | ---: |
| Lowest host memory available | 8,761 MiB | 8,868 MiB |
| Highest host memory used | 3,198 MiB | not sampled |
| Load-stack app peak | 208 MiB of 768 MiB | 160 MiB of 768 MiB |
| Load-stack PostgreSQL peak | 142 MiB of 512 MiB | 180 MiB of 512 MiB |
| Load-stack Umami peak | not sampled | 250 MiB of 768 MiB |
| Production app peak during the run | 95 MiB of 768 MiB | not sampled |
| Highest one-minute load average | 13.5 on 6 vCPUs | 9.6 on 6 vCPUs |
