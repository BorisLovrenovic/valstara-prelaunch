# Feature: Double opt-in

## Summary
A signup is not a subscriber until the address is confirmed. Nothing is counted, ranked, rewarded or broadcast to before that. **This is the boundary the entire campaign's honesty and deliverability rest on**, which is why it has no flag (ADR-011).

## Feature flag
None. It cannot be switched off.

## User flows
1. **Queue** — the verification mail is queued on the same request that creates the subscriber, idempotent on `verify:{subscriber_id}:{token_id}`.
2. **Token** — single use, **hashed at rest**; the plaintext exists only in the emailed URL. Default expiry 7 days.
3. **Confirm** — `GET /verify?token=…` renders an inert confirmation page; scanners and prefetchers cannot mutate state. One click confirms (founder decision 2026-12-13): when a person opens the link, the page's inline script submits its own confirm form once, after the page has loaded and while it is visible (`document.visibilityState`). A scanner that fetches the page runs no script, and a prefetched page that is never shown never submits. Until the verified page arrives, the person sees a turning ring and "Confirming your email address…", where the verified tick and heading then stand, and no button (founder decision 2026-12-24). Without JavaScript the page shows the confirm card and its button. The token-authenticated `POST /verify` consumes the token, sets `verified`, confirms referral edges, settles cheap rewards, holds high-value rewards and assigns access windows in one transaction.
4. **Success page** — the email updates question, in a window over the page, for a member who has not answered it (below), the referral link, the two survey questions, and the signed status link. This is the highest-attention moment in the funnel and is treated as such.
5. **Welcome mail** — referral link and status link, so the page is not the only place they exist.

## Edge cases and error states
Token replayed → **renders the same success page.** An already-verified person clicking twice is not a failure. Token expired or tampered → identical generic failure copy and the same request-new-link control through the enumeration-safe, rate-limited resend route; never a stack trace or another subscriber's data. Resend requested for an unknown address → **the same response as for a known one**; an enumeration oracle on a waitlist list is a real leak. Never verified → reminders at +1h, +24h and +72h, then the row **expires** at the configured horizon and is excluded from every count and export. Resend outage → the row is already committed; the send retries with backoff. The visitor sees the same "Check your inbox" panel as on any accepted signup, whose step is conditional ("If an email from Valstara arrives…"), so it never claims the mail has been sent or has arrived.

## Acceptance criteria
- [ ] **No unverified row is counted, ranked, rewarded, exported or broadcast to** — asserted by a query-level test over every consuming surface
- [ ] The token plaintext is **never persisted** — only its SHA-256
- [ ] A **replayed token returns success**, not an error
- [ ] Exactly **one** verification email per token, enforced by the `business_key` unique constraint
- [ ] The reminder ladder fires at the documented offsets and **stops on verification** — asserted with an injected clock
- [ ] Unverified rows expire at the horizon and disappear from every count
- [ ] Resend-verification returns an **identical response for known and unknown addresses**
- [ ] **Verification rate is monitored hourly against a rolling baseline, and a collapse alerts P1**

## Telemetry
Verification rate by cohort and source, time-to-verify distribution, reminder attribution, expiry count, resend requests, per-mailbox-provider verification rate from the weekly seed tests.

## E11.5-07 verification page
The inert GET presents one confirmation card, which a visible page submits for
the person at once (see step 3). Token-authenticated POST still
commits verification once, and a replay renders the same success state. The
success page shows wave 1 in words (see below), the shared referral status and
configured tier ladder when referrals are enabled, the v2 survey when enabled,
and the bearer status link. Invalid and
expired tokens retain one generic message and the Turnstile-protected
request-new-link form. The page remains private and no-store.
With referrals disabled, the success message confirms the place without asking
the visitor to share a link that is not shown.

## E11.5-11q final design
The page follows the final-design canvas (`docs/brand/page-design.md`,
"Verification and the success page"). Two behaviours change by founder decision
(2026-11-10):

- **The request for a new link is answered in the card.** With JavaScript, the
  page script submits the invalid card's form with `fetch` to the unchanged
  `POST /api/resend-verification`, with the same fields, and shows the
  route's own message in the card: the acknowledgement, which is identical for
  known and unknown addresses, or its error. A failed request shows the
  route's unavailable message. The Turnstile widget is reset after each
  answer, because a token is single-use. The submit button is server-rendered
  disabled and enabled by the script, so without JavaScript, when the security
  check cannot run, it stays disabled beside the existing no-JavaScript notice.
  Before this, the form posted natively and the browser showed the route's JSON.
  The form keeps its `action` and `method`, and no route, island or request host
  is added.
- **Copy link confirms in place.** Its label cross-fades to "Link copied." and
  returns after `--copy-confirm-hold` (2s). The live region still announces
  the result. A failed copy selects the link and shows "Select and copy the
  link instead."

## E11.9-12 redesign
The page follows the redesign (`docs/brand/page-design.md`, "Verification and
the success page (E11.9-12)"). Two behaviours change by founder decision
(D-109, 2026-12-01):

- **Wave 1 in words, not an access-wave badge.** The success page states
  `earlyAccess(status).line` from the ladder presentation, the line `/me`
  shows: in wave 1 and why, or how many more confirmed referrals qualify the
  member. It names no wave other than 1. The four-bar "Access wave N" badge is
  removed.
- **With referrals paused, only a member already in wave 1 sees the line.**
  A member not yet in wave 1 gets no wave line and no "qualify for wave 1"
  text while `referral.enabled` is off, because the page offers no referral
  link and new referrals do not count. The heading, the line under it and the
  status link still render.

The survey and status cards no longer reveal on scroll.

## The email updates question (founder decisions 2026-12-23 and 2026-12-24)
Over the success page, a pop-up window asks a member who has not answered yet
"Want email updates from Valstara?" with two answers: "Yes, send me email
updates", the page's coral button, and "No, just my waitlist place", its grey
one, at the same size. It opens once the verified text has arrived, and closes
on an answer, leaving the page as it is. Joining still never depends on the
answer (ADR-027).

- **Yes** posts the existing `POST /api/me/marketing` with the page's signed
  status token, a Turnstile token and `prompt=confirmation`. It takes effect at
  once and is audited. The record keeps source `member_status` and wording
  version `v6`, or `v7` while `waitlist.age_13` is on, when the text also says
  that choosing yes confirms the member is 16 or over. The version tells these
  grants apart from the signup box (`v4`, `v5`) and the switch on `/me`. The
  window closes when the Yes is saved, not before.
- **No** closes the window at once, then posts `marketing=off` to the same route
  behind it. It changes no preference; the audit log records
  `consent.marketing_declined` with the wording version. A No that cannot be
  recorded (the check is blocked, or the person leaves first) is lost, so the
  recorded Nos are a minimum.
- **Escape** closes the window without an answer, and nothing is recorded.
- **When it is not asked:** the member has opted in, has said no here before or
  has turned marketing email off, their grant is paused after an age-policy
  rollback, `member.dashboard` (the route's flag) is off, or the browser runs no
  JavaScript.
- **What it loads:** nothing until the member answers, which loads Cloudflare
  Turnstile. Opening the page makes no third-party request.

Yes waits up to 30 seconds for the security check, which leaves time to answer
one by hand. A check that is blocked or does not finish sends nothing. After any
failure the window stays, or opens again if it was closed, and says so, so the
member can try again.

**Reading the answers.** Grants and Nos are both in the audit log:

```sql
SELECT action, detail->>'version' AS version, count(DISTINCT subject_id)
FROM audit_log
WHERE action IN ('consent.marketing_granted', 'consent.marketing_declined')
  AND detail->>'version' IN ('v6', 'v7')
GROUP BY 1, 2;
```
