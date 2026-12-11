# E12-05 — Cloudflare in front of the host

Run on 2026-12-11 against the production host and the `valstara.com` zone,
from the operator's machine outside the host. The origin's addresses are not
recorded here: the repository is public and the origin must stay hidden
behind Cloudflare. Every script below prints neither the addresses nor the
API token.

The founder's decisions for this ticket (1 to 5, 2026-12-11) are on the
ticket's plan entry: a 10-second edge lifetime in place of a flag-generation
cache key, changes through a zone-scoped API token, the site public from the
moment the record is added, `www` redirected to the apex, and Turnstile's
challenge path treated as part of its existing sanction.

## 1. The origin is not reachable except through Cloudflare

The host firewall (`infra/firewall/`, `valstara-origin-firewall.service`)
admits only Cloudflare's ranges to ports 80 and 443, ahead of Caddy's own
`403`. It installed 15 IPv4 and 7 IPv6 ranges, read from the Caddyfile.

Direct attempts from outside, with the site's name presented over TLS
(`infra/cloudflare/assert-edge.mjs`):

| Attempt                                   | Outcome     |
| ----------------------------------------- | ----------- |
| IPv4, port 443                            | timeout     |
| IPv4, port 80                             | timeout     |
| IPv4, HTTPS presenting `valstara.com`     | timeout     |
| IPv6, ports 443 and 80, and HTTPS         | unreachable |

The attempts ran after the firewall was installed. Caddy's `403` to a
non-Cloudflare peer remains covered by `npm run test:production-stack`.
The operator's machine has no IPv6 route, so the IPv6 rows show no more than
that; on the host, Docker publishes no IPv6 port, and the firewall filters
IPv6 too. SSH is unaffected. The apex `A` record is proxied, there is no
`AAAA`, and no DNS record exposes the origin (`zone.mjs status`).

## 2. The zone

`infra/cloudflare/zone.mjs apply`, then `status`: exit `0`, no problems, the
zone's `rum` setting `off`, and one note that the zone token cannot read the
account's Web Analytics list (section 5 is the proof). Changed:

| Setting               | Before     | After                                  |
| --------------------- | ---------- | -------------------------------------- |
| SSL/TLS mode          | Full       | Full (strict)                          |
| Always Use HTTPS      | off        | on                                     |
| Minimum TLS           | 1.0        | 1.2                                    |
| Browser Cache TTL     | 14400 s    | respect existing headers (`0`)         |
| Email obfuscation     | on         | off                                    |
| Cache rule            | none       | extensionless HTML follows the origin  |
| `www`                 | no record  | proxied `100::`, `301` to the apex     |
| Apex                  | no record  | proxied `A` to the origin              |

Already as required: Rocket Loader, Always Online and Development Mode off,
Bot Fight Mode and JavaScript detections off. The Turnstile widget is
"Valstara production": Managed, scoped to `valstara.com`, pre-clearance off.

## 3. TLS, redirects and headers

| Check                                                   | Result                                       |
| ------------------------------------------------------- | -------------------------------------------- |
| `https://valstara.com/`                                 | `200`, `server: cloudflare`, release header  |
| `http://valstara.com/prices?x=1`                        | `301` to `https://valstara.com/prices?x=1`   |
| `https://www.valstara.com/prices?x=1`                   | `301` to `https://valstara.com/prices?x=1`   |
| `http://www.valstara.com/`                              | `301` to `https://`                          |
| No `http://` subresource or form action on `/`          | none                                         |
| `/unsubscribe`, `/dsr`: `Referrer-Policy: no-referrer`  | present through the proxy, never cached      |
| `/` sets a cookie                                       | no                                           |

## 4. The landing-cache contract

Each cacheable page was fetched twice under a fresh, unused query parameter,
so the first request is a guaranteed miss.

| Page                                       | First, second         | `?ref=` twice       |
| ------------------------------------------ | --------------------- | ------------------- |
| `/`                                        | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |
| `/prices` (prices hub)                     | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |
| `/prices/amazon-prime` (service hub)       | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |
| `/prices/countries/australia` (country hub) | `MISS`, `HIT`        | `BYPASS`, `BYPASS`  |
| `/prices/amazon-prime/australia`           | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |
| `/price-index`                             | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |
| `/price-index/2026-11`                     | `MISS`, `HIT`         | `BYPASS`, `BYPASS`  |

Every `?ref=` response was `private, no-store`. A second request to an entry
with different `Accept-Language` and `CF-IPCountry` request headers was a
`HIT` on the first request's entry, and the cache rule sets no custom key:
the key is Cloudflare's default of scheme, host, path and query string, with
no country. The origin still sends `X-Valstara-Flag-Generation` and
`Vary: X-Valstara-Flag-Generation`; Cloudflare adds `Accept-Encoding` to
`Vary` when it compresses.

Static assets: a hashed `/_astro/` stylesheet is a `HIT` with
`public, max-age=31536000, immutable`; a `public/` file such as
`/images/providers/chatgpt.svg` keeps the origin's `public, max-age=0` in the
browser and is `REVALIDATED` at the origin.

**Not yet recorded: the 10-second lifetime on the host.** Images are
published from `main` only, so the host still served `e9ddab0`, whose pages
send `s-maxage=300`; seven of the 35 edge checks failed on that string alone.
After this change merges and its image is deployed, two things are recorded
here in a docs follow-up: the edge check passing in full, and the flag-flip
timing (`assert-edge.mjs watch private`, then `watch public`, around
`partners.digest` turned on and off).

## 5. No Web Analytics, no cookie, no storage

**Finding: Cloudflare was injecting its Web Analytics beacon on every page.**
The first browser run of the live privacy check found
`static.cloudflareinsights.com/beacon.min.js` loaded and `/cdn-cgi/rum`
called on all 172 pages it could open. The founder had never enabled Web
Analytics; the zone's `rum` setting read `off` and the account's Web
Analytics list showed no site. Cloudflare injects the beacon by default on
proxied Free-plan zones, and the switch to stop it appears only once the
site is added. The founder added `valstara.com` in Web Analytics and set
Real User Measurements to **Disable** (2026-12-11). The beacon is injected
only into responses to requests that ask for HTML, which is why the first
edge check, sending `Accept: */*`, passed; it now asks as a browser does.

The live privacy check (`infra/cloudflare/assert-live-privacy.mjs`) after
the fix opened 176 pages: every page in the live sitemaps, plus `/verify`,
`/me`, `/dsr`, `/unsubscribe`, `/partners/apply`, `/leaderboard` and
`/not-a-page`, each in a fresh browser context. **0 pages failed.**

| Measure                                    | Result                                          |
| ------------------------------------------ | ----------------------------------------------- |
| Status                                     | 175 × `200`, and `404` for `/not-a-page`        |
| Hosts requested                            | `valstara.com`, `challenges.cloudflare.com`, `brunhild.challenges.cloudflare.com` |
| Pages with a protected form                | 133; Turnstile's hosts appeared on no other page |
| Web Analytics beacon or `/cdn-cgi/rum`     | none                                            |
| First-party `/cdn-cgi/` path, injected markup | none                                         |
| `Set-Cookie`, or a cookie left in the browser | none                                         |
| Left stored at the end of a visit          | only `cf.turnstile.u` in Cloudflare's frames and the theme key |

`brunhild.challenges.cloudflare.com` is Turnstile's interactive challenge,
which Cloudflare ran for this automated browser after repeated visits. Inside
its own frames it wrote and removed a random test key and read cookies,
setting none. The founder treats that as part of the Turnstile sanction
(decision 5, ADR-006); the check fails on any cookie or stored key it leaves.

## 6. Turnstile with production keys

The live widget's keys replaced Cloudflare's test pair in
`/etc/valstara/production.env`, and the app was redeployed through
`deploy.sh` (audit record 2026-12-11T03:49Z). The host's key pair matches
the widget's (compared by hash), and the secret is valid.

| Check                                                   | Result                                   |
| ------------------------------------------------------- | ---------------------------------------- |
| Signup with a forged token                              | `400 challenge_failed`                   |
| Signup with no token                                    | `400 challenge_failed`                   |
| Two founder signups in a normal browser                 | "check your inbox"; both emails arrived  |

The always-pass test secret would have accepted the forged token, so the
first row also proves the production secret is in use. An automated browser
was either given no token within 30 seconds or given one Cloudflare refused;
that is the bot defence working, and the human signups prove the real path.
Both test signups were then erased through the operator path (`request` with
evidence reference `E12-05:founder-test-signup:2026-12-11`, then
`complete`, actor `boris`); no `subscriber` row now holds an address.

## 7. Finding for E12-06: Caddy's health check flaps under a crawl

During the four-browser crawl, Caddy's active health check (`GET /` with a
one-second timeout, `infra/compose/Caddyfile`) timed out several times. Each
time Caddy took the app out of service and answered `503` ("no upstreams
available") for a few seconds; three crawled pages got one. The app stayed
up. This predates E12-05 and is left unchanged here. E12-06's capacity run
treats it as a blocking finding under its "fix the system or fix the matrix"
rule.
