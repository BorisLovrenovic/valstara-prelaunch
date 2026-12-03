# ADR-023: Campaign flags with code-level fail-safe defaults

- Status: Accepted
- Date: 2026-08-25
- Deciders: founder

## Context
A twelve-week campaign with a public leaderboard, a prize draw and a mail programme will have at least one incident where a mechanic needs to stop **now**. Deploying under pressure is when mistakes happen.

## Decision
**A small `campaign_flag` table with flags registered in code, each carrying a fail-safe default.** The database value is an override.

**Giveaway clarification (founder-authorised 2026-09-26):** `giveaway.open` is an incident lever for entry writes, not the source of a person's entitlement. Verification and referral confirmation within the published entry period remain eligible while the flag is off. E7-03 restores missed entries in bounded, audited batches when the flag opens and while it stays on.

- **An unregistered key throws** — never a silent `false`.
- **A lookup failure returns the code default** — fail-safe, never fail-open. **Two named exceptions: `landing.offers` (founder, 2026-12-03) and `prices.pages` read as off on a lookup failure.** For `prices.pages` this is so a price pause set during an incident survives a database outage and every price route answers its documented paused response (founder decision 2026-11-29, E11.6-10, D-092 Q1 B). `hasNonDefaultFlagState` and the flag generation are unchanged, so the landing is `private, no-store` while the outage lasts.
- Reads are cached in-process for five seconds; `set()` invalidates the local process immediately. Other processes observe the override no later than their next read after cache expiry, so **the worst-case propagation delay is five seconds**. A lever whose effect is invisible for an unknown period is not a lever.

Every flag is listed in `docs/features/README.md#flag-registry`; the founder's landing refresh of 2026-12-03 added `landing.offers` (default on), which hides the hero's prices and discounts when switched off; E11.7-05 added `partners.enabled` (default on), the partner programme's incident lever, E11.7-13 added `partners.digest` (default off), which sends the partner digest, E11.7-16 added `partners.announcements` (default off), which sends partner announcements, E11.8-01 added `trust_ledger.page` (default off), which shows the Trust Ledger page and its child sitemap, E11.8-03 added `email.weekly_note` (default off), which adds the founder note to the weekly update, and E11.8-04 added `email.referred_welcome_line` (default off), which adds the referral reminder to the welcome email. E11.7-07 keeps lifecycle transitions audited while off and defers live-code, retroactive attribution and activation-based wave effects to the next eligible maintenance batch; E11.6-10 added `prices.pages` (default on), the price pages' kill switch, and E11.6-11 added `prices.valstara_comparison` (default off), which shows the Valstara price on the price pages (both founder-authorised 2026-11-17). **Nine default off** — `giveaway.open`, `email.broadcast`, `prices.valstara_comparison`, `partners.digest`, `partners.announcements`, `trust_ledger.page`, `email.weekly_note`, `email.referred_welcome_line` and `waitlist.age_13`. The first two are hard gates, each depending on something outside the code; the third is the founder's decision to publish Valstara prices, which are a public price commitment; the fourth and fifth are the founder's decisions to start the partner digest and partner announcements; the sixth is the founder's decision to publish the Trust Ledger once its first entry is merged; the seventh is the founder's decision to start sending a note in the weekly update; the eighth is the founder's decision to start the referral reminder in the welcome email. The ninth is the 13+ waitlist policy (E11.8-06). The founder retired `trustpilot.widget` on 2026-10-10 when the pre-launch widget was removed; a persisted override for that key is ignored by the registry and the service rejects new reads and writes to it.

**Age-policy activation (E11.8-06).** The enable command audits a refusal while `reviewedWordingInPlace` is false, its shipped value. E11.8-07 owns the P12 wording, the published rules revision and setting the prerequisite true. A rollback restores the 18+ waitlist form. Recorded admission policy and the current rules still govern giveaway eligibility, and the recorded policy still governs the marketing grant pause.

## Alternatives rejected
- **Environment variables** — changing one means a deploy, which is the thing this exists to avoid.
- **A hosted flag service** — a vendor and a monthly line for seven booleans.
- **No flags** — leaves "deploy under pressure" as the only response to an incident.

## Consequences
**`leaderboard.public` is the campaign's most important flag**: a credibility incident on the board is a reputational problem that must be stoppable in seconds, and the weekly email's top-10 block is the designed fallback surface.

Flags are drilled, not assumed — flipping `leaderboard.public` and confirming the section disappears is a chaos drill (`docs/architecture/fallbacks.md#chaos-drills`).
