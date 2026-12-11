# ADR-006: Cloudflare Turnstile for bot defence

- Status: Accepted
- Date: 2026-08-25
- Deciders: founder

## Context
A public write endpoint on the root domain of a brand about to launch, with a prize behind it. Bot signups corrupt every metric, burn email quota and make the handoff worthless.

## Decision
**Cloudflare Turnstile**, verified **server-side first on every public, unauthenticated write route**. A write authenticated by a single-use signed token consumes that token first, in place of Turnstile. Rate limiting applies to both kinds. This matches `docs/api/README.md` rule 2 (founder-authorised amendment 2026-09-28). `/api/unsubscribe` carries no `turnstile_token`; RFC 8058 one-click POSTs work without JavaScript. Turnstile is free, unmetered and already in the zone. The activated widget reads and writes `cf.turnstile.u` in Cloudflare-origin local storage. Its stated Article 5(3) no-banner basis is the strictly-necessary exemption for security of the form the visitor submits (founder-authorised 2026-10-10; legal review waived by founder risk acceptance in ADR-030 on 2026-10-18). The site runs no device-fingerprinting API; Cloudflare still processes IP, TLS and user-agent signals server-side as a security processor.

Astro's built-in origin check rejects form POSTs without an `Origin` header before a route runs. RFC 8058 mail clients need that headerless POST, so E6-06 moves the equivalent check into application middleware for every other write route and exempts only `/api/unsubscribe`. The signed, single-use token authenticates that endpoint; an integration test covers the exception and the retained cross-origin rejection elsewhere.

Behaviour on failure is specified, because the two failure modes are different:

- **Invalid or replayed token → reject.** Fail closed.
- **Provider unreachable or timing out → accept, apply strict rate limits, and flag the row.** Rejecting real people because Cloudflare is slow is worse than admitting a few extra rows into a queue that double opt-in will filter anyway.
- **`missing-input-secret` or `invalid-input-secret` → unavailable with a sanitized `secret_configuration` reason.** The visitor still enters the strict-limit and `challenge_timeout` review path. The verifier sends a deduplicated P1 through the authenticated alert webhook; a persistent configuration fault cannot self-heal. Timeout, network and internal errors remain P2. No provider body or secret appears in the alert.

## Alternatives rejected
- **reCAPTCHA** — sets cookies and sends data to Google. Costs the banner-free property outright.
- **hCaptcha** — workable, but a second vendor and a second consent analysis for a capability already in the zone.
- **A honeypot field alone** — stops naive scripts and nothing else.
- **Nothing** — the prize makes this endpoint worth attacking.

## Consequences
Bot defence at no cost and no consent exposure. **Double opt-in remains the real filter** — a bot row that never verifies is never counted, never exported, and expires (ADR-011). Turnstile reduces the noise reaching that filter; it is not the filter.

The provider-timeout "accept, strict-limit and flag" path records the flag as a `fraud_flag` of kind `challenge_timeout` (E3-03, founder-authorised 2026-09-07, migration `0005`). It is the one flag kind raised outside the fraud module; the fraud review queue treats it like any other.

**The client widget and the no-third-party-request property (Option A, founder-authorised 2026-09-08).** Turnstile is verified server-side, but its widget must also mount client-side, which loads `challenges.cloudflare.com/turnstile/v0/api.js` — an off-origin request from a rendered page. This is the sole sanctioned off-origin rendered-page request after the founder removed the pre-launch Trustpilot widget on 2026-10-10. Its precise Article 5(3) basis, `cf.turnstile.u` storage access and Cloudflare's separate server-side processor activity are recorded in `docs/legal/compliance.md#cloudflare-turnstile-processor-disclosure`. It is allowlisted in the third-party-request CI gate (`scripts/ci/privacy-allowlist.json`) only for protected forms and carries **no flag**, because bot defence on public write routes is always on. The external API loader is present in rendered markup; the signup island defers only the invisible widget's `turnstile.render()` call until first interaction. The initial page has no widget frame or widget-driven layout shift, but it is not network-inert. The public site key is `TURNSTILE_SITE_KEY` (a temporary placeholder until the founder provisions the real key; E12-05 swaps it in with the production secret).

**Fallback if the strictly-necessary basis is later rejected or the two-entry probe fails:** replace Turnstile with a self-hosted ALTCHA challenge under a separate founder-authorised plan change. ALTCHA is recorded as the fallback, not implemented or loaded in this campaign build. If either condition occurs, launch remains blocked until a replacement is built and re-audited; the existing server-side verification and rate-limit contract is not relaxed.

**E9-05 application:** `/dsr` loads the existing Turnstile script only for the unauthenticated email-request form. Its emailed-link confirmation has no third-party script: purpose-bound single-use token consumption authenticates the POST in place of Turnstile. Both paths are rate-limited by hashed IP prefix; no address enters the request limiter. GET never consumes. Since E11.5-11t both forms post to `/dsr` itself, which runs the same server-side verification, token consumption and limits as `/api/dsr/*` (one shared service), so the rule holds on both entry points.

**E11.7-05 application:** `/partners/apply` loads the existing Turnstile script only while it renders the application form, and the third-party allowlist names that page. The application POST verifies Turnstile first, then reads `partners.enabled`, then rate-limits by hashed IP prefix, the strict limit and a `challenge_timeout` flag applying when the provider cannot confirm. The emailed confirmation link has no widget: its single-use `partner_application` token is consumed first, in place of Turnstile, and the attempt is then rate-limited by hashed IP prefix. GET never consumes.

**E11.7-10 dashboard settings (D-067).** The native dashboard settings POST authenticates with the dashboard's single-use settings token in place of Turnstile. The token signs the current display-name disclosure version and a nonce-bound digest of the name settings, along with its owner, parent link and nonce. An open form is stale when its name settings differ from the current ones. Earlier disclosure versions and stale forms return the expired-form response. The valid token claim and the version saved with the name commit in the same transaction. The existing rate limit and origin guard continue to apply.

**E11.5-06 signup presentation:** the mobile bar submits the hero form through the same widget and server verification path. Resend from the signup success panel resets that widget and obtains a fresh token for `/api/resend-verification`; it never reuses the consumed signup token.

**Gate 8 native forms.** `/partners/apply`, `/dsr` and `/giveaway/award` keep `no-referrer`. The form origin guard accepts a literal null origin on these POST navigation requests only with a parseable Host and browser Fetch Metadata for a same-origin document navigation. Each route still authenticates through its existing challenge or purpose-token path and applies its rate limits.


**D-089 (Gate 8).** Partner applications and dashboard recovery verify Turnstile before the flag, rate limits or preflight. After preflight, the response depends on durable intake rather than membership or link creation. Workers perform membership-dependent work separately. The address-based limits, purpose-bound confirmations and existing fail modes still apply.

**E12-05 production keys (2026-12-11).** Production verifies with the live widget's keys: a Managed widget scoped to `valstara.com`, with pre-clearance off, so it sets no `cf_clearance` cookie. Through Cloudflare, a forged token and a missing token are both refused as `challenge_failed`, which the always-pass test secret would have accepted. Two signups by the founder in an ordinary browser on the live site passed server-side verification and were confirmed by email; both rows were then erased through the operator path. An automated browser was given no token, or one Cloudflare refused (`docs/testing/e12-05-cloudflare.md`).

**E12-05 the challenge path (founder decision 2026-12-11).** When Cloudflare is unsure about a visitor, the Managed widget runs an interactive challenge inside its own frames, on protected-form pages only. It loads from a `*.challenges.cloudflare.com` subdomain, writes and removes a random test key in its own storage, and reads cookies without setting any. The founder treats this as part of this sanction: the same processor, for the same purpose, on the same forms. The live privacy check (`infra/cloudflare/assert-live-privacy.mjs`) therefore accepts Turnstile's hosts and storage activity in Cloudflare's frames on those pages, and fails when a visit leaves any cookie, or leaves anything stored beyond `cf.turnstile.u` and the theme preference. An automated browser often gets no token or a token Cloudflare refuses, which is the bot defence working; a human signup proves the real path.
