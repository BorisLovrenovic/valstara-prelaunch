# Feature Specs

Seventeen pre-launch features, one spec each. `price-index.md` was added with Epic E11.6 and `partner-programme.md` with Epic E11.7 (both founder-authorised 2026-11-17), and `trust-ledger.md` with Epic E11.8 (founder-authorised 2026-11-24); their flags join the registry below when their tickets register them (`partners.enabled` since E11.7-05, `partners.digest` since E11.7-13, `partners.announcements` since E11.7-16, `trust_ledger.page` since E11.8-01; `email.weekly_note`, registered by E11.8-03, and `email.referred_welcome_line`, registered by E11.8-04, belong to `email-campaign.md`). Every spec uses the same headings so tickets can reference stable anchors: **Summary · Feature flag · User flows · Edge cases and error states · Acceptance criteria · Telemetry.** `price-index-source-findings.md` is not a spec: it is E11.6-01's record of the price-index source site, which the later E11.6 tickets read.

Scope is the 8–12 week campaign on `valstara.com`. Anything that belongs to the store belongs to the storefront repository.

## Flag registry

Flags exist for one reason: **so a mechanic can be switched off during an incident without a deploy.** Every flag is registered in code with a fail-safe default; an unregistered key is an error, never a silent `false` (ADR-023).

| Flag | Default | Spec | Why it can be switched |
|---|---|---|---|
| `signup.enabled` | on | `signup.md` | The kill switch. Off yields an honest paused message, never a broken form |
| `referral.enabled` | on | `referral.md` | Off stops new attribution; existing edges are untouched |
| `leaderboard.public` | on | `leaderboard.md` | **Off during a credibility incident.** The weekly-email top-10 is the fallback surface |
| `giveaway.open` | **off** | `giveaway.md` | **Stays off until the global rules page is published (ADR-026) and Resend's tier is upgraded** (Brevo's tier no longer gates it, founder 2026-12-12) |
| `survey.enabled` | on | `survey.md` | Off skips the two questions on the verification success page |
| `member.dashboard` | on | `member-status.md` | Off falls back to the status summary in email only — this is cut-list item 3 |
| `email.broadcast` | **off** | `email-campaign.md` | **Off until domain authentication is verified end to end.** Transactional mail is unaffected |
| `prices.pages` | on | `price-index.md` | **The lever for a wrong price that has gone live** (E11.6-10). Off answers every price route (the service × market pages, since E11.6-12 `/prices` and the hubs, and since E11.6-13 `/price-index` and the monthly reports) with `503`, `Retry-After` and `noindex`, without a deploy. **The one named exception to ADR-023's lookup-failure default:** when the flag store cannot be read, this flag reads as off, so the pause survives a database outage (founder decision 2026-11-29, D-092 Q1 B) |
| `prices.valstara_comparison` | **off** | `price-index.md` | **A Valstara price shown is a public price commitment** (E11.6-11). Off, no Valstara price renders on any page, whatever `config/valstara-prices.json` holds. The waitlist call to action stays available. D-041 requires a designed and built narrow-screen layout before the founder enables this flag |
| `partners.enabled` | on | `partner-programme.md` | **The partner programme's incident lever** (E11.7-05). Off, `/partners/apply` says plainly that applications are paused and accepts no application or confirmation; `/r/{CODE}` redirects to `/`. Contract and reactivation commands still record their transitions, and the activation effects catch up automatically after reopening (E11.7-07). The partner dashboard is added by E11.7-09 |
| `partners.digest` | **off** | `partner-programme.md` | **The partner digest** (E11.7-13). Off, no digest is queued, and a digest already queued is not sent. It stays off until the founder turns it on; it also needs `partners.enabled` and `email.broadcast` on |
| `partners.announcements` | **off** | `partner-programme.md` | **Partner announcements** (E11.7-16). Off, the `partners announce` command refuses, nothing is queued, and an announcement already queued is not sent. It stays off until the founder turns it on; it also needs `partners.enabled` and `email.broadcast` on |
| `trust_ledger.page` | **off** | `trust-ledger.md` | **The Trust Ledger page** (E11.8-01). Off, `/trust-ledger` answers `404` and `/sitemaps/trust-ledger.xml` lists nothing. The founder turns it on once the first entry is merged, and it then stays on; switching it off is for an incident only, such as a wrong figure in a published entry. The links to the page follow the committed entries, not the flag, so in that incident they stay and lead to `404` until a deploy removes them |
| `email.weekly_note` | **off** | `email-campaign.md` | **The founder note in the weekly update** (E11.8-03). Off, no weekly run records a note and the weekly update is exactly as it was before; dispatch reads it for every message, so while it is off messages carry no note, and switched back on within the same run, later messages carry the run's recorded note again. It stays off until the founder turns it on; the update itself also needs `email.broadcast` on |
| `email.referred_welcome_line` | **off** | `email-campaign.md` | **The referral reminder in the welcome email** (E11.8-04). Off, the welcome email is exactly as it was before. On, a member whose confirmed referral came from another member, not a partner, gets one line before their own referral link, naming no one. Rendering reads it for every message, so it takes effect without a deploy, also for welcome emails already queued. It stays off until the founder turns it on |
| `waitlist.age_13` | **off** | `signup.md` | E11.8-06 opens the waitlist at 13+, with 16+ marketing and a separate 18+ giveaway box. Off restores the 18+ signup form. Recorded admission policy and published rules still govern eligibility. The enable command requires the reviewed-wording setting owned by E11.8-07 |
| `landing.offers` | on | `price-index.md` | **The lever for a wrong price or discount on the landing page** (founder, 2026-12-03). Off, the hero shows its nine products with no price, no percentage and no discount range. **When the flag store cannot be read it reads as off**, like `prices.pages`, so a wrong offer stays hidden during a database outage. On by default, so the landing page keeps its shared cache |
| `site.languages` | **off** | `seo.md` | The language-layer switch (E11.10-04). Defaults off when the flag store cannot be read. Published languages are listed in `config/languages.json`, which starts empty |

**Ten flags default off.** The founder retired the pre-launch `trustpilot.widget` flag on 2026-10-10; it is no longer a registered feature.

**`giveaway.open` and `email.broadcast` are hard gates:** each depends on something **outside the code** — published rules pages for one, verified DNS authentication and an upgraded ESP tier for the other. ADR-029 removed the representative prerequisite. Neither may be turned on until its remaining prerequisite is complete, and E8-09 enforces the ESP one in code. **`prices.valstara_comparison` is a founder decision, not a technical gate:** turning it on publishes every Valstara price in `config/valstara-prices.json` as a price commitment, so only the founder turns it on.

## Not flagged, deliberately

**The absence of cookies has no flag**, because a flag implies it can be turned on. Cookieless operation is structural: there is no consent banner precisely because there is nothing to consent to (ADR-007).

**Double opt-in has no flag.** Turning it off would mean broadcasting to unverified addresses, which is the fastest way to destroy the sending reputation the entire campaign depends on (ADR-011).

## Cross-cutting acceptance criteria

These apply to **every** feature and are not restated per spec:

- **No non-essential cookie, and no browser-storage value used to identify a visitor.** The theme preference is the single permitted storage write, and it is functional.
- **No third-party script loads on any page** except Cloudflare Turnstile on protected forms (ADR-006, founder-authorised 2026-09-08). Turnstile's Article 5(3) basis is the verified absence of device storage/access. The site runs no device-fingerprinting API; Cloudflare processes IP/TLS/UA server-side as security processor.
- **No unverified subscriber is counted, ranked, rewarded, or broadcast to.**
- **Referral attribution is server-side and signed** — never read from a cookie or from client JavaScript.
- **Fraud signals flag; humans decide.** No code path sets `disqualified` without a recorded human action.
- **No email address, referral code, IP address or country appears in an analytics event.**
- **No forbidden copy string ships** (`docs/brand/copy-rules.md`) — CI-scanned.
- **No countdown timer, no fake scarcity, no inflated position, no exit-intent popup.** These are the patterns every hosted alternative sells as features, and shipping one puts this brand in the bracket it is trying to escape.
- **Every state that waits on a person has a defined expiry and a defined fallback.**
- **Every sweep, export and bulk operation caps its batch size.**
- Light-first with a dark toggle · every component references tokens, never literals · body text clears WCAG AA · `prefers-reduced-motion` respected.

## Cut list, in order

From `prelaunch-stack-decisions.md`. **A cut requires founder authorisation and is recorded in the plan before it is implemented.** Cutting is a legitimate response to schedule pressure; cutting silently is not.

1. Internationalisation — **already cut** (ADR-014)
2. Admin UI → SQL plus a CSV export script
3. Member dashboard page → the signed status link in email
4. Public leaderboard → a top-10 block in the weekly email *(also removes the credibility exposure entirely)*
5. Survey as a separate step → two questions on the verification success page *(this is already the default design)*
6. Advanced fraud checks → keep normalisation, blocklist and self-referral; drop velocity anomaly detection
7. Milestone ladder beyond tier 1 → add the five-referral tier mid-campaign

**Never cut:** the signup form · double opt-in deliverability · referral attribution · trust pages · legal and giveaway rules pages · funnel analytics. **If one of these is unfinished, delay the campaign rather than launch without it.**

## Deliberately never built

Permanent decisions, not postponements: a consent banner · device fingerprinting · GA4 or Meta pixels · passwords or sessions · an i18n framework · SMS · a hosted waitlist or referral SaaS · a public API · any write into Medusa's database · position inflation of any kind.
