# ADR-034 — Publish complete language versions on permanent URLs

Status: Accepted (founder, 2026-12-05, P15 and D-147 through D-151).

## Decision

English keeps its existing URLs. German, French, Polish, Swedish, Italian and Spanish use `/de`, `/fr`, `/pl`, `/sv`, `/it` and `/es` with the same route slugs. Each language has a same-shape copy module and content files. The build rejects an incomplete published language. The publication list starts empty, and the runtime `site.languages` switch defaults off.

Visitors use the native header menu to choose a language. The menu uses ordinary same-origin links. There is no automatic language detection, cookie, storage identifier or client language library. API, referral and admin URLs stay in place.

Search alternates and language sitemaps mirror English crawl eligibility. An English default alternate points to the unprefixed canonical URL. A temporary price pause preserves sitemap entries and returns the same retryable 503 in each language. The 404 and 500 continue to serve from English files on disk.

Translated privacy and terms pages and translated giveaway rules identify the English text as binding. A giveaway entry records the English revision and hash. Translated forms accept withdrawal of marketing consent or partner name sharing while the founder decides how to record those grants.

## Consequences

Trust, legal, rules and public partner pages render on request through bounded origin caches with their existing cache policy. The running origin uses fail-safe flag defaults if PostgreSQL is unreachable. The [fallback matrix](../fallbacks.md#infrastructure-and-third-parties) records the separate limit of edge caching when the origin itself is down. The app serves the sitemap index, language sitemaps and robots policy on request. English page and price child sitemaps remain build artifacts.

The repository build check verifies each installed language's recorded English source blobs before it builds or reuses the app. It covers installed languages awaiting publication as well.

E11.10-05 adds the email templates to the same copy modules and checks their shape in the build. Dispatch chooses the language at each render under the same publication list and flag. Application-supplied links take the prefix only for first-party language pages. Founder-authored links and the permanent referral, email contact and one-click unsubscribe URLs keep their destinations.

No language is stored: the founder decided on 2026-12-09 that every member and partner receives every email in English (D-152, P-040). Language pages offer the marketing opt-in and partner name sharing under the same wording versions as English, because a version names one wording and its approved translations (P-038, P-039). Each translation is written by the tech lead, reviewed in a fresh session and approved by the founder before its build ticket lists the language.

E11.10-06a extends the completeness check to the market names in `config/markets.json`. Price views, structured data and page-specific price cards use the name for the selected language. Existing alphabetical lists use its collator. The English URL ledger supplies the historical name after a market leaves the config (D-154).

E11.10-07 installs German copy, documents, email templates and market names for direct verification. Publication awaits founder approval (D-155, P-041). The price copy's table-name lookup applies to configured markets. Historical ledger names and code fallbacks retain their spelling when a market is absent from the config.

E11.10-09 installs the French copy, documents, email templates and market names for direct verification. Publication awaits founder approval of the translation merged in PR #256 (D-156, P-042).

E11.10-11 installs the Polish copy, documents, email templates and market names for direct verification. Publication awaits founder approval of the translation merged in PR #259 (D-158, P-043).

E11.10-13 installs the Swedish copy, documents, email templates and market names for direct verification. Publication awaits founder approval of the translation merged in PR #261 (D-159, P-044).

E11.10-15 installs the Italian copy, documents, email templates and market names for direct verification. Publication awaits founder approval of the translation merged in PR #263 (D-160, P-045).

E11.10-17 installs the Spanish copy, documents, email templates and market names for direct verification. Publication awaits founder approval of the translation merged in PR #265 (D-161, P-046).

The founder approved all six translations on 2026-12-07, after each was audited against its language's translator brief, which answers P-041 to P-046. `config/languages.json` lists `de`, `fr`, `pl`, `sv`, `it` and `es`, so every check that runs on listed languages now covers all six.

The build keeps localized price PNGs in the server output. Their image requests use the same publication list and `site.languages` check as the pages. The responses use `private, no-store` so a cached PNG cannot bypass that check.
