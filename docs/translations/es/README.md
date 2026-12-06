# Spanish translation (E11.10-16)

The Spanish text of the whole site and every email, written by the tech lead. E11.10-17 builds it into the site's copy, content and email renderers, exactly as written. Nothing here is live until `es` is listed in `config/languages.json` and `site.languages` is on.

**Approval.** The founder reads this translation and approves it or lists the changes they want (P15 (d), ADR-034). The pre-PR review comes first: a fresh session that did not write the text reads it against the English. Spanish stays out of `config/languages.json` until the founder's approval is recorded.

## The files

| Folder | One file for | What it holds |
|---|---|---|
| `copy/` | each `src/copy/<module>.ts` | A table, one row per key in source order: `Key \| English \| Spanish`. A function row shows the code: parameters, `${...}` placeholders and logic stay; only the words change. A "Helpers the Spanish templates use" section at the end gives any declarations the Spanish functions use. |
| `content/` | each visitor-facing file in `src/content/` | The whole Spanish document inside one fence, frontmatter included. JSON files are the whole Spanish JSON. |
| `email/` | each email template in `src/server/email/template-copy.ts` | Its subject, preheader and body rows. They are the same keys, with the same Spanish, as in `copy/`. |
| `forbidden.md` | `docs/brand/copy-rules.md` | The Spanish forbidden strings, for the scan. |
| `markets.md` | `config/markets.json` | Each market's Spanish name: `Code \| English \| Spanish \| Spanish in a sentence`. |

Each file opens with its English source path, the git blob hash of the English it was translated from, and the language. If the English changes, its blob hash changes, and the Spanish needs the same change.

How to read the tables: `\|` is a `|`, `\` before a character means that character as written, `&nbsp;` is a no-break space, `&#8288;` is a word joiner, `&#32;` is a plain space at the start or end of a cell, `<br>` is a line break, and `*(empty)*` is an empty string. In code, these are written as escapes (`\u00a0`, `\u2060`), as the English does.

## Choices that apply everywhere

- **Spanish from Spain.** Spain is the only Spanish-speaking market the site serves (`config/markets.json`), so the words are the ones used in Spain: "móvil", "ordenador", "enlace".
- **"tú", always.** Spanish shops, apps and the brands we sell (Netflix, Spotify, Amazon, Apple) all speak to customers as "tú", and the legal pages do too, because the English legal pages say "you". The pronouns are lower case ("tu email", "te escribimos").
- **No gender for the reader.** Spanish adjectives and past participles show gender, and we do not know the reader's. So the Spanish never writes "inscrito", "bienvenido", "listo" or "seguro" about the reader. It uses forms without gender instead: "Te damos la bienvenida", "Ya estás en la lista de espera", "Tu registro está confirmado", "quien gane", "la persona ganadora". It never uses "o/a", "@", "x", "e" endings or a slash, which screen readers spell out. Nouns that are the same for everyone ("miembro", "partner", "persona") are used freely. The founder is "quien fundó Valstara", never "el fundador", and a founding partner's rate is "la comisión reservada a los primeros partners".
- **Legal and consent wording is translated sentence for sentence**: privacy, storage, terms, the giveaway rules, the marketing opt-in, the partner name-sharing notice and the guarantee's promises. Nothing is shortened, merged or added.
- **Every figure, date, time and condition is unchanged.** On the rules, guarantee, `/legit` and `/about` pages each section has exactly the English numbers. Dates read "14 de noviembre de 2026" and "1 de octubre de 2026" (Spanish writes the first of the month as a plain "1"). Months are lower case. "In November 2026" reads "en noviembre de 2026", and a date in a sentence takes "el": "el 14 de noviembre de 2026". Times keep the 24-hour clock and "UTC" ("12:00 UTC"), and the delivery promise stays "24 horas".
- **The English-binding line** on translated legal pages: "Esta página es una traducción. Solo es vinculante la versión en inglés." Link text: "Leer la versión en inglés".
- **Spanish punctuation.** Questions open with "¿" and close with "?". There are no exclamation marks, in Spanish as in English, so there is no "¡" either. No space before `?`, `:`, `;` or `.`. Quotation marks are «…». A dash inside a sentence is rare; a comma, a colon or a full stop is usually better. The em dash stays only where the English has it inside a name or code: plan names ("Spotify Premium — Individual") and the " — Valstara" title ending.
- **Numbers** follow the Spanish Academy (RAE) and `toLocaleString('es-ES')`: decimal commas ("12,5", "15,99"), a full stop between thousands from five digits up ("15.000"), and no separator in four-digit numbers ("1000", "De 1000 a 10.000"). Text written by hand follows the same rule, so a page never mixes "1000" and "1.000".
- **Percent and currency signs** follow the number after a no-break space: "40&nbsp;%", "12,5&nbsp;%", "15,99&nbsp;€", "149,00&nbsp;SEK". In the copy tables the space is `&nbsp;` (in code, `\u00a0`). In the content documents (Markdown and JSON) it is a plain space, as in the German, French and Italian documents, because those files are printed as written.
- **Euro amounts in our own words** put the sign after the number: "unos 500&nbsp;€", never "€500". The English "€" before a number becomes Spanish order in every text and function.
- **Plurals.** Spanish has two forms, one and many, as English does: "1 invitación", "2 invitaciones", "0 invitaciones". A Spanish function keeps the English test (`n === 1`) and only changes the words.
- **Country names and "en".** Spanish writes "en España", "en Alemania", "en Estados Unidos", but "en el Reino Unido" and "en los Países Bajos". The price templates add the article themselves, through the price module's helpers (`copy/prices.md`), never by writing "en el" before a `${...}` country.
- **Sentence case** in every heading and button, as in English: "Únete a la lista de espera", never "Únete a la Lista de Espera".
- **Buttons.** A button that does something for the reader is an infinitive, and says "mi" or "me" where it names the reader's own thing, whether or not the English says "your": "Confirmar mi email", "Abrir mi panel de partner", "Pedir un enlace nuevo a mi panel", "Enviarme un enlace nuevo". The call to join is the one exception, an invitation in the "tú" imperative: "Únete a la lista de espera".
- **"Valstara" is feminine**, as "la empresa" and "la tienda" are ("Valstara es independiente", "Valstara está registrada"). Most sentences need no agreement at all, because the adjective does not change ("independiente", "fiable").
- **"Triple garantía" is written exactly like that, wherever it appears.** The landing page turns the guarantee's name into a link by finding the exact name in the sentence (`src/components/landing/guarantee-text.astro`). The name is `landingCopy.trust.name`: "Triple garantía". So every sentence that passes through that component writes it as it is, with its capital T, also in the middle of a sentence: "nuestra Triple garantía", "con la Triple garantía".
- **Names stay as they are**: brands, products, plans ("Spotify Premium — Individual"), "Valstara", "Trust Ledger", "3NITY Digital Limited", email addresses, URLs and anchors. "Trust Ledger" keeps its name, as a product name; the first time a page uses it, the sentence around it says what it is ("nuestro registro público").
- **"equipo" is never written.** "Team" is on the forbidden list in every language, and "equipo" is its Spanish word. The Spanish says "nosotros", "partners" or names the people instead. "equipo" also means a computer in Spain; the Spanish says "ordenador" or "dispositivo" there.
- **"sorteo" for the giveaway, and "bases" for its rules.** "Sorteo" is the word every Spanish reader knows for a giveaway, and "bases del sorteo" is how Spanish promotions name their rules. Our giveaway is one global draw under Hong Kong law (ADR-026, ADR-027), so the Spanish never names a Spanish authority, notary or tax, and never says the draw follows Spanish rules. Because "sorteo" means both the giveaway and the draw itself, a sentence that needs both says "el sorteo" once and names the day: "El sorteo se celebra el 9 de octubre de 2027".
- **How the three skill sets were applied.** Each text has one Spanish version that reads as if it were written in Spanish. It follows the copywriting, copy-editing, CRO, Ogilvy, better-writing, stop-slop, landing-page, marketing-psychology and humanizer rules of the epic's three pinned skill sets: the reader's words, facts before adjectives, one idea per sentence, the person who acts named ("Te enviamos un enlace por email", not "Se enviará un enlace"), buttons that start with a verb, plain words over bureaucratic Spanish ("usar", not "utilizar"; "para", not "con el fin de"; "recibir", not "proceder a la recepción"), no stock phrases, no stacked threes or drumbeat fragments, no em dashes in short copy, and no urgency the facts do not support. C's scripts score English only, so they were not run, as E11.10-06 says.

## Words used the same way everywhere

| English | Spanish |
|---|---|
| waitlist / Join the waitlist | lista de espera / Únete a la lista de espera |
| join (the waitlist) / signup (the act) | unirte / registro ("tu registro", "Los registros están en pausa") |
| member (of the waitlist) | miembro (the same word for everyone: "cada miembro", "los miembros") |
| place (on the waitlist) | plaza ("tu plaza en la lista de espera", "Tu plaza está confirmada"), never "puesto", which reads as a rank |
| rank (leaderboard, member page, partner dashboard and digest) | puesto ("Tu puesto", "Sin puesto por ahora") |
| confirm, verify (an email) | confirmar (button: Confirmar mi email) |
| early access / public launch | acceso anticipado / lanzamiento oficial |
| early-access wave / wave 1 | tanda de acceso anticipado / tanda 1 |
| referral, refer / referral link / referral code | invitación, invitar / enlace de invitación / código de invitación |
| a referred friend / your referrals | una persona a la que has invitado / tus invitaciones |
| friends (in general) | amigos (the standard Spanish plural for a mixed group; one friend is "una persona", or the sentence is reworded) |
| confirmed referral | invitación confirmada |
| coupon / first order | cupón / primer pedido |
| leaderboard | clasificación |
| giveaway / giveaway rules | sorteo / bases del sorteo |
| entry / entries (in the giveaway) | participación / participaciones (1 participación, 2 participaciones) |
| draw (the event) / to draw | sorteo / sortear (a person: la persona elegida en el sorteo) |
| prize / winner | premio / ganador (to the reader: "si ganas", "quien gane", "la persona ganadora") |
| No purchase necessary / 18 and over | Sin obligación de compra / 18 años o más |
| 18 or older, 13 and over (inside a sentence) | 18 años o más ("tienes 18 años o más", "personas de 18 años o más", "personas de 13 años o más"), which includes the exact age, never "mayor de 18 años" or "mayores de 13 años", which can read as older than 18 or 13 |
| Triple Guarantee | Triple garantía |
| Delivered within 24 hours. / Your payment and data, protected. / Resolved, replaced, or refunded. | Entrega en 24 horas como máximo. / Tu pago y tus datos, protegidos. / Resuelto, sustituido o reembolsado. |
| retail price (landing) / list price (price pages) | precio oficial (both: the price the brand itself charges, which is what Spanish shoppers call it) |
| below list price | por debajo del precio oficial |
| digital goods | bienes digitales |
| plan / subscription | plan / suscripción |
| market (on price pages) | país (plural: países) |
| Is Valstara legit? | ¿Es fiable Valstara? |
| partner programme / partner / commission | programa de partners / partner (plural: partners) / comisión |
| referred customers (partner programme) | clientes invitados |
| privacy notice / Terms / Storage | política de privacidad / condiciones / datos guardados en el navegador |
| status link / status page | enlace personal / página personal |
| unsubscribe | darse de baja (link: Darme de baja) |
| sourced / verified supplier | procedente de / proveedor verificado |
| warranty / replacement / refund | garantía / sustitución / reembolso |
| support | atención al cliente |
| provider (Netflix, Spotify: the service a product comes from) | marca |
| a Trust Ledger entry (one month's) | edición |
| marketing email(s) | emails promocionales |
| email (the message) / email address | email (masculine: "un email", "los emails") / dirección de email (in short text: "tu email") |
| security check | comprobación de seguridad |
| bundle (a giveaway prize's contents) | lote |
| partner dashboard / asset kit | panel de partner / kit de materiales |
| pre-launch campaign | campaña previa al lanzamiento |
| the handover to the store | el paso a la tienda |
| the giveaway awards are resolved (every prize slot settled, including a slot left without a winner) | la adjudicación de los premios del sorteo ha concluido (never "se han entregado los premios": a slot can close without a winner) |

## Price pages

The Spanish search copy follows E11.10-03's rules: the search phrase first, a title of at most 60 characters where the length check applies, a description of at most 155 characters, unique on every page, and only the page's own data.

- **The phrases.** Spanish searchers write "<service> precio", "precio <service>", "<service> precios España" and "cuánto cuesta <service>". So a page's title and heading are "Netflix: precio en España (noviembre de 2026)", the service hub's "Netflix: precios por país (noviembre de 2026)", the market hub's "Precios de suscripciones en España (noviembre de 2026)", and the descriptions open with the question searchers type: "¿Cuánto cuesta Netflix en España? Precios oficiales en moneda local, comprobados el 14 de noviembre de 2026." A page with a recorded change says so in its price history ("Subida en noviembre de 2026: de 12,99&nbsp;€ a 13,99&nbsp;€."), the words people use when they search for a price increase. Nothing targets the gift-card ("tarjeta regalo"), key ("clave"), student ("estudiante") or "cheap" ("barato") searches, and no title, heading, description or intro says "barato", "chollo", "descuento", "oferta" or "ahorra". The comparison table's "El más barato" names the cheapest country and is the one exception.
- **The service name opens every title and heading**, followed by a colon ("YouTube Premium: precio …"). The SEO check requires the catalogue name at the start, and "Precio de YouTube Premium" would break that.
- **Lengths.** The templates were run through the site's own price builder (`createPriceSite`) and its search-copy check against the committed price data, with the Spanish country names in place. The measured lengths are in `copy/prices.md`, under its helpers.
- **Country names.** `markets.md` gives each market its Spanish name, which E11.10-17 puts into `config/markets.json` as `names.es`. The site passes the templates a market's name in Spanish, and the templates add "en" and the article themselves ("en España", "en el Reino Unido", "en los Países Bajos", "Los Países Bajos son …"), from the `spanishMarkets` list in `copy/prices.md`. Tables and link lists that print the market name directly (the service-hub rows, the cheapest and most expensive rows, the `/prices` country list, the monthly-report rows and the Valstara offer rows) show it through the price copy key `pricesCopy.marketName` (D-153), which returns the Spanish name ("Reino Unido", "Estados Unidos"); alphabetical lists sort by the Spanish name. Since the templates add every article themselves, the "Spanish in a sentence" column of `markets.md` stays empty. A market removed from the config keeps its English ledger name (D-155 Q2); the templates write "en" before it, unchanged.
- **Dates, decimals and prices.** The Spanish module writes its own dates ("14 de noviembre de 2026", "noviembre de 2026", "el 1 de noviembre de 2026"), decimal commas ("12,5&nbsp;%", "149,00&nbsp;SEK") and a no-break space between an amount and its currency code, because its functions call their own helpers.
