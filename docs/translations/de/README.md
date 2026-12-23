# German translation (E11.10-06)

The German text of the whole site and every email, written by the tech lead. E11.10-07 builds it into the site's copy, content and email renderers.

**Approved by the founder on 2026-12-07** (P-041 answered), after an audit against the German translator brief. German is listed in `config/languages.json`.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| German`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers" section at the end gives any declarations the German functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole German document inside one fence, frontmatter included. JSON files are the whole German JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same German, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The German forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's German name: `Code \| English \| German \| German in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the German needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (`\u00a0`, `\u2060`), as the English does.

## Choices that apply everywhere

- **"du", never "Sie".** The English talks to one reader directly and warmly, and the brands we sell (Netflix, Spotify, ChatGPT) say "du" to German customers. The legal pages use "du" too.
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers, dates read "1. Oktober 2026", times keep "UTC", and the delivery promise stays "24 Stunden".
- **The English-binding line** on translated legal pages: "Diese Seite ist eine Übersetzung. Verbindlich ist die englische Fassung." Link text: "Englische Fassung lesen".
- **Numbers inside our own functions** use German format: `toLocaleString('de-DE')`, "1.500 €", "40 %" with a no-break space.
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors.

## Words used the same way everywhere

| English | German |
|---|---|
| waitlist / Join the waitlist | Warteliste / Auf die Warteliste |
| confirm, verify (an email) | bestätigen |
| early access / public launch | Vorabzugang / offizieller Start |
| referral, refer / referral code | Empfehlung, einladen / Einladungscode |
| coupon / first order | Gutschein / erste Bestellung |
| leaderboard | Rangliste |
| giveaway / giveaway rules / entry / draw | Gewinnspiel / Teilnahmebedingungen / Los / Auslosung |
| No purchase necessary / 18 and over | Kein Kauf erforderlich / ab 18 Jahren |
| Triple Guarantee | Dreifach-Garantie |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Innerhalb von 24 Stunden geliefert. / Deine Zahlung und deine Daten, geschützt. / Behoben, ersetzt oder erstattet. |
| retail price (landing) / list price (price pages) | regulärer Preis / Listenpreis |
| digital goods | digitale Waren |
| plan / subscription | Tarif / Abo |
| market (on price pages) | Land |
| Is Valstara legit? | Ist Valstara seriös? |
| partner programme / commission | Partnerprogramm / Provision |
| privacy notice / Terms / Storage | Datenschutzerklärung / Nutzungsbedingungen / Speicher im Browser |

## Price pages

The German search copy follows E11.10-03's rules: the search phrase first, a title of at most 60 characters and a description of at most 155, unique on every page, and only the page's own data.

- **The phrases.** German, Austrian and Swiss searchers write "<service> Preis", "<service> Preise", "<service> Kosten" and "<service> Preiserhöhung". The titles say "Kosten" for the services searched mostly that way (`costServices`: ChatGPT, LinkedIn Premium, Netflix, Spotify Premium and YouTube Premium) and "Preis" for the rest: "Netflix: Kosten in Deutschland (2026)", "Notion: Preis in Deutschland (2026)". The service hub is "Netflix: Preise nach Land (2026)", and the description opens with the question people type, "Was kostet Netflix in Deutschland?", then the prices. "Preiserhöhung" is not in any title, because the page title is the same with or without a recorded change; the intro says "stieg" or "sank" where one is recorded, and the price-history lines say "erhöht". Nothing targets the cheap, student, gift-card or key searches, and no title, heading, description or intro says "günstig", "billig", "Rabatt", "Deal" or "sparen".
- **The service name opens every title and heading** with a colon after it ("YouTube Premium: Preise …"). A German compound ("YouTube-Premium-Preise") would break the catalogue name, which the SEO check requires at the start.
- **Lengths.** Measured on 2026-12-23 by running the templates through the site's own price builder (`createPriceSite`) and its search-copy check (`checkPriceSearchCopy`) on the committed price data, all 422 price views. Every title fits 60 characters and every description fits 155 (the longest is 155), and every title, description and intro is unique. The title-length check covers every page kind.

  Each key lists its wordings best first, and the page takes the first that fits: 31 of 380 service × country pages and 1 of 19 service hubs leave out "— Valstara", and one page ("Amazon Prime / Prime Video: Preis im Vereinigten Königreich") also leaves out the year.
- **Country names.** `markets.md` gives each market its German name, which E11.10-06a and E11.10-07 put into `config/markets.json`. The site passes the templates a market's name, in English or, once that is built, in German. The German templates turn it into German themselves, with the right article and preposition ("im Vereinigten Königreich", "in der Schweiz", "Die USA liegen …"), from the `germanMarkets` list in `copy/prices.md`. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through one price copy key that E11.10-07 builds in (D-153). In German that key returns the `name` column of `germanMarkets` ("Vereinigtes Königreich", "Niederlande", "USA"), and alphabetical lists are sorted by the German name. The monthly report's most and least expensive markets print the plain name, so that sentence needs no article ("Am teuersten: Schweiz (…)"). Since the templates add every article themselves, the "German in a sentence" column of `markets.md` stays empty.
- **Dates and decimals.** The German module writes its own dates ("14. November 2026") and decimal commas ("12,5 %"), because its functions call their own helpers.
