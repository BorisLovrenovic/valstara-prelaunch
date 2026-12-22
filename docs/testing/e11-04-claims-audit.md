# E11-04 — Claims and copy audit

Date: 2026-10-09. Scope: current public pages, their interface copy, and transactional and weekly email templates. The two superseded rules articles are historical records: their page wrappers identify them as superseded, preserve their article hashes, and point to the current rules. The checks are `test/e11-04-claims-audit.test.mjs`, the rendered rules and SEO tests, and the existing security and copy gates.

## Claim inventory and source

| Current surface and claim | Source and check |
|---|---|
| `/`: Valstara is the direct seller and handles delivery and problems with orders. The page names the launch categories and advertises prices below retail. The price FAQ says products come from verified suppliers or are acquired directly. | `docs/brand/identity-guidelines.md` §§1.4–1.7 and the founder-approved FAQ wording of 2026-12-04 |
| `/about`: Valstara is the seller, puts problems right, names the types of digital goods it sells below list price, and requires a stated delivery time and warranty before a category goes on sale. | `docs/prerequisites/p3b-trust-pages-copy.md` and its source notes. The claims test compares the approved trust prose. |
| `/guarantee`: Valstara is the seller, sets its own prices, takes responsibility for fulfilment and support, and requires a stated delivery time and warranty before a category goes on sale. | `docs/prerequisites/p3b-trust-pages-copy.md` and its source notes. The claims test compares the approved trust prose. |
| `/`, `/guarantee`: the three Triple Guarantee promises, including weekday delivery within 24 hours, protection, and resolve → replace → refund | `docs/brand/identity-guidelines.md` §§2.1–2.4 and the approved P3b copy; source comparison test |
| `/legit`, `/about`, current rules: 3NITY DIGITAL LIMITED, Hong Kong registration, business number 79886556, registered address and support contact; Boris Lovrenovic as founder | `docs/prerequisites/p3b-trust-pages-copy.md` and `docs/prerequisites/p4-rules-page-draft.md`; trust source comparison and rules required-statement tests. Registry and founder facts are founder-supplied, not independently verified by this repository |
| `/` and `/about`: no promised store opening date; no waitlist deadline or manufactured scarcity | `docs/brand/copy-rules.md#never-build` and P3b; source scan and page inspection |
| Signup, verification, `/me`, leaderboard, and email: only verified people count; displayed referral totals, rank, tier and entries come from stored status or a dated snapshot, with no offset | `docs/modules/referral.md`, `docs/modules/giveaway.md`, `src/server/referral/status-presentation.ts`, `src/server/referral/ranking.ts`, `src/server/leaderboard/snapshot.ts`; existing ranking, snapshot, signup and giveaway tests |
| Signup and current rules: 18+, free entry without purchase, referral or marketing consent; one registration per person and one prize per person | `VAL-GW-LAUNCH-20261126-r1` (E11.8-05; `VAL-GW-LAUNCH-20261009-r1` when audited), ADR-026 and ADR-027; claim-to-rules test and existing eligibility tests |
| Current rules and award messages: five bundles at approximately €300 each, €1,500 total, electronic delivery, substitution, winner checks, one prize per person, and the 1 September 2027 draw (1 April 2027 when audited; E11.8-05 moved it, and the claims audit now requires no current surface to state the superseded dates) | Current rules and P4; rules schema, prize-limit and claim-to-rules tests. €300 is below the €449 per-prize cap; the pool checks as US$3,000 at the recorded conservative rate, below US$5,000 |
| Current rules: each eligible entry has equal weight; first-draw odds depend on a person's eligible entries divided by all eligible entries; remaining entries leave the pool after a person wins | Current rules §7, ADR-026 and `src/server/giveaway/draw.ts`; claim-to-rules and draw tests |
| Current rules: no EU or UK Article 27 representative assertion | ADR-029 and the founder-authorised 2026-10-09 revision; exact-change and rendered-page tests |
| `/`, `/privacy`, `/privacy/storage`, `/legit`: email is stored for waitlist service and processed by email providers; there are two browser-storage entries and no cookies: the theme preference (`valstara-theme`) and, while a protected form's Turnstile widget runs, Cloudflare's `cf.turnstile.u`; no tracking cookies or advertising trackers | `docs/legal/compliance.md`, ADR-007, `src/server/email`, `src/content/privacy.md`'s storage inventory, and the storage/privacy gates. Corrected for QA gate 7 (G7-1-D8): the row said the theme preference was the one entry, but E11-05's founder-authorised two-entry inventory (2026-10-10) added `cf.turnstile.u`, and the [E11-05 audit](e11-05-privacy-audit.md) reconciles both. The landing FAQ's former “and nowhere else” wording was removed because it exceeded the documented processor claim |
| Signup, `/me`, unsubscribe and privacy pages: optional, unticked marketing choice; withdrawal does not forfeit waitlist or entries | ADR-027, `docs/legal/compliance.md`, `src/islands/SignupForm.astro`, `src/pages/me.astro`; consent and unsubscribe tests |
| `/privacy`: retention and erasure statements, including award exception, provider deletion and backup window | `docs/legal/compliance.md` §2 and `docs/features/legal-and-dsr.md`; legal-page and DSR tests. The founder-authorised legal text is still explicitly a draft pending E11-05 review |

## Dark-pattern inventory

| Forbidden pattern in `docs/brand/copy-rules.md#never-build` | Finding |
|---|---|
| Countdown timer, fake stock or spot scarcity, exit-intent popup | None in the page, component, island or copy sources. The leaderboard's interval refreshes its real snapshot; it is not a countdown |
| Inflated or offset rank/count; position before verification | No offset or fake position in the ranking and presentation paths. Public signup response does not disclose a position; authenticated status derives counts and rank from the service |
| Pre-checked consent or opt-in | Signup marketing checkbox, survey choices and optional winner publicity checkbox render unchecked; the marketing choice is independent of entry |
| Dark-pattern unsubscribe | Email includes unsubscribe, and the unsubscribe action has no retention plea or confirmation maze; `/me` exposes a separate leave action |

The forbidden-copy gate covers `src/copy`, `src/content` and Astro markup. The E11-04 scan also checks the email template modules for forbidden terms, word-bounded and case-insensitive as the gate matches (D-157), and checks for placeholder markers; in the Spanish source files the TODO marker is matched only in upper case, so the Spanish word "todo" is not a placeholder (D-162). No placeholder filler was found; the explicitly labelled legal drafts are founder-authorised current copy, with review still due at E11-05. The current rules article has no representative claim. Each historical revision retains its original claim only inside its unchanged, hash-valid article and carries the approved archive notice outside it.

## Browser loading and privacy impact

The revised rules pages load the same first-party layout assets as before. The archive notice adds only HTML and a first-party link. It makes no new request, storage write or personal-data read. The landing FAQ change is text only.

## Re-run on the final design (E11.5-12, 2026-11-12)

Recorded in [`e11-5-design-qa.md`](e11-5-design-qa.md#e11-04-claims-on-the-new-copy). `test/e11-04-claims-audit.test.mjs` now also compares every showcase entry with its P8 confirmation and the rendered catalogue with the P8 list, and every rendered reward figure with the referral configuration and its documented source (ADR-025 tiers, the 90-day held window). All checks pass; no finding.

## The price routes (E11.6-16, 2026-11-20)

`test/e11-6-16-price-routes.test.mjs` checks the copy of every rendered price route of the committed data:

- no forbidden or placeholder copy;
- no credit of the data source anywhere in the HTML;
- the independence statement on every route;
- provider and plan names as the catalogue writes them;
- no Valstara price with its flag off.

Its number-trace sweep holds every figure to the published record, ranking, change or report entry it came from. The monthly report's spread ratio, the one figure computed from the source's USD figures, was finding P1. The report page no longer shows it (D-040), and the sweep asserts that no report page contains it, as recorded in [`e11-6-price-pages-audit.md`](e11-6-price-pages-audit.md#9-findings).

## The partner programme (E11.7-15, 2026-11-25)

The partner programme's copy is checked as a person reads it: the rendered text of 44 states of the seeded programme (`test/e11-7-15-partner-browser.test.mjs`), and 206 emails of the eleven new and changed templates rendered through the dispatch path (`test/e11-7-15-partner-audit.test.ts`). The checks are:

- the never-use terms of `scripts/forbidden-copy.json`, the brief's "passive income", "unlimited", "financial freedom", "team" and "downline" among them, word-bounded as the gate matches;
- no exclamation mark, unfilled placeholder or urgency wording;
- sentence case in every heading, button and label.

Each partner-referred friend's welcome states the partner's code and the friend's own fixed discount, and no other welcome carries the line. No finding concerns a claim. Finding C1 concerned two machine-formatted values, a raw timestamp and ungrouped counts, and is fixed under the founder's decision (D-074): [`e11-7-partner-programme-audit.md`](e11-7-partner-programme-audit.md#9-findings).

## Products display (E11.9-06)

The claims audit compares all 31 launch records with P8, including their confirmation and provenance, and verifies the exact 31 Products logos in the four approved groups. It checks that World of Warcraft and AION2 have no tile or logo on the landing page. At the E11.9-06 audit, the hero and closing banners were subject to the P8 confirmation check.

## Shell display amendment (E11.9-02)

The rendered claims test checks the Products menu's existing marks against P8 and checks that every hero product (founder, 2026-12-03) names a confirmed provider. It also checks each hero figure: a product with a Valstara price compares it with the plan's published US list price for the same number of months, and its percentage follows from the two; every other percentage is the founder's, from `src/content/landing-hero.json`; no hero product shows a price (founder, 2026-12-04); and with `landing.offers` off no price or percentage renders in the hero. It requires the retired final card and its decorative banners to be absent. The Products section retains its exact 31 approved marks and four display groups. The current P8 comparison, provenance checks, negative cases and exclusions still apply.

## Published languages (2026-12-23)

"published language claims match the English rules, trust claims and exact source prices" compares the rules, trust pages and every generated price page of each language with the English text and the source prices. It serves three sites:

- the language fixture, with its two negative cases;
- the price fixture site with every published language in one build, as production has them. An installed language that is not published gets a fixture build of its own;
- the repository's own build, with the committed price data.

The test has a 180-second limit, which it reached in CI on 2026-12-22 (pull request #298). There were two causes. It built one fixture site per language, seven in all. Loading the language fixture's copy also left `NODE_ENV=development` set in the test process, so no later build matched a finished one, and the repository's own site was built again inside the test. `scripts/ci/language-check.ts` now puts `NODE_ENV` back, and `test/app-build.test.mjs` checks it. The pages, languages and assertions are unchanged, and so is the limit. Measured locally on 2026-12-23, with the app built and no fixture site built: 115 seconds before, 37 seconds after.
