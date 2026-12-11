# Module Boundaries and Repository Layout

Status: authoritative. One detail file per module lives in `docs/modules/`. **Changing a module boundary is an ADR-level event** — update the module doc, its consumers and the relevant ADR in the same ticket.

This is an Astro application, not a framework-heavy service, so the boundary model is deliberately small: **pages and islands render, API routes validate, server modules decide, one data layer talks to PostgreSQL.** The rules below are the ones that actually protect this campaign.

---

## Rules

Enforced in CI where possible; binding via `AGENTS.md` where not.

1. **An API route validates input, calls one server module, and shapes the response.** No SQL, no branching business rules, no email dispatch in a route. A route containing campaign logic is a review blocker.

2. **Only `server/db` issues SQL.** Server modules call the data layer; they never open their own connections or embed queries. This is what makes batch caps and retention sweeps auditable in one place.

3. **A server module never imports another module's internals** — only its exported interface. Cross-module orchestration happens in the calling route or in a job, never by reaching inside.

4. **Vendor SDKs live only inside their provider module.** Resend appears only in `server/email/providers/resend.ts`, Brevo only in `server/email/providers/brevo.ts`. **No other file imports an email vendor SDK.** Lint-enforced; never disabled. → ADR-009

5. **No component contains a literal colour, font, radius, spacing or duration value.** Every one references a token from `src/styles/tokens.css`. That file has no framework coupling and transfers to the storefront verbatim. → ADR-015

6. **No customer-visible string is inline.** All copy lives in the copy layer (`src/content/` for prose, `src/copy/` for interface strings), scanned in CI against the never-use list. → `docs/brand/copy-rules.md`

7. **Three islands, and no more.** `SignupForm`, `ThemeToggle`, `Leaderboard`. Other pages ship zero first-party client JavaScript; the sole approved external loader, Turnstile, is documented in ADR-006. A fourth island requires an ADR. → ADR-001

8. **No client code sets a cookie, writes to `localStorage`/`sessionStorage` for identification, or loads a third-party script.** The theme toggle's preference is the single permitted storage write and is functional, not identifying — documented in the cookie/storage inventory. → ADR-007, ADR-008

9. **Every write route verifies Turnstile server-side before doing anything else**, and is rate-limited per IP prefix and per normalised email. → ADR-006

10. **The audit log is append-only, enforced by database permissions.** No application path issues `UPDATE` or `DELETE` against it.

11. **Migrations are forward-only, checked-in SQL files with a recorded ledger.** Never edited after they have run anywhere. Additive first, so a rollback to the previous image still runs.

---

## Repository layout

**This is the target-state layout — the tree as it stands after all 88 tickets, not after any one of them.** A directory is created by the first ticket that needs it; a file arrives with the ticket that owns it. **No ticket is required to create a path it does not own**, and a path missing because its ticket has not run yet is correct, not a defect. Judge conformance by what a ticket added, never by what the finished tree contains.

```
valstara-prelaunch/
  AGENTS.md                        binding rules for coding agents
  README.md
  docs/                            this doc set
  src/
    pages/
      index.astro                  the landing page
      legit.astro  guarantee.astro  about.astro
      terms.astro  privacy.astro
      privacy/storage.astro         standalone cookie and storage inventory
      waitlist.astro  leaderboard.astro  me.astro
      verify.astro                 consumes a verification token
      unsubscribe.astro
      giveaway/rules/index.astro            the global rules page (ADR-026)
      giveaway/rules/[rulesVersion].astro   immutable revisions
      api/
        signup.ts  resend-verification.ts  survey.ts
        leaderboard.ts  unsubscribe.ts  me/marketing.ts
        dsr/export.ts  dsr/delete.ts
        admin/*.ts
    islands/
      SignupForm.*  ThemeToggle.*  Leaderboard.*
    components/                    zero-JS Astro components
    layouts/
    server/
      db/                          the ONLY place SQL lives; migrations + ledger
      subscriber/  verification/  referral/  fraud/  giveaway/
      email/                       service + providers/{resend,brevo}
      flags/  audit/  analytics/  turnstile/  ratelimit/  admin-auth/  content/
      admin/cli.ts                 the founder command line: an HTTP client of /api/admin/* that never opens the database (E11.7-02)
      trust-ledger/                the Trust Ledger: entry schema, bundled entries, page view, waitlist figures, and cli.ts, the draft command, the one founder command that writes a file (E11.8-01)
      source-report/               the per-platform signup report: the UTM convention's rules and the committed list, the report service and its admin route handler (E11.8-02)
      config.ts                    validated env; fails fast at boot
    copy/                          interface strings
    content/                       trust + legal prose as Markdown (ADR-017); the Trust Ledger's monthly entries as data files in trust-ledger/ (E11.8-01)
    styles/
      tokens.css                   ★ the portable token file — no framework coupling
      motion.css                   the motion utilities, page transitions and smooth scrolling (E11.5-11i); waitlist presentation, not ported verbatim
  packages/
    price-index/                   the price-index tool: a separate offline process the founder runs by hand (ADR-033)
  config/                          the price index's markets, catalogue and Valstara prices, validated by `price-index validate`; the partner code blocklist (E11.7-01), validated when `partner-code.ts` loads, so a malformed list fails startup once a route imports it (E11.7-05)
  infra/
    compose/                       docker-compose, local + production, hard memory limits
    deploy/                        deploy.sh, rollback.sh, migration audit
    ENV.md                         every variable, its purpose, and which resources are live
  scripts/
    export-handoff.ts              the launch-day export (E11-06)
    import-rehearsal.ts            idempotent import against a scratch database
    export-attribution.ts          the partner attribution export, `npm run export:attribution` (E11.7-14)
    seed-partner-programme.ts      local sample data for the partner programme, `npm run seed:partners`, local hosts only (E11.7-15)
  .github/workflows/
```

**CI routing:** `src/**`, `infra/**`, `scripts/**` → full pipeline · `docs/**` → nothing builds.

---

## Module map

### Domain modules — own data

| Module | Owns | Key rule | Detail |
|---|---|---|---|
| **subscriber** | The waitlist row: raw and normalised email, status, source, UTM, wave, provenance, marketing-consent state | **Normalisation happens before any uniqueness check.** The normalised address is the unique key; the raw address is what gets displayed and mailed | `docs/modules/subscriber.md` |
| **verification** | Single-use verification tokens, hashed at rest, with an expiry and a consumption record | A token is consumed exactly once; a replay is a no-op, never an error the visitor sees | `docs/modules/verification.md` |
| **referral** | Referral codes, the referral **edge** table, tier and milestone state, reward state | `confirmed_referrals` is **derived from edges and recomputable**, never blindly incremented | `docs/modules/referral.md` |
| **giveaway** | Entry eligibility (no location), the entry ledger, the draw record, the award-time checks; maps an award page outcome and state to its message and icon (`server/giveaway/award-presentation.ts`, E11.5-10) | Every entry stamps the global rules version and hash; location is collected only from provisional winners (ADR-026) | `docs/modules/giveaway.md` |
| **partner** (`server/partner/`, E11.7-05) | The partner application: its fields, the `partner` row, its confirmation link and emails, its retention purge, and the `/partners/apply` page outcome. Since E11.7-06, the founder's review, contract and lifecycle commands (`review.ts`, `review-http.ts`), and the review-only CSV (`export.ts`). Since E11.7-11, the asset kit (`qr.ts`, `kit.ts`, `kit-presentation.ts`) and the partner welcome job (`welcome.ts`). Since E11.7-14, the attribution export for the main platform (`attribution-export.ts`, its reads in `server/db/attribution-export.ts`, run by `scripts/export-attribution.ts`). Since E11.7-15, the local seed (`scripts/seed-partner-programme.ts`) drives these services, with one read of its own in `server/db/partner-seed.ts` that nothing in the application imports | A submission finds or creates a `pending` subscriber with signup's own domain screen and fraud signals; **only a confirmed application reaches `applied`**, and confirming verifies a pending member through the verification module's completion | `docs/features/partner-programme.md` |
| **fraud** | Blocklist, MX results, velocity and self-referral signals, flags and their review state | Signals **flag, never auto-ban.** Every disqualification is a human decision and is audited | `docs/modules/fraud.md` |

### Cross-cutting services — no domain data of their own

| Module | Responsibility | Note |
|---|---|---|
| **email** | Send with idempotency on a business key, suppression, retry with backoff, bounce/complaint ingestion | Fire-and-forget from the caller's perspective; **a send failure never rolls back a signup** |
| **flags** | Campaign flags with code-registered fail-safe defaults | A lookup failure returns the code default — fail-safe, never fail-open |
| **audit** | Append-only event log | Append-only by database permission, not convention |
| **analytics** | Server-side funnel events to Umami; the event schema | **Never carries an email address, a referral code or an IP** |
| **turnstile** | Server-side token verification | The only consumer of the Turnstile secret |
| **ratelimit** | Per-IP-prefix and per-identity windows; the signup waiting room (E12-06) | The windows are backed by the database, with batch-capped cleanup. The waiting room (`admission.ts`) is in-process and per app process: eight signups work at once, the rest wait in arrival order up to 15 s, then are turned away; it reads and writes nothing |
| **verification-rate** | Rolling verification-rate calculation, provider breakdown and collapse alert | Runs hourly; reports P1 only after the configured cohort is large enough |
| **admin-auth** | Single-operator bearer credential, TOTP verification, actor propagation and admin-route registry | Stateless and fail-closed over every `/api/admin/*` route; no user, password, session or permission system |
| **trust-ledger** (`server/trust-ledger/`, E11.8-01) | The Trust Ledger: the entry schema and the entries bundled at build, the page's view and flag rule, and the founder's waitlist figures, one aggregate read of `subscriber` and `referral_edge` through `server/db/trust-ledger.ts` | Owns no table. Counts only, and every read of the figures is audited; a published entry never changes (CI) |
| **source-report** (`server/source-report/`, E11.8-02) | The founder's per-platform signup report: the UTM convention (`config/utm-convention.json`) and its validation, and one aggregate read of `subscriber`, `referral_edge` and `survey_response` through `server/db/source-report.ts`, classified in the query | Owns no table. Labels and counts only: a value off the convention is `other`, never printed. Every run is audited; the result is capped at 2,000 rows |
| **content** | Loads Markdown collections, validates frontmatter; derives a page's contents list from the heading anchors already in its rendered content (`server/content/contents.ts`, E11.5-09) | Trust and legal prose only. No interface strings |

### Provider modules — the vendor SDK boundary

| Module | Wraps | Declares |
|---|---|---|
| **email/providers/resend** | Resend | Transactional · `send.valstara.com` · per-message idempotency |
| **email/providers/brevo** | Brevo | Broadcast · `mail.valstara.com` · list sync · priced per send |

Both implement the same interface and **declare their capabilities** rather than having them assumed: `supports_broadcast`, `supports_contact_sync`, `sending_domain`, `daily_free_cap`, `webhook_events`. The acceptance test for the abstraction is the same one the storefront uses: **swapping a provider touches its own module and a config entry, and nothing else.**

### Separate tools — outside the site

| Module | Responsibility | Note |
|---|---|---|
| **price-index** (`packages/price-index/`) | Collects official list prices once a month on the founder's command, and writes the committed JSON the price pages build from | **`src/` may import only its `src/publish` and `src/schema`, and it imports nothing from `src/`.** Nothing that builds, starts or deploys the site starts, imports or copies it, which the isolation scan enforces → ADR-033, `docs/modules/price-index.md` |

---

## Page languages

`src/server/languages` resolves publication and route language, loads copy and content and links each language to the existing page modules. `src/copy/languages/<code>.ts` exports a module map with the same keys and template signatures as the English files. `src/content/languages/<code>/` mirrors the visitor-facing content tree. The build checks the copy shape and content sections for each language in `config/languages.json`.

The request layer keeps language in request-local state. Native forms send the language along with their existing fields. E11.10-04 carries that value to the signup boundary for the response. E11.10-05 uses the same copy shapes and publication list for email. Dispatch uses English while storage awaits approval of the privacy notice row (D-152). The signed rules catalogue and the attribution paths are the English sources.

## Dependency direction

```
pages / islands → API routes → server modules → server/db → PostgreSQL
                                     ↓
                          email providers → vendor SDKs
```

**Routes depend on modules; modules never depend on routes.** Provider modules are reached only through the email service. Cross-cutting services are called by routes and jobs, never imported into a domain module's internals — with one exception, stated so it is not a surprise: **every domain module may call `audit`**, because an unauditable state change is worse than a coupling.

---

## Scheduled work

Jobs only ever **materialise, remind, expire and repair.** Nothing a customer is owed depends on a job having run.

| Job | Cadence | Batch cap | Fallback if it stops |
|---|---|---|---|
| Verification reminder ladder | hourly, in the maintenance process | yes | Reminders are late; the row still verifies from the original mail |
| Verification-rate check | hourly, in the maintenance process | n/a | The funnel can fail silently — this job is the guard against that |
| Unverified expiry sweep | daily, in the maintenance process | yes | Rows linger; no counter is affected, since nothing counts unverified rows |
| Rate-limit bucket retention | daily, in the maintenance process | yes | Buckets exceed seven days; failure takes the compliance P1 path |
| Leaderboard snapshot refresh | 5 min, in maintenance | Top 10 | The last persisted snapshot keeps serving on the site and in the weekly email, with its timestamp shown |
| Partner leaderboard snapshot refresh | hourly, in the maintenance scheduler | 100 per batch | Keep the last complete snapshot and apply current eligibility and privacy settings on each authenticated render. P2 on refresh failure |
| Leaderboard snapshot retention | daily | 100 rows per delete | Old anonymised snapshots linger; P2 alerts on sweep failure |
| Weekly campaign queue | hourly | 100 recipients per batch | A missed 24-hour window is recorded and raises P2; no late send |
| Referral counter repair | daily | yes | Counters drift from edges; the edges remain correct and authoritative |
| Giveaway entry reconciliation | hourly and when `giveaway.open` turns on | 1,000 per transaction | Missing entries remain recoverable from verification and confirmed-edge timestamps; a failed run raises P2 and retries |
| IP-prefix retention purge | daily | yes | **Retention breach — this is a compliance alert, not a hygiene one** |
| Partner welcome (E11.7-11) | every maintenance cycle, after partner activation | 100 partners a cycle | The welcome is late; the partner can request a dashboard link by email. Each send is one transaction, so nothing half-done remains. P3 on failure |
| Partner application purge (E11.7-05) | daily | 500 rows a run | Rejected and unconfirmed applications keep their personal fields past 90 days; a failed run takes the compliance P1 path and retries next day |
| Bounce/complaint reconciliation | hourly | yes | Suppression lags; a suppressed address could receive one more send |
| Maintenance heartbeat (G7-1-I2) | after each scheduler cycle and each email dispatch pass; the app's watchdog reads it every 30 s | n/a (one row per loop) | A stale loop raises one deduplicated P1; the work itself waits on durable rows and catches up |

---

## Replaceability

| Vendor | Swap path | Recorded in |
|---|---|---|
| Resend | New provider module + config. Nothing else changes | ADR-009 |
| Brevo | Same, plus a list re-sync | ADR-009 |
| Cloudflare Turnstile | New module behind the same `verify(token, ip)` interface | ADR-006 |
| Umami | Analytics module is the seam; events are schema-defined, not vendor-shaped | ADR-007 |
| Hosting (VPS → Cloudflare Pages) | **Astro adapter swap.** The API routes and data layer are the constraint — Pages means moving PostgreSQL access to a Worker-compatible driver, which is a real cost and is why the VPS is the default | ADR-003 |

### Data-subject rights (E9-05)

`src/server/dsr` owns signed rights-request orchestration, subject export, provider-confirmed erasure and restore/manual commands. `createDsrService` (`http.ts`) yields a typed outcome that both the `/api/dsr/*` routes (`dsrResponse`) and the `/dsr` page's own POST (`page-presentation.ts`) present (E11.5-11t). SQL and schema live in `src/server/db/dsr*`. Erasure coordinates the entry and award locks, referral anonymisation, email/suppression deletion and append-only audit/ledger evidence. Maintenance resumes pending erasures without copying the original email. The award module retains ownership of provisional replacement.
