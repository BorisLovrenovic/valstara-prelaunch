# Polish translation (E11.10-10)

The Polish text of the whole site and every email, written by the tech lead. E11.10-11 builds it into the site's copy, content and email renderers, exactly as written. Nothing here is live until `pl` is listed in `config/languages.json` and `site.languages` is on.

**Approval.** ADR-034 and P15 (d) need the founder's approval of this translation before E11.10-11 lists `pl` in `config/languages.json`. The founder approves the files in this folder as they are, or lists the changes they want. Until then Polish stays out of the published languages.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| Polish`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers the Polish templates use" section at the end gives any declarations the Polish functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole Polish document inside one fence, frontmatter included. JSON files are the whole Polish JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same Polish, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The Polish forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's Polish name: `Code \| English \| Polish \| Polish in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the Polish needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (` `, `⁠`), as the English does.

## Choices that apply everywhere

- **"ty", not "Pan/Pani".** Netflix, Spotify, Allegro and the Polish banks' apps speak to customers as "ty". The formal "Pan/Pani" would make every sentence pick a gender, and it reads stiff on a waitlist. The pronouns are written in lower case inside a sentence ("twój adres", "na twoją skrzynkę"), as on most Polish websites. The legal pages use "ty" as well, because the English legal pages say "you".
- **No gender for the reader.** Polish past tense and many adjectives show the reader's gender ("zapisałeś" or "zapisałaś", "gotowy" or "gotowa"). The Polish never guesses. It uses the present tense ("Jesteś na liście"), a noun as the subject ("Twój adres jest potwierdzony"), or the "-no/-to" form ("Wysłano link"). It never writes a slash form such as "zapisałeś(-aś)". People in the third person are "osoba" and "osoby" where that reads naturally ("osoby zapisane", "polecona osoba"). Role nouns in the rules and legal pages ("uczestnik", "zwycięzca", "partner") keep the general masculine form that Polish law uses.
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers. Dates read "1 października 2026" (the month in the genitive, no "r."), a month alone reads "listopad 2026", and "in November 2026" reads "w listopadzie 2026". Times keep the 24-hour clock and "UTC" ("12:00 UTC"), and the delivery promise stays "24 godzin".
- **The English-binding line** on translated legal pages: "Ta strona jest tłumaczeniem. Wiążąca jest tylko wersja angielska." Link text: "Przeczytaj wersję angielską".
- **Polish punctuation.** Quotation marks are „…”. Polish puts no space before `?`, `:`, `;` or `!`, so the copy needs no `&nbsp;` there. A dash inside a sentence is a spaced en dash ( – ), used rarely; a comma or a full stop is usually better. The em dash stays only where the English has it inside a name or code: plan names ("Spotify Premium — Individual") and the " — Valstara" title ending. Apostrophes are straight ('), as in the English, and Polish rarely needs one: a foreign name is never declined with an apostrophe ("Disney'a"), the sentence is built so the name stays as written. There are no exclamation marks, in Polish as in English.
- **Numbers inside our own functions** use Polish format: `toLocaleString('pl-PL')`, decimal commas ("12,5%", "15,99 €", "149,00 SEK"). `pl-PL` groups thousands with a no-break space only from 10 000 up ("1500", "15 000"), which is correct Polish. A percent sign follows the number with no space ("40%"), as in the English; both are correct in Polish. A no-break space goes between an amount and its currency ("15,99&nbsp;€", "149,00&nbsp;SEK").
- **Plurals.** Polish has three forms: one (1 polecenie), few (2, 3, 4, 22, 23, 24 … polecenia, but 12, 13 and 14 take the next form) and many (0, 5–21, 25 … poleceń). A Polish function that picks a plural calls `plural(n, one, few, many)` where the English tests `n === 1`. The helper is given in the module's helper section:

  ```ts
  function plural(n: number, one: string, few: string, many: string): string {
    if (n === 1) return one;
    const lastDigit = n % 10;
    const lastTwo = n % 100;
    return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
  }
  ```

  This is the only logic change a Polish function makes; everything else in the code stays as the English has it.
- **Placeholders stay in the nominative.** Polish nouns change form with their role in the sentence, and a `${...}` value cannot. So a template puts a declinable Polish noun before a name in the case the sentence needs, and the name follows it unchanged: "dla planu ${plan}", "w serwisie ${service}", "kod ${code}". A country name inside a sentence goes through the price module's own helpers ("w Polsce", "w Niemczech", "w Stanach Zjednoczonych"). A placeholder may also stand as the subject, after a colon, or in a table.
- **Sentence case** in every heading and button, as in English: "Dołącz do listy oczekujących", never "Dołącz Do Listy Oczekujących".
- **"Valstara" is feminine and keeps its form** ("Valstara jest niezależnym sprzedawcą", "Czy Valstara jest wiarygodna?"). It is never declined ("Valstary", "w Valstarze"), so the brand name always reads the same. Where a sentence needs another case, a noun carries it: "w sklepie Valstara", "od sklepu Valstara", "lista oczekujących Valstara".
- **"Potrójna gwarancja" keeps its base form where it becomes a link.** The landing page turns the guarantee's name into a link by finding the exact name in the sentence (`src/components/landing/guarantee-text.astro`). A changed ending ("Potrójną gwarancją") would not be found, and the link would disappear. So every sentence that passes through that component uses "Potrójna gwarancja" unchanged: `landingCopy.hero.lead`, `hero.cards.guarantee`, `faq.answers.price` and `faq.answers.delivery`. Other text may change its ending as normal Polish needs.
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors. "Trust Ledger" keeps its name, as a product name; the first time a page uses it, the sentence around it says what it is ("nasz publiczny rejestr").
- **How the three skill sets were applied.** Each text has one Polish version that reads as if it were written in Polish. It follows the copywriting, copy-editing, CRO, Ogilvy, better-writing, stop-slop, landing-page, marketing-psychology and humanizer rules of the epic's three pinned skill sets: the reader's words, facts before adjectives, one idea per sentence, the actor named ("Wyślemy ci link", not "Link zostanie wysłany"), verb-first buttons, no stock phrases, no stacked threes or fragment drumbeats, no em dashes in short copy, and no urgency the facts do not support. C's scripts score English only, so they were not run, as E11.10-06 says.

## Words used the same way everywhere

| English | Polish |
|---|---|
| waitlist / Join the waitlist | lista oczekujących / Dołącz do listy oczekujących |
| member (of the waitlist) | osoba zapisana (plural: osoby zapisane) |
| confirm, verify (an email) | potwierdzić (button: Potwierdź) |
| early access / public launch | wcześniejszy dostęp / oficjalny start |
| referral, refer / referral link / referral code | polecenie, polecić / link polecający / kod polecający |
| a referred friend / your referrals | polecona osoba / twoje polecenia |
| confirmed referral | potwierdzone polecenie |
| coupon / first order | kupon / pierwsze zamówienie |
| leaderboard | ranking |
| giveaway / giveaway rules | losowanie nagród / regulamin losowania |
| entry / entries (in the giveaway) | los / losy (1 los, 2 losy, 5 losów) |
| draw / drawn | losowanie / wylosowany |
| prize / winner | nagroda / zwycięzca |
| No purchase necessary / 18 and over | Zakup nie jest wymagany / Od 18 lat |
| 18 or older (inside a sentence) | mieć ukończone 18 lat |
| Triple Guarantee | Potrójna gwarancja |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Dostawa w ciągu 24 godzin. / Twoja płatność i dane pod ochroną. / Rozwiązanie problemu, wymiana albo zwrot pieniędzy. |
| retail price (landing) / list price (price pages) | oficjalna cena (both: every Polish reader understands it, so the English split is not needed) |
| below list price | poniżej oficjalnej ceny |
| digital goods | dobra cyfrowe |
| plan / subscription | plan / subskrypcja |
| market (on price pages) | kraj |
| Is Valstara legit? | Czy Valstara jest wiarygodna? |
| partner programme / partner / commission | program partnerski / partner / prowizja |
| referred customers (partner programme) | klienci z polecenia |
| privacy notice / Terms / Storage | polityka prywatności / regulamin / dane w przeglądarce |
| status link / status page | link do statusu / strona statusu |
| unsubscribe | wypisz się |
| sourced / verified supplier | pochodzący od / zweryfikowany dostawca |
| warranty / replacement / refund | gwarancja / wymiana / zwrot pieniędzy |
| support | obsługa klienta |
| provider (Netflix, Spotify: the service a product comes from) | marka |
| a Trust Ledger entry (one month's) | wydanie |
| marketing email(s) | e-maile marketingowe |
| email (the message) / email address | e-mail / adres e-mail |
| security check | weryfikacja bezpieczeństwa |
| bundle (a giveaway prize's contents) | pakiet |
| partner dashboard / asset kit | panel partnera / zestaw materiałów |
| pre-launch campaign | kampania przed startem |
| the handover to the store | przekazanie do sklepu |

## Price pages

The Polish search copy follows E11.10-03's rules: the search phrase first, a description of at most 155 characters, unique on every page, and only the page's own data.

- **The phrases.** Polish searchers write "<service> cena", "<service> ceny", "<service> cennik" and "ile kosztuje <service>". So a page's title and heading are "Netflix: cena w Polsce (listopad 2026)", the service hub's "Netflix: ceny według krajów (listopad 2026)", and the descriptions open with the question searchers type: "Ile kosztuje Netflix w Polsce? Cennik z oficjalnymi cenami w lokalnej walucie, sprawdzonymi 14 listopada 2026." "Cennik" (price list), the third phrase, follows in the description of every page and service hub. The one price-increase search ("<service> podwyżka") is met where a page has a recorded change: the price-history lines say "Podwyżka z … do …" and "Obniżka z … do …". No title targets it, because a page's title is the same with or without a change. Nothing targets the cheap, student, gift-card or key searches, and no title, heading, description or intro says "tani", "taniej", "tanio", "promocja", "rabat", "zniżka" or "oszczędź". The comparison table's "Najtańszy" names the cheapest country and is the one exception.
- **The service name opens every title and heading**, followed by a colon ("YouTube Premium: cena …"). The SEO check requires the catalogue name at the start, and "Cena YouTube Premium" would break that.
- **Lengths.** The templates were run through the site's own price builder (`createPriceSite`) against the committed price data, with the Polish country names in place. Every title and every description is unique. Every description fits 155 characters (the longest is 149: the Amazon Prime / Prime Video service hub). Three page kinds have titles over 60 characters:
  - **One service in one country:** 29 of 128 titles are over 60, up to 86 characters (English: up to 82, 97 over). The longest is "Amazon Prime / Prime Video: cena w Stanach Zjednoczonych (październik 2026) — Valstara".
  - **Service hubs (one service, every country):** 3 of 7 are over 60: "Amazon Prime / Prime Video: ceny według krajów (październik 2026) — Valstara" (76), and the Spotify Premium and YouTube Premium hubs (62 each).
  - **Market hubs (one country, every service):** 2 of 20 are over 60: "Ceny subskrypcji w Wielkiej Brytanii (listopad 2026) — Valstara" (63) and "Ceny subskrypcji w Stanach Zjednoczonych (listopad 2026) — Valstara" (67).

  The title-length check is switched off for exactly these three kinds until the founder picks their wording: service × country pages (P-020), service hubs (P-024) and market hubs (P-028). The Polish follows that pick. The kinds the check still covers fit 60: the `/prices` index (52 characters) and the monthly report (44).
- **Country names.** `markets.md` gives each market its Polish name, which E11.10-11 puts into `config/markets.json` as `names.pl`. The site passes the templates a market's name in Polish, and the templates put it in the right case themselves ("w Polsce", "we Francji", "w Stanach Zjednoczonych"), and the rank sentence opens with the plain name and "to" ("Niemcy to 2. najdroższy …"), so no verb has to change with the country, from the `polishMarkets` list in `copy/prices.md`. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through the price copy key `pricesCopy.marketName` (D-153), which returns the Polish name ("Wielka Brytania", "Stany Zjednoczone"); alphabetical lists sort by the Polish name. The monthly report's most and least expensive markets print the plain name after a colon, so that sentence needs no other case ("Najdrożej: Szwajcaria (…)"). Since the templates add every case themselves, the "Polish in a sentence" column of `markets.md` stays empty. A market removed from the config keeps its English ledger name (D-155 Q2); `inMarket` prints it after "w", unchanged.
- **Dates, decimals and prices.** The Polish module writes its own dates ("14 listopada 2026", "listopad 2026", "w listopadzie 2026"), decimal commas ("12,5%", "149,00 SEK") and a no-break space between an amount and its currency code, because its functions call their own helpers.
