# Swedish translation (E11.10-12)

The Swedish text of the whole site and every email, written by the tech lead. E11.10-13 builds it into the site's copy, content and email renderers, exactly as written. Nothing here is live until `sv` is listed in `config/languages.json` and `site.languages` is on.

**Approval.** The founder reads this translation and approves it or lists the changes they want (P15 (d), ADR-034). The pre-PR review comes first: a fresh session that did not write the text reads it against the English. Swedish stays out of `config/languages.json` until the founder's approval is recorded.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| Swedish`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers the Swedish templates use" section at the end gives any declarations the Swedish functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole Swedish document inside one fence, frontmatter included. JSON files are the whole Swedish JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same Swedish, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The Swedish forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's Swedish name: `Code \| English \| Swedish \| Swedish in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the Swedish needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (`\u00a0`, `\u2060`), as the English does.

## Choices that apply everywhere

- **"du", always.** Swedish companies, banks and public agencies all speak to customers as "du", and the legal pages do too, because the English legal pages say "you". The pronouns are lower case inside a sentence ("din e-postadress", "dina lotter").
- **No gender for anyone.** Swedish verbs and most adjectives do not show gender, so this rarely comes up. Where English says "they" about one person, the Swedish names the person again ("din vän", "personen", "vinnaren"), or uses "de" for a group. It never uses "han eller hon", "hen" or a slash form.
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers. Dates read "1 oktober 2026" (no full stop after the day, month in lower case), a month alone reads "november 2026", and "in November 2026" reads "i november 2026". Times keep the 24-hour clock and "UTC" ("12:00 UTC"), and the delivery promise stays "24 timmar".
- **The English-binding line** on translated legal pages: "Den här sidan är en översättning. Bara den engelska versionen är bindande." Link text: "Läs den engelska versionen".
- **Swedish punctuation.** Quotation marks are ”…” (the same mark at both ends). Swedish puts no space before `?`, `:`, `;` or `!`. A dash inside a sentence is a spaced en dash ( – ), used rarely; a comma or a full stop is usually better. The em dash stays only where the English has it inside a name or code: plan names ("Spotify Premium — Individual") and the " — Valstara" title ending. Apostrophes are straight ('), as in the English, and Swedish rarely needs one: a genitive takes a plain "s" ("Valstaras", "Netflix pris"). There are no exclamation marks, in Swedish as in English.
- **Numbers inside our own functions** use Swedish format: `toLocaleString('sv-SE')`, decimal commas ("12,5 %", "15,99 €", "149,00 SEK"). `sv-SE` groups thousands with a no-break space from 1 000 up ("1 000", "15 000"). A percent sign is written after a no-break space ("40 %"), as Swedish style guides recommend: `\u00a0%` in code, `&nbsp;%` in the copy tables. In the content documents (Markdown and JSON) it is a plain space, as in the German and French documents, because those files are printed as written. A no-break space also goes between an amount and its currency ("15,99&nbsp;€", "149,00&nbsp;SEK").
- **Plurals.** Swedish has two forms, one and many, exactly as English does: "1 lott", "2 lotter", "0 lotter". A Swedish function keeps the English test (`n === 1`) and only changes the words. No function needs any other logic.
- **Placeholders keep their place in the sentence.** Swedish nouns do not change form for their role in a sentence, so a `${...}` value can stand anywhere English puts it. Swedish word order sometimes moves a placeholder ("I november 2026 höjdes priset"), which is fine: the placeholder stays exactly as written. A country name follows "i" unchanged: "i Sverige", "i Storbritannien", "i USA".
- **Sentence case** in every heading and button, as in English: "Gå med i väntelistan", never "Gå Med I Väntelistan".
- **"Valstara" is a company name and takes the normal genitive "s"** ("Valstaras villkor"). Words that describe it are neuter, as for "företaget" ("Valstara är oberoende", "Är Valstara seriöst?").
- **"Trippelgaranti" stays exactly like that where it becomes a link.** The landing page turns the guarantee's name into a link by finding the exact name in the sentence (`src/components/landing/guarantee-text.astro`). The name is `landingCopy.trust.name`: "Trippelgaranti". The page splits the sentence on that text, so a longer form ("Trippelgarantin", "Trippelgarantins") would leave a stray ending after the link. Every sentence that passes through that component therefore writes "vår Trippelgaranti" (a possessive takes the short form in Swedish): `landingCopy.hero.lead`, `hero.cards.guarantee` and every answer in `landingCopy.faq.answers`. Elsewhere the definite form "Trippelgarantin" is normal Swedish and is used where the sentence needs it.
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors. "Trust Ledger" keeps its name, as a product name; the first time a page uses it, the sentence around it says what it is ("vår offentliga redovisning").
- **"team" is never written.** Swedish uses the English loanword "team", but `team` is on the forbidden list and the scan matches it in every language. The Swedish says "vi", "partner" or names the people instead.
- **How the three skill sets were applied.** Each text has one Swedish version that reads as if it were written in Swedish. It follows the copywriting, copy-editing, CRO, Ogilvy, better-writing, stop-slop, landing-page, marketing-psychology and humanizer rules of the epic's three pinned skill sets: the reader's words, facts before adjectives, one idea per sentence, the actor named ("Vi mejlar dig en länk", not "En länk kommer att skickas"), verb-first buttons, plain words over officialese ("få", not "erhålla"; "använda", not "nyttja"), no stock phrases, no stacked threes or fragment drumbeats, no em dashes in short copy, and no urgency the facts do not support. C's scripts score English only, so they were not run, as E11.10-06 says.

## Words used the same way everywhere

| English | Swedish |
|---|---|
| waitlist / Join the waitlist | väntelista / Gå med i väntelistan |
| member (of the waitlist) | medlem (plural: medlemmar) |
| confirm, verify (an email) | bekräfta (button: Bekräfta) |
| early access / public launch | tidig tillgång / den officiella lanseringen |
| referral, refer / referral link / referral code | värvning, värva / värvningslänk / värvningskod |
| a referred friend / your referrals | en vän du har värvat / dina värvningar |
| confirmed referral | bekräftad värvning |
| coupon / first order | kupong / första beställning |
| leaderboard | topplista |
| giveaway / giveaway rules | utlottning / regler för utlottningen |
| entry / entries (in the giveaway) | lott / lotter (1 lott, 2 lotter) |
| draw / drawn | dragning / dragen (a winner: utsedd) |
| prize / winner | vinst / vinnare ("pris" means price, so a prize is always "vinst") |
| No purchase necessary / 18 and over | Inget köp krävs / Från 18 år |
| 18 or older (inside a sentence) | 18 år eller äldre |
| Triple Guarantee | Trippelgaranti (definite: Trippelgarantin) |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Levererat inom 24 timmar. / Din betalning och dina uppgifter är skyddade. / Löst, ersatt eller återbetalt. |
| retail price (landing) / list price (price pages) | ordinarie pris (both: every Swedish shopper knows the term, so the English split is not needed) |
| below list price | under ordinarie pris |
| digital goods | digitala varor |
| plan / subscription | abonnemang (both) |
| market (on price pages) | land (plural: länder) |
| Is Valstara legit? | Är Valstara seriöst? |
| partner programme / partner / commission | partnerprogram / partner / provision |
| referred customers (partner programme) | värvade kunder |
| privacy notice / Terms / Storage | integritetspolicy / villkor / lagring i webbläsaren |
| status link / status page | statuslänk / statussida |
| unsubscribe | avregistrera dig (link: Avregistrera dig) |
| sourced / verified supplier | köpt från / verifierad leverantör |
| warranty / replacement / refund | garanti / ersättning / återbetalning |
| support | kundtjänst |
| provider (Netflix, Spotify: the service a product comes from) | varumärke |
| a Trust Ledger entry (one month's) | utgåva |
| marketing email(s) | marknadsföringsmejl |
| email (the message) / email address | mejl / e-postadress ("e-post" for email as a channel) |
| security check | säkerhetskontroll |
| bundle (a giveaway prize's contents) | paket |
| partner dashboard / asset kit | partnerpanel / materialpaket |
| pre-launch campaign | kampanjen före lanseringen |
| the handover to the store | överlämningen till butiken |

## Price pages

The Swedish search copy follows E11.10-03's rules: the search phrase first, a title of at most 60 characters where the length check applies, a description of at most 155 characters, unique on every page, and only the page's own data.

- **The phrases.** Swedish searchers write "<service> pris", "<service> priser", "vad kostar <service>" and, for Netflix, "<service> kostnad". So a page's title and heading are "Netflix pris i Sverige (november 2026)", the service hub's "Netflix priser per land (november 2026)", and the descriptions open with the question searchers type: "Vad kostar Netflix i Sverige? Se ordinarie priser i lokal valuta, senast kontrollerade 14 november 2026." Nothing targets the gift-card ("presentkort") or student searches, and no title, heading, description or intro says "billig", "billigt", "billigast", "rea", "rabatt" or "spara". The comparison table's "Billigast" names the cheapest country and is the one exception.
- **The service name opens every title and heading.** The SEO check requires the catalogue name at the start, and Swedish puts it there naturally ("YouTube Premium pris …").
- **Lengths.** The templates were run through the site's own price builder (`createPriceSite`) against the committed price data, with the Swedish country names in place. The measured lengths are in `copy/prices.md`, under its helpers.
- **Country names.** `markets.md` gives each market its Swedish name, which E11.10-13 puts into `config/markets.json` as `names.sv`. Swedish country names do not change form in a sentence ("i Sverige", "i Storbritannien"), so the "Swedish in a sentence" column of `markets.md` stays empty. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through the price copy key `pricesCopy.marketName` (D-153), which returns the Swedish name ("Storbritannien", "USA"); alphabetical lists sort by the Swedish name. A market removed from the config keeps its English ledger name (D-155 Q2); `marketName` and the templates print it unchanged.
- **Dates, decimals and prices.** The Swedish module writes its own dates ("14 november 2026", "november 2026"), decimal commas ("12,5 %", "149,00 SEK") and a no-break space between an amount and its currency code, because its functions call their own helpers.
