# Environment inventory

This inventory starts with the local Compose stack from E1-02. Values shown as
defaults in `infra/compose/docker-compose.yml` are local-development credentials
only. They are never suitable for production, and local overrides belong in an
untracked root `.env` file.

## Application boot schema

The Astro application validates this complete schema before it begins serving.
Required variables have no application fallback. `HOST`, `NODE_ENV`, and `PORT`
are optional because the Node adapter supplies development defaults; when set,
their shapes are still validated. The inventory reconciliation test reads this
table and fails if it differs from `src/server/config.ts`.

| Variable                               | Purpose                                                                                                                                                 | Used by                                 | Value class                                                                                                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_CREDENTIAL`                     | First factor for the single-operator admin boundary                                                                                                     | App boot, admin middleware              | Disposable test credential locally; separately generated live credential only in the production secret manager                                                                                                             |
| `ADMIN_TOTP_SECRET`                    | Base32 seed for the single operator's TOTP second factor                                                                                                | App boot, admin middleware              | Disposable test seed locally; separately generated live seed only in the production secret manager                                                                                                                         |
| `DATABASE_URL`                         | Authenticates the long-running application role against `valstara_waitlist`                                                                             | App boot, database pool                 | Local credentials locally; live credentials in production                                                                                                                                                                  |
| `EMAIL_BASE_URL`                       | Bare public origin used to build RFC 8058 unsubscribe URLs                                                                                              | App boot, email dispatch                | Local origin in development; HTTPS `valstara.com` origin in production                                                                                                                                                     |
| `EMAIL_TOKEN_SECRET`                   | HMAC key for reconstructible verify, status and unsubscribe tokens                                                                                      | App boot, email and verification        | Test-only 32+ character secret locally; independent live secret in production. Rotation invalidates all outstanding links                                                                                                  |
| `WEEKLY_SEND_UTC`                      | ISO weekday and UTC time for the weekly broadcast, formatted `2@09:00` for Tuesday at 09:00                                                             | App, maintenance                        | Local Compose defaults to `2@09:00`; production requires an explicit value. The app uses it to pin the served snapshot during the weekly send window                                                                       |
| `PARTNER_DIGEST_CADENCE`               | Partner digest cadence (E11.7-13): `monthly` or `weekly`                                                                                                | App boot, maintenance                   | Optional; defaults to `monthly`. Any other value fails boot. Switching to `weekly` is this setting alone                                                                                                                   |
| `PARTNER_DIGEST_SEND_UTC`              | UTC send time of the partner digest, formatted `HH:MM`                                                                                                  | App boot, maintenance                   | Optional; defaults to `09:00`. Any other shape fails boot                                                                                                                                                                  |
| `RESEND_TIER`                          | Founder-confirmed Resend account tier for the giveaway enable guard                                                                                     | App boot, flags, maintenance            | `free` or `paid`; defaults to `free`. Set paid only after P5 verification                                                                                                                                                  |
| `BREVO_TIER`                           | Founder-confirmed Brevo account tier for quota health; since 2026-12-12 it no longer gates the giveaway                                                 | App boot, flags, maintenance            | `free` or `paid`; defaults to `free`. Set paid only after P5 verification                                                                                                                                                  |
| `RESEND_DAILY_CAP`                     | Configured Resend daily accepted-send cap for quota projection                                                                                          | App boot, maintenance                   | Positive integer, defaults to `100`; paid tier requires a value above `100`. Founder-set production target: `1600`, the rounded-down daily pace of the Pro 50,000/month allowance (÷ 30), not a provider daily limit       |
| `BREVO_DAILY_CAP`                      | Configured Brevo daily accepted-send cap for quota projection                                                                                           | App boot, maintenance                   | Positive integer, defaults to `300`; paid tier requires a value above `300`. Founder-set target: `1000` from Starter 5,000/month ÷ 5 weekly broadcast days, an internal alert threshold rather than a provider daily limit |
| `DRAND_CHAIN_HASH`                     | Pins the public drand chain whose future round seeds the draw                                                                                           | App boot, draw, maintenance             | Optional until draw configuration; exactly 64 lowercase hex characters. Set with both drand variables below                                                                                                                |
| `DRAND_CHAIN_PUBLIC_KEY`               | Pins the drand chain's signature-verification key                                                                                                       | App boot, draw, maintenance             | Optional until draw configuration; lowercase hex public key. Public configuration, not a secret                                                                                                                            |
| `DRAND_RELAY_URLS`                     | At least two distinct HTTPS drand relay origins, comma separated                                                                                        | App boot, draw, maintenance             | Optional until draw configuration; server-side outbound endpoints. Set with the chain hash and key                                                                                                                         |
| `GIVEAWAY_SANCTIONED_COUNTRIES`        | Country codes blocked at award time for sanctions compliance                                                                                            | App boot, award checks                  | Optional comma-separated uppercase two-letter country codes; empty is valid until the founder supplies the list                                                                                                            |
| `GIVEAWAY_SUBSTITUTION_DAYS`           | Days from a recorded substitution offer until silence settles cash for the unavailable item                                                             | App boot, award checks, maintenance     | Optional positive integer; defaults to `14`                                                                                                                                                                                |
| `HOST`                                 | Selects the Node adapter listen address                                                                                                                 | App boot, Node adapter                  | Runtime setting; neither live nor sandbox                                                                                                                                                                                  |
| `IP_PREFIX_PEPPER`                     | HMAC pepper for truncated IP-prefix rate-limit keys and fraud velocity hashes                                                                           | App boot, signup                        | Test-only secret locally; live secret in production                                                                                                                                                                        |
| `IP_VELOCITY_WINDOW_MINUTES`           | Rolling window for hashed-prefix velocity review                                                                                                        | App boot, signup, maintenance           | Optional; defaults to `60`                                                                                                                                                                                                 |
| `IP_VELOCITY_THRESHOLD`                | Signups in the window that trigger a velocity review flag                                                                                               | App boot, signup, maintenance           | Optional; defaults to `10`                                                                                                                                                                                                 |
| `REFERRAL_SIGNING_SECRET`              | HMAC-SHA256 key for the signed, 24-hour referral/UTM form field                                                                                         | App boot, referral capture              | Test-only secret locally; live secret in production                                                                                                                                                                        |
| `NODE_ENV`                             | Selects the Node runtime mode                                                                                                                           | App boot, Node runtime                  | `development` locally; `production` on the host; neither is a credential                                                                                                                                                   |
| `PORT`                                 | Selects the Node adapter listen port                                                                                                                    | App boot, Node adapter                  | Runtime setting; neither live nor sandbox                                                                                                                                                                                  |
| `RESEND_API_KEY`                       | Authenticates the server-only Resend transactional provider                                                                                             | App and maintenance boot, dispatch      | Local test credential only; live credential only on the production host after E12-07                                                                                                                                       |
| `RESEND_WEBHOOK_SECRET`                | Svix signing secret for raw-body Resend webhook authentication                                                                                          | App boot, webhook                       | Required `whsec_` secret; local-only fixture locally, real secret on the host; never logged                                                                                                                                |
| `BREVO_WEBHOOK_TOKEN`                  | Bearer secret checked before reading Brevo webhook bodies                                                                                               | App boot, webhook                       | Required, at least 32 printable ASCII characters; local-only fixture locally, real secret on the host; never logged                                                                                                        |
| `RESEND_WEBHOOK_GAP_MINUTES`           | Wait before flagging a Resend sent row with no terminal event                                                                                           | Maintenance boot, reconciliation        | Optional positive integer up to 1440; defaults to `120`                                                                                                                                                                    |
| `BREVO_API_KEY`                        | Authenticates the server-only Brevo broadcast provider and contact sync                                                                                 | App boot, erasure, maintenance          | Optional while `email.broadcast` is off; live credential only on the production host after E12-07                                                                                                                          |
| `BREVO_LIST_ID`                        | Existing Brevo broadcast-list ID                                                                                                                        | App boot, maintenance, contact sync     | Positive integer, required with `BREVO_API_KEY`                                                                                                                                                                            |
| `BREVO_SENDING_DOMAIN`                 | Isolates broadcast From addresses to `mail.valstara.com`                                                                                                | App boot, maintenance, broadcast        | Required with `BREVO_API_KEY`; exactly `mail.valstara.com`                                                                                                                                                                 |
| `RESEND_DKIM_EXPECTED_VALUE`           | Exact public DKIM TXT value expected by the startup domain-authentication check                                                                         | App and maintenance boot, health check  | Required non-secret public configuration                                                                                                                                                                                   |
| `RESEND_KEY_MODE`                      | Declares whether Resend configuration is `test` or `live`                                                                                               | App and maintenance boot                | Production requires `live`; all other environments reject `live`. This marker cannot identify the installed API key                                                                                                        |
| `RESEND_RSEND_CNAME_EXPECTED_TARGET`   | Exact public CNAME target expected for `rsend.send.valstara.com`                                                                                        | App and maintenance boot, health check  | Required non-secret public configuration                                                                                                                                                                                   |
| `RESEND_SEND_CNAME_EXPECTED_TARGET`    | Exact public CNAME target expected for `send.send.valstara.com`                                                                                         | App and maintenance boot, health check  | Required non-secret public configuration                                                                                                                                                                                   |
| `RESEND_SENDING_DOMAIN`                | Restricts transactional From addresses and DNS health checks to `send.valstara.com`                                                                     | App and maintenance boot, dispatch      | Required; any other domain is rejected                                                                                                                                                                                     |
| `RESEND_TEST_RECIPIENT`                | Optional local test-delivery override marker                                                                                                            | App and maintenance boot                | Must be absent in production                                                                                                                                                                                               |
| `SEED_TEST_CONFIG_PATH`                | Absolute path to the four seed mailbox credentials and Outlook OAuth rotation hook                                                                      | Maintenance boot, weekly seed test      | Optional until E12-07; points to a production secret-manager mount. Never set locally                                                                                                                                      |
| `TURNSTILE_SECRET_KEY`                 | Verifies every public write challenge server-side                                                                                                       | App boot, signup route                  | Turnstile test key locally; live key in production                                                                                                                                                                         |
| `TURNSTILE_SITE_KEY`                   | Public Turnstile site key rendered into the signup form island (E3-05)                                                                                  | App boot, signup form                   | Optional; defaults to Cloudflare's always-pass test key for local and CI use. Production has carried the live widget's key since E12-05 (2026-12-11). Public, not a secret                                                 |
| `VERIFICATION_RATE_BASELINE_DAYS`      | Prior whole days used as the rolling verification-rate baseline                                                                                         | App boot, maintenance, admin health     | Optional; defaults to `7`                                                                                                                                                                                                  |
| `VERIFICATION_RATE_COHORT_HOURS`       | Hours in the rolling signup cohort used by the verification-rate monitor                                                                                | App boot, maintenance, admin health     | Optional; defaults to `24`                                                                                                                                                                                                 |
| `VERIFICATION_RATE_COLLAPSE_PERCENT`   | Relative verification-rate drop that raises P1                                                                                                          | App boot, maintenance, admin health     | Optional; defaults to `50`                                                                                                                                                                                                 |
| `VERIFICATION_RATE_MINIMUM_SIGNUPS`    | Minimum current-cohort signups before the monitor can alert                                                                                             | App boot, maintenance, admin health     | Optional; defaults to `50`                                                                                                                                                                                                 |
| `REFERRAL_ATTRIBUTION_BASELINE_DAYS`   | Prior days in the referral-attribution baseline                                                                                                         | App boot, maintenance, admin health     | Optional positive integer; defaults to `7`                                                                                                                                                                                 |
| `REFERRAL_ATTRIBUTION_COHORT_HOURS`    | Hours in the current referral-attribution cohort                                                                                                        | App boot, maintenance, admin health     | Optional positive integer; defaults to `24`                                                                                                                                                                                |
| `REFERRAL_ATTRIBUTION_DROP_PERCENT`    | Relative attributed-share drop that raises P1                                                                                                           | App boot, maintenance, admin health     | Optional integer from `1` to `100`; defaults to `50`                                                                                                                                                                       |
| `REFERRAL_ATTRIBUTION_MINIMUM_SIGNUPS` | Minimum current-cohort signups before evaluating attribution                                                                                            | App boot, maintenance, admin health     | Optional positive integer; defaults to `50`                                                                                                                                                                                |
| `WAITLIST_LIVE_AT`                     | Actual waitlist launch time; giveaway entry period starts at the later of this and 1 October 2026 UTC                                                   | App boot, giveaway accrual, maintenance | Optional before launch; a UTC ISO timestamp with milliseconds, required in production before enabling `giveaway.open`; set identically for app and maintenance                                                             |
| `VALSTARA_RELEASE`                     | Commit SHA of the running image, named on every server response as `X-Valstara-Release` so a deploy or rollback is confirmed through the proxy (E12-03) | App boot, middleware                    | Optional; unset outside a deploy. When set, a 40-character lowercase commit SHA. Production Compose passes the deploy's release                                                                                            |

Resend API keys do not expose a sandbox marker. `RESEND_KEY_MODE` records the
intended configuration and boot enforces its environment rules, but it cannot
prove which key is installed. E12-07 supplies that evidence in the Resend
dashboard by checking that the production key is sending-only and restricted to
`send.valstara.com`.

`SEED_TEST_CONFIG_PATH` points to a secret-manager-mounted JSON file with
exactly `gmail`, `outlook`, `gmx` and `web_de`. Each mailbox has `address`,
`host`, `username`, `inboxPath` and `spamPath`; Gmail, GMX and Web.de also have
`password`. Outlook instead has `oauth` containing `clientId`, `clientSecret`,
`refreshToken`, `rotationUrl` and `rotationToken`. The Outlook account must
grant delegated IMAP access and `offline_access`.

The HTTPS rotation hook accepts an authenticated POST with
`{ "refresh_token": "..." }`, writes the replacement to the production secret
manager, and responds with success only after that write is durable and the
mounted file has been refreshed. The maintenance process keeps the replacement
in memory and reads the refreshed file again on restart. A failed rotation
stops the probe and raises P1 through the maintenance failure path. Provision
the four mailboxes and hook at E12-07; no seed credentials are needed for
E8-04's fake mailbox tests. The variable is absent locally and never reaches
a browser.
The required IMAP hosts are `imap.gmail.com`, `outlook.office365.com`,
`imap.gmx.net` and `imap.web.de`, respectively, all on TLS port 993. Each
username equals its seed address. Gmail uses an app password, not the account
password. The configured mailbox address must belong to its named provider.

`SEED_TEST_SECRETS_HOST_DIR` is the production Compose host directory mounted
read-only at `/run/seed-secrets` in the maintenance container; it defaults to
`/var/lib/valstara/seed-secrets`. E12-07 sets `SEED_TEST_CONFIG_PATH` to
`/run/seed-secrets/config.json` after the secret manager has populated that
file. The rotation hook is responsible for updating the secret manager and
this mounted file atomically before it acknowledges the request.
The mounted directory and file must be readable by the image's `node` user
(UID 1000) and inaccessible to other host users; the maintenance container
mounts them read-only.

All remaining variables below configure infrastructure, one-shot processes, or
tooling and therefore are not part of the long-running application's boot
schema. Provider keys and cryptographic material are **sandbox/test values in
local development and CI, and live values only on the production host**.
Operational settings such as ports, memory limits, paths, release identifiers,
and telemetry switches are neither live nor sandbox credentials.

## Infrastructure and tooling inventory

| Variable                             | Purpose                                                                                                        | Used by                               | Local default                                                                                                                                                            | Secret                        |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| `VALSTARA_DB_USER`                   | PostgreSQL role that owns and migrates `valstara_waitlist`                                                     | PostgreSQL, migrate                   | `valstara`                                                                                                                                                               | No                            |
| `VALSTARA_DB_PASSWORD`               | Password for the waitlist owner/migration role; URL-safe characters are required                               | PostgreSQL, migrate                   | Local-only value in Compose                                                                                                                                              | Yes outside local development |
| `VALSTARA_APP_DB_PASSWORD`           | Password provisioned for the non-owner `valstara_app` login by migrations                                      | Migrate, app, maintenance             | Local-only value in Compose                                                                                                                                              | Yes outside local development |
| `TURNSTILE_SECRET_KEY`               | Server-side key for E1-11's inline signup challenge verification                                               | App                                   | None                                                                                                                                                                     | Yes                           |
| `IP_PREFIX_PEPPER`                   | Server-side HMAC pepper for truncated IP-prefix rate-limit keys and E5-03 velocity hashes                      | App                                   | None                                                                                                                                                                     | Yes                           |
| `REFERRAL_SIGNING_SECRET`            | Server-only HMAC-SHA256 key for E4-02's 24-hour referral/UTM field                                             | App                                   | None                                                                                                                                                                     | Yes                           |
| `EMAIL_TOKEN_SECRET`                 | Server-only HMAC-SHA256 key for reconstructible email tokens                                                   | App, maintenance                      | Local-only Compose default; production requires a separately generated secret                                                                                            | Yes                           |
| `EMAIL_BASE_URL`                     | Public origin for one-click unsubscribe headers                                                                | App, maintenance                      | `http://localhost:4321` locally                                                                                                                                          | No                            |
| `WEEKLY_SEND_UTC`                    | ISO weekday and UTC time for the weekly campaign update (`2@09:00`)                                            | App, maintenance                      | `2@09:00` locally; required in production                                                                                                                                | No                            |
| `PARTNER_DIGEST_CADENCE`             | Partner digest cadence, `monthly` or `weekly` (E11.7-13)                                                       | App, maintenance                      | `monthly` when unset                                                                                                                                                     | No                            |
| `PARTNER_DIGEST_SEND_UTC`            | UTC send time of the partner digest, `HH:MM`                                                                   | App, maintenance                      | `09:00` when unset                                                                                                                                                       | No                            |
| `RESEND_TIER`                        | Founder-confirmed transactional provider account tier                                                          | App, maintenance                      | `free` locally; `paid` only after P5 verification                                                                                                                        | No                            |
| `BREVO_TIER`                         | Founder-confirmed broadcast provider account tier                                                              | App, maintenance                      | `free` locally; `paid` only after P5 verification                                                                                                                        | No                            |
| `RESEND_DAILY_CAP`                   | Resend accepted-send cap for the quota projection                                                              | App, maintenance                      | `100` locally; use founder-set `50000` on the production host (2026-12-12; was `1600`) after P5, as an internal monthly-pace alert threshold, not a provider daily limit | No                            |
| `BREVO_DAILY_CAP`                    | Brevo accepted-send cap for the quota projection                                                               | App, maintenance                      | `300` locally; founder-set production target `1000` after P5 evidence, derived from 5,000/month ÷ 5 weekly broadcast days, not a provider daily limit                    | No                            |
| `RESEND_API_KEY`                     | Resend API key for E8-02 transactional dispatch                                                                | App, maintenance                      | None                                                                                                                                                                     | Yes                           |
| `RESEND_WEBHOOK_SECRET`              | Raw-body Svix verification secret for Resend inbound events                                                    | App, maintenance                      | Local-only Compose fixture; production requires a separate live secret                                                                                                   | Yes                           |
| `BREVO_WEBHOOK_TOKEN`                | Brevo inbound bearer token, compared before body read                                                          | App, maintenance                      | Local-only Compose fixture; production requires a separate live secret                                                                                                   | Yes                           |
| `RESEND_WEBHOOK_GAP_MINUTES`         | Resend missing-terminal-event window                                                                           | Maintenance                           | `120` minutes                                                                                                                                                            | No                            |
| `BREVO_API_KEY`                      | Server-only Brevo key for broadcast sends and contact sync; absent until E12-07 live-key installation          | App, maintenance                      | Empty; needed before `email.broadcast` is enabled                                                                                                                        | Yes                           |
| `BREVO_LIST_ID`                      | Existing Brevo broadcast-list ID used for contact membership                                                   | App, maintenance                      | Empty; a positive integer when Brevo is configured                                                                                                                       | No                            |
| `BREVO_SENDING_DOMAIN`               | Broadcast From-domain assertion                                                                                | App, maintenance                      | Empty until Brevo is configured; then exactly `mail.valstara.com`                                                                                                        | No                            |
| `SEED_TEST_CONFIG_PATH`              | Mounted file with four IMAP seed accounts and Outlook OAuth rotation credentials                               | Maintenance                           | Empty until E12-07; then `/run/seed-secrets/config.json`                                                                                                                 | No                            |
| `SEED_TEST_SECRETS_HOST_DIR`         | Host directory synchronized from the production secret manager                                                 | Production Compose                    | `/var/lib/valstara/seed-secrets`                                                                                                                                         | No                            |
| `RESEND_DKIM_EXPECTED_VALUE`         | Exact expected public DKIM TXT value for domain health                                                         | App, maintenance                      | Local placeholder; production requires the current public value                                                                                                          | No                            |
| `RESEND_KEY_MODE`                    | Declares test or live Resend configuration                                                                     | App, maintenance                      | `test` locally; production requires `live`                                                                                                                               | No                            |
| `RESEND_RSEND_CNAME_EXPECTED_TARGET` | Expected `rsend.send` return-path CNAME target                                                                 | App, maintenance                      | `rsend-euw1.forge.rmta.net`                                                                                                                                              | No                            |
| `RESEND_SEND_CNAME_EXPECTED_TARGET`  | Expected `send.send` return-path CNAME target                                                                  | App, maintenance                      | `send.forge.rmta.net`                                                                                                                                                    | No                            |
| `RESEND_SENDING_DOMAIN`              | Transactional From domain and health-check domain                                                              | App, maintenance                      | `send.valstara.com`                                                                                                                                                      | No                            |
| `RESEND_TEST_RECIPIENT`              | Optional test-delivery recipient marker; forbidden in production                                               | App, maintenance                      | Empty                                                                                                                                                                    | No                            |
| `UMAMI_DB_USER`                      | PostgreSQL role that owns and connects to the separate `umami` database                                        | PostgreSQL, Umami                     | `umami`                                                                                                                                                                  | No                            |
| `UMAMI_DB_PASSWORD`                  | Password for the Umami database role; URL-safe characters are required                                         | PostgreSQL, Umami                     | Local-only value in Compose                                                                                                                                              | Yes outside local development |
| `UMAMI_APP_SECRET`                   | Signs and encrypts Umami authentication tokens                                                                 | Umami                                 | Local-only value in Compose                                                                                                                                              | Yes                           |
| `PGBACKREST_REPO1_CIPHER_PASS`       | Encrypts the pgBackRest repository                                                                             | PostgreSQL, restore drills            | `pgbackrest-local-only` locally; production requires it, from `/etc/valstara/production.env`                                                                             | Yes outside local development |
| `BACKUP_R2_BUCKET`                   | Names the Cloudflare R2 bucket that holds the production pgBackRest repository and the erasure ledger copies   | Production PostgreSQL, backup scripts | `valstara-backups` in production; required there, unused locally                                                                                                         | No                            |
| `BACKUP_R2_ENDPOINT`                 | The account's R2 S3 endpoint host, `<account-id>.r2.cloudflarestorage.com`, without a scheme or path           | Production PostgreSQL, backup scripts | Required in production, unused locally                                                                                                                                   | No                            |
| `BACKUP_R2_ACCESS_KEY_ID`            | Access key ID of the R2 API token scoped to the backup bucket only                                             | Production PostgreSQL, backup scripts | Required in production, unused locally                                                                                                                                   | Yes                           |
| `BACKUP_R2_SECRET_ACCESS_KEY`        | Secret access key of that bucket-scoped R2 token                                                               | Production PostgreSQL, backup scripts | Required in production, unused locally                                                                                                                                   | Yes                           |
| `P1_ALERT_WEBHOOK_TOKEN`             | Authenticates P1 and P2 notifications to the operator-owned alert webhook; the `P1_` prefix is historical      | App draw route, maintenance           | `local-only-alert-token`                                                                                                                                                 | Yes outside local development |
| `P1_ALERT_WEBHOOK_URL`               | Endpoint for severity-bearing P1 and P2 notifications; the receiver owns paging versus within-the-hour routing | App draw route, maintenance           | Unroutable local sink unless overridden                                                                                                                                  | No                            |
| `POSTGRES_HOST_PORT`                 | Loopback-only host port for local PostgreSQL access                                                            | Docker Compose                        | `5434`                                                                                                                                                                   | No                            |
| `POSTGRES_MEM_LIMIT`                 | Hard memory and equal memory-plus-swap limit for PostgreSQL                                                    | Docker Compose                        | `512m`                                                                                                                                                                   | No                            |
| `APP_MEM_LIMIT`                      | Hard memory and equal memory-plus-swap limit for the Astro app                                                 | Docker Compose                        | `768m`                                                                                                                                                                   | No                            |
| `MIGRATION_MEM_LIMIT`                | Hard memory and equal memory-plus-swap limit for the one-shot migration service                                | Docker Compose                        | `768m`                                                                                                                                                                   | No                            |
| `MAINTENANCE_MEM_LIMIT`              | Hard memory and equal memory-plus-swap limit for reminder and expiry jobs                                      | Docker Compose                        | `128m`                                                                                                                                                                   | No                            |
| `UMAMI_MEM_LIMIT`                    | Hard memory and equal memory-plus-swap limit for Umami                                                         | Docker Compose                        | `768m`                                                                                                                                                                   | No                            |
| `CADDY_MEM_LIMIT`                    | Hard memory and equal memory-plus-swap limit for the production TLS proxy                                      | Production Compose                    | `128m`                                                                                                                                                                   | No                            |
| `VALSTARA_IMAGE`                     | Exact GHCR image reference, including the 40-character commit-SHA tag                                          | Production Compose                    | None                                                                                                                                                                     | No                            |
| `VALSTARA_RELEASE`                   | Commit SHA recorded by the migration ledger and named in `X-Valstara-Release`                                  | Migration service, app                | None                                                                                                                                                                     | No                            |
| `DEPLOY_AUDIT_FILE`                  | Host path for the fsynced, append-only deployment and rollback audit records                                   | Deploy scripts                        | `/var/lib/valstara/deploy-audit.jsonl`                                                                                                                                   | No                            |
| `DEPLOY_COMPOSE_FILE`                | Production Compose file used by deploy and rollback scripts                                                    | Deploy scripts                        | Production Compose path                                                                                                                                                  | No                            |
| `DEPLOY_HEALTH_TIMEOUT_SECONDS`      | Candidate and restarted-app health deadline                                                                    | Deploy scripts                        | `60`                                                                                                                                                                     | No                            |
| `DEPLOY_HEALTH_POLL_SECONDS`         | Health polling interval                                                                                        | Deploy scripts                        | `2`                                                                                                                                                                      | No                            |
| `OOM_WATCH_STATE_DIR`                | Where the out-of-memory watch keeps its cursor and its last 24 hours of kills (E12-06)                         | Host OOM-watch timer                  | `/var/lib/valstara/oom-watch`                                                                                                                                            | No                            |
| `SITE_HOST`                          | Hostname on the Cloudflare-proxied DNS record                                                                  | Caddy                                 | `valstara.com`                                                                                                                                                           | No                            |
| `CADDY_ORIGIN_CERT_PATH`             | Host path to the Cloudflare Origin CA certificate mounted read-only into Caddy                                 | Production Compose                    | None                                                                                                                                                                     | No                            |
| `CADDY_ORIGIN_KEY_PATH`              | Host path to the Cloudflare Origin CA private key mounted read-only into Caddy                                 | Production Compose                    | None                                                                                                                                                                     | Yes                           |
| `CADDY_BIND_ADDRESS`                 | Address on which Caddy publishes the origin HTTP and HTTPS ports                                               | Production Compose                    | `0.0.0.0`                                                                                                                                                                | No                            |
| `CADDY_HTTP_PORT`                    | Host HTTP port; override only for a local production-stack drill                                               | Production Compose                    | `80`                                                                                                                                                                     | No                            |
| `CADDY_HTTPS_PORT`                   | Host HTTPS port; override only for a local production-stack drill                                              | Production Compose                    | `443`                                                                                                                                                                    | No                            |

### CI, test, and process environment

These values control repository tooling or are supplied by its execution
platform. They are part of the complete environment inventory even though they
do not configure the long-running application. None is a live or sandbox
provider credential.

| Variable                          | Purpose                                                                                                                                                                          | Used by                                                                                     | Value class                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `CHAOS_APP_PORT`                  | Loopback host port for the disposable E11-02 application                                                                                                                         | Chaos Compose overlay                                                                       | Optional local port; defaults to `54322`                      |
| `CHAOS_CLOCK`                     | Injected UTC clock required by the E11-02 drill-6 flag one-shot                                                                                                                  | Chaos drill one-shot                                                                        | Per-run ISO timestamp; local test input only                  |
| `CHAOS_POSTGRES_PORT`             | Loopback host port for the disposable E11-02 PostgreSQL instance                                                                                                                 | Chaos Compose overlay                                                                       | Optional local port; defaults to `55435`                      |
| `CHROME_PATH`                     | Selects the Playwright Chromium executable or local wrapper for the Taste Skill.                                                                                                 | Taste Skill installer and checks                                                            | Written to the local Taste Skill environment file             |
| `CI_RED_PATH_CHILD`               | Prevents the CI gate fixture harness from recursively launching itself                                                                                                           | CI red-path tests, coverage runner                                                          | Internal test switch; fixed to `1` for child runs             |
| `CI_SECURITY_RED_PATH_CHILD`      | Prevents the security fixture harness from recursively launching itself                                                                                                          | Security red-path tests                                                                     | Internal test switch; fixed to `1` for child runs             |
| `CLOUDFLARE_API_TOKEN_FILE`       | Path to the zone-scoped Cloudflare API token that `infra/cloudflare/zone.mjs` reads; the file must be mode `0600` (E12-05, founder decision 2026-12-11)                          | E12-05 zone script, on the operator's machine only                                          | Optional path; never on the host or in the repository         |
| `CODEX_HOME`                      | Selects the Codex home for skill discovery.                                                                                                                                      | Codex and Taste Skill installer                                                             | ~/.codex when unset                                           |
| `COVERAGE_BASE_SHA`               | Selects the pull request base revision for changed-line coverage                                                                                                                 | PR workflow, coverage scripts                                                               | CI revision identifier; neither live nor sandbox              |
| `COVERAGE_SOURCE_MAPS`            | Enables build source maps while the coverage runner maps built server code to sources                                                                                            | Coverage runner, PR test shards, build reuse key, Astro configuration                       | Internal coverage switch; fixed to `1` for coverage runs      |
| `DEPLOY_AUDIT_SUCCESS_OUTCOME`    | Overrides the successful deploy outcome label so the rollback drill can identify itself                                                                                          | Deploy script, rollback tests                                                               | Internal test override; defaults to `succeeded`               |
| `GITHUB_ENV`                      | Names GitHub Actions' command file for exporting values to later workflow steps                                                                                                  | PR workflow                                                                                 | GitHub Actions-provided file path; neither live nor sandbox   |
| `GITHUB_OUTPUT`                   | Names GitHub Actions' command file for publishing step outputs                                                                                                                   | Main-image workflow                                                                         | GitHub Actions-provided file path; neither live nor sandbox   |
| `GITHUB_REPOSITORY`               | Supplies the repository owner and name used to derive the GHCR image name                                                                                                        | Main-image workflow                                                                         | GitHub Actions repository metadata; neither live nor sandbox  |
| `HANDOFF_REHEARSAL_ADMIN_URL`     | Owner URL for creating the two disposable handoff rehearsal databases                                                                                                            | E11-06 import rehearsal                                                                     | Local or CI owner credential; never a production commerce URL |
| `LD_LIBRARY_PATH`                 | Adds locally unpacked shared libraries to Chromium’s search path when required.                                                                                                  | Taste Skill Chromium wrapper                                                                | Inherited from the host with local library paths prepended    |
| `LISTEN_PORT_FIXTURE_CRASH`       | Makes the listen-port stand-in server exit before it listens                                                                                                                     | Listen-port helper tests                                                                    | Internal test switch; set to `1` only by that test            |
| `LISTEN_PORT_FIXTURE_SILENT`      | Suppresses the listen-port stand-in server's listening line                                                                                                                      | Listen-port helper tests                                                                    | Internal test switch; set to `1` only by that test            |
| `MAINTENANCE_SMOKE_SETTLE_MS`     | How long the maintenance start smoke requires the image's worker to stay up, unrestarted, before it passes                                                                       | Maintenance start smoke (`infra/compose/assert-maintenance-start.mjs`), main-image workflow | Optional milliseconds; defaults to `20000`                    |
| `NPM_CONFIG_AUDIT`                | Disables npm's network audit during deterministic container installs                                                                                                             | Docker image, local Compose                                                                 | Fixed tooling switch set to `false`; neither live nor sandbox |
| `NPM_CONFIG_FUND`                 | Disables npm's funding output during deterministic container installs                                                                                                            | Docker image, local Compose                                                                 | Fixed tooling switch set to `false`; neither live nor sandbox |
| `NPM_CONFIG_MAXSOCKETS`           | Caps npm install concurrency so container memory use is repeatable                                                                                                               | Docker image, local Compose                                                                 | Fixed tooling limit set to `4`; neither live nor sandbox      |
| `NODE_OPTIONS`                    | Loads the local E11-02 provider fault-injection preload into the drill app and maintenance worker                                                                                | Chaos Compose app and maintenance                                                           | Fixed to the local preload path; no browser script            |
| `NODE_TEST_CONTEXT`               | Set by Node's test runner in each test-file child; the shard planner's discovery hook acts only there                                                                            | Test-file discovery hook                                                                    | Node test runner-provided value; neither live nor sandbox     |
| `NODE_V8_COVERAGE`                | Passes the V8 coverage output directory to the maintenance subprocess so its execution counts toward test coverage                                                               | Partner leaderboard scheduler test                                                          | Coverage runner-provided directory; test only                 |
| `ORIGIN_FIREWALL_CADDYFILE`       | Overrides the Caddyfile the origin firewall reads its Cloudflare ranges from                                                                                                     | Origin firewall script, its tests                                                           | Optional path; defaults to `infra/compose/Caddyfile`          |
| `ORIGIN_FIREWALL_INTERFACE`       | Overrides the public interface the origin firewall filters                                                                                                                       | Origin firewall script, its tests                                                           | Optional; defaults to the default route's interface           |
| `ORIGIN_IPV4`                     | The origin's public IPv4 address, for the proxied apex record and the direct-origin attempts; read from the git-ignored `docs/private/` notes at run time                        | E12-05 zone script and edge check, on the operator's machine                                | Never committed or printed                                    |
| `ORIGIN_IPV6`                     | The origin's public IPv6 address, for the direct-origin attempts and DNS redaction; read from the git-ignored `docs/private/` notes at run time                                  | E12-05 zone script and edge check, on the operator's machine                                | Never committed or printed                                    |
| `PATH`                            | Supplies the host executable search path; tests prepend their fake command directory                                                                                             | Deploy tests                                                                                | Host process setting; neither live nor sandbox                |
| `PRICE_INDEX_CHILD_BROWSER`       | WebSocket endpoint of the test container's Chromium for the E11.6-07 CLI exit test's child process; the price-index tool itself never reads it                                   | `test/helpers/price-index-cli-child.ts`                                                     | Per-run local endpoint; set by the test                       |
| `PRICE_INDEX_CHILD_ORIGIN`        | Origin of the local fake source the E11.6-07 CLI exit test's child process loads pages from; the price-index tool itself never reads it                                          | `test/helpers/price-index-cli-child.ts`                                                     | Per-run local origin; set by the test                         |
| `RESTORE_DRILL_KEEP_SCRATCH`      | Retains the scratch restore container and volume for local diagnosis when requested                                                                                              | Backup restore drill                                                                        | Optional diagnostic switch; defaults to `0`                   |
| `RULES_BASE_SHA`                  | Selects the pull request base revision for the immutable giveaway-rules check                                                                                                    | PR workflow, rules history test                                                             | CI revision identifier; neither live nor sandbox              |
| `SECURITY_BASE_SHA`               | Selects the pull request base revision inspected by the secret and security gates                                                                                                | PR workflow, security scripts                                                               | CI revision identifier; neither live nor sandbox              |
| `SITE_ORIGIN`                     | Overrides the site the E12-05 live checks run against                                                                                                                            | E12-05 edge check and live privacy check                                                    | Optional origin; defaults to `https://valstara.com`           |
| `TASTE_FIXTURE_BROWSER_LOG`       | Records invocations of the fake Chromium executable.                                                                                                                             | Taste Skill installer tests                                                                 | Per-test temporary path                                       |
| `TASTE_FIXTURE_CODEX_LOG`         | Records the Codex homes passed to the fake discovery command.                                                                                                                    | Taste Skill installer tests                                                                 | Per-test temporary path                                       |
| `TASTE_FIXTURE_MISSING_CODEX`     | Selects the fixture Codex home that reports the skill as missing.                                                                                                                | Taste Skill installer tests                                                                 | Unset except in the missing-skill test                        |
| `TEST_DATABASE_URL`               | Selects the administrator database used to create disposable integration-test databases                                                                                          | Database integration tests, CI                                                              | Local/CI test credential; never a production application URL  |
| `VALSTARA_CHAOS_SCRIPTS_DIR`      | Host path of the E11-02 drill scripts mounted read-only into the disposable app and maintenance worker                                                                           | Chaos Compose overlay                                                                       | Absolute local `scripts/chaos` path; set by the runner        |
| `VALSTARA_CHAOS_SOURCE_DIR`       | Host path of server modules mounted read-only into the disposable app for its one-shot; never into the maintenance worker, which drills 2, 4 and 5 run on the image's own source | Chaos Compose overlay                                                                       | Absolute local `src/server` path; set by the runner           |
| `VALSTARA_CHAOS_STATE_DIR`        | Host path of disposable provider modes and alert output mounted into the drill app and maintenance worker                                                                        | Chaos Compose overlay                                                                       | Temporary local directory; created and removed by the runner  |
| `VALSTARA_E107_DRILL_DIAGNOSTICS` | Enables per-command timing diagnostics for the local E1-07 deploy drill                                                                                                          | Deploy tests                                                                                | Optional diagnostic switch; defaults to `0`                   |
| `VALSTARA_TEST_FILE_LIST`         | Temporary file the discovery hook appends each discovered test file to                                                                                                           | Shard planner, test-file discovery hook                                                     | Per-run temporary path; set by the planner                    |
| `WSL_DISTRO_NAME`                 | Set by WSL in each process; marks a WSL host, where a test server's port must also be free on the Windows side (E11.6-11a)                                                       | Listen-port helper                                                                          | WSL-provided name; neither live nor sandbox                   |

Compose derives or fixes the following container variables. They are listed
separately because developers do not override them directly:

| Variable                         | Purpose                                                                               | Used by                 | Source                                      | Secret |
| -------------------------------- | ------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------- | ------ |
| `POSTGRES_DB`                    | Names the waitlist database                                                           | PostgreSQL              | Fixed to `valstara_waitlist`                | No     |
| `POSTGRES_USER`                  | Configures the waitlist database owner                                                | PostgreSQL              | `VALSTARA_DB_USER`                          | No     |
| `POSTGRES_PASSWORD`              | Authenticates the waitlist database owner                                             | PostgreSQL              | `VALSTARA_DB_PASSWORD`                      | Yes    |
| `PGBACKREST_PG1_USER`            | Gives pgBackRest the PostgreSQL owner role for source-cluster checks                  | PostgreSQL              | Derived from `VALSTARA_DB_USER`             | No     |
| `PGBACKREST_REPO1_TYPE`          | Makes the production repository S3-compatible storage                                 | Production PostgreSQL   | Fixed to `s3` in production Compose         | No     |
| `PGBACKREST_REPO1_PATH`          | Places the repository under `/pgbackrest` in the bucket                               | Production PostgreSQL   | Fixed in production Compose                 | No     |
| `PGBACKREST_REPO1_S3_BUCKET`     | Names the repository bucket                                                           | Production PostgreSQL   | `BACKUP_R2_BUCKET`                          | No     |
| `PGBACKREST_REPO1_S3_ENDPOINT`   | Names the R2 endpoint host                                                            | Production PostgreSQL   | `BACKUP_R2_ENDPOINT`                        | No     |
| `PGBACKREST_REPO1_S3_KEY`        | Authenticates pgBackRest to R2                                                        | Production PostgreSQL   | `BACKUP_R2_ACCESS_KEY_ID`                   | Yes    |
| `PGBACKREST_REPO1_S3_KEY_SECRET` | Authenticates pgBackRest to R2                                                        | Production PostgreSQL   | `BACKUP_R2_SECRET_ACCESS_KEY`               | Yes    |
| `PGBACKREST_REPO1_S3_REGION`     | R2 accepts the region `auto`                                                          | Production PostgreSQL   | Fixed to `auto` in production Compose       | No     |
| `PGBACKREST_REPO1_S3_URI_STYLE`  | Addresses the bucket in the path, as R2 supports                                      | Production PostgreSQL   | Fixed to `path` in production Compose       | No     |
| `PGBACKREST_REPO1_BUNDLE`        | Bundles small files into larger R2 objects, so a backup or restore makes few requests | Production PostgreSQL   | Fixed to `y` in production Compose          | No     |
| `PGBACKREST_PROCESS_MAX`         | Runs four pgBackRest processes in parallel for backups                                | Production PostgreSQL   | Fixed to `4` in production Compose          | No     |
| `MIGRATION_DATABASE_URL`         | Connects the one-shot migration runner as the waitlist database owner                 | Migration service       | Constructed from `VALSTARA_DB_*` settings   | Yes    |
| `UMAMI_DB_NAME`                  | Names Umami's separate database                                                       | PostgreSQL              | Fixed to `umami`                            | No     |
| `DATABASE_URL`                   | Connects each long-running application to its assigned database                       | App, maintenance, Umami | Constructed from the matching role settings | Yes    |
| `APP_SECRET`                     | Supplies Umami's token-signing and encryption secret                                  | Umami                   | `UMAMI_APP_SECRET`                          | Yes    |
| `ASTRO_TELEMETRY_DISABLED`       | Prevents optional Astro developer telemetry from the local app service                | App                     | Fixed to `1`                                | No     |
| `DISABLE_TELEMETRY`              | Prevents optional Umami telemetry                                                     | Umami                   | Fixed to `1`                                | No     |
| `PRIVATE_MODE`                   | Prevents Umami from making optional external requests                                 | Umami                   | Fixed to `1`                                | No     |

Generate the Umami application secret for any non-local environment with
`openssl rand -hex 32`. No generated value belongs in this repository.

## Local stack

Before the first start, create the untracked `infra/compose/.env` file and
populate it with local sandbox or test values for `ADMIN_CREDENTIAL`,
`ADMIN_TOTP_SECRET`, `TURNSTILE_SECRET_KEY`, `IP_PREFIX_PEPPER`,
`REFERRAL_SIGNING_SECRET`, and `RESEND_API_KEY`.
Obtain the provider test values from the matching provider account, and
generate the disposable local secrets using the procedures below. Do not put
live values in the local file, and do not commit it.

Start and verify the stack from the repository root:

```sh
docker compose -f infra/compose/docker-compose.yml up -d --wait
npm run test:stack
```

For an isolated checkout, set `COMPOSE_PROJECT_NAME` to the same name when
starting and testing the stack. A Compose port override can publish services on
unused loopback ports. The stack check probes the selected project's actual
bindings. Set `TEST_DATABASE_URL` to a connection URL using that project's
published PostgreSQL port when running integration tests against it.

Compose runs migrations in an isolated one-shot `migrate` service before
starting the app and the maintenance process. The latter queues verification
reminders and checks the verification rate and referral-attribution share hourly, and expires unverified rows
and purges rate-limit buckets older than seven days once per UTC day; every
invocation is batch-capped where it reads or writes a set of rows. P1 failures,
verification-rate collapses, and P2 referral-counter corrections are delivered
to the authenticated webhook with their severity; production refuses to start
maintenance without an HTTPS destination and token.
The monitoring defaults are a 24-hour cohort, seven prior days,
at least 50 signups, and a 50% relative-rate collapse threshold.

Before starting the backup-enabled stack, supply a repository passphrase from
your shell or secret manager. It is never written to this repository:

```sh
export PGBACKREST_REPO1_CIPHER_PASS='obtain-this-from-your-secret-manager'
```

Generate the IP-prefix hashing pepper with a cryptographically secure secret
generator, and generate the referral signing secret the same way. Store both in
the environment's secret manager, outside both the repository and PostgreSQL.
Local and CI values are disposable test secrets; production uses separately
generated live secrets. Pepper rotation invalidates all existing prefix hashes,
so record and schedule it deliberately. Never print either value or pass it to
logs, database columns, or client code.

Generate the admin credential with at least 32 random bytes and generate the
TOTP seed as an unpadded, uppercase Base32 encoding of at least 20 random bytes.
Enroll that TOTP seed in the single operator's authenticator, then store both
values only in the environment's secret manager. The app accepts the credential
as an `Authorization: Bearer` value and the current six-digit code in
`X-Valstara-TOTP`; neither value may be logged, audited, returned, or committed.
Local and CI values are disposable and must never be reused in production.

The production pgBackRest passphrase is generated separately from the local
one. Its master copy is in the founder's password manager, and the host copy is
the `PGBACKREST_REPO1_CIPHER_PASS` line in the root-only
`/etc/valstara/production.env` (founder decision 2026-12-10, E12-04): pgBackRest
uses one passphrase both to encrypt and to decrypt, so every scheduled backup
and every WAL upload needs it on the host. A new host after a loss gets it back
from the password manager. Losing every copy makes every encrypted backup
unreadable. Rotation therefore requires a verified backup-and-restore cycle
under the replacement passphrase before retiring the old value. Never store
either passphrase in this repository.

Run the unattended local backup and restore proof after the stack is healthy:

```sh
npm run backup:drill
```

The drill creates a full backup, forces and verifies WAL archiving, creates a
differential backup, restores into an isolated scratch container, compares the
restored migration-ledger rows with the source database, and prints a local
restore-time floor. That figure is explicitly not the production RTO; E12-04
owns the remote repository, schedule, and production timing measurement. It
also removes only unreadable local stanza metadata left by a changed local
passphrase before creating the drill's replacement backup.

The first-party local entry point is `http://127.0.0.1:8080`; it routes
`/analytics/api/send` to Umami and every other public page to the app. The app
is also available directly at `http://127.0.0.1:4321` and Umami's operator UI at
`http://127.0.0.1:3000`. PostgreSQL is exposed only on the loopback interface
at port 5434 for local development. All these ports are loopback-only. The
production Caddy proxy exposes only Umami's collector endpoint under
`/analytics/`; it returns 404 for `/analytics/script.js` and every other Umami
path.

The initial Umami login is `admin` / `umami`; change it immediately after the
first login. The Umami service runs with telemetry disabled and private mode on,
so this local stack makes no optional external requests.

Create the Valstara website in each Umami database with public ID
`a4041033-3269-4a73-8772-c16f9bdf1a33`, name `Valstara`, and domain
`valstara.com` through Umami's authenticated `POST /api/websites` endpoint.
The `id` request field accepts that explicit UUID. This ID is fixed in
`src/layouts/page-view-emitter.astro`; it is public, not a secret. The
operator provisions the production website at E12-07 before enabling traffic.

## GitHub repository controls

GitHub branch protection is unavailable on the current private-repository plan,
as verified through the repository API on 2026-08-26. The mandatory review gates
and merge rules in `docs/engineering/git-workflow.md` are therefore enforced
procedurally, with the CI results retained as required review evidence.

## Why the migration service is sized like the application

`migrate` runs `npm ci` on a cold `app-node-modules` volume before applying
migrations, so its peak memory is an install, not a migration. It was capped at
`256m`, which held on a developer machine and was OOM-killed on a CI runner —
exit 137 — because npm's install concurrency follows the host CPU count. The
ceiling is now `768m`, matching `app`, which performs the identical install, and
both services pin `NPM_CONFIG_MAXSOCKETS` so the limit means the same thing on
every host.

The hard-limit-and-no-swap rule from ADR-003 is unchanged. A limit that is
correct on one machine and fatal on another is a mis-sized limit, not a
tighter one.

## Why the containers are Debian rather than Alpine

`app`, `migrate`, and `maintenance` run `node:22.23.5-bookworm-slim`, not `node:22-alpine`. The
lockfile pins platform-specific native binaries built for glibc —
`@astrojs/compiler-binding-linux-x64-gnu`, `@rolldown/binding-linux-x64-gnu`,
`@esbuild/linux-x64` and `sharp`. Alpine is musl and cannot load them, which is
why the containers previously needed an entirely separate `node_modules` from
the host.

With both sides on glibc, CI can share one install. `docker-compose.ci.yml`
replaces the named `app-node-modules` volume with a bind to the runner's own
`node_modules`, so nothing installs inside a container on CI at all. That
overlay is **CI-only** and mounts the runner's dependencies read-only. The dev
app, migrator and maintenance worker bind their source inputs read-only.
The named dependency volume holds the local container install and Vite cache.
Astro writes its generated state to the app container's own workspace. A fresh
checkout needs no host cache directories before starting Compose.

The overlay also runs the built server instead of `astro dev`. The dev server
optimises Vite dependencies on first boot and restarts itself once when it
does, which races `docker compose up --wait` and fails it intermittently. CI has
nothing to hot-reload, so both jobs build first and the container runs
`./dist/server/entry.mjs` from a read-only `dist` mount.

## Production image and origin stack

A push to `main` that changes `src/**`, `infra/**` or `scripts/**` publishes
`ghcr.io/borislovrenovic/valstara-prelaunch:<40-character-commit-sha>`. The
workflow retains the newest three package versions. It builds only; deployment
remains a deliberate operation owned by E1-07.

Each push is one plain image manifest, with no provenance or SBOM attestation
index, and carries an `org.opencontainers.image.revision` label set to the
commit SHA. Retention counts every manifest as a package version. On
2026-12-09, E12-02 found that it had pruned attestation children that tagged
indexes still referenced, so no published tag could be pulled. A
single-manifest push keeps one version per commit, and the revision label keeps
an unchanged image from reusing an older version's manifest.

Production uses `infra/compose/docker-compose.production.yml`. Set
`VALSTARA_IMAGE` to the complete SHA-tagged reference and set
`VALSTARA_RELEASE` to the same SHA. Supply every production secret from the
host environment or its secret manager; Compose intentionally has no
production credential defaults.

Each production service's `environment` block passes every variable that
service's code reads. An optional setting is passed with its code default,
so an unset host value behaves exactly as it does locally, and a value set on
the host — the founder-confirmed `RESEND_TIER`, `BREVO_TIER` and daily caps
after P5, the real `TURNSTILE_SITE_KEY` at E12-05, the sanctioned-country
list — reaches the app and the maintenance worker alike.
`test/production-compose-environment.test.mjs` measures what each service
reads, from the configuration getters its entry points' module closure
imports, and fails when Compose does not pass a key to a service that reads
it (QA gate 7, G7-1-I1).

Caddy terminates origin TLS with a Cloudflare Origin CA certificate. Store the
certificate and key outside the repository and point
`CADDY_ORIGIN_CERT_PATH` and `CADDY_ORIGIN_KEY_PATH` at those host files. The
key must be readable only by the account running Compose. The Cloudflare DNS
record for `SITE_HOST` must remain proxied and Cloudflare SSL/TLS mode must be
Full (strict).

The Caddy configuration accepts origin requests only when the socket peer is
in Cloudflare's published IPv4 or IPv6 ranges. Requests from any other peer
receive `403` before the app is reached, on both HTTP and HTTPS. When
Cloudflare publishes a range change, update both occurrences in
`infra/compose/Caddyfile` in one reviewed change before the new range begins
sending traffic, then restart the host firewall below on the host
(`sudo systemctl restart valstara-origin-firewall`), which reads the same
list.

### Origin lock-down (E12-05)

The host firewall drops every connection to the published ports 80 and 443
that does not come from a Cloudflare range, before it reaches Caddy, so a
direct attempt gets no answer and no certificate. Caddy's `403` stays as a
second layer. `infra/firewall/origin-firewall.sh` builds a `VALSTARA-ORIGIN`
chain from the Caddyfile's `@not_cloudflare` list and jumps to it from
Docker's `DOCKER-USER` chain, matched on the port the client dialled and on
the default-route interface only, so container-to-container traffic is not
filtered. Docker's published ports bypass `INPUT` (and `ufw`), which is why
the filter sits in `DOCKER-USER`. It covers IPv4 and IPv6. SSH (port 22) is
not affected. The systemd unit `valstara-origin-firewall.service`, installed
from `infra/firewall/`, runs it after Docker starts and again whenever
Docker restarts:

```sh
sudo install -m 0644 infra/firewall/valstara-origin-firewall.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now valstara-origin-firewall.service
sudo iptables -S VALSTARA-ORIGIN
```

### Cloudflare zone (E12-05)

The `valstara.com` zone (Free plan) is configured through the API by
`infra/cloudflare/zone.mjs` (founder decision 2026-12-11, item 2).
`node infra/cloudflare/zone.mjs status` reads every setting below and exits
`1` when one differs. A Web Analytics list the token cannot read is printed
as a note, not a problem, because the live privacy check is its proof; `apply` makes the changes first and needs
`ORIGIN_IPV4`. Neither prints the token or the origin's address.

- **Apex:** `A valstara.com`, proxied. There is no AAAA record, because the
  origin publishes no IPv6 port.
- **`www`:** `AAAA www.valstara.com 100::` (Cloudflare's address for a
  redirect-only name), proxied. A redirect rule answers `301` to
  `https://valstara.com`, keeping path and query, so `www` traffic never
  reaches the host.
- **TLS:** Full (strict) to the Origin CA certificate, minimum TLS 1.2,
  Always Use HTTPS on.
- **Browser Cache TTL:** respect existing headers (`0`), so the origin's
  `max-age=0` reaches browsers unchanged. Any other value raises it.
- **Nothing injected into pages:** email obfuscation, Rocket Loader, Bot
  Fight Mode and its JavaScript detections are off, because each injects a
  `/cdn-cgi/` script. Web Analytics is off for the zone, including its
  automatic beacon injection (ADR-007). It is an account-level setting the
  zone's API token cannot read, so the live privacy check is its proof: on
  2026-12-11 that check found the beacon injected on every page of a zone
  believed never to have had it enabled.
- **Always Online and Development Mode:** off.
- **Cache rule:** extensionless paths on `valstara.com` are eligible for
  cache, with the edge lifetime taken from the origin's `Cache-Control` and
  no caching when it sends none. The key is Cloudflare's default: scheme,
  host, path and query string, with no country, header or cookie.
- **Signup rate-limit rule (E12-06, founder decision 2026-12-11):** the
  zone's one Free-plan rate-limiting rule, in the `http_ratelimit` phase.
  Requests to `/api/signup` are counted per client address and Cloudflare
  location; past five in ten seconds, that address is blocked for ten
  seconds. It keeps one sender from filling the signup waiting room, and
  refuses no one the origin's own limit (five per address prefix in fifteen
  minutes) would accept.

Files with an extension keep Cloudflare's default static caching. The hashed
`/_astro/` files are `immutable` for a year. The `public/` files send
`max-age=0` and are revalidated at the origin on each request.

The API token is scoped to the zone, including Zone WAF edit for the
rate-limit rule (added 2026-12-11), plus Turnstile read on the account. It
lives in a `0600` file on the operator's machine
(`~/.config/valstara/cloudflare-api-token`, or `CLOUDFLARE_API_TOKEN_FILE`)
and never enters the repository, the host or a log. Its master copy is in
the founder's password manager.

The outside-in checks run from a machine that is not the host:
`node infra/cloudflare/assert-edge.mjs` (with `ORIGIN_IPV4` and
`ORIGIN_IPV6` set) and `node infra/cloudflare/assert-live-privacy.mjs`. The
record of their first run is
[`docs/testing/e12-05-cloudflare.md`](../docs/testing/e12-05-cloudflare.md).

Render the production configuration without starting it:

```sh
docker compose -f infra/compose/docker-compose.production.yml config --quiet
```

Run the isolated production-image and proxy drill:

```sh
npm run test:production-stack
```

The drill builds the image, starts the complete stack with temporary
credentials and a temporary TLS certificate, verifies hard memory/no-swap
limits, proves that a non-Cloudflare peer receives `403`, stops the app until
Caddy returns `503`, then starts it and waits for Caddy to serve it again. The
drill removes its containers, volumes, test network and temporary certificate
when it finishes.

## Production host (E12-01)

The production host was provisioned on 2026-12-09. Its IPv4 and IPv6
addresses are **not recorded in this public repository**: they live in the
founder's password manager, and the origin is reached only through Cloudflare
(E12-05). Never put them in a commit, an issue, a public DNS record or a log
line that leaves the box.

| Item             | Value                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Provider         | Contabo VPS, shared by every pre-launch stack; each later stack needs its own `CADDY_BIND_ADDRESS` or an alternate port                |
| Operating system | Ubuntu 24.04 LTS, no swap                                                                                                              |
| Size             | 6 vCPU, 12 GB RAM, 193 GB disk                                                                                                         |
| Access           | SSH key only, as the `ubuntu` user with `sudo`; password and root login are off in `/etc/ssh/sshd_config.d/10-valstara-hardening.conf` |
| Container engine | Docker Engine 29.10.1 and the Compose plugin v5.8.1, from Docker's apt repository                                                      |
| Host Node        | 22.23.5 in `/usr/local`, checksum-verified, for host-side drills such as `npm run test:production-stack`                               |
| Checkout         | `/opt/valstara/prelaunch`, detached at the commit being operated                                                                       |

### Where production secrets live (founder decision 2026-12-09)

"The production secret manager" in this inventory and in the runbook means two
places, and no third-party service:

1. **The founder's password manager is the master copy** of every production
   secret: each value above that is live only in production, the Cloudflare
   Origin CA key, the GHCR read token and the pgBackRest passphrase. A value
   generated on the box is copied there before it is used.
2. **`/etc/valstara/production.env` is the host copy**, owned by `root:root`
   with mode `0600`, one `NAME=value` line per production variable. The
   pgBackRest passphrase was once planned as an exception that never lives on
   the host. The founder decided on 2026-12-10 (E12-04) that it lives here like
   every other secret, because pgBackRest cannot back up without it.

No `.env` file is placed in `infra/compose/`, so Compose never reads secrets
implicitly. An operator loads the file into the one root shell that runs a
deploy, for example
`sudo sh -c 'set -a; . /etc/valstara/production.env; set +a; infra/deploy/deploy.sh <image>'`.
The Cloudflare Origin CA certificate and key sit beside it as root-only files,
and `CADDY_ORIGIN_CERT_PATH` and `CADDY_ORIGIN_KEY_PATH` point at them. No
secret is ever pasted into a chat, a ticket or a pull request.

The file was populated on 2026-12-09 (E12-02) by a root-only helper on the
host, `/usr/local/sbin/valstara-secrets`. It asks for each provided secret
with hidden input and generates the rest. The founder copied the result into
the password manager. `sudo valstara-run <command>` runs a command with the
file loaded, from the host checkout.

Since E12-05 (2026-12-11), `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`
hold the production widget's keys: a Managed widget for `valstara.com` with
pre-clearance off, so it sets no `cf_clearance` cookie. Until then they held
Cloudflare's always-pass test pair, with the live keys waiting in
`TURNSTILE_LIVE_SITE_KEY` and `TURNSTILE_LIVE_SECRET_KEY`; those two lines
were removed when the keys moved into place.

`P1_ALERT_WEBHOOK_URL` is a Telegram Bot API `sendMessage` URL for the
founder's alert bot (founder decision 2026-12-09). Its query string carries
the chat and one fixed message, so every P1 and P2 alert, and every operator
task, arrives as the same notice to open the admin health view. Telegram
ignores the JSON body and the bearer token. The alert details stay in the
application, and none reaches Telegram.

### Backups to R2 (E12-04)

The production PostgreSQL image is `postgres:17-alpine`, pinned by digest to
the image the host ran before E12-04, with pgBackRest built from a pinned,
checksum-checked source release
(`infra/backups/postgres-pgbackrest-production.Dockerfile`). Production stays
on Alpine while the local stack uses Debian: changing the C library under an
existing data directory changes text collation and silently invalidates text
indexes. Compose builds the image on the host. The four `BACKUP_R2_*` values
and `PGBACKREST_REPO1_CIPHER_PASS` are lines in `/etc/valstara/production.env`.
The R2 token is scoped to the one bucket. PostgreSQL joins the `outbound`
network to reach R2 and still publishes no port. The schedule runs as host
systemd timers. The schedule, the restore drill and its measured timing are in
[`docs/engineering/ci-cd.md#backups`](../docs/engineering/ci-cd.md#backups).

### Memory headroom with the full stack running

Measured on the host on 2026-12-09. The production Compose file ran unchanged
(SHA-256 `9bcd584f…e591d2`, identical to `main`), with the image built on the
host and the placeholder values from `production-test-environment.mjs`. Caddy
was bound to loopback, as in the E1-06 drill. The reading was taken after 60
seconds idle with every long-running service healthy.

| Service       | Hard limit = memory+swap limit | Used at idle | Host port published |
| ------------- | ------------------------------ | ------------ | ------------------- |
| `postgres`    | 512 MiB                        | 41 MiB       | none                |
| `migrate`     | 768 MiB (one-shot, exited)     | —            | none                |
| `app`         | 768 MiB                        | 54 MiB       | none                |
| `maintenance` | 128 MiB                        | 69 MiB       | none                |
| `umami`       | 768 MiB                        | 125 MiB      | none                |
| `caddy`       | 128 MiB                        | 12 MiB       | 80 and 443 only     |

With the full stack running, the host reported 11,960 MiB total, 973 MiB used
and **10,987 MiB available**, with no swap. The long-running services' limits
add up to 2,304 MiB, or 3,072 MiB while `migrate` runs. So even with every
container at its hard limit, about 8.9 GiB stays free for the shared box's
other pre-launch stacks. E12-06 measures the same containers under load
against this baseline.

### Out-of-memory watch (E12-06)

The host timer `valstara-oom-watch` reads Docker's `oom` events for the
production project every minute and sends one P1 `container_oom_killed` per
kill through `P1_ALERT_WEBHOOK_URL`, carrying only the service and its kill
count in the last 24 hours (founder decision 2026-12-11). Its units are in
`infra/monitoring/systemd/`; it runs through `valstara-run` like the backup
timers and keeps its state in `OOM_WATCH_STATE_DIR`. Install or update it
with:

```sh
sudo install -m 0644 infra/monitoring/systemd/* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now valstara-oom-watch.timer
```

Its first run only records where to start. The runbook entry
["A container was killed out of memory"](../docs/ops/runbook.md#a-container-was-killed-out-of-memory)
says what to do with an alert.

The host prefers IPv4 for its own outbound connections
(`precedence ::ffff:0:0/96 100` in `/etc/gai.conf`). Its IPv6 path reset
GitHub Container Registry downloads and ran about twelve times slower than
IPv4 when measured on 2026-12-09. This affects only the host's own
downloads, never how visitors reach the site.

## E11-06 handoff rehearsal

`scripts/export-handoff.ts` reads the existing `DATABASE_URL` for the waitlist
database. It requires command arguments for the operator actor and a new output
path. Coupon expiry comes from the configured public-launch date
(`couponLadder.publicLaunchDate` in `src/server/referral/config.ts`), not from an
argument or variable. Keep the resulting NDJSON outside public paths; the
exporter creates it with mode `0600`.

`HANDOFF_REHEARSAL_ADMIN_URL` is an owner connection URL to a PostgreSQL
administration database. `scripts/import-rehearsal.ts` uses it to create and
destroy two uniquely named scratch databases. It must never point at a
production commerce database. No value is committed. The only retained
rehearsal artifact is aggregate evidence without customer data.

## E11-01 disposable load exercise

`scripts/load/docker-compose.load.yml` overlays the production Compose file only
for the local load exercise. Its variables are not application boot settings.
Keep the values and the test database outside the repository; the runner accepts
only a loopback target. The command and profile are in
[`docs/testing/e11-01-load-report.md`](../docs/testing/e11-01-load-report.md).

| Variable                    | Purpose                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `VALSTARA_LOAD_SCRIPTS_DIR` | Absolute host path of `scripts/load`, mounted read-only into the test app for the fake email sink  |
| `LOAD_APP_PORT`             | Optional loopback app port override; default is `54321`                                            |
| `LOAD_POSTGRES_PORT`        | Optional loopback PostgreSQL port override; default is `55434`                                     |
| `LOAD_BASE_URL`             | Loopback app URL used by the runner                                                                |
| `LOAD_REQUEST_ORIGIN`       | `http://valstara.com` Host and Origin for the local trusted-proxy test                             |
| `LOAD_DATABASE_URL`         | Owner URL for the disposable PostgreSQL database, used only by the runner for seeds and assertions |
| `LOAD_APP_CONTAINER`        | App container name for memory sampling and the fake mail drain                                     |
| `LOAD_POSTGRES_CONTAINER`   | PostgreSQL container name for memory sampling                                                      |
| `LOAD_UMAMI_CONTAINER`      | Umami container name for memory sampling                                                           |
| `LOAD_ADMIN_CREDENTIAL`     | Disposable admin bearer credential for the deliberately large CSV export                           |
| `LOAD_ADMIN_TOTP_SECRET`    | Disposable admin TOTP secret for the deliberately large CSV export                                 |

## E11.7-02 founder command line

`npm run admin -- <command>` (`src/server/admin/cli.ts`) runs on the founder's
own machine and calls the admin API over HTTP. It is not part of the app boot
schema and opens no database connection. It reads only these variables, from
the shell; it never reads or writes a file, so no credential is held on disk.
The authenticator code is never an environment variable: it is asked for on
every run.

| Variable           | Purpose                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `ADMIN_API_ORIGIN` | Optional bare origin of the admin API; defaults to `https://valstara.com`. Plain HTTP is accepted only for `localhost` or a loopback IP |
| `ADMIN_CREDENTIAL` | Optional. The same operator bearer credential the app boots with; when unset, the command asks for it without echo                      |

E11.8-01: `npm run trust-ledger -- draft --month YYYY-MM`
(`src/server/trust-ledger/cli.ts`) reads the same two variables, the same way,
and adds none. It is the one founder command that writes a file: the new
Trust Ledger entry in `src/content/trust-ledger/`, holding counts only, never
a credential or the code.

E11.8-02: `npm run report:sources -- --from YYYY-MM-DD --to YYYY-MM-DD [--csv]`
is the admin command line's `report sources` command, and reads the same two
variables and adds none. The UTM convention it reports against is a committed
file, `config/utm-convention.json`, not configuration from the environment.
