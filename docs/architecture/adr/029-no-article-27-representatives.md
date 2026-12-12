# ADR-029: Do not appoint Article 27 representatives for pre-launch

- Status: Accepted
- Date: 2026-10-01
- Deciders: founder
- Supersedes: ADR-019

## Context

ADR-019 and prerequisite P2 required an EU and a UK representative before the first signup. E9-03 was to enforce both appointments in the build and signup route. The founder reversed that decision on 2026-10-01.

## Decision

Valstara will not appoint an EU or UK Article 27 representative for this pre-launch campaign. E9-03 publishes `/terms` and `/privacy` without representative fields, a representative build assertion or a representative-dependent signup gate.

The founder authorised temporary draft wording for these two pages while reviewed wording is unavailable. Each page identifies itself as a draft. This authorisation does not turn draft wording into reviewed legal copy.

**Founder decision, 2026-12-12: the draft labels come off.** The founder published `/privacy` and `/terms` as final wording, still without a lawyer's review. Both pages, their page descriptions and their six translations no longer carry the draft notice or call themselves drafts. The privacy notice gains the Article 13 items it lacked: who receives the data (Contabo, Cloudflare, Resend, Brevo, SignFree) and where, the international transfers and their safeguards, the full list of rights and the right to complain to a data-protection authority. Removing the label does not turn the wording into reviewed legal copy; ADR-030's waiver still applies, and the lawyer's review remains P12 and E11.8-07.

## Consequences

The privacy notice cannot name a representative. The prior representative claim on `/legit` is removed. The plan, legal feature specification, compliance document, prerequisites and launch checklists must reflect this decision.

The immutable giveaway rules revisions published before this decision still claim that representatives are listed in `/privacy`. They cannot be edited in place; a new revision was required to correct the current rules page.

**Founder-authorised resolution, 2026-10-09:** `VAL-GW-LAUNCH-20261009-r1` removes only that sentence from the 2026-10-01 text and becomes the current rules revision. The two prior articles and hashes remain unchanged. Their pages carry an approved archival notice outside the hashed article, are self-canonical and `noindex`, and are excluded from the sitemap. The E11-04 claim-truth criterion applies to current pages; historical revisions pass with the notice and valid unchanged hashes.

This is a founder risk decision, not a finding that an exemption applies. The [EU GDPR Article 27](https://eur-lex.europa.eu/eli/reg/2016/679) and the [ICO's UK representative guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/receiving-personal-information-from-the-eea/) remain the applicable external references. The E11-05 privacy audit records the later founder waiver of legal review in ADR-030; no legal assessment or exemption finding is claimed.
