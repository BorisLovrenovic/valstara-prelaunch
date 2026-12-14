# Feature: Referral engine

## Summary
Every verified subscriber gets an unguessable referral code and a link. A referred person who verifies confirms the edge. Cheap rewards settle on confirmation; **coupons on the ladder (E11.7-03) are held until any one of the owner's confirmed referred people places a first order after launch, and expire five years after the configured public launch** — the structural answer to referral fraud (ADR-012). Every surface states the ladder, wave 1 and that condition from the configuration (E11.7-04, `docs/features/member-status.md`).

## Feature flag
`referral.enabled` — default on. Off stops new attribution; **existing edges are untouched and existing rewards still settle.**

## User flows
1. **Code** — generated at verification: unguessable, non-sequential, case-insensitive, collision-checked, and free of ambiguous characters.
2. **Attribution** — `?ref=` read server-side, signed into the form, validated on submit, written as a `referral_edge` in state `attributed`. **One edge per referred person, forever**, enforced by a unique constraint.
3. **Confirmation** — the referred person verifies → edge `confirmed` → `confirmed_referrals` recomputed → milestones evaluated. While `email.referred_welcome_line` is on (E11.8-04), the welcome email of a person whose confirmed, non-voided edge points to another member, not a partner, says a friend invited them, naming no one, directly before their own referral link (`docs/features/email-campaign.md#the-referral-reminder-e118-04`). A partner-referred person keeps only the partner line (E11.7-08).
4. **Rewards** — cheap (base and per-referral draw entries, wave position) settle now. Referral coupons (E11.7-03, rebuilt by the founder on 2026-12-13) replace the milestone tiers: a member's own 5% coupon at 3 confirmed, non-voided referrals, then for each later referral one more coupon for the referrer and one for the referred friend's first order, both at the referrer's level, which rises 5% every 3 referrals up to 30%. Every coupon is `held`. Wave 1 comes from the first 1,000 verifications, or from 3 confirmed, non-voided referrals. Both are recomputed from the count on every confirmation, void and un-void. No reward is a draw entry.
5. **Settlement** — at handoff, every export-set owner's held coupons, and every export-set friend's held coupon, are carried to the storefront with the holder's `email_normalised`, confirmed referral pairs, and an expiry five years after the configured public launch. Both people in a pair must be in the export set. The storefront makes an owner's coupons usable one at a time, in coupon-number order, as each of the owner's confirmed referred people places a first order, and a friend's coupon applies to the friend's own first order, until that expiry; nothing here settles a coupon. A disqualified, suppressed or departed owner's coupons are not exported. Erasure deletes coupons and the retired awards under E9-05; marketing withdrawal alone does not bar an otherwise eligible owner. The retired milestone awards were voided with `ladder_replaced`, never deleted.

## Edge cases and error states
Self-referral → edge rejected with `self_referral`, flagged, **and the signup still succeeds.** Referred person already exists → no edge; the earlier row keeps its original `referred_by_id`, which is never reassigned. Referrer disqualified after edges exist → edges move to `rejected`; **the referred subscribers stay on the list** — nobody is punished for their referrer. Counter drifts from edges → the daily repair job recomputes from edges and **alerts on any non-zero delta**. Ref code that does not exist → signup proceeds without attribution. Ref field expired → same. Chain referrals → **single level only**; there is no second-degree credit and no multi-level structure, deliberately.

## Acceptance criteria
- [ ] Codes are unguessable and non-sequential — asserted by an entropy and collision test over a large generated sample
- [ ] **One edge per referred person**, enforced by a database unique constraint, not application logic
- [ ] `referred_by_id` is **write-once** — asserted at the schema level
- [ ] Self-referral is rejected and flagged, **and the signup still completes**
- [ ] Edges confirm **only** on the referred person's verification
- [ ] **`confirmed_referrals` is recomputable from edges**, and the repair job is idempotent — asserted by a seeded property test
- [ ] High-value rewards enter `held` and **cannot settle from a verification alone** — the anti-fraud invariant, asserted explicitly
- [ ] Disqualifying a referrer rejects their edges and **changes no referred subscriber's status**
- [ ] Only one referral level exists anywhere in the code

## Telemetry
Referral link share rate, attributed share of signups, confirmation rate per referrer, referrals-per-referrer distribution, held-versus-settled reward mix, rejection reason mix.
