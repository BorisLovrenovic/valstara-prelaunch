# Italian translation (E11.10-14)

The Italian text of the whole site and every email, written by the tech lead. E11.10-15 builds it into the site's copy, content and email renderers, exactly as written. Nothing here is live until `it` is listed in `config/languages.json` and `site.languages` is on.

**Approval.** The founder reads this translation and approves it or lists the changes they want (P15 (d), ADR-034). The pre-PR review comes first: a fresh session that did not write the text reads it against the English. Italian stays out of `config/languages.json` until the founder's approval is recorded.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| Italian`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers the Italian templates use" section at the end gives any declarations the Italian functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole Italian document inside one fence, frontmatter included. JSON files are the whole Italian JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same Italian, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The Italian forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's Italian name: `Code \| English \| Italian \| Italian in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the Italian needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `&#32;` is a plain space at the start or end of a cell, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (` `, `⁠`), as the English does.

## Choices that apply everywhere

- **"tu", always.** Italian shops, apps and the brands we sell (Netflix, Spotify, Amazon, Apple) all speak to customers as "tu", and the legal pages do too, because the English legal pages say "you". The pronouns are lower case ("il tuo indirizzo email", "ti scriviamo").
- **No gender for the reader.** Italian adjectives and past participles show gender, and we do not know the reader's. So the Italian never writes "iscritto", "benvenuto" or "pronto" about the reader. It uses forms without gender instead: "Ti diamo il benvenuto", "Sei nella lista d'attesa", "La tua iscrizione è confermata", "chi vince", "la persona estratta". It never uses "o/a", "ə", "*" or a slash form, which screen readers spell out. Nouns for roles ("membro", "partner", "vincitore" in the rules) keep their standard form, as Italian law and usage do. The founder is "chi ha fondato Valstara", never "il fondatore" or "la fondatrice", and a founding partner's rate is "la percentuale riservata ai primi partner".
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers. Dates read "14 novembre 2026" and, for the first of a month, "1º ottobre 2026". Months are lower case. "In November 2026" reads "a novembre 2026". Times keep the 24-hour clock and "UTC" ("12:00 UTC"), and the delivery promise stays "24 ore".
- **Dates after an article.** Italian writes "il 14 novembre" but "l'8 novembre" and "l'11 novembre". A template that puts an article before a date uses the price module's `onDay` helper, or a sentence that needs no article ("Ultima verifica: 14 novembre 2026").
- **The English-binding line** on translated legal pages: "Questa pagina è una traduzione. Fa fede solo la versione inglese." Link text: "Leggi la versione inglese".
- **Italian punctuation.** No space before `?`, `:`, `;` or `!`. Quotation marks are «…». Apostrophes are straight ('), as in the English, and Italian uses many of them ("l'email", "dell'ordine", "un'altra"). A dash inside a sentence is rare; a comma, a colon or a full stop is usually better. The em dash stays only where the English has it inside a name or code: plan names ("Spotify Premium — Individual") and the " — Valstara" title ending. There are no exclamation marks, in Italian as in English.
- **Apostrophes in code.** An Italian word with an apostrophe never sits inside a single-quoted code string. A function row writes such text in backticks or double quotes (`` `dell'ordine` ``, `"l'email"`), so the code still parses.
- **Numbers inside our own functions** use Italian format: `toLocaleString('it-IT')`, decimal commas ("12,5%", "15,99 €", "149,00 SEK") and a full stop between thousands from five digits up ("15.000"). `it-IT` writes four-digit numbers without one ("1000"), which Italian style accepts; text written by hand, outside a function, uses the full stop ("Da 1.000 a 10.000"). The percent sign follows the number with no space ("40%"), as Italian style does. A no-break space goes between an amount and its currency ("15,99&nbsp;€", "149,00&nbsp;SEK"). In the content documents (Markdown and JSON) that space is a plain space, as in the German, French and Swedish documents, because those files are printed as written.
- **Plurals.** Italian has two forms, one and many, as English does: "1 invito", "2 inviti", "0 inviti". An Italian function keeps the English test (`n === 1`) and only changes the words.
- **Articles and country names.** Italian puts an article and a preposition before most country names: "in Italia", "in Germania", but "nel Regno Unito", "nei Paesi Bassi", "negli Stati Uniti". The price templates add them through the price module's helpers (`copy/prices.md`), never by writing "in" before a `${...}` country.
- **Sentence case** in every heading and button, as in English: "Iscriviti alla lista d'attesa", never "Iscriviti Alla Lista d'Attesa".
- **"Valstara" is feminine**, as "l'azienda" is ("Valstara è indipendente", "Valstara è affiliata"). Most sentences need no agreement at all, because the adjective does not change ("affidabile", "indipendente").
- **"Tripla garanzia" stays exactly like that where it becomes a link.** The landing page turns the guarantee's name into a link by finding the exact name in the sentence (`src/components/landing/guarantee-text.astro`). The name is `landingCopy.trust.name`: "Tripla garanzia". Italian does not change the noun's ending, so every sentence that passes through that component writes the name as it is: "la nostra Tripla garanzia", "con la Tripla garanzia".
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors. "Trust Ledger" keeps its name, as a product name; the first time a page uses it, the sentence around it says what it is ("il nostro registro pubblico").
- **"team" is never written.** Italian uses the English loanword "team", but `team` is on the forbidden list and the scan matches it in every language. The Italian says "noi", "partner" or names the people instead.
- **"giveaway" stays as a loanword.** Italian readers know "giveaway" from social media. The Italian avoids "concorso a premi" and "operazione a premio", because in Italy those are legal terms for prize promotions run under Italian law (DPR 430/2001). Our giveaway is one global draw under Hong Kong law (ADR-026, ADR-027), and the Italian must not suggest otherwise. "Il giveaway" is masculine.
- **How the three skill sets were applied.** Each text has one Italian version that reads as if it were written in Italian. It follows the copywriting, copy-editing, CRO, Ogilvy, better-writing, stop-slop, landing-page, marketing-psychology and humanizer rules of the epic's three pinned skill sets: the reader's words, facts before adjectives, one idea per sentence, the actor named ("Ti mandiamo un link via email", not "Un link verrà inviato"), verb-first buttons, plain words over bureaucratic Italian ("ricevere", not "pervenire"; "usare", not "utilizzare"; "per", not "al fine di"), no stock phrases, no stacked threes or fragment drumbeats, no em dashes in short copy, and no urgency the facts do not support. C's scripts score English only, so they were not run, as E11.10-06 says.

## Words used the same way everywhere

| English | Italian |
|---|---|
| waitlist / Join the waitlist | lista d'attesa / Iscriviti alla lista d'attesa |
| sign up, signup | iscriversi, iscrizione |
| member (of the waitlist) | membro (plural: membri) |
| confirm, verify (an email) | confermare (button: Conferma) |
| early access / public launch | accesso anticipato / lancio ufficiale |
| early-access wave / wave 1 | turno di accesso anticipato / turno 1 |
| referral, refer / referral link / referral code | invito, invitare / link di invito / codice di invito |
| a referred friend / your referrals | una persona che hai invitato / i tuoi inviti |
| friends (in general) | amici (the standard Italian plural for a mixed group; one friend is "una persona", or the sentence is reworded) |
| confirmed referral | invito confermato |
| coupon / first order | coupon / primo ordine |
| leaderboard | classifica |
| giveaway / giveaway rules | giveaway / regolamento del giveaway |
| entry / entries (in the giveaway) | partecipazione / partecipazioni (1 partecipazione, 2 partecipazioni) |
| draw / drawn | estrazione / estratto (a person: la persona estratta) |
| prize / winner | premio / vincitore (to the reader: "se vinci", "chi vince") |
| No purchase necessary / 18 and over | Nessun acquisto necessario / Dai 18 anni in su |
| 18 or older (inside a sentence) | di almeno 18 anni |
| Triple Guarantee | Tripla garanzia |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Consegna entro 24 ore. / Pagamento e dati protetti. / Risolto, sostituito o rimborsato. |
| retail price (landing) / list price (price pages) | prezzo di listino (both: Italian shoppers know the term, so the English split is not needed) |
| below list price | sotto il prezzo di listino |
| digital goods | beni digitali |
| plan / subscription | piano / abbonamento |
| market (on price pages) | paese (plural: paesi) |
| Is Valstara legit? | Valstara è affidabile? |
| partner programme / partner / commission | programma partner / partner / commissione |
| referred customers (partner programme) | clienti invitati |
| privacy notice / Terms / Storage | informativa sulla privacy / termini / dati salvati nel browser |
| status link / status page | link personale / pagina personale |
| unsubscribe | annullare l'iscrizione (link: Annulla l'iscrizione) |
| sourced / verified supplier | proveniente da / fornitore verificato |
| warranty / replacement / refund | garanzia / sostituzione / rimborso |
| support | assistenza |
| provider (Netflix, Spotify: the service a product comes from) | marchio |
| a Trust Ledger entry (one month's) | edizione |
| marketing email(s) | email promozionali |
| email (the message) / email address | email (feminine: "un'email", "le email") / indirizzo email |
| security check | controllo di sicurezza |
| bundle (a giveaway prize's contents) | pacchetto |
| partner dashboard / asset kit | pannello partner / kit di materiali |
| pre-launch campaign | campagna di prelancio |
| the handover to the store | il passaggio al negozio |
| the giveaway awards are resolved (every prize slot settled, including a slot left without a winner) | l'assegnazione dei premi del giveaway è conclusa (never "i premi sono assegnati" or "definiti": a slot can close without a winner) |

## Price pages

The Italian search copy follows E11.10-03's rules: the search phrase first, a title of at most 60 characters where the length check applies, a description of at most 155 characters, unique on every page, and only the page's own data.

- **The phrases.** Italian searchers write "<service> prezzo", "prezzo <service>", "quanto costa <service>" and "abbonamento <service>". So a page's title and heading are "Netflix: prezzo in Italia (novembre 2026)", the service hub's "Netflix: prezzi per paese (novembre 2026)", the market hub's "Prezzi abbonamenti in Italia (novembre 2026)", and the descriptions open with the question searchers type: "Quanto costa Netflix in Italia? Prezzi di listino in valuta locale, verificati il 14 novembre 2026." The Italian rows hold no price-increase search, so no title targets one; the price-history lines say "Aumento" and "Riduzione". Nothing targets the gift-card ("carta regalo"), key ("chiave") or student ("studenti") searches, and no title, heading, description or intro says "economico", "a poco", "sconto", "offerta" or "risparmia". The comparison table's "Il più economico" names the cheapest country and is the one exception.
- **The service name opens every title and heading**, followed by a colon ("YouTube Premium: prezzo …"). The SEO check requires the catalogue name at the start, and "Prezzo di YouTube Premium" would break that.
- **Lengths.** The templates were run through the site's own price builder (`createPriceSite`) and its search-copy check against the committed price data, with the Italian country names in place. The measured lengths are in `copy/prices.md`, under its helpers.
- **Country names.** `markets.md` gives each market its Italian name, which E11.10-15 puts into `config/markets.json` as `names.it`. The site passes the templates a market's name in Italian, and the templates add the article and preposition themselves ("nel Regno Unito", "in Svizzera", "negli Stati Uniti", "Gli Stati Uniti sono …"), from the `italianMarkets` list in `copy/prices.md`. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through the price copy key `pricesCopy.marketName` (D-153), which returns the Italian name ("Regno Unito", "Stati Uniti"); alphabetical lists sort by the Italian name. The monthly report's most and least expensive markets print the plain name, so that sentence needs no article ("Prezzo più alto: Svizzera (…)"). Since the templates add every article themselves, the "Italian in a sentence" column of `markets.md` stays empty. A market removed from the config keeps its English ledger name (D-155 Q2); the templates write "in" before it, unchanged.
- **Dates, decimals and prices.** The Italian module writes its own dates ("14 novembre 2026", "novembre 2026", "il 1º novembre 2026", "l'8 novembre 2026"), decimal commas ("12,5%", "149,00 SEK") and a no-break space between an amount and its currency code, because its functions call their own helpers.
