# ADR-034 — Publish complete language versions on permanent URLs

Status: Accepted (founder, 2026-12-05, P15 and D-147 through D-151).

## Decision

English keeps its existing URLs. German, French, Polish, Swedish, Italian and Spanish use `/de`, `/fr`, `/pl`, `/sv`, `/it` and `/es` with the same route slugs. Each language has a same-shape copy module and content files. The build rejects an incomplete published language. The publication list starts empty, and the runtime `site.languages` switch defaults off.

Visitors use the native header menu to choose a language. The menu uses ordinary same-origin links. There is no automatic language detection, cookie, storage identifier or client language library. API, referral and admin URLs stay in place.

Search alternates and language sitemaps mirror English crawl eligibility. An English default alternate points to the unprefixed canonical URL. A temporary price pause preserves sitemap entries and returns the same retryable 503 in each language. The 404 and 500 continue to serve from English files on disk.

Translated privacy and terms pages and translated giveaway rules identify the English text as binding. A giveaway entry records the English revision and hash. Translated forms accept withdrawal of marketing consent or partner name sharing while the founder decides how to record those grants.

## Consequences

Trust, legal, rules and public partner pages render on request through bounded origin caches with their existing cache policy. The app serves the sitemap index, language sitemaps and robots policy on request. English page and price child sitemaps remain build artifacts.

E11.10-05 owns stored language, the email templates and their completeness check. Each translation is written by the tech lead, reviewed in a fresh session and approved by the founder before its build ticket lists the language.
