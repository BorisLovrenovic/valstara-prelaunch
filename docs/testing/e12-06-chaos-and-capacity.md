# E12-06 — Chaos drills and the capacity run on the real box

Run on the production host on 2026-12-11 (UTC): the Contabo VPS of E12-01,
6 shared vCPUs (AMD EPYC, KVM), 12 GB memory, no swap. Production served
throughout, on release `4900d13` behind Cloudflare. The host's addresses stay
out of this public repository.

**Result: every drill behaves as the matrix claims on the host, after two
fixes this ticket makes. The capacity run FAILED: the box does not hold 10×
expected peak. A waiting room now turns that collapse into honest answers,
but the box's ceiling is about 2.5 signups a second. That is an open blocking
finding awaiting the founder's decision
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
| The signup endpoint holds at 10× expected peak on the real box, with correct behaviour | **Not met.** [Capacity run](#the-capacity-run) and [the waiting room](#the-waiting-room-and-the-edge-rule): about 2.5 signups a second, open for the founder's decision |
| The leaderboard serves from cache under spike load and never touches `subscriber` | [Capacity run](#the-capacity-run) |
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

**Failed, 2026-12-11 UTC. Open blocking finding.** Run `3bccd287` used the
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
signup in at once, the app lets four work at a time. The rest wait in arrival
order for up to 15 seconds, then get the existing `503` "We can't take signups
right now — try again in a few minutes." with `Retry-After: 180`. Nobody is
told to check their inbox before their signup is made
(`src/server/ratelimit/admission.ts`, `test/signup-admission.test.ts`). The
same runner and the same throwaway stack measured an image built from this
branch, two minutes of signups at each rate:

| Rate offered | Signed up | Turned away, honestly | 500s and timeouts | p95 |
| --- | ---: | ---: | ---: | ---: |
| 20/s, before the waiting room (run `3bccd287`, first two minutes of 11) | 243 of 15,000 over the whole run | — | 2,079 and 1,690 | 96,178 ms |
| 20/s, with it (run `d6ed39f6`) | **316** (2.6/s) | 2,083 | 0 and 2 | 22,115 ms |
| 3/s, with it (run `584b845a`) | **278** (2.3/s) | 80 | 0 and 3 | 18,814 ms |

Results: [`e12-06-waiting-room-20-results.json`](e12-06-waiting-room-20-results.json),
[`e12-06-waiting-room-3-results.json`](e12-06-waiting-room-3-results.json). The
runner marks both runs failed because it expects every signup to succeed.

**The collapse is gone: every visitor gets a true answer.** But **the box's
ceiling is about 2.5 signups a second**: above the expected peak of 1.7, far
below the 10× target of 20. Even a steady 3 a second turned one in five away.
Each signup holds its slot for about 1.5 seconds. Whether that time is CPU or
waiting on the network (Turnstile, the MX lookup, the database) is not yet
known; it decides whether more slots would help. **This acceptance criterion
stays open** until the founder decides.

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

Memory was never the limit. Sampled every ten seconds on the host during the
run, against E12-01's 10,987 MiB available at idle:

| Reading | Value |
| --- | ---: |
| Lowest host memory available | 8,761 MiB |
| Highest host memory used | 3,198 MiB |
| Load-stack app peak | 208 MiB of 768 MiB |
| Load-stack PostgreSQL peak | 142 MiB of 512 MiB |
| Production app peak during the run | 95 MiB of 768 MiB |
| Highest load average | 13.5 on 6 vCPUs |
