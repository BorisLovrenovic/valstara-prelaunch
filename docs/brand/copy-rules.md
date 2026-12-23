# Copy Rules — Enforceable

Status: authoritative, derived from the LOCKED brand guidelines. **These are scanned in CI.** A forbidden string reaching production is a **defect**, not a style disagreement — which is why this lives in a greppable file.

## Voice
Plain, precise, unhurried. **Sentence case everywhere.** Active voice — *"We'll email you a link,"* never *"a link will be sent."* Specific over clever. **No exclamation marks.** **No manufactured urgency.**

## Never build

The patterns that define this category's worst actors.

Every hosted waitlist tool sells these as features. LaunchList sells **ranking inflation** by name. Shipping one of them puts this brand in the bracket it exists to escape, and the audience — a suspicious buyer — reads them as exactly the tell they are scanning for.

| Never | Why |
|---|---|
| **Countdown timers** | Manufactured urgency on a campaign with no deadline is a lie with a clock on it |
| **Inflated or offset positions** | "You're #4,182" when 300 people have signed up. **The count shown is the count in the database** |
| **Fake stock or spot scarcity** | There is no scarcity in a waitlist |
| **Exit-intent popups** | |
| **Pre-checked consent or opt-in boxes** | Unlawful in the target markets, and it reads as it is |
| **A visible position before verification** | An unverified row has no honest position |
| **Dark-pattern unsubscribe** | One click, no confirmation maze, no "are you sure you want to miss out" |

## Never use — CI-scanned

Transcribed from **`docs/brand/identity-guidelines.md` §3.2 — LOCKED**. **E1-05 seeds `scripts/forbidden-copy.json` from this table**, and the scan runs over `src/copy/`, `src/content/`, `packages/price-index/copy/` (the price-index report templates, from E11.6-09) and every `.astro` file.

Two CI scans keep copy honest, both in `scripts/ci/security-gates.mjs`:

- **Forbidden-copy scan** — no never-use string ships. Its failure names the replacement to write instead.
- **Inline-prose scan** (E2-08) — enforces "no customer-visible prose inline in markup". It parses every `src/**/*.astro` component and flags literal template text **and literal values of the customer-visible attributes** (`alt`, `title`, `placeholder`, `aria-label`, `aria-description`, `aria-placeholder`, `aria-roledescription`, `aria-valuetext`) — assistive-technology copy is prose inline in markup just as visible text is. The sanctioned path is a string in the copy layer (`src/copy/`, or `src/content/` for prose) rendered through an `{expression}`. Strings inside `<script>` and `<style>` are not copy and are ignored. Its failure tells the developer to move the string into the copy layer.

| Never use | Use instead |
|---|---|
| cracked · hacked · leaked | sourced · verified supplier |
| black market · grey market · underground | regional pricing · promotional pricing |
| no refunds · all sales final | warranty · replacement · refund |
| dirt cheap · insane deal · unbeatable | below list price |
| shared account · stolen · bypass | account · licence · key · credit |
| **instant delivery · immediate access** | **delivered within 24 hours** |
| digital products | **digital goods** |
| passive income · financial freedom · unlimited | commission |
| team · downline | partners · referred customers |

**"Instant delivery" is the one that matters most.** It is what this category's worst actors claim and frequently fail to honour, and the guarantee's first promise exists precisely to say the real number instead. It must never ship.

**Partner announcements** (`src/content/partner-announcements/`, E11.7-16) are covered by the scan through `src/content/`, and the build check that runs before every build (`scripts/ci/partner-announcements-check.ts`) also refuses any term on the list, an exclamation mark, or a subject not in sentence case, so a file that breaks the copy rules fails the build as well as CI.

**Founder notes in the weekly update** (`src/content/weekly-notes/`, E11.8-03) are covered by the scan through `src/content/`, and the build check that runs before every build (`scripts/ci/weekly-notes-check.ts`) also refuses any term on the list, an exclamation mark, markdown formatting, HTML, an image, a merge field or any other personalisation, a written web or email address, more than one link or a link off the site's origin, and more than 120 words, so a note that breaks the copy rules fails the build as well as CI. The note is the founder's own words, sent unchanged to every recipient; its heading, "A note from the founder:", is in the copy layer (`emailCopy.weekly.noteHeading`).

**Trust Ledger entries** (`src/content/trust-ledger/`, E11.8-01) are covered by the scan through `src/content/`, and the build check that runs before every build (`scripts/ci/trust-ledger-check.ts`) also refuses any term on the list, so an entry that breaks the copy rules fails the build as well as CI.

The last two rows are the partner brief's banned words (`docs/features/partner-programme.md`, Epic E11.7 rule 9), added by E11.7-05. They are scanned everywhere the list is, not only in partner copy, so a planted word in `src/copy/partners.ts` or `src/content/partner-programme.json` fails the scan. The partner programme's commission is a stated 10%, one level, so nothing on the site needs any of them.

Three rules govern the list itself, and they apply whatever the transcribed terms turn out to be:

1. **The left column is what this category's worst actors say.** Using their vocabulary puts us in their bracket, which is the entire strategic risk.
2. **Every entry names a replacement**, so the scan failure tells a developer what to write instead of only what not to.
3. **Adding a term is a copy decision, removing one is a brand decision.** An agent may add; only the founder removes.

Published language modules and content files are scanned in the same copy and content trees as English. Each language's build ticket adds its reviewed forbidden-string equivalents. The publication build compares the copy keys and content sections to English.

E11.10-07 adds the terms and replacements from `docs/translations/de/forbidden.md` when the German copy is installed, including while German awaits publication approval. E11.10-09 adds the corresponding French terms and replacements from `docs/translations/fr/forbidden.md` under the same rule. E11.10-11 adds the Polish terms and replacements from `docs/translations/pl/forbidden.md` under the same rule. E11.10-13 adds the Swedish terms and replacements from `docs/translations/sv/forbidden.md`. E11.10-15 adds the Italian terms and replacements from `docs/translations/it/forbidden.md`. E11.10-17 adds the Spanish terms and replacements from `docs/translations/es/forbidden.md`.

## Claims that must stay true

A pre-launch page makes fewer claims than a storefront, and each one is load-bearing because it is being read by someone deciding whether this is a scam.

- **Timing** — say what is actually known. If the launch window is a range, publish the range. **Never a date the campaign cannot hold.**
- **Numbers** — any count shown (signups, referrals, positions) is the real number from the database. **A rounded or "approximate" figure must be labelled as one.**
- **Referral rewards (E11.7-04)** — the coupon ladder, wave 1 and early access are stated only from configuration (`couponLadder`, `waveOneReferralThreshold`, the wave-1 band), through `src/server/referral/ladder-presentation.ts`, never as literal figures in copy. **The landing page never says "wave 1" (founder, 2026-12-03): it says "early access", and that a member needs EITHER to be one of the first 1,000 OR 3 confirmed referrals. A coupon is described as extra, on top of already discounted prices.** **Every mention of a coupon carries its first-order condition** (ADR-012): a member's coupons become usable one at a time, each once one of their referred friends places a first order, and a friend's coupon applies to the friend's own first order, for the configured years after launch. **Coupons are called "referral coupon" and never numbered ("Coupon 1") (founder, 2026-12-13).** On the landing page, the coupon card states the condition ("Coupons unlock after your referral places their first order.") and the coupon question adds the years (founder, 2026-12-04). Because "unlock" names that moment, the coupon question says a coupon is earned or starts at a referral count. The retired reward ("15% off at 3 referrals", a wave upgrade, a referral tier, the 90-day window) is stated nowhere, which `test/ladder-copy-surfaces.test.mjs` scans the copy layer, the content files, the rendered pages and the referral emails for. The only scarcity wording allowed is the founder-approved line in `docs/prerequisites/valstara-prelaunch-growth-decisions.md`, and it is not shown today.
- **The giveaway** — every claim on the site matches the current global rules page (ADR-026). Prize and its value, "no purchase necessary", 18+, one prize per person, the odds wording, the draw date, and the promoter's identity.
- **Data** — describe what actually happens: what is collected, who it reaches, how long it is kept. **Never "we never share your data"** — it necessarily reaches the email providers.
- **Support response time (E11.9-11)** — the one wording used on the site is "We aim to reply within 24–48 hours; up to 7 days if it needs investigation." (`landingCopy.faq.card.responseTime`, the support card in the landing questions). No other surface states a support response time in other words; a change to the promise changes this sentence and this entry together.
- **The landing questions (E11.9-11)** — every figure in an answer comes from its source through `landingFaq()` in `ladder-presentation.ts`: wave 1 and the coupon ladder from the referral configuration, the public-launch date from the launch configuration, the prizes from `currentRules()`, the delivery time from the guarantee's first promise. The price question states where products come from in the founder's approved words of 2026-12-04 (brand guidelines §1.7) and ends with the guarantee. A question that states a reward or the giveaway renders only while its flag is on.
- **Trustpilot** — linked; no widget or rating pre-launch. A three-review score signals "unproven" more loudly than no score.
- **Provider marks** — show only P8-confirmed launch providers. A banner carries no price, discount, product count, availability date or stock claim; the landing hero's product cards are the one exception, under the hero rule below (ADR-032). The site footer states that the marks belong to their owners and that Valstara is an independent seller without affiliation or endorsement (ADR-032).
- **Price page titles, descriptions and openings (E11.10-03, founder 2026-12-23)** — each opens with the phrase people search and states only that page's own data. The year is the year of the page's newest check. No title, H1, description or opening says "cheap", "discount", "deal" or "save", and none makes a ranking claim. A value the page lacks drops its sentence.
- **Price pages (E11.6)** — every figure is a published record, a `changes.json` entry or a Valstara price from `config/valstara-prices.json`, never a converted price and never the source's USD figure. A price is shown in its own market's currency: on a European page, a US price can appear in USD only as the United States' own list price. A rank ("the 3rd most expensive of our 20 markets") counts only the markets the index ranks. A Valstara saving says "below list price", compares like for like or states its basis in words, and is floored to one decimal so it never overstates; a Valstara price that is not at least 0.1% below list is not shown, so the figure never reads "0.0% below list price", and none is shown while `prices.valstara_comparison` is off (E11.6-11). Provider and plan names are the catalogue's, unaltered ("Spotify Premium — Individual"). **The methodology at `/price-index` (E11.6-13)** opens with the founder's D4 wording and says nothing it cannot prove: each sentence is traced to the setting, gate rule or tested behaviour it describes, a changed setting with an unchanged sentence fails `test/price-index/price-index-methodology.test.ts`, and no sentence says the prices are read from official pages (they come from a public listing, checked by hand against the providers' own pages where needed) or names the data source.
- **The hero's discounts (founder, 2026-12-03)** — the hero shows nine products in three cards, and the H1 says "40–80% off" for the range. The line under the cards, the rewards line and the closing heading repeat it. A card states no discount range of its own (founder, 2026-12-04). Its heading states the founder's range of terms, `card_terms`: 1–3, 4–6 and 12–24 months (founder, 2026-12-23). The products, the founder's prices and the founder's discounts come only from `src/content/landing-hero.json`. Where the founder gave a price, the discount is computed from the published United States list price for the same number of months and rounded down, and a discount outside the founder's range fails the build. The hero shows each discount only, never a price (founder, 2026-12-04). The landing page says "retail price", because visitors may not know "list price"; it means the same published price. Price pages keep "list price". "30+ more products" is the founder's count of products, and "Over 30 brands" must stay below the number of confirmed providers. **`landing.offers` is the lever:** off, the page shows no price, no percentage and no range. The founder confirms every discount against the real launch price before launch. `test/hero-price-cards.test.ts`, `test/hero-price-cards-rendered.test.mjs` and the claims audit hold it. No other surface states a percentage saving.
- **The Trust Ledger (E11.8-01)** — every figure is an exact count: the waitlist figures come from the audited admin route through `trust-ledger draft` and are never typed by hand, and the founder's supplier, product and partner counts are integers the entry schema checks for consistency (verified + rejected = evaluated; no more products with supply than products; no more approved partners than applications). A figure is printed with digit grouping only, never rounded; a share is printed as "X of Y". A rounded figure, if one is ever needed, is labelled as one in the founder's words. The definitions are the fixed "How we count" (P11 Part 1), changed only with an entry that announces the change, and **a published entry is never edited**: a mistake is corrected in the next entry, dated. The schema has no field for a supplier name, a price, revenue, a margin or a person, and refuses an email, IP or web address, markup and an exclamation mark in any text.
- **The guarantee and sourcing** — stated only as the store documentation states them. **This repository does not author guarantee terms**, and a page that paraphrases them is a defect. The founder set the wording of the three promises on 2026-12-04, and the landing page and `/guarantee` use the same words. The claims audit checks that a served translation of `/guarantee` preserves the delivery time in hours.

## Failure copy
Plain, specific, no apology theatre, no vendor names, no machinery terms.

> "We can't take signups right now — try again in a few minutes."
> not "Database connection error."

> "That link has expired — we've sent a new one."
> not "Invalid token."

## Email copy
Subject lines are descriptive, not curiosity-baiting. The verification mail's only job is to get one click, so it says what it is in the first line. Verification and verification-reminder mail carry no status-page link before the address is verified (founder-authorised 2026-09-28). **Every mail carries a one-click unsubscribe and a plain-text alternative**, and the unsubscribe is as easy as the signup was.

Each template has a hidden preheader in the copy layer: one plain sentence that describes the message, never a teaser, and never a repeat of the subject (E11.5-11). It appears only in the inbox preview, so the verification mail's first line is still the first line of its body and its plain text. Every mail's footer carries the §3.4 legal line and `support@valstara.com`, shared with the site footer from `src/copy/layout.ts`.
