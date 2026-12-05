# French translation (E11.10-08)

The French text of the whole site and every email, written by the tech lead. E11.10-09 builds it into the site's copy, content and email renderers, exactly as written. Nothing here is live until `fr` is listed in `config/languages.json` and `site.languages` is on.

**Approval.** ADR-034 says the founder approves each translation before its build ticket lists the language. The pre-PR review reads this translation against the English first; then the founder approves it or lists changes. The approval is recorded in the pull request.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| French`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers the French templates use" section at the end gives any declarations the French functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole French document inside one fence, frontmatter included. JSON files are the whole French JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same French, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The French forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's French name: `Code \| English \| French \| French in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the French needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (`\u00a0`, `\u2060`), as the English does.

## Choices that apply everywhere

- **"vous", never "tu".** French shops, banks and the brands we sell (Netflix, Spotify, Apple) say "vous" to French customers, and a brand whose whole promise is trust should too. Warmth comes from short, plain sentences, not from "tu". The legal pages use "vous" as well.
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers. Dates read "1er octobre 2026" and "14 novembre 2026", times keep the 24-hour clock and "UTC" ("12:00 UTC"), and the delivery promise stays "24 heures".
- **The English-binding line** on translated legal pages: "Cette page est une traduction. Seule la version anglaise fait foi." Link text: "Lire la version anglaise".
- **French punctuation.** A no-break space goes before `?`, `:` and `;`, before `%` and `€` after a number, and inside « guillemets ». In the copy tables it is written `&nbsp;` (in code, ` `). In the content documents (Markdown and JSON) it is a plain space, as in the German documents, because those files are printed as written and an `&nbsp;` would show in JSON text. Quotation marks are « … ». Apostrophes are straight ('), as in the English source. There are no exclamation marks, in French as in English.
- **Numbers inside our own functions** use French format: `toLocaleString('fr-FR')`, "1 500 €", "15,99 €", "40 %", decimal commas ("12,5 %"). `fr-FR` groups thousands with a narrow no-break space, which is correct French.
- **Plurals.** French puts 0 and 1 in the singular ("0 parrainage", "1 parrainage", "2 parrainages"). A French function that picks a plural therefore tests `n > 1` where the English tests `n === 1`. Where the French noun is the same in the singular and the plural ("mois", "pays"), the French needs no test at all and writes the noun once. These are the only logic changes a French function makes; everything else in the code stays as the English has it.
- **Elision.** "de", "le", "la", "que" and "ce" change before a vowel ("d'Apple Music", "l'abonnement"). A template never puts one of these words directly before a `${...}` placeholder whose value can start with a vowel; it rewords the sentence instead (a colon, or the name first), or the price module's own helpers add the right form.
- **Sentence case** in every heading and button, as in English: "Rejoindre la liste d'attente", never "Rejoindre la Liste d'Attente".
- **"Valstara" is masculine** ("Valstara est-il fiable ?", "Valstara a été fondé"), like a shop's name.
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors. "Trust Ledger" keeps its name, as a product name; the first time a page uses it, the sentence around it says what it is ("notre registre public").
- **Inclusive writing.** French nouns for people are gendered. We use forms that need no gender where they read naturally ("les membres", "les personnes inscrites", "chaque membre"), and never the "·e" point médian, which screen readers spell out.

## Words used the same way everywhere

| English | French |
|---|---|
| waitlist / Join the waitlist | liste d'attente / Rejoindre la liste d'attente |
| member (of the waitlist) | membre |
| confirm, verify (an email) | confirmer |
| early access / public launch | accès anticipé / lancement officiel |
| referral, refer / referral link / referral code | parrainage, parrainer / lien de parrainage / code de parrainage |
| a referred friend / your referrals | un ami parrainé / vos parrainages |
| coupon / first order | bon de réduction / première commande |
| leaderboard | classement |
| giveaway / giveaway rules / entry / draw | jeu-concours / règlement du jeu-concours / participation / tirage au sort |
| prize / winner | lot / gagnant |
| No purchase necessary / 18 and over | Sans obligation d'achat / 18 ans et plus |
| Triple Guarantee | Triple garantie |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Livré sous 24 heures. / Votre paiement et vos données, protégés. / Résolu, remplacé ou remboursé. |
| retail price (landing) / list price (price pages) | prix public / prix officiel |
| below list price | sous le prix officiel |
| digital goods | biens numériques |
| plan / subscription | formule / abonnement |
| market (on price pages) | pays |
| Is Valstara legit? | Valstara est-il fiable&nbsp;? |
| partner programme / partner / commission | programme partenaires / partenaire / commission |
| referred customers (partner programme) | clients parrainés |
| privacy notice / Terms / Storage | politique de confidentialité / conditions d'utilisation / stockage dans le navigateur |
| status link / status page | lien de suivi / page de suivi |
| unsubscribe | se désabonner |
| sourced / verified supplier | provenant de / fournisseur vérifié |
| warranty / replacement / refund | garantie / remplacement / remboursement |
| support | assistance |
| provider (Netflix, Spotify: the service a product comes from) | marque |
| a Trust Ledger entry (one month's) | édition |
| marketing email(s) | e-mails promotionnels |
| security check | contrôle de sécurité |
| bundle (a giveaway prize's contents) | pack |
| 18 or older (inside a sentence) | 18 ans ou plus |
| partner dashboard / asset kit | tableau de bord / kit de partage |
| pre-launch campaign | campagne de prélancement |
| the handover to the store | le transfert vers la boutique |

## Price pages

The French search copy follows E11.10-03's rules: the search phrase first, a description of at most 155 characters, unique on every page, and only the page's own data.

- **The phrases.** French, Swiss and Belgian searchers write "<service> prix", "prix <service>", "abonnement <service>" and "combien coûte <service>", sometimes with the country ("netflix prix suisse"). So a page's title and heading are "Netflix : prix en France (novembre 2026)", the service hub's "Netflix : prix par pays (novembre 2026)", and the descriptions open with the question searchers type: "Combien coûte Netflix en France ? Prix officiels en monnaie locale, vérifiés le 14 novembre 2026." The French rows hold no price-increase search, so no title targets one; the price-history lines say "Hausse" and "Baisse". Nothing targets the cheap, student or gift-card searches, and no title, heading or description says "pas cher", "moins cher" (except the comparison table's "Le moins cher", which names the cheapest country), "promo", "réduction" or "économiser".
- **The service name opens every title and heading**, followed by a no-break space and a colon ("YouTube Premium : prix …"). The SEO check requires the catalogue name at the start, and "Prix YouTube Premium" would break that.
- **Lengths.** The templates were run against the committed price data with French country names in place, and the SEO check passes. Every description fits 155 characters (the longest is 133). Three page kinds have titles over 60 characters, measured by page kind:
  - **One service in one country:** 31 of 128 titles are over 60, up to 74 characters (English: up to 82, 97 over; German: up to 88, 142 over). The longest is "Amazon Prime / Prime Video : prix aux États-Unis (octobre 2026) — Valstara".
  - **Service hubs (one service, every country):** 1 of 7 is over 60, at 68 characters: "Amazon Prime / Prime Video : prix par pays (octobre 2026) — Valstara".
  - **Market hubs (one country, every service):** 2 of 20 are over 60, at 62 characters each: "Prix des abonnements aux États-Unis (novembre 2026) — Valstara" and "Prix des abonnements au Royaume-Uni (novembre 2026) — Valstara".

  The title-length check is switched off for exactly these three kinds until the founder picks their wording: service × country pages (P-020), service hubs (P-024) and market hubs (P-028). The French follows that pick. The kinds the check still covers fit 60: the `/prices` index (55 characters) and the monthly report (55).
- **Country names.** `markets.md` gives each market its French name, which E11.10-09 puts into `config/markets.json` as `names.fr`. The site passes the templates a market's name in French, and the templates add the article and preposition themselves ("au Royaume-Uni", "en Suisse", "aux Pays-Bas", "Les États-Unis sont …"), from the `frenchMarkets` list in `copy/prices.md`. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through the price copy key `pricesCopy.marketName` (D-153), which returns the French name ("Royaume-Uni", "États-Unis"); alphabetical lists sort by the French name. The monthly report's most and least expensive markets print the plain name, so that sentence needs no article ("Le plus cher : Suisse (…)"). Since the templates add every article themselves, the "French in a sentence" column of `markets.md` stays empty. A market removed from the config keeps its English ledger name (D-155 Q2); `inMarket` prints it after "en", unchanged.
- **Dates, decimals and prices.** The French module writes its own dates ("1er novembre 2026", "14 novembre 2026"), decimal commas ("12,5 %", "149,00 SEK") and a no-break space between an amount and its currency code, because its functions call their own helpers.
