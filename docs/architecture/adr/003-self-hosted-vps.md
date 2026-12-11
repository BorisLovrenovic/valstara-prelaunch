# ADR-003: Self-hosted on the existing VPS, behind Cloudflare

- Status: Accepted
- Date: 2026-08-25
- Deciders: founder

## Context
v1 assumed Vercel Pro at $20/month. With Astro and a Node adapter, the site can run in Docker Compose beside the services already on the €15 VPS, and the Cloudflare zone already exists.

## Decision
**Self-host on the existing VPS**, under Docker Compose with hard memory limits and no swap, behind a Caddy reverse proxy, with **Cloudflare proxying and caching in front**. Turnstile comes from the same zone. (Cloudflare Web Analytics is not used, founder decision 2026-11-25, ADR-007.)

Caddy is the only service that publishes origin ports. It terminates TLS with
a Cloudflare Origin CA certificate, rejects socket peers outside Cloudflare's
published IPv4 and IPv6 ranges before proxying, and actively health-checks the
application upstream. This application-layer source check remains effective
across Docker's host-port forwarding; forwarding headers are not accepted as
proof that a request came through Cloudflare.

The app joins the internal database network and an outbound network for
server-side Turnstile verification. Astro accepts the forwarded client address
only for the allowed `valstara.com` Host, which Caddy forwards; the origin still
has no public app port. E11-01's local proxy-header run exposed the missing
Host validation and outbound path (corrected 2026-10-07).

Cloudflare Pages plus Workers is the recorded alternative if running the site on the box becomes unattractive; the Astro code is portable with an adapter swap.

## Alternatives rejected
- **Vercel Pro** — $20/month for capacity that already exists. Vercel returns at store launch for the Next.js storefront, as locked.
- **Cloudflare Pages now** — viable, and it means moving PostgreSQL access to a Worker-compatible path. That is a real cost for no gain while the VPS has headroom.

## Consequences
Removes the last recurring hosting line: 12-week spend drops to roughly $1 / $117 / $226 at 2k / 20k / 200k visitors.

**Spike behaviour is the interesting property.** Static pages served through Cloudflare absorb a viral moment without a bill; the VPS only ever sees writes, and ~30k signups on a peak day is nothing for PostgreSQL. Three rules follow and bind every ticket: **cache what a spike can read repeatedly** (the leaderboard, ADR-024), **cap every sweep and export**, and **never hold a result set in memory**. Load-test the signup endpoint at 10× expected peak regardless.

**E11-01 local correctness profile (founder-authorised 2026-10-07).** Model expected peak as 20% of that 30k-signup day arriving in one hour, about 1.7 signups/s; round 10× to 20 signups/s. Sustain that rate for 10 minutes, then burst at 50/s for one minute. Use roughly 90% unique addresses across many simulated client prefixes, 10% repeats, and a separately hostile prefix. Turnstile uses always-pass test keys, and mail dispatch uses a fake/sink provider with no live sending. Assert the unique-normalised-address row count, zero duplicates, one queued verification mail per business key, a fully drained queue, isolated 429s with honest wait times for the hostile prefix, and 5xx against a recorded tolerance targeting zero. Record p95 latency and container memory. During the signup run, stream a deliberately large export and keep memory within limits. Then load the leaderboard at 200 requests/s for two minutes and prove every response came from the snapshot cache with zero `subscriber` queries using `pg_stat_statements` or the query log. Enumerate caps on every sweep, export and bulk query. Keep rates configurable in the exercise script and record its parameters and results. This local run tests correctness; E12-06 measures capacity on the real host.

The completed local run, its full memory series and the bounded-query inventory are recorded in [`docs/testing/e11-01-load-report.md`](../../testing/e11-01-load-report.md).

Note that this is not the "no Cloudflare proxy in front of Vercel" case. That rule is about Vercel, and Vercel is not involved.

**E12-01 production host (founder-authorised 2026-12-09).** The "existing VPS" became a new Contabo VPS shared by every pre-launch stack: Ubuntu 24.04 LTS, 6 vCPU, 12 GB RAM, no swap, SSH key login only. Docker Engine and the Compose plugin come from Docker's apt repository, and the production Compose file runs on it unchanged. The box's addresses stay out of this public repository and out of public DNS until E12-05 puts Cloudflare in front. **The production secret manager is the founder's password manager as the master copy plus one root-only file on the host, `/etc/valstara/production.env`**; no paid secrets service is added. Running the E1-06 production-stack drill on the host showed that the Cloudflare-only check had stopped working when E10-01 added `handle` blocks: Caddy sorts `handle` and `redir` ahead of `respond`, so a direct peer reached the app. Each site block now keeps its handlers in one `route` whose first line is the check, and a test pins that structure. The host facts, the secret file's rules and the measured memory headroom are in [`infra/ENV.md`](../../../infra/ENV.md#production-host-e12-01).


**E12-04 backups to R2 (founder decision 2026-12-10).** The pgBackRest repository moved from a local volume to a Cloudflare R2 bucket reached with a bucket-scoped token. Continuous WAL archiving runs with `archive_timeout=300`, and host systemd timers take a weekly full and daily differential backups. An hourly job copies the erasure ledger to the same bucket. PostgreSQL therefore joins the outbound network, and it still publishes no port. The ticket had asked for the repository passphrase to be absent from the VPS. pgBackRest uses one passphrase to encrypt and to decrypt, so scheduled backups cannot run without it on the host. The founder chose to keep pgBackRest and hold the passphrase in `/etc/valstara/production.env` like every other secret, with its master copy in the password manager, over switching to WAL-G with public-key encryption. A stolen R2 token still yields only encrypted files. Root on the host could read old backups, but root can already read the live database. The production PostgreSQL image stays on the Alpine base it already ran, pinned by digest, because switching the C library under existing data changes collation. The restore from R2 alone and its measured RTO are in [`docs/testing/e12-04-r2-restore-drill.md`](../../testing/e12-04-r2-restore-drill.md).
**E12-05 Cloudflare in front of the host (founder decisions 2026-12-11).** `valstara.com` is a proxied record on Cloudflare's Free plan, with TLS Full (strict) to the Caddy Origin CA certificate. The origin is locked to Cloudflare twice: the host firewall drops any other peer on ports 80 and 443 before Caddy (`infra/firewall/`, reading the Caddyfile's ranges), and Caddy still answers `403` to one that gets through. A direct attempt from outside times out. Cloudflare caches the landing and price pages for the ten seconds they send (`s-maxage=10`), keyed on the URL alone, because a Cloudflare cache key cannot hold the origin's flag generation, which is a response header. `www` redirects to the apex at Cloudflare. Settings, scripts and the API token's location are in `infra/ENV.md#cloudflare-zone-e12-05`; the evidence is `docs/testing/e12-05-cloudflare.md`.
