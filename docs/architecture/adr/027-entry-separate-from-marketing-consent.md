# ADR-027: Joining and entering are separate from marketing consent

- Status: Accepted
- Date: 2026-09-25
- Deciders: founder
- Amends: ADR-011

## Context
ADR-011 treated the double opt-in as the single consent record covering the waitlist, the launch announcement and the giveaway. Both P4 research reports independently flagged this as bundled consent. Under GDPR Art. 7(4), consent is not freely given when a service, in this case entering the prize draw, depends on it. The ICO's guidance says in terms that consenting to a prize draw is not consenting to marketing.

## Decision
- **Joining the waitlist and entering the giveaway do not require marketing consent.** Waitlist and giveaway data are processed to provide the service the person asked for (GDPR Art. 6(1)(b)). That covers these messages: verification and its reminders, the status link, referral and milestone updates, the giveaway entry receipt, winner notification, and the single launch-access notification that joining the waitlist promises.
- **Marketing is a separate, optional, unticked opt-in on the signup form.** It covers the weekly update, product news, any other broadcast, and marketing by the storefront after handoff. It can be switched on or off later from `/me`.
- **Consent at signup takes effect when the address is verified.** The same verification click that proves ownership of the address confirms the opt-in, so marketing consent is double-opted-in. An opt-in from `/me` takes effect immediately, because the signed status link already proves ownership of the address.
- **What is recorded:** the subscriber row holds the current state (`marketing_consent_at`, `marketing_consent_version`, `marketing_consent_source`, `marketing_opt_in_pending`, `marketing_opt_in_pending_version`). A ticked signup records the wording version in the pending-version column. A later valid ticked submission normally replaces it, subject to the rollback rule below. Verification copies that version to the consent record and clears both pending fields. The pending boolean is true exactly when the pending version is present. Every grant and every withdrawal is an audited event. Founder-authorised 2026-09-25 (S-01 amendment).
- **Withdrawal never costs the person their waitlist place or their giveaway entries.** Unsubscribing from a marketing message withdraws marketing consent only. Leaving everything is a separate, explicit action.
- **Broadcast sending re-checks current marketing consent at dispatch,** just as it re-checks suppression.
- **The partner digest is optional programme mail, governed by the partner's own choice, not by marketing consent** (E11.7-13, founder-authorised 2026-11-25, D-071). It goes only to active partners who turned on optional partner programme emails in their dashboard (`nonessential_email_enabled`), a choice separate from waitlist marketing consent, which it neither requires nor checks. Its dispatch re-checks that choice instead of marketing consent, and its unsubscribe turns off only that choice: marketing consent, the waitlist place and transactional mail are unchanged. A partner's programme milestones, such as the first-signup email, stay service messages (D-070).
- **Partner announcements are optional programme mail too** (E11.7-16, founder decision 2026-11-25). The founder's announcements to partners reach exactly the digest's audience, governed by the same optional-email choice and not by marketing consent, re-checked at dispatch, and their unsubscribe turns off only that choice. A contractual notice, such as a change to a partner's terms, is not an announcement: it goes through the contract route.

Double opt-in stays unconditional (ADR-011). What changes is what it evidences: ownership of the address in every case, plus marketing consent when the person opted in.

**Age-policy amendment (E11.8-06, D-082 and D-084).** With `waitlist.age_13` on, the optional signup marketing box includes a 16+ affirmation. New grants on `/me` also require that affirmation, checked server-side. Both use version `v2`. When the flag is rolled back, the recorded 13+ admission policy pauses new grants for those members. Withdrawal remains available. A fresh 18+ signup form cannot add or replace pending marketing consent for an existing pending 13+ record. Previously recorded valid 16+ consent is promoted normally at verification. The separate 18+ giveaway box is optional for waitlist admission and is recorded independently of marketing, including when ticked later from `/me`.

**Asked again after confirmation (founder decision 2026-12-23).** The confirmation success page asks a member who has not opted in, with two answers of equal weight, and Yes takes effect immediately, as an opt-in from `/me` does: the page holds the same signed status token. Since 2026-12-24 (founder decision) the question is a window over that page, Yes is the coral button and No the grey one at the same size, and a No is recorded in the audit log and not asked again. The wording promises no frequency. The founder considered making marketing a condition of joining and kept it separate, because consent tied to the service is not freely given.

## Alternatives rejected
- **"By joining, you agree to marketing"** (considered 2026-12-23) — the bundled consent this ADR ended. OLG München (29 U 599/24 e, 23 April 2026) prohibited one click that confirmed both an account and a newsletter, and held that unsubscribing later does not cure it.
- **One bundled consent (the original ADR-011 wording)** — entry becomes conditional on marketing, which invalidates the marketing consent.
- **A separate "draw only" entry form** (research report 1) — it works, but it duplicates the signup route when a single form with a separate opt-in achieves the same result.
- **A pre-ticked opt-in** — unlawful in the target markets, and already forbidden by the copy rules.

The E11.5-06 mobile signup bar has no second checkbox. It submits the existing hero form, so the original checkbox remains unticked unless the visitor ticked it in the hero.

## Consequences
- The broadcast audience becomes the marketing-consented subset of verified, unsuppressed subscribers. It is smaller than the waitlist, and that is honest.
- The handoff payload carries the marketing-consent state, and the storefront must honour it.
- Classifying the launch-access notification as a requested service message, rather than marketing, is confirmed in the privacy audit (E11-05).
- **What would reopen this decision:** regulator guidance or counsel advice that changes the lawful basis for waitlist messages.
