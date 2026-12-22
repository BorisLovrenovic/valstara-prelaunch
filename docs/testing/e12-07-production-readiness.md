# E12-07 — Production readiness gate

Checked on the production host and through the live site on 2026-12-12 (UTC),
the day the campaign went live. Production served release `d7d52058` (app and
maintenance, both healthy) behind Cloudflare throughout. The host's addresses
and every credential stay out of this public repository; values were tested
for presence and form, never printed.

**Status: not yet a pass.** Every line the tech lead can check is evidenced
below. The lines that need a person reading a mailbox or a provider dashboard
are the founder's (decision 2 of 2026-12-12), and are marked **FOUNDER** until
recorded. GMX and Web.de are deferred past go-live by founder decision
(2026-12-12); they do not hold this gate.

| # | Checklist line | Status |
| --- | --- | --- |
| 1 | Live Resend and Brevo keys on the host; no sandbox key; no live key in the repository or a developer environment | **GREEN** |
| 2 | SPF, DKIM and DMARC verify on both sending domains from the host; a seed round-trips to the inbox at all four major providers | DNS **GREEN**; placement **FOUNDER** (Gmail, Outlook, iCloud); GMX and Web.de **DEFERRED** past go-live |
| 3 | Every transactional template renders correctly in Gmail, Outlook, Apple Mail, GMX and Web.de | **FOUNDER**; GMX and Web.de **DEFERRED** past go-live |
| 4 | The first live Brevo broadcast seed has a real plain-text part, no tracking pixel and no rewritten first-party link; open and click tracking off at both providers | **FOUNDER** |
| 5 | Umami first-party through the proxy, setting no cookie; the privacy gate re-run against production | **GREEN** (0 of 1,214 live pages failed) |
| 6 | MFA active on the admin account; admin routes unreachable except as documented | **GREEN** |
| 7 | Backups on schedule, with the E12-04 restore evidence | **GREEN** |
| 8 | The E12-03 rollback timing recorded and inside five minutes | **GREEN** |
| 9 | Every flag at its intended state: `giveaway.open` on and `email.broadcast` off (decision 1 of 2026-12-12) | **GREEN** |
| 10 | The E11-08 campaign launch gate re-verified on the real host | **GREEN** except the lines above marked FOUNDER or DEFERRED |
| 11 | P1, P2, P3b and P4 complete or expressly waived; P5 recorded open by founder decision | **GREEN** |
| 12 | The founder's sign-off on the redesign (E11.9-18) is recorded | **GREEN** |

## 1. Provider keys

On the host, `/etc/valstara/production.env` (mode 600, root) holds:

| Setting | Value or form |
| --- | --- |
| `RESEND_API_KEY` | present, live-key form (`re_…`); sending-only, limited to `send.valstara.com` |
| `RESEND_KEY_MODE` | `live` |
| `RESEND_TIER` | `paid` |
| `RESEND_DAILY_CAP` | `50000` (decision 5) |
| `RESEND_TEST_RECIPIENT` | unset |
| `BREVO_API_KEY` | present (`xkeysib-…`), from the account that owns `valstara.com`; Brevo's authorised-IP list holds the host's IPv4 and IPv6 addresses |
| `BREVO_LIST_ID` | `3` ("Valstara Prelaunch") |
| `SEED_TEST_CONFIG_PATH` | unset (decision 2) |

The developer machine: no file in the repository, tracked or ignored (outside
`node_modules`, `.git` and build output), and nothing under `~/.config` holds
a Brevo or Resend live key. The shell has neither key set. `npm run security`
passed. **One disclosure:** the founder pasted the Brevo key into the tech
lead's chat on 2026-12-12 as a one-time exception for a free-plan key, to be
rotated if exposed; a paid-plan key will be installed by the founder alone.
That key is in that session's transcript.

## 2. Email authentication from the host

Resolved from the production host through `1.1.1.1`:

| Record | Result |
| --- | --- |
| `send.send.valstara.com` TXT (Resend's return path) | `v=spf1 ip4:52.3.252.119 ip4:44.222.39.36 ip4:199.249.231.0/24 ~all`; MX `feedback.forge.rmta.net` |
| `resend._domainkey.send.valstara.com` | an RSA public key |
| `_dmarc.send.valstara.com` | `v=DMARC1; p=none; rua=mailto:dmarc@valstara.com` |
| `mail.valstara.com` TXT | `brevo-code:…` (Brevo's domain ownership code) |
| `brevo1._domainkey.mail.valstara.com`, `brevo2._domainkey.mail.valstara.com` | CNAMEs to `b1`/`b2.mail-valstara-com.dkim.brevo.com`, each resolving to an RSA key |
| `_dmarc.mail.valstara.com` | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` |
| `_dmarc.valstara.com` | `v=DMARC1; p=none; rua=mailto:dmarc@valstara.com` |

Brevo's envelope sender is Brevo's own bounce domain, so a Brevo message
aligns for DMARC through DKIM on `mail.valstara.com`. Brevo reported
`mail.valstara.com` authenticated on 2026-12-12, after the four records above
were added in Cloudflare (DNS-only, TTL 300). The broadcast domain moved from
the earlier Brevo account to the one that owns `valstara.com` that day; P1's
2026-09-27 verification was for the earlier account.

**Seed placement (FOUNDER).** The proof run of section 3 sent every template
to the Gmail, Outlook and iCloud seed mailboxes. The founder records, per
mailbox, whether each message reached the inbox and what the
`Authentication-Results` header says for SPF, DKIM and DMARC.

**GMX and Web.de: deferred past go-live (founder decision, 2026-12-12).**
Neither has a seed mailbox. The founder deferred both checks: they do not
hold this gate. After go-live the founder registers one mailbox at each, the
proof run of section 3 is repeated to them with a new run ID, and the
placement, `Authentication-Results` and rendering results are added here.
Until then, delivery to GMX and Web.de is unproven: the DNS records they
read are the same ones verified above.

## 3. Template rendering (FOUNDER)

`scripts/send-template-proofs.ts` ran on the host from the deployed release
on 2026-12-12, run `e12-07-proof-1`: **57 sends, 48 through Resend and 9
through Brevo**, to three seed addresses (Gmail, Outlook, iCloud), each logged
by template, provider, recipient position and provider message ID, with no
address. The runbook's command was corrected the same day, because Docker's
`--env-file` passed a quoted value to the script with its quotes
([runbook](../ops/runbook.md#template-proofs-to-the-seed-mailboxes)).

The founder reads every message in Gmail and Outlook on the web and in Apple
Mail on an iPhone (decision 4), in light and dark where the client supports
both, and records any defect here. The founder's email feedback of
2026-12-12 (header logo, footer wording, welcome email, referral link, dates,
rewards email, monthly cadence) is a change request, not a rendering defect;
it is built after this ticket, and the changed templates are proofed again.

## 4. Broadcast seed and tracking (FOUNDER)

For one Brevo proof message, the founder opens the original source and
records that it has a `text/plain` part with real text, no
`sendibt` host, no `/tr/op/` pixel and no `/tr/cl/` link rewrite. The founder
confirms that open and click tracking are off in Brevo's account settings and
on Resend's `send.valstara.com` domain. The sending keys cannot read either
setting.

## 5. Umami and the privacy gate against production

Umami 3.3.0 runs in the production stack. Pages load the static first-party
`/page-view.js` (`200`, `text/javascript`, no `Set-Cookie`), which sends its
event to the same-origin `/analytics/api/send` that Caddy proxies to Umami
(`GET` answers `405`; `/analytics/` answers `404`).

The live privacy check (`node infra/cloudflare/assert-live-privacy.mjs`, the
E12-05 check) ran against production on 2026-12-12, after `site.languages`
and `giveaway.open` were turned on. It opened every page the live sitemaps
list, now in seven languages, plus `/verify`, `/me`, `/dsr`, `/unsubscribe`,
`/partners/apply`, `/leaderboard` and `/not-a-page`, each in a fresh browser
context. **0 of 1,214 pages failed.**

| Measure | Result |
| --- | --- |
| Status | 1,213 × `200`, and `404` for `/not-a-page` |
| Hosts requested | `valstara.com`, `challenges.cloudflare.com`, `brunhild.challenges.cloudflare.com`; the summary's empty host is `data:` and `blob:` URLs, which open no connection and which the check skips |
| Pages with a protected form | 919; Turnstile's hosts appeared on no other page |
| Web Analytics beacon, `/cdn-cgi/rum` or any first-party `/cdn-cgi/` path | none |
| `Set-Cookie`, or a cookie left in the browser | none |
| Left stored at the end of a visit | only the theme key and `cf.turnstile.u` in Cloudflare's frames |
| Turnstile token for the automated browser on `/` | not issued within 30 s, as E12-05 found for automated browsers; human signups verify (three verified subscribers today) |

**Line 5: GREEN.**

## 6. Admin

`ADMIN_CREDENTIAL` and `ADMIN_TOTP_SECRET` are both set on the host. Every
`/api/admin/*` route requires the bearer credential and a current TOTP (E5-03a,
[threat model](../security/threat-model.md)); without them, through the live
site, `GET /api/admin/partners` and `POST /api/admin/referrals/void` answer
`401`, and `/admin` and `/admin/login` answer `404`. The founder ran
`npm run admin -- partners list` against production on 2026-12-12 with both
factors and got "0 partners.", which proves the authenticated path.

## 7. Backups

pgBackRest on the production database, stanza `valstara`: status `ok`, cipher
`aes-256-cbc`, repository on R2. Full backups on 2026-12-10, differential
backups on 2026-12-10, 2026-12-11 and 2026-12-12 at 02:30 UTC. Timers: the
differential runs daily at 03:30 host time and its last run (2026-12-12)
logged "pgBackRest diff backup to R2 completed."; the weekly full runs on
Sunday at 03:30. The erasure-ledger copy runs hourly. The restore from R2
alone is evidenced in [E12-04](e12-04-r2-restore-drill.md).

## 8. Rollback

[E12-03](e12-03-rollback-drill.md) measured the rollback at 45 s with a warm
image cache and at most 98 s cold, inside five minutes. The command is
`sudo valstara-run sh infra/deploy/rollback.sh`.

## 9. Flags

Read on the host with the corrected flag command
([runbook](../ops/runbook.md#setting-a-campaign-flag)), exit 0:

| Flag | State | Why |
| --- | --- | --- |
| `signup.enabled`, `referral.enabled`, `leaderboard.public`, `survey.enabled`, `member.dashboard`, `prices.pages`, `partners.enabled`, `landing.offers` | on | the live campaign |
| `giveaway.open` | **on** | decision 1 of 2026-12-12; audited `flag.changed` by `boris` at 08:30:08 UTC |
| `site.languages` | on | founder, 2026-12-12; audited at 07:40:11 UTC |
| `email.broadcast` | **off** | decision 1 of 2026-12-12 |
| `prices.valstara_comparison` | off | stays off until its narrow-screen layout exists (D-041) |
| `partners.digest`, `partners.announcements` | off | stay off until the founder turns them on; both also need `email.broadcast` |
| `trust_ledger.page` | off | the founder turns it on once the first entry is merged |
| `email.weekly_note`, `email.referred_welcome_line` | off | default off; founder-enabled features |
| `waitlist.age_13` | off | waits on the lawyer's review (E11.8-07) |

`WAITLIST_LIVE_AT` is `2026-12-12T08:25:33.000Z`. The giveaway holds three
`base` entries, all stamped `VAL-GW-LAUNCH-20261126-r1` with its SHA-256,
for the three verified of eight subscribers; no unverified subscriber has an
entry.

## 10. The E11-08 gate on the real host

Each line of [the E11-08 inventory](../ops/e11-08-launch-readiness.md),
checked on production:

| E11-08 line | On production |
| --- | --- |
| Flags at intended state | Section 9 |
| Article 27 representatives | Waived, ADR-029 |
| SPF, DKIM and DMARC | Section 2 |
| Seed schedule and spam alert | Not deployed by decision 2; the founder's manual check replaces it (sections 2 and 3) |
| ESP tiers past the free caps (P5) | Resend paid; Brevo free; P5 open by decision 1 |
| Dependency security gate | `npm run security` passed at `6d8754b4` |
| Global rules page, version, hash and prize cap | `/giveaway/rules` serves `VAL-GW-LAUNCH-20261126-r1`; its article's recomputed SHA-256 `47f6a766…f7f722` matches the recorded one |
| Admin MFA | Section 6 |
| Backups running; restore drilled and timed | Sections 7 and 8 |
| No live provider key in repository or local environment | Section 1 |
| E11-05 privacy audit legal outcome | Waived by founder risk acceptance, ADR-030 |
| Verification-rate collapse alert | Runs in the deployed maintenance worker; drilled by its database test |
| IP-prefix purge and retention | `purge_job_run`: `ip_prefix_retention`, `rate_limit_retention`, `verification_token_retention`, `leaderboard_snapshot_purge` and `partner_application_purge` all `succeeded` at 08:30 UTC on 2026-12-12 |
| Plan and QA gates reconciled | Section 11 |

## 11. Prerequisites, plan and gates

- **P1** satisfied 2026-09-27, rechecked in section 2 for the new Brevo
  account. **P2** waived (ADR-029). **P3b** supplied 2026-09-30. **P4**
  supplied 2026-09-25. **P5** open by founder decision 1 of 2026-12-12.
- **ADRs:** 31 Accepted, 3 Superseded, 0 Proposed.
- **QA blockers:** none open. E12-06's three findings were fixed and re-run;
  its capacity shortfall was accepted for go-live by the founder on
  2026-12-11, and E13-01 fixes it.
- **Plan:** every ticket is done except E12-07 (this ticket), E8-08 (removed by the founder), E13-01 (runs after E12-07,
  founder-authorised 2026-12-11) and E11.8-07 (deferred until after E12-07,
  founder decision 2026-11-25).
- **Redesign sign-off:** recorded 2026-12-09 in
  [the E11.9-18 audit](../design/redesign-2026-11/e11-9-18-audit.md).
