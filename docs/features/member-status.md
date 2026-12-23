# Feature: Member status

On a language page, a member can turn marketing email on or off, as on the English page. A grant records the same wording version as the English page, because each version names one wording and its approved translations (founder decision 2026-12-09). Marketing email goes out in English.

## Summary
A signed, expiring link that shows a subscriber their own status — verified state, confirmed referrals, own rank, early access, access wave, referral coupons, giveaway entries and the current marketing preference. **No password, no session, no account** (ADR-011). This is cut-list item 3: if the schedule bites, the link is replaced by the same information in email.

## Feature flag
`member.dashboard` — default on. Off falls back to the status summary in the welcome and weekly emails.

## Shared referral status
`ReferralService.status(subscriberId)` is the sole computation for referral status. It returns the code-derived referral link, the exact stored confirmed count, the stored access window and the write-once verification-order window (E11.7-04; until then it also returned the retired tier and its milestone awards' states). E4-08 owns the existing computation only; it creates no customer-facing surface. **Founder-authorised 2026-09-21:** E6-05 adds the authenticated subscriber's own rank to this shared result, computed server-side against the referral ordering. The rank is personal `/me` content gated by `member.dashboard`, not part of the anonymised public snapshot and not gated by `leaderboard.public`.

The `/me` referral section is rendered by E6-05. The welcome and milestone email referral sections are rendered by E8-03, which also owns the final parity assertion proving that the email and page mappings consume the same status result. This ownership split is founder-authorised on 2026-09-14.

## User flows
**Referral coupons (E11.7-04, rebuilt by the founder on 2026-12-13).** Every surface shows the coupons and wave 1
from the member's own confirmed count and the configuration, through one
presentation (`src/server/referral/ladder-presentation.ts`, copy in
`src/copy/referral-ladder.ts`):

- **The progress line**: "You have 5 referral coupons. 2 more confirmed
  referrals to raise your level to 15%." A member with no
  coupon sees "3 more confirmed referrals to your 5% referral coupon."; at the
  maximum it ends "Your level is at its 30% maximum." Coupons are named
  "referral coupon", never numbered.
- **The held condition** wherever a coupon is mentioned (ADR-012): "Coupons
  become usable one by one, as your referred friends place first orders, and
  last 5 years after launch."
- **Early access** (D-088 and D-089): the page gives the member's reason for wave 1 or the number of confirmed referrals still needed. It also says “Early access opens on 12 September 2027.” (founder, 2026-12-12; previously the conditional sentence of D-088 and D-089) The qualification follows the recompute's own rule.
- The figures come from `couponLadder`, `waveOneReferralThreshold` and the wave-1 band of `accessWindowBands`. The coupons shown are computed from the confirmed
  count, which is what the recompute stores inside the same transaction.
  No scarcity wording is shown.

On `/verify`, the referral card's meter runs from the last ladder step
reached to the next, labelled with the progress line, and the card names what
that step brings: the coupon and, for a member not yet in wave 1 whose next
step reaches the wave-1 threshold, early access. When that threshold falls
before the next ladder step, the meter ends at the threshold and names early
access alone. On `/me`, the status card's
referral-tier fact is replaced by **Early access** ("After handover" or "Not yet"), the early-access line follows the facts, the referral card's meter is
`/verify`'s. Since the founder's decision of 2026-12-13 the rewards card is
gone: the referral card runs across the page and, below the link, says what
referring earns (`memberReferralIncentives()`): early access on 12 September
2027 and a 5% referral coupon for 3 referrals while the member lacks early
access, or the coupon alone; what the coupon is; that each later friend gets a
coupon for their first order and so does the member; the current level once
reached ("Your referral coupons are now at 10%: each new friend gets a 10% coupon,
and so do you."); 1 giveaway entry per
confirmed friend while entries are open and the rules count every referral;
and the held condition. The meter sits beside it from 64rem. A Partner
programme card (while `partners.enabled` is on) takes the data card's place,
built from the programme's own content and copy; "Your data" is a small
disclosure inside "Leave the waitlist". From 1 December to 6 January snow
falls in the side gutters only, from 80rem, behind a "Pause the snow"
control, and rests under reduced motion (`src/server/content/seasonal-snow.ts`). The welcome email and the milestone email (no longer
queued since E11.7-03) carry the same facts, progress line, early-access line
and held condition.

E11.5-07 renders the verification success page's access wave from the same
ReferralService.status result, independent of the milestone ladder. With
referrals enabled, it also renders the referral link, progress toward the
next enabled tier, and that tier's held or settled reward states. Reward
states of other tiers are not shown there; `/me` shows them. The
progress target and discount percentage come from the enabled milestone
ladder; with no enabled tier, no referral card renders. The existing signed
status link remains a secondary action.

E11.5-08 lays `/me` out as cards, in this order: status (verified state, the
access-wave badge and own rank); the referral card (link, copy, a native share
button only where `navigator.share` exists, confirmed referrals, tier and
progress to the next enabled tier from the ladder); rewards, where settled and
held each carry an icon, a text label and their own explanation, so neither
relies on colour; giveaway entries, only when the count is above zero;
preferences (the marketing control, styled as a switch but still the
Turnstile-protected form posting `POST /api/me/marketing`, and the survey
re-answer in a closed disclosure); data rights (the `/dsr` links); and leaving
the waitlist, set apart below the cards as one plain action with no
confirmation step. Every figure still comes from the one
`presentReferralStatus` result; the field keys only decide which card shows a
field. The recovery, left and disabled states are single cards.

E11.5-11r restyled `/me` to the final-design canvas (`Me.dc.html`).
The founder's 2026-11-11 changes follow. E11.9-13 supersedes the canvas
presentation and motion as described under Redesign.

**Giveaway entries are a fact on the status card.** The facts are, in order: status, access wave, own
rank, confirmed referrals, early access (the referral tier until E11.7-04),
and giveaway entries when there is at least one. The referral card holds the link, Copy and Share, and the meter.
**The referral link is the wrapping read-only box used on `/verify`**, a
paragraph whose text is the whole link and whose `data-referral-url` is what
Copy referral link copies. Copy behaves as on `/verify`: the label
cross-fades to "Referral link copied." and back after `--copy-confirm-hold`,
the live region announces it, and a refused copy selects the box. Rewards are
rows, and each carries its state's word, icon and explanation. Settled is
filled ink with a check; held is an outlined badge with a clock, the outline a
real border so it survives forced colours. **The marketing switch** is still
the Turnstile-protected form posting `POST /api/me/marketing`, with the same
fields. It is drawn as the component library's switch, and its name is the
action ("Turn on marketing email" or "Turn off marketing email"). Only the
current action's label is ever in the page. On submit, the knob slides and
the "On" or "Off" word cross-fades. On success, the script sets the URL
fragment `#marketing-saved` and reloads. The reloaded page shows the route's
saved message in the notice under the switch, moves focus to it and removes
the fragment with `history.replaceState`. On an error the switch returns,
there is no reload, and the route's message shows in the same notice. There
is no query parameter and no storage. **The marketing, leave and recovery
Turnstile widgets render only when the check needs interaction**
(`data-appearance="interaction-only"`, as on the signup form). They take no
space otherwise. Leaving is still one plain action, set apart below the
cards, with no confirmation step and no plea.

1. **Receive** — every transactional email carries the signed status link.
2. **View** — `/me?t=…` renders the bearer's own row, own rank and referral link, with a copy control.
3. **Act** — re-answer the survey, switch marketing email on or off (ADR-027; switching off never affects the waitlist place or giveaway entries), or unsubscribe.
4. **Refresh** — an expired link offers a Turnstile-protected, one-click re-send to the address it was issued for. E6-04 verifies the challenge server-side before recovery work and queues the `status_link` send request; E8-01/E8-03 own provider dispatch and the status-link template.
5. **Sign in** (founder decision 2026-12-13) — `/me` opened without a link is a sign-in form, linked from the signup form ("Already on the waitlist? Sign in"). The member enters the address they joined with. The `POST` verifies Turnstile server-side first, consumes the recovery IP window before any lookup, normalises the email, and queues a `status_link` only for a confirmed member who has not left the waitlist, within the per-subscriber window. Every outcome, a rate limit included, renders the same neutral reply ("If this email address is confirmed on the waitlist, a link to your status page is on its way."), so the page never says whether an address is on the list. A repeat signup by a confirmed member returns the unchanged signup response and also queues a status link, best-effort, under the same per-subscriber limit. With `member.dashboard` off, `/me` shows its unavailable card and sends nothing.

## Redesign (E11.9-13, D-133)

The Access wave fact shows “Wave 1” when the shared early-access computation qualifies the member and “Not yet” otherwise. A member without a stored wave sees “Not assigned yet”. The stored wave remains the `<data>` value when assigned, and the field and value used by welcome and milestone emails retain the stored form. The early-access reason and timing appear once below the facts.

Confirmed referrals and giveaway entries are settled facts. Every earned coupon is held and carries the held word, clock, outline and first-order condition. Early access has its own timing. The first coupon's chart labels each step with the configured confirmed-referral count and discount, with earned steps in coral. It marks the later coupons at their configured unlock counts using the same presentation as landing Rewards. The referral meter renders its exact earned segments from first paint. The lower cards remain at rest while scrolling. The status card keeps its first-paint entrance, and the controls keep their state transitions.

## Giveaway entry and marketing after the age policy change (E11.8-06)

The status card shows the actual non-voided entry count, including entries held before the age policy changed. With the giveaway on, a member who needs the box, has yet to tick it and has no entries sees “Not entered”. This status follows the recorded admission policy and published rules during rollback.

**Rules that retire the box (founder, 2026-12-13).** The current rules retire the 18+ giveaway box, so no member needs it: `/me` never shows the giveaway form or calls a member not entered, and shows the giveaway count once the member holds an entry. The paragraph below applies only to rules that keep the box.

While `waitlist.age_13` is on and entries are open, a verified member who still needs the box can tick it on `/me`, including after the flag is re-enabled. The form posts to `POST /api/me/giveaway` with the signed status link. The server verifies Turnstile first and rate-limits the action. One audited transaction records the 18+ affirmation and grants the eligible base entry and all eligible confirmed-referral entries, using the rules version and hash in force at opt-in. A repeat leaves member state as it was. Waitlist status, marketing consent and referral records are independent of the action. The page reloads the authenticated entry count and form after acceptance. On a submission error, the form refreshes its Turnstile challenge for the next attempt. When entries close, the form is hidden and the route refuses.

While `waitlist.age_13` is on, a new marketing grant requires the unticked 16+ affirmation and records wording `v5` (`v2` before 2026-12-23). The server checks the affirmation. After rollback, it pauses new grants for members admitted under the 13+ policy. Existing preferences can still be withdrawn, and members admitted under the 18+ policy use the legacy wording for new grants.

## Edge cases and error states
Token expired → a re-request page, never an error page. Token tampered → **the same re-request page**; the failure must not distinguish a forged token from an expired one. The recovery submission also returns the same acknowledgement whether the expired token was recognised or not. Link forwarded to someone else → they see the original subscriber's status. **This is an accepted risk, stated plainly**: possession of the bearer link is the authentication boundary; the alternative is a password on a waitlist, which costs more conversion than the exposure is worth, and the page carries nothing more sensitive than the subscriber's waitlist status. Marketing switched off → broadcasts stop at the next dispatch; the waitlist place, referrals, wave and entries are untouched.

## Acceptance criteria
- [ ] The link is signed and expiring; **a tampered token and an expired token produce the identical response**
- [ ] The page renders **only the bearer's own data** — asserted by test
- [ ] The page sets **no cookie and no session**
- [ ] Every transactional email carries a working status link
- [ ] Expired links can be re-requested in one click, rate-limited
- [ ] The flag-off path leaves the equivalent information in email — tested
- [ ] The `/me`, welcome-email and milestone-email referral sections render from `ReferralService.status`; E8-03 asserts cross-surface parity
- [ ] The marketing on/off control is Turnstile-protected, audited, and **changes nothing but marketing consent** (S-01, ADR-027)
- [ ] The giveaway form appears only for members who still need the 18+ box when the flag is on and entries are open, and submission is Turnstile-protected, rate-limited, audited and idempotent
- [ ] No country field is shown. The giveaway has no location-based eligibility (ADR-026)
- [ ] Own rank is computed server-side for the authenticated bearer through `ReferralService.status` and remains available independently of `leaderboard.public`

## Telemetry
Status-link click rate by email, repeat visits, referral-link copies from the page, unsubscribes originating here.
