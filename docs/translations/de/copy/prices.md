# German copy: src/copy/prices.ts

- Source: `src/copy/prices.ts` (English blob `f9c4a3b1f11765ed0ae078fd6f37a1696c147038`)
- Language: German (`de`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are German. A key marked "from" reuses another key's value, as the English source does.

| Key | English | German |
|---|---|---|
| `pricesCopy.dayText` (from `dayText`) | `` dayText `` | `` dayText `` |
| `pricesCopy.monthText` (from `monthText`) | `` monthText `` | `` monthText `` |
| `pricesCopy.ordinal` (from `ordinal`) | `` ordinal `` | `` ordinal `` |
| `pricesCopy.planLabel` (from `planLabel`) | `` planLabel `` | `` planLabel `` |
| `pricesCopy.marketName` | `` (englishName: string) => englishName `` | `` (englishName: string) => Object.hasOwn(germanMarkets, englishName) ? germanMarkets[englishName]!.name : englishName `` |
| `pricesCopy.breadcrumbLabel` | Breadcrumb | Brotkrümelnavigation |
| `pricesCopy.home` | Valstara | Valstara |
| `pricesCopy.page.titles` | `` (service: string, market: string, newest: string) => [ `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)} (${yearText(newest)})`, `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)}`, ] `` | `` (service: string, market: string, newest: string) => [ `${service}: ${priceWord(service)} ${inMarket(market)} (${yearText(newest)})`, `${service}: ${priceWord(service)} ${inMarket(market)}`, ] `` |
| `pricesCopy.page.cardTitle` | `` (service: string, market: string, newest: string) => `${service} price in ${market} (${monthText(newest)})` `` | `` (service: string, market: string, newest: string) => `${service}: Preise ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.page.descriptions` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} last checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `${service} in ${searchName(market)}: ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? See ${count(plans.length, 'list price', 'list prices')}, last checked on ${dayText(newest)}.`, ] `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `Was kostet ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Listenpreis' : 'Listenpreise'}, geprüft am ${dayText(newest)}.`, `Was kostet ${service} ${inMarket(market)}? ${planPrices(plans)}. Geprüft am ${dayText(newest)}.`, `${service} ${inMarket(market)}: ${planPrices(plans)}. Geprüft am ${dayText(newest)}.`, `Was kostet ${service} ${inMarket(market)}? ${count(plans.length, 'Listenpreis', 'Listenpreise')}, zuletzt geprüft am ${dayText(newest)}.`, ] `` |
| `pricesCopy.page.intro` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} costs ${list(plans.map((item) => `${item.price} ${item.period} for ${item.plan}`))} in ${searchName(market)}.`, ...(change === null ? [] : [ `${change.plan} ${change.direction === 'raised' ? 'rose' : 'fell'} from ${change.oldPrice} to ${change.newPrice} in ${monthText(change.detectedOn)}.`, ]), `We last checked on ${dayText(newest)}.`, ].join(' ') `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} kostet ${inMarket(market)} ${list(plans.map((item) => `${item.price} ${item.period} für ${item.plan}`))}.`, ...(change === null ? [] : [ `Der Preis für ${change.plan} ${change.direction === 'raised' ? 'stieg' : 'sank'} im ${monthText(change.detectedOn)} von ${change.oldPrice} auf ${change.newPrice}.`, ]), `Zuletzt haben wir am ${dayText(newest)} geprüft.`, ].join(' ') `` |
| `pricesCopy.page.name` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: Preise ${inMarket(market)}` `` |
| `pricesCopy.page.tableCaption` | `` (service: string, market: string) => `${service} plans and list prices in ${market}` `` | `` (service: string, market: string) => `${service}: Tarife und Listenpreise ${inMarket(market)}` `` |
| `pricesCopy.page.columns.plan` | Plan | Tarif |
| `pricesCopy.page.columns.price` | List price | Listenpreis |
| `pricesCopy.page.columns.verified` | Last verified | Zuletzt geprüft |
| `pricesCopy.page.price` (from `price`) | `` price `` | `` price `` |
| `pricesCopy.page.period.month` | per month | pro Monat |
| `pricesCopy.page.period.year` | per year | pro Jahr |
| `pricesCopy.page.socialCardLine` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` |
| `pricesCopy.page.verifiedOn` | `` (date: string) => `Prices verified on ${dayText(date)}.` `` | `` (date: string) => `Preise geprüft am ${dayText(date)}.` `` |
| `pricesCopy.page.verifiedBetween` | `` (oldest: string, newest: string) => `Prices verified between ${dayText(oldest)} and ${dayText(newest)}.` `` | `` (oldest: string, newest: string) => `Preise geprüft zwischen dem ${dayText(oldest)} und dem ${dayText(newest)}.` `` |
| `pricesCopy.page.methodologyLink` | How we collect and check these prices | So erheben und prüfen wir diese Preise |
| `pricesCopy.page.notAffiliated` | `` (service: string) => `Valstara is an independent seller. It is not affiliated with or endorsed by ${service}, and the names of the services belong to their owners.` `` | `` (service: string) => `Valstara ist ein unabhängiger Verkäufer. Valstara ist nicht mit ${service} verbunden und wird nicht von ${service} unterstützt. Die Namen der Dienste gehören ihren Inhabern.` `` |
| `pricesCopy.page.history.heading` | Price history | Preisverlauf |
| `pricesCopy.page.history.raised` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Raised from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Im ${monthText(detectedOn)} von ${oldPrice} auf ${newPrice} erhöht.` `` |
| `pricesCopy.page.history.lowered` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Lowered from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Im ${monthText(detectedOn)} von ${oldPrice} auf ${newPrice} gesenkt.` `` |
| `pricesCopy.page.comparison.heading` | Compared with our other markets | Im Vergleich mit unseren anderen Ländern |
| `pricesCopy.page.comparison.rank` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => `${sentenceStart(market)} is ${rankPhrase(rank, tied)} of our ${markets} markets for ${plan}.` `` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => { const { text, plural } = marketSubject(market); if (tied) return `${text} ${plural ? 'teilen' : 'teilt'} sich für ${plan} Platz ${rank} der teuersten unserer ${markets} Länder.`; return rank === 1 ? `${text} ${plural ? 'sind' : 'ist'} für ${plan} das teuerste unserer ${markets} Länder.` : `${text} ${plural ? 'liegen' : 'liegt'} für ${plan} auf Platz ${rank} der teuersten unserer ${markets} Länder.`; } `` |
| `pricesCopy.page.comparison.tableCaption` | `` (markets: number, plan: string) => `The most expensive and the cheapest of our ${markets} markets for ${plan}` `` | `` (markets: number, plan: string) => `${plan}: das teuerste und das günstigste unserer ${markets} Länder` `` |
| `pricesCopy.page.comparison.columns.position` | Position | Position |
| `pricesCopy.page.comparison.columns.market` | Market | Land |
| `pricesCopy.page.comparison.columns.price` | List price | Listenpreis |
| `pricesCopy.page.comparison.mostExpensive` | Most expensive | Am teuersten |
| `pricesCopy.page.comparison.cheapest` | Cheapest | Am günstigsten |
| `pricesCopy.page.related.heading` | `` (market: string) => `Related services in ${market}` `` | `` (market: string) => `Ähnliche Dienste ${inMarket(market)}` `` |
| `pricesCopy.page.faq.heading` | Questions about these prices | Fragen zu diesen Preisen |
| `pricesCopy.page.faq.priceQuestion` | `` (service: string, market: string) => `How much does ${service} cost in ${market}?` `` | `` (service: string, market: string) => `Was kostet ${service} ${inMarket(market)}?` `` |
| `pricesCopy.page.faq.priceAnswer` | `` (plan: string, amount: string, period: string) => `${plan} costs ${amount} ${period}.` `` | `` (plan: string, amount: string, period: string) => `${plan} kostet ${amount} ${period}.` `` |
| `pricesCopy.page.faq.comparisonQuestion` | `` (service: string, market: string) => `How does the ${service} price in ${market} compare with other markets?` `` | `` (service: string, market: string) => `Wie liegt der Preis von ${service} ${inMarket(market)} im Vergleich zu anderen Ländern?` `` |
| `pricesCopy.page.faq.historyQuestion` | `` (service: string, market: string) => `Has the ${service} price in ${market} changed?` `` | `` (service: string, market: string) => `Hat sich der Preis von ${service} ${inMarket(market)} geändert?` `` |
| `pricesCopy.page.faq.historyAnswer.raised` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} rose from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} stieg im ${monthText(detectedOn)} von ${oldPrice} auf ${newPrice}.` `` |
| `pricesCopy.page.faq.historyAnswer.lowered` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} fell from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} sank im ${monthText(detectedOn)} von ${oldPrice} auf ${newPrice}.` `` |
| `pricesCopy.page.valstara.heading` | The Valstara price | Der Valstara-Preis |
| `pricesCopy.page.valstara.tableCaption` | `` (service: string, market: string) => `${service} list prices and Valstara prices in ${market}` `` | `` (service: string, market: string) => `${service}: Listenpreise und Valstara-Preise ${inMarket(market)}` `` |
| `pricesCopy.page.valstara.columns.plan` | Plan | Tarif |
| `pricesCopy.page.valstara.columns.term` | Term | Laufzeit |
| `pricesCopy.page.valstara.columns.list` | List price | Listenpreis |
| `pricesCopy.page.valstara.columns.valstara` | Valstara price | Valstara-Preis |
| `pricesCopy.page.valstara.columns.below` | Below list price | Unter dem Listenpreis |
| `pricesCopy.page.valstara.term` (from `termText`) | `` termText `` | `` termText `` |
| `pricesCopy.page.valstara.below` | `` (percent: string) => `${percent}% below list price` `` | `` (percent: string) => `${decimal(percent)}\u00a0% unter dem Listenpreis` `` |
| `pricesCopy.page.valstara.basis` | `` (plan: string, months: number, monthly: string) => `For ${termText(months)} of ${plan}, the list price shown is the monthly list price, ${monthly}, multiplied by ${months}.` `` | `` (plan: string, months: number, monthly: string) => `Für ${termText(months)} ${plan} ist der angezeigte Listenpreis der monatliche Listenpreis von ${monthly} mal ${months}.` `` |
| `pricesCopy.page.cta.heading` | Join the Valstara waitlist | Auf die Valstara-Warteliste |
| `pricesCopy.page.cta.body` | Join the waitlist for earlier access to Valstara, a direct seller of digital goods backed by the Triple Guarantee. | Trag dich in die Warteliste ein und bekomme früher Zugang zu Valstara, einem Direktverkäufer digitaler Waren mit Dreifach-Garantie. |
| `pricesCopy.page.signupPaused.heading` | Signups are paused | Anmeldungen sind pausiert |
| `pricesCopy.page.signupPaused.body` | We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon. | Wir nehmen gerade keine neuen Anmeldungen an. Schau bald wieder vorbei, die Warteliste öffnet in Kürze wieder. |
| `pricesCopy.unavailable.heading` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: Preise ${inMarket(market)}` `` |
| `pricesCopy.unavailable.title` | `` (service: string, market: string) => `${service} price in ${market} — temporarily unavailable — Valstara` `` | `` (service: string, market: string) => `${service}: Preise ${inMarket(market)} vorübergehend nicht verfügbar — Valstara` `` |
| `pricesCopy.unavailable.description` | `` (service: string, market: string) => `The ${service} price in ${market} is temporarily unavailable on Valstara.` `` | `` (service: string, market: string) => `Die Preise von ${service} ${inMarket(market)} sind auf Valstara vorübergehend nicht verfügbar.` `` |
| `pricesCopy.unavailable.note` | This price is temporarily unavailable. We show a price only while we have a verified one, so this page has none right now. | Dieser Preis ist vorübergehend nicht verfügbar. Wir zeigen einen Preis nur, solange wir einen geprüften haben, und für diese Seite haben wir gerade keinen. |
| `pricesCopy.hubs.pricesCrumb` | Prices | Preise |
| `pricesCopy.hubs.notAffiliated` | Valstara is an independent seller. It is not affiliated with or endorsed by the services listed, and the names of the services belong to their owners. | Valstara ist ein unabhängiger Verkäufer. Valstara ist mit keinem der aufgeführten Dienste verbunden und wird von keinem unterstützt. Die Namen der Dienste gehören ihren Inhabern. |
| `pricesCopy.hubs.columns.market` | Market | Land |
| `pricesCopy.hubs.columns.plan` | Plan | Tarif |
| `pricesCopy.hubs.columns.price` | List price | Listenpreis |
| `pricesCopy.hubs.columns.verified` | Last verified | Zuletzt geprüft |
| `pricesCopy.hubs.categories.ai` | AI tools | KI-Tools |
| `pricesCopy.hubs.categories.streaming` | Streaming | Streaming |
| `pricesCopy.hubs.categories.music` | Music | Musik |
| `pricesCopy.hubs.categories.productivity` | Productivity | Produktivität |
| `pricesCopy.hubs.categories.learning` | Learning | Lernen |
| `pricesCopy.hubs.categories.fitness` | Fitness | Fitness |
| `pricesCopy.hubs.index.heading` | Subscription prices by service and country | Abo-Preise nach Dienst und Land |
| `pricesCopy.hubs.index.title` | Subscription prices by service and country — Valstara | Abo-Preise nach Dienst und Land — Valstara |
| `pricesCopy.hubs.index.cardTitle` | Subscription prices by service and country | Abo-Preise nach Dienst und Land |
| `pricesCopy.hubs.index.descriptions` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency, last checked on ${dayText(newest)}.`, `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency.`, ] `` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `Was ${namedSubscriptions(names, services)} in ${count(markets, 'Land', 'Ländern')} kosten. Listenpreise in Landeswährung, zuletzt geprüft am ${dayText(newest)}.`, `Was ${namedSubscriptions(names, services)} in ${count(markets, 'Land', 'Ländern')} kosten. Listenpreise in Landeswährung.`, ] `` |
| `pricesCopy.hubs.index.intro` | `` (services: number, markets: number, newest: string) => `Subscription prices by service and country. We list ${count(services, 'service', 'services')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (services: number, markets: number, newest: string) => `Abo-Preise nach Dienst und Land. Wir listen ${count(services, 'Dienst', 'Dienste')} in ${count(markets, 'Land', 'Ländern')}. Zuletzt haben wir am ${dayText(newest)} einen Preis geprüft.` `` |
| `pricesCopy.hubs.index.emptyDescription` | List prices of the subscriptions Valstara tracks, by service and by country, in local currency. | Listenpreise der Abos, die Valstara verfolgt, nach Dienst und nach Land, in Landeswährung. |
| `pricesCopy.hubs.index.emptyIntro` | Each price is a list price in the local currency of its market, with the date we last verified it. | Jeder Preis ist ein Listenpreis in der Landeswährung seines Landes, mit dem Datum unserer letzten Prüfung. |
| `pricesCopy.hubs.index.servicesHeading` | Prices by service | Preise nach Dienst |
| `pricesCopy.hubs.index.marketsHeading` | Prices by country | Preise nach Land |
| `pricesCopy.hubs.index.empty` | No prices are published yet. We publish a price only once we have verified it. | Noch sind keine Preise veröffentlicht. Wir veröffentlichen einen Preis erst, wenn wir ihn geprüft haben. |
| `pricesCopy.hubs.service.titles` | `` (service: string, newest: string) => [ `${service} ${priceWords[service]?.many ?? 'prices'} by country (${yearText(newest)})`, `${service} ${priceWords[service]?.many ?? 'prices'} by country`, ] `` | `` (service: string, newest: string) => [ `${service}: Preise nach Land (${yearText(newest)})`, `${service}: Preise nach Land`, ] `` |
| `pricesCopy.hubs.service.cardTitle` | `` (service: string, newest: string) => `${service} prices by country (${monthText(newest)})` `` | `` (service: string, newest: string) => `${service}: Preise nach Land (${monthText(newest)})` `` |
| `pricesCopy.hubs.service.descriptions` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `What ${service} costs in ${count(markets, 'country', 'countries')}: ${list(plans)} list prices in local currency. Last checked on ${dayText(newest)}.`, `What ${service} costs in ${count(markets, 'country', 'countries')}: list prices in local currency. Last checked on ${dayText(newest)}.`, ] `` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `Was ${service} in ${count(markets, 'Land', 'Ländern')} kostet: Listenpreise für ${list(plans)} in Landeswährung. Zuletzt geprüft am ${dayText(newest)}.`, `Was ${service} in ${count(markets, 'Land', 'Ländern')} kostet: Listenpreise in Landeswährung. Zuletzt geprüft am ${dayText(newest)}.`, ] `` |
| `pricesCopy.hubs.service.intro` | `` (service: string, plans: number, markets: number, newest: string) => `${service} ${priceWords[service]?.many ?? 'prices'} by country: we list ${count(plans, 'plan', 'plans')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (service: string, plans: number, markets: number, newest: string) => `${service}: Preise nach Land. Wir listen ${count(plans, 'Tarif', 'Tarife')} in ${count(markets, 'Land', 'Ländern')}. Zuletzt haben wir am ${dayText(newest)} einen Preis geprüft.` `` |
| `pricesCopy.hubs.service.name` | `` (service: string) => `${service} prices by country` `` | `` (service: string) => `${service}: Preise nach Land` `` |
| `pricesCopy.hubs.service.tableCaption` | `` (plan: string) => `${plan} list prices by market` `` | `` (plan: string) => `${plan}: Listenpreise nach Land` `` |
| `pricesCopy.hubs.service.orderNote` (from `hubOrderNote`) | `` hubOrderNote `` | `` hubOrderNote `` |
| `pricesCopy.hubs.market.titles` | `` (market: string, newest: string) => [ `Subscription prices in ${searchName(market)} (${yearText(newest)})`, `Subscription prices in ${searchName(market)}`, ] `` | `` (market: string, newest: string) => [ `Abo-Preise ${inMarket(market)} (${yearText(newest)})`, `Abo-Preise ${inMarket(market)}`, ] `` |
| `pricesCopy.hubs.market.cardTitle` | `` (market: string, newest: string) => `Subscription prices in ${market} (${monthText(newest)})` `` | `` (market: string, newest: string) => `Abo-Preise ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.hubs.market.descriptions` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}${names.length > 0 && names.length < services ? `, including ${list(names)}` : ''}. List prices in ${currency}, last checked on ${dayText(newest)}.`, `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}. List prices in ${currency}, last checked on ${dayText(newest)}.`, ] `` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `Was ${count(services, 'Abo', 'Abos')} ${inMarket(market)} ${services === 1 ? 'kostet' : 'kosten'}${names.length > 0 && names.length < services ? `, darunter ${list(names)}` : ''}. Listenpreise in ${currency}, zuletzt geprüft am ${dayText(newest)}.`, `Was ${count(services, 'Abo', 'Abos')} ${inMarket(market)} ${services === 1 ? 'kostet' : 'kosten'}. Listenpreise in ${currency}, zuletzt geprüft am ${dayText(newest)}.`, ] `` |
| `pricesCopy.hubs.market.intro` | `` (market: string, plans: number, services: number, newest: string) => `Subscription prices in ${searchName(market)}: we list ${count(plans, 'plan', 'plans')} from ${count(services, 'service', 'services')}. We last checked a price on ${dayText(newest)}.` `` | `` (market: string, plans: number, services: number, newest: string) => `Abo-Preise ${inMarket(market)}: Wir listen ${count(plans, 'Tarif', 'Tarife')} von ${count(services, 'Dienst', 'Diensten')}. Zuletzt haben wir am ${dayText(newest)} einen Preis geprüft.` `` |
| `pricesCopy.hubs.market.name` | `` (market: string) => `Subscription prices in ${market}` `` | `` (market: string) => `Abo-Preise ${inMarket(market)}` `` |
| `pricesCopy.hubs.market.tableCaption` | `` (category: string, market: string) => `${category} list prices in ${market}` `` | `` (category: string, market: string) => `${category}: Listenpreise ${inMarket(market)}` `` |
| `pricesCopy.hubs.pageLinksHeading` | More prices | Weitere Preise |
| `pricesCopy.priceIndex.crumb` | Price index | Preisindex |
| `pricesCopy.priceIndex.dataset.name` | Valstara subscription price index | Valstara-Preisindex für Abos |
| `pricesCopy.priceIndex.dataset.description` | Official list prices of the subscriptions Valstara tracks, in each market it serves, in local currency. We collect them once a month from public price listings, and check them by hand against providers' own pricing pages where needed. | Offizielle Listenpreise der Abos, die Valstara verfolgt, in jedem Land, das Valstara beliefert, in Landeswährung. Wir erheben sie einmal im Monat aus öffentlichen Preisübersichten und prüfen sie bei Bedarf von Hand mit den Preisseiten der Anbieter. |
| `pricesCopy.priceIndex.reportsHeading` | Monthly reports | Monatsberichte |
| `pricesCopy.priceIndex.noReports` | No monthly report is published yet. | Noch ist kein Monatsbericht veröffentlicht. |
| `pricesCopy.priceIndex.reportLink` | `` (month: string) => monthText(`${month}-01`) `` | `` (month: string) => monthText(`${month}-01`) `` |
| `pricesCopy.priceIndex.pricesLink` | See prices by service and country | Preise nach Dienst und Land ansehen |
| `pricesCopy.monthly.name` | `` (month: string) => `Subscription price changes: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Abo-Preisänderungen: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.cardTitle` | `` (month: string) => `Price index report: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Preisindex-Bericht: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.description` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `No list price we track changed in ${monthText(`${month}-01`)}.${compared ? ` See where each compared plan costs the most and the least across ${count(markets, 'country', 'countries')}.` : ''}` : `${count(changes, 'list price change', 'list price changes')} in ${monthText(`${month}-01`)} across ${count(services, 'subscription', 'subscriptions')} and ${count(markets, 'country', 'countries')}${compared ? ', and where each compared plan costs the most and the least' : ''}.` `` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `Im ${monthText(`${month}-01`)} hat sich kein Listenpreis geändert, den wir verfolgen.${compared ? ` Sieh dir an, wo jeder verglichene Tarif am meisten und am wenigsten kostet.` : ''}` : `${count(changes, 'Änderung eines Listenpreises', 'Änderungen von Listenpreisen')} im ${monthText(`${month}-01`)} bei ${count(services, 'Abo', 'Abos')} in ${count(markets, 'Land', 'Ländern')}${compared ? `, und wo jeder verglichene Tarif am meisten und am wenigsten kostet` : ''}.` `` |
| `pricesCopy.monthly.intro` | `` (markets: number, builtOn: string) => `List prices across our ${markets} ${markets === 1 ? 'market' : 'markets'}, from the price index as updated on ${dayText(builtOn)}. Every price is in its market's own currency.` `` | `` (markets: number, builtOn: string) => `Listenpreise in ${markets === 1 ? 'unserem 1 Land' : `unseren ${markets} Ländern`}, aus dem Preisindex mit Stand vom ${dayText(builtOn)}. Jeder Preis steht in der Währung seines Landes.` `` |
| `pricesCopy.monthly.changesHeading` | Price changes | Preisänderungen |
| `pricesCopy.monthly.changesCaption` | `` (month: string) => `List price changes in ${monthText(`${month}-01`)}, largest first` `` | `` (month: string) => `Änderungen der Listenpreise im ${monthText(`${month}-01`)}, die größten zuerst` `` |
| `pricesCopy.monthly.columns.plan` | Plan | Tarif |
| `pricesCopy.monthly.columns.market` | Market | Land |
| `pricesCopy.monthly.columns.was` | Was | Vorher |
| `pricesCopy.monthly.columns.now` | Now | Jetzt |
| `pricesCopy.monthly.columns.change` | Change | Änderung |
| `pricesCopy.monthly.noChanges` | `` (month: string) => `No list price we track changed in ${monthText(`${month}-01`)}.` `` | `` (month: string) => `Im ${monthText(`${month}-01`)} hat sich keiner der Listenpreise, die wir verfolgen, geändert.` `` |
| `pricesCopy.monthly.percent` | `` (signed: string) => signed.startsWith('-') ? `${signed}%` : `+${signed}%` `` | `` (signed: string) => signed.startsWith('-') ? `${decimal(signed)}\u00a0%` : `+${decimal(signed)}\u00a0%` `` |
| `pricesCopy.monthly.directionHeading` | Rises and falls | Erhöhungen und Senkungen |
| `pricesCopy.monthly.rose` | `` (count: number, of: number) => ` rose in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => ` stieg in ${count} von ${of} ${of === 1 ? 'Land' : 'Ländern'}.` `` |
| `pricesCopy.monthly.fell` | `` (count: number, of: number) => ` fell in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => ` sank in ${count} von ${of} ${of === 1 ? 'Land' : 'Ländern'}.` `` |
| `pricesCopy.monthly.noDirection` | No plan rose or fell this month. | In diesem Monat ist kein Tarif gestiegen oder gesunken. |
| `pricesCopy.monthly.extremesHeading` | Most and least expensive markets | Länder mit den höchsten und niedrigsten Preisen |
| `pricesCopy.monthly.extremesBasis` | Markets are ranked by price on a common basis and shown in their own currency. | Wir ordnen die Länder nach dem Preis auf einer gemeinsamen Grundlage und zeigen jeden Preis in der Währung seines Landes. |
| `pricesCopy.monthly.extremes.most` | : most expensive in&#32; | . Am teuersten:&#32; |
| `pricesCopy.monthly.extremes.least` | , least expensive in&#32; | . Am günstigsten:&#32; |
| `pricesCopy.monthly.extremes.price` | `` (price: string) => ` (${price})` `` | `` (price: string) => ` (${price})` `` |
| `pricesCopy.monthly.extremes.end` | . | . |
| `pricesCopy.monthly.noExtremes` | No plan has a published price in two or more markets to compare. | Kein Tarif hat einen veröffentlichten Preis in zwei oder mehr Ländern, den wir vergleichen könnten. |
| `pricesCopy.monthly.unranked` | `` (plans: number) => `${plans} more ${plans === 1 ? 'plan has' : 'plans have'} a published price in fewer than two comparable markets, so ${plans === 1 ? 'it is' : 'they are'} not ranked.` `` | `` (plans: number) => plans === 1 ? '1 weiterer Tarif hat einen veröffentlichten Preis in weniger als zwei vergleichbaren Ländern und wird deshalb nicht eingeordnet.' : `${plans} weitere Tarife haben einen veröffentlichten Preis in weniger als zwei vergleichbaren Ländern und werden deshalb nicht eingeordnet.` `` |
| `pricesCopy.paused.meta.title` | Prices are temporarily unavailable — Valstara | Preise vorübergehend nicht verfügbar — Valstara |
| `pricesCopy.paused.meta.description` | Valstara price pages are temporarily unavailable. | Die Preisseiten von Valstara sind vorübergehend nicht verfügbar. |
| `pricesCopy.paused.heading` | Prices are temporarily unavailable | Preise vorübergehend nicht verfügbar |
| `pricesCopy.paused.body` | Our price pages are offline for a short while. Please check back later. | Unsere Preisseiten sind kurz offline. Schau bitte später wieder vorbei. |
| `pricesCopy.paused.home` | Go to the home page | Zur Startseite |

## Helpers the German templates use

These declarations sit at the top of the German module, outside the exported copy, exactly as below.

E11.10-07 adds one price copy key that turns a market's English name into the form a table or list shows (D-153). In English it returns the name unchanged; in German it returns `germanMarkets[name].name` (for example "the United Kingdom" → "Vereinigtes Königreich"). `germanMarkets` below has an entry for every name in `config/markets.json` and every `market_name` in `data/price-index/published-urls.json`, with and without "the".

```ts
const monthNames = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
] as const;

function dayText(date: string): string {
  const [year, month, day] = date.split('-');
  return `${Number(day)}. ${monthNames[Number(month) - 1]} ${year}`;
}

function monthText(date: string): string {
  const [year, month] = date.split('-');
  return `${monthNames[Number(month) - 1]} ${year}`;
}

function ordinal(value: number): string {
  return `${value}.`;
}

const germanMarkets: Readonly<
  Record<
    string,
    {
      readonly name: string;
      readonly subject: string;
      readonly in: string;
      readonly plural: boolean;
    }
  >
> = (() => {
  const rows: readonly (readonly [
    readonly string[],
    string,
    string,
    string,
    boolean,
  ])[] = [
    [['the United Kingdom', 'United Kingdom'], 'Vereinigtes Königreich', 'Das Vereinigte Königreich', 'im Vereinigten Königreich', false],
    [['Germany'], 'Deutschland', 'Deutschland', 'in Deutschland', false],
    [['Spain'], 'Spanien', 'Spanien', 'in Spanien', false],
    [['France'], 'Frankreich', 'Frankreich', 'in Frankreich', false],
    [['Italy'], 'Italien', 'Italien', 'in Italien', false],
    [['Poland'], 'Polen', 'Polen', 'in Polen', false],
    [['Romania'], 'Rumänien', 'Rumänien', 'in Rumänien', false],
    [['Sweden'], 'Schweden', 'Schweden', 'in Schweden', false],
    [['Norway'], 'Norwegen', 'Norwegen', 'in Norwegen', false],
    [['Denmark'], 'Dänemark', 'Dänemark', 'in Dänemark', false],
    [['Finland'], 'Finnland', 'Finnland', 'in Finnland', false],
    [['Switzerland'], 'Schweiz', 'Die Schweiz', 'in der Schweiz', false],
    [['the Netherlands', 'Netherlands'], 'Niederlande', 'Die Niederlande', 'in den Niederlanden', true],
    [['Croatia'], 'Kroatien', 'Kroatien', 'in Kroatien', false],
    [['Ireland'], 'Irland', 'Irland', 'in Irland', false],
    [['Austria'], 'Österreich', 'Österreich', 'in Österreich', false],
    [['Portugal'], 'Portugal', 'Portugal', 'in Portugal', false],
    [['Canada'], 'Kanada', 'Kanada', 'in Kanada', false],
    [['the United States', 'United States'], 'USA', 'Die USA', 'in den USA', true],
    [['Australia'], 'Australien', 'Australien', 'in Australien', false],
  ];
  const entries: [string, { name: string; subject: string; in: string; plural: boolean }][] = [];
  for (const [english, name, subject, inPhrase, plural] of rows) {
    const entry = { name, subject, in: inPhrase, plural };
    for (const key of [...english, name]) entries.push([key, entry]);
  }
  return Object.fromEntries(entries);
})();

function inMarket(market: string): string {
  return germanMarkets[market]?.in ?? `in ${market}`;
}

function marketSubject(market: string): { text: string; plural: boolean } {
  const entry = germanMarkets[market];
  return entry === undefined
    ? { text: `${market.charAt(0).toUpperCase()}${market.slice(1)}`, plural: false }
    : { text: entry.subject, plural: entry.plural };
}

function decimal(value: string): string {
  return value.replace('.', ',');
}

function price(amount: string, currency: string): string {
  return `${decimal(amount)} ${currency}`;
}

function planLabel(service: string, plan: string): string {
  return `${service} — ${plan}`;
}

function termText(months: number): string {
  return months === 1 ? '1 Monat' : `${months} Monate`;
}

function hubOrderNote(ranked: number, unranked: number): string {
  if (ranked === 0) {
    return 'Alphabetisch sortiert, weil wir diese Länder noch nicht vergleichen können.';
  }
  return unranked === 0
    ? 'Sortiert vom teuersten Land bis zum günstigsten.'
    : 'Sortiert vom teuersten Land bis zum günstigsten, danach alphabetisch die Länder, die wir noch nicht vergleichen können.';
}

interface PlanPrice {
  readonly plan: string;
  readonly price: string;
  readonly period: string;
}

interface PlanPriceChange {
  readonly plan: string;
  readonly direction: 'raised' | 'lowered';
  readonly oldPrice: string;
  readonly newPrice: string;
  readonly detectedOn: string;
}

const costServices: readonly string[] = [
  'ChatGPT',
  'LinkedIn Premium',
  'Netflix',
  'Spotify Premium',
  'YouTube Premium',
];

function priceWord(service: string): string {
  return costServices.includes(service) ? 'Kosten' : 'Preis';
}

function yearText(date: string): string {
  return date.slice(0, 4);
}

function list(items: readonly string[]): string {
  return new Intl.ListFormat('de', { type: 'conjunction' }).format(items);
}

function count(value: number, one: string, many: string): string {
  return `${value} ${value === 1 ? one : many}`;
}

function planPrices(plans: readonly PlanPrice[]): string {
  const period = plans[0]?.period ?? '';
  if (plans.length === 1) {
    return plans
      .map((item) => `Tarif ${item.plan}: ${item.price} ${period}`)
      .join('');
  }
  return plans.every((item) => item.period === period)
    ? `${list(plans.map((item) => `${item.plan} ${item.price}`))} ${period}`
    : list(plans.map((item) => `${item.plan} ${item.price} ${item.period}`));
}

function namedSubscriptions(names: readonly string[], total: number): string {
  const others = total - names.length;
  if (names.length === 0) return count(total, 'Abo', 'Abos');
  return list(
    others > 0
      ? [...names, count(others, 'weiteres Abo', 'weitere Abos')]
      : names,
  );
}
```
