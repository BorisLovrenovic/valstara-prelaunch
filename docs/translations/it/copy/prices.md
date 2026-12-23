# Italian copy: src/copy/prices.ts

- Source: `src/copy/prices.ts` (English blob `f9c4a3b1f11765ed0ae078fd6f37a1696c147038`)
- Language: Italian (`it`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Italian. A key marked "from" reuses another key's value, as the English source does. The Italian functions call the helpers at the end of this file, which write dates, ordinals, decimals, country names and their articles the Italian way.

| Key | English | Italian |
|---|---|---|
| `pricesCopy.dayText` (from `dayText`) | `` dayText `` | `` dayText `` |
| `pricesCopy.monthText` (from `monthText`) | `` monthText `` | `` monthText `` |
| `pricesCopy.ordinal` (from `ordinal`) | `` ordinal `` | `` ordinal `` |
| `pricesCopy.planLabel` (from `planLabel`) | `` planLabel `` | `` planLabel `` |
| `pricesCopy.marketName` | `` (englishName: string) => englishName `` | `` (englishName: string) => Object.hasOwn(italianMarkets, englishName) ? italianMarkets[englishName]!.name : englishName `` |
| `pricesCopy.breadcrumbLabel` | Breadcrumb | Percorso di navigazione |
| `pricesCopy.home` | Valstara | Valstara |
| `pricesCopy.page.titles` | `` (service: string, market: string, newest: string) => [ `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)} (${yearText(newest)})`, `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)}`, ] `` | `` (service: string, market: string, newest: string) => [ `${service}: prezzo abbonamento ${inMarket(market)} (${yearText(newest)})`, `${service}: prezzo ${inMarket(market)} (${yearText(newest)})`, `${service}: prezzo ${inMarket(market)}`, ] `` |
| `pricesCopy.page.cardTitle` | `` (service: string, market: string, newest: string) => `${service} price in ${market} (${monthText(newest)})` `` | `` (service: string, market: string, newest: string) => `${service}: prezzo ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.page.descriptions` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} last checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `${service} in ${searchName(market)}: ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? See ${count(plans.length, 'list price', 'list prices')}, last checked on ${dayText(newest)}.`, ] `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Prezzo di listino verificato' : 'Prezzi di listino verificati'} ${onDay(newest)}.`, `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Prezzo verificato' : 'Prezzi verificati'} ${onDay(newest)}.`, `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Verificato' : 'Verificati'} ${onDay(newest)}.`, `${service} ${inMarket(market)}: ${planPrices(plans)}. ${plans.length === 1 ? 'Verificato' : 'Verificati'} ${onDay(newest)}.`, `Quanto costa ${service} ${inMarket(market)}? ${count(plans.length, 'prezzo di listino, verificato', 'prezzi di listino, verificati')} ${onDay(newest)}.`, ] `` |
| `pricesCopy.page.intro` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} costs ${list(plans.map((item) => `${item.price} ${item.period} for ${item.plan}`))} in ${searchName(market)}.`, ...(change === null ? [] : [ `${change.plan} ${change.direction === 'raised' ? 'rose' : 'fell'} from ${change.oldPrice} to ${change.newPrice} in ${monthText(change.detectedOn)}.`, ]), `We last checked on ${dayText(newest)}.`, ].join(' ') `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} costa ${list(plans.map((item) => `${item.price} ${item.period} per ${item.plan}`))} ${inMarket(market)}.`, ...(change === null ? [] : [ `Il prezzo di ${change.plan} è passato da ${change.oldPrice} a ${change.newPrice} a ${monthText(change.detectedOn)}.`, ]), `Ultima verifica: ${dayText(newest)}.`, ].join(' ') `` |
| `pricesCopy.page.name` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: prezzo ${inMarket(market)}` `` |
| `pricesCopy.page.tableCaption` | `` (service: string, market: string) => `${service} plans and list prices in ${market}` `` | `` (service: string, market: string) => `${service}: piani e prezzi di listino ${inMarket(market)}` `` |
| `pricesCopy.page.columns.plan` | Plan | Piano |
| `pricesCopy.page.columns.price` | List price | Prezzo di listino |
| `pricesCopy.page.columns.verified` | Last verified | Ultima verifica |
| `pricesCopy.page.price` (from `price`) | `` price `` | `` price `` |
| `pricesCopy.page.period.month` | per month | al mese |
| `pricesCopy.page.period.year` | per year | all'anno |
| `pricesCopy.page.socialCardLine` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` |
| `pricesCopy.page.verifiedOn` | `` (date: string) => `Prices verified on ${dayText(date)}.` `` | `` (date: string) => `Prezzi verificati ${onDay(date)}.` `` |
| `pricesCopy.page.verifiedBetween` | `` (oldest: string, newest: string) => `Prices verified between ${dayText(oldest)} and ${dayText(newest)}.` `` | `` (oldest: string, newest: string) => `Prezzi verificati tra ${onDay(oldest)} e ${onDay(newest)}.` `` |
| `pricesCopy.page.methodologyLink` | How we collect and check these prices | Come raccogliamo e verifichiamo questi prezzi |
| `pricesCopy.page.notAffiliated` | `` (service: string) => `Valstara is an independent seller. It is not affiliated with or endorsed by ${service}, and the names of the services belong to their owners.` `` | `` (service: string) => `Valstara è un venditore indipendente. Non è affiliata a ${service} né approvata da ${service}, e i nomi dei servizi appartengono ai rispettivi proprietari.` `` |
| `pricesCopy.page.history.heading` | Price history | Storico dei prezzi |
| `pricesCopy.page.history.raised` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Raised from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Aumento a ${monthText(detectedOn)}: da ${oldPrice} a ${newPrice}.` `` |
| `pricesCopy.page.history.lowered` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Lowered from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Riduzione a ${monthText(detectedOn)}: da ${oldPrice} a ${newPrice}.` `` |
| `pricesCopy.page.comparison.heading` | Compared with our other markets | Confronto con gli altri nostri paesi |
| `pricesCopy.page.comparison.rank` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => `${sentenceStart(market)} is ${rankPhrase(rank, tied)} of our ${markets} markets for ${plan}.` `` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => { const { text, plural } = marketSubject(market); const place = rank === 1 ? 'il paese più caro' : `il ${ordinal(rank)} paese più caro`; return `${text} ${plural ? 'sono' : 'è'}${tied ? ', a pari merito,' : ''} ${place} tra i nostri ${markets} paesi per ${plan}.`; } `` |
| `pricesCopy.page.comparison.tableCaption` | `` (markets: number, plan: string) => `The most expensive and the cheapest of our ${markets} markets for ${plan}` `` | `` (markets: number, plan: string) => `${plan}: il paese più caro e il più economico tra i nostri ${markets} paesi` `` |
| `pricesCopy.page.comparison.columns.position` | Position | Posizione |
| `pricesCopy.page.comparison.columns.market` | Market | Paese |
| `pricesCopy.page.comparison.columns.price` | List price | Prezzo di listino |
| `pricesCopy.page.comparison.mostExpensive` | Most expensive | Il più caro |
| `pricesCopy.page.comparison.cheapest` | Cheapest | Il più economico |
| `pricesCopy.page.related.heading` | `` (market: string) => `Related services in ${market}` `` | `` (market: string) => `Servizi simili ${inMarket(market)}` `` |
| `pricesCopy.page.faq.heading` | Questions about these prices | Domande su questi prezzi |
| `pricesCopy.page.faq.priceQuestion` | `` (service: string, market: string) => `How much does ${service} cost in ${market}?` `` | `` (service: string, market: string) => `Quanto costa ${service} ${inMarket(market)}?` `` |
| `pricesCopy.page.faq.priceAnswer` | `` (plan: string, amount: string, period: string) => `${plan} costs ${amount} ${period}.` `` | `` (plan: string, amount: string, period: string) => `${plan} costa ${amount} ${period}.` `` |
| `pricesCopy.page.faq.comparisonQuestion` | `` (service: string, market: string) => `How does the ${service} price in ${market} compare with other markets?` `` | `` (service: string, market: string) => `Com'è il prezzo di ${service} ${inMarket(market)} rispetto agli altri paesi?` `` |
| `pricesCopy.page.faq.historyQuestion` | `` (service: string, market: string) => `Has the ${service} price in ${market} changed?` `` | `` (service: string, market: string) => `Il prezzo di ${service} ${inMarket(market)} è cambiato?` `` |
| `pricesCopy.page.faq.historyAnswer.raised` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} rose from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `A ${monthText(detectedOn)} il prezzo di ${plan} è salito da ${oldPrice} a ${newPrice}.` `` |
| `pricesCopy.page.faq.historyAnswer.lowered` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} fell from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `A ${monthText(detectedOn)} il prezzo di ${plan} è sceso da ${oldPrice} a ${newPrice}.` `` |
| `pricesCopy.page.valstara.heading` | The Valstara price | Il prezzo Valstara |
| `pricesCopy.page.valstara.tableCaption` | `` (service: string, market: string) => `${service} list prices and Valstara prices in ${market}` `` | `` (service: string, market: string) => `${service}: prezzi di listino e prezzi Valstara ${inMarket(market)}` `` |
| `pricesCopy.page.valstara.columns.plan` | Plan | Piano |
| `pricesCopy.page.valstara.columns.term` | Term | Durata |
| `pricesCopy.page.valstara.columns.list` | List price | Prezzo di listino |
| `pricesCopy.page.valstara.columns.valstara` | Valstara price | Prezzo Valstara |
| `pricesCopy.page.valstara.columns.below` | Below list price | Sotto il prezzo di listino |
| `pricesCopy.page.valstara.term` (from `termText`) | `` termText `` | `` termText `` |
| `pricesCopy.page.valstara.below` | `` (percent: string) => `${percent}% below list price` `` | `` (percent: string) => `${decimal(percent)}% sotto il prezzo di listino` `` |
| `pricesCopy.page.valstara.basis` | `` (plan: string, months: number, monthly: string) => `For ${termText(months)} of ${plan}, the list price shown is the monthly list price, ${monthly}, multiplied by ${months}.` `` | `` (plan: string, months: number, monthly: string) => `Per ${termText(months)} di ${plan}, il prezzo di listino indicato è quello mensile, ${monthly}, moltiplicato per ${months}.` `` |
| `pricesCopy.page.cta.heading` | Join the Valstara waitlist | Iscriviti alla lista d'attesa di Valstara |
| `pricesCopy.page.cta.body` | Join the waitlist for earlier access to Valstara, a direct seller of digital goods backed by the Triple Guarantee. | Iscriviti alla lista d'attesa per accedere prima a Valstara, che vende beni digitali direttamente e li copre con la Tripla garanzia. |
| `pricesCopy.page.signupPaused.heading` | Signups are paused | Le iscrizioni sono sospese |
| `pricesCopy.page.signupPaused.body` | We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon. | Al momento non accettiamo nuove iscrizioni. Torna tra poco: la lista d'attesa riaprirà presto. |
| `pricesCopy.unavailable.heading` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: prezzo ${inMarket(market)}` `` |
| `pricesCopy.unavailable.title` | `` (service: string, market: string) => `${service} price in ${market} — temporarily unavailable — Valstara` `` | `` (service: string, market: string) => `${service}: prezzo ${inMarket(market)} non disponibile per ora — Valstara` `` |
| `pricesCopy.unavailable.description` | `` (service: string, market: string) => `The ${service} price in ${market} is temporarily unavailable on Valstara.` `` | `` (service: string, market: string) => `Il prezzo di ${service} ${inMarket(market)} è temporaneamente non disponibile su Valstara.` `` |
| `pricesCopy.unavailable.note` | This price is temporarily unavailable. We show a price only while we have a verified one, so this page has none right now. | Questo prezzo è temporaneamente non disponibile. Mostriamo un prezzo solo quando ne abbiamo uno verificato, e al momento questa pagina non ne ha. |
| `pricesCopy.hubs.pricesCrumb` | Prices | Prezzi |
| `pricesCopy.hubs.notAffiliated` | Valstara is an independent seller. It is not affiliated with or endorsed by the services listed, and the names of the services belong to their owners. | Valstara è un venditore indipendente. Non è affiliata ai servizi elencati né approvata da loro, e i nomi dei servizi appartengono ai rispettivi proprietari. |
| `pricesCopy.hubs.columns.market` | Market | Paese |
| `pricesCopy.hubs.columns.plan` | Plan | Piano |
| `pricesCopy.hubs.columns.price` | List price | Prezzo di listino |
| `pricesCopy.hubs.columns.verified` | Last verified | Ultima verifica |
| `pricesCopy.hubs.categories.ai` | AI tools | Strumenti di IA |
| `pricesCopy.hubs.categories.streaming` | Streaming | Streaming |
| `pricesCopy.hubs.categories.music` | Music | Musica |
| `pricesCopy.hubs.categories.productivity` | Productivity | Produttività |
| `pricesCopy.hubs.categories.learning` | Learning | Formazione |
| `pricesCopy.hubs.categories.fitness` | Fitness | Fitness |
| `pricesCopy.hubs.index.heading` | Subscription prices by service and country | Prezzi degli abbonamenti per servizio e paese |
| `pricesCopy.hubs.index.title` | Subscription prices by service and country — Valstara | Prezzi degli abbonamenti per servizio e paese — Valstara |
| `pricesCopy.hubs.index.cardTitle` | Subscription prices by service and country | Prezzi degli abbonamenti per servizio e paese |
| `pricesCopy.hubs.index.descriptions` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency, last checked on ${dayText(newest)}.`, `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency.`, ] `` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `Quanto costano ${namedSubscriptions(names, services)} in ${count(markets, 'paese', 'paesi')}. Prezzi di listino in valuta locale, verificati ${onDay(newest)}.`, `Quanto costano ${namedSubscriptions(names, services)} in ${count(markets, 'paese', 'paesi')}. Prezzi di listino in valuta locale.`, ] `` |
| `pricesCopy.hubs.index.intro` | `` (services: number, markets: number, newest: string) => `Subscription prices by service and country. We list ${count(services, 'service', 'services')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (services: number, markets: number, newest: string) => `Prezzi degli abbonamenti per servizio e paese. Monitoriamo ${count(services, 'servizio', 'servizi')} in ${count(markets, 'paese', 'paesi')}. Ultima verifica di un prezzo: ${dayText(newest)}.` `` |
| `pricesCopy.hubs.index.emptyDescription` | List prices of the subscriptions Valstara tracks, by service and by country, in local currency. | I prezzi di listino degli abbonamenti che Valstara monitora, per servizio e per paese, in valuta locale. |
| `pricesCopy.hubs.index.emptyIntro` | Each price is a list price in the local currency of its market, with the date we last verified it. | Ogni prezzo è un prezzo di listino nella valuta locale del suo paese, con la data della nostra ultima verifica. |
| `pricesCopy.hubs.index.servicesHeading` | Prices by service | Prezzi per servizio |
| `pricesCopy.hubs.index.marketsHeading` | Prices by country | Prezzi per paese |
| `pricesCopy.hubs.index.empty` | No prices are published yet. We publish a price only once we have verified it. | Non abbiamo ancora pubblicato prezzi. Pubblichiamo un prezzo solo dopo averlo verificato. |
| `pricesCopy.hubs.service.titles` | `` (service: string, newest: string) => [ `${service} ${priceWords[service]?.many ?? 'prices'} by country (${yearText(newest)})`, `${service} ${priceWords[service]?.many ?? 'prices'} by country`, ] `` | `` (service: string, newest: string) => [ `${service}: prezzi per paese (${yearText(newest)})`, `${service}: prezzi per paese`, ] `` |
| `pricesCopy.hubs.service.cardTitle` | `` (service: string, newest: string) => `${service} prices by country (${monthText(newest)})` `` | `` (service: string, newest: string) => `${service}: prezzi per paese (${monthText(newest)})` `` |
| `pricesCopy.hubs.service.descriptions` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `What ${service} costs in ${count(markets, 'country', 'countries')}: ${list(plans)} list prices in local currency. Last checked on ${dayText(newest)}.`, `What ${service} costs in ${count(markets, 'country', 'countries')}: list prices in local currency. Last checked on ${dayText(newest)}.`, ] `` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `Quanto costa ${service} in ${count(markets, 'paese', 'paesi')}: prezzi di listino di ${list(plans)} in valuta locale. Ultima verifica: ${dayText(newest)}.`, `Quanto costa ${service} in ${count(markets, 'paese', 'paesi')}: prezzi di listino in valuta locale. Ultima verifica: ${dayText(newest)}.`, ] `` |
| `pricesCopy.hubs.service.intro` | `` (service: string, plans: number, markets: number, newest: string) => `${service} ${priceWords[service]?.many ?? 'prices'} by country: we list ${count(plans, 'plan', 'plans')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (service: string, plans: number, markets: number, newest: string) => `${service}: prezzi per paese. Monitoriamo ${count(plans, 'piano', 'piani')} in ${count(markets, 'paese', 'paesi')}. Ultima verifica di un prezzo: ${dayText(newest)}.` `` |
| `pricesCopy.hubs.service.name` | `` (service: string) => `${service} prices by country` `` | `` (service: string) => `${service}: prezzi per paese` `` |
| `pricesCopy.hubs.service.tableCaption` | `` (plan: string) => `${plan} list prices by market` `` | `` (plan: string) => `${plan}: prezzi di listino per paese` `` |
| `pricesCopy.hubs.service.orderNote` (from `hubOrderNote`) | `` hubOrderNote `` | `` hubOrderNote `` |
| `pricesCopy.hubs.market.titles` | `` (market: string, newest: string) => [ `Subscription prices in ${searchName(market)} (${yearText(newest)})`, `Subscription prices in ${searchName(market)}`, ] `` | `` (market: string, newest: string) => [ `Prezzi abbonamenti ${inMarket(market)} (${yearText(newest)})`, `Prezzi abbonamenti ${inMarket(market)}`, ] `` |
| `pricesCopy.hubs.market.cardTitle` | `` (market: string, newest: string) => `Subscription prices in ${market} (${monthText(newest)})` `` | `` (market: string, newest: string) => `Prezzi abbonamenti ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.hubs.market.descriptions` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}${names.length > 0 && names.length < services ? `, including ${list(names)}` : ''}. List prices in ${currency}, last checked on ${dayText(newest)}.`, `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}. List prices in ${currency}, last checked on ${dayText(newest)}.`, ] `` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `Quanto ${services === 1 ? 'costa' : 'costano'} ${count(services, 'abbonamento', 'abbonamenti')} ${inMarket(market)}${names.length > 0 && names.length < services ? `, tra cui ${list(names)}` : ''}. Prezzi di listino in ${currency}, verificati ${onDay(newest)}.`, `Quanto ${services === 1 ? 'costa' : 'costano'} ${count(services, 'abbonamento', 'abbonamenti')} ${inMarket(market)}. Prezzi di listino in ${currency}, verificati ${onDay(newest)}.`, ] `` |
| `pricesCopy.hubs.market.intro` | `` (market: string, plans: number, services: number, newest: string) => `Subscription prices in ${searchName(market)}: we list ${count(plans, 'plan', 'plans')} from ${count(services, 'service', 'services')}. We last checked a price on ${dayText(newest)}.` `` | `` (market: string, plans: number, services: number, newest: string) => `Prezzi abbonamenti ${inMarket(market)}: monitoriamo ${count(plans, 'piano', 'piani')} di ${count(services, 'servizio', 'servizi')}. Ultima verifica di un prezzo: ${dayText(newest)}.` `` |
| `pricesCopy.hubs.market.name` | `` (market: string) => `Subscription prices in ${market}` `` | `` (market: string) => `Prezzi abbonamenti ${inMarket(market)}` `` |
| `pricesCopy.hubs.market.tableCaption` | `` (category: string, market: string) => `${category} list prices in ${market}` `` | `` (category: string, market: string) => `${category}: prezzi di listino ${inMarket(market)}` `` |
| `pricesCopy.hubs.pageLinksHeading` | More prices | Altri prezzi |
| `pricesCopy.priceIndex.crumb` | Price index | Indice dei prezzi |
| `pricesCopy.priceIndex.dataset.name` | Valstara subscription price index | Indice Valstara dei prezzi degli abbonamenti |
| `pricesCopy.priceIndex.dataset.description` | Official list prices of the subscriptions Valstara tracks, in each market it serves, in local currency. We collect them once a month from public price listings, and check them by hand against providers' own pricing pages where needed. | I prezzi di listino ufficiali degli abbonamenti che Valstara monitora, in ogni paese in cui Valstara vende, in valuta locale. Li raccogliamo una volta al mese dai listini pubblici e, quando serve, li verifichiamo a mano sulle pagine dei prezzi dei marchi stessi. |
| `pricesCopy.priceIndex.reportsHeading` | Monthly reports | Rapporti mensili |
| `pricesCopy.priceIndex.noReports` | No monthly report is published yet. | Non abbiamo ancora pubblicato un rapporto mensile. |
| `pricesCopy.priceIndex.reportLink` | `` (month: string) => monthText(`${month}-01`) `` | `` (month: string) => sentenceStart(monthText(`${month}-01`)) `` |
| `pricesCopy.priceIndex.pricesLink` | See prices by service and country | Vedi i prezzi per servizio e paese |
| `pricesCopy.monthly.name` | `` (month: string) => `Subscription price changes: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Variazioni di prezzo degli abbonamenti: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.cardTitle` | `` (month: string) => `Price index report: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Rapporto sull'indice dei prezzi: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.description` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `No list price we track changed in ${monthText(`${month}-01`)}.${compared ? ` See where each compared plan costs the most and the least across ${count(markets, 'country', 'countries')}.` : ''}` : `${count(changes, 'list price change', 'list price changes')} in ${monthText(`${month}-01`)} across ${count(services, 'subscription', 'subscriptions')} and ${count(markets, 'country', 'countries')}${compared ? ', and where each compared plan costs the most and the least' : ''}.` `` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `Nessun prezzo di listino che monitoriamo è cambiato a ${monthText(`${month}-01`)}.${compared ? ` Scopri dove ogni piano confrontato costa di più e di meno, in ${count(markets, 'paese', 'paesi')}.` : ''}` : `${count(changes, 'variazione dei prezzi di listino', 'variazioni dei prezzi di listino')} a ${monthText(`${month}-01`)} su ${count(services, 'abbonamento', 'abbonamenti')} e ${count(markets, 'paese', 'paesi')}${compared ? `, e dove ogni piano confrontato costa di più e di meno` : ''}.` `` |
| `pricesCopy.monthly.intro` | `` (markets: number, builtOn: string) => `List prices across our ${markets} ${markets === 1 ? 'market' : 'markets'}, from the price index as updated on ${dayText(builtOn)}. Every price is in its market's own currency.` `` | `` (markets: number, builtOn: string) => `Prezzi di listino ${markets === 1 ? `nel nostro ${markets} paese` : `nei nostri ${markets} paesi`}, secondo l'indice dei prezzi aggiornato ${onDay(builtOn)}. Ogni prezzo è nella valuta del suo paese.` `` |
| `pricesCopy.monthly.changesHeading` | Price changes | Variazioni di prezzo |
| `pricesCopy.monthly.changesCaption` | `` (month: string) => `List price changes in ${monthText(`${month}-01`)}, largest first` `` | `` (month: string) => `Variazioni dei prezzi di listino a ${monthText(`${month}-01`)}, dalla più ampia` `` |
| `pricesCopy.monthly.columns.plan` | Plan | Piano |
| `pricesCopy.monthly.columns.market` | Market | Paese |
| `pricesCopy.monthly.columns.was` | Was | Prima |
| `pricesCopy.monthly.columns.now` | Now | Ora |
| `pricesCopy.monthly.columns.change` | Change | Variazione |
| `pricesCopy.monthly.noChanges` | `` (month: string) => `No list price we track changed in ${monthText(`${month}-01`)}.` `` | `` (month: string) => `Nessun prezzo di listino che monitoriamo è cambiato a ${monthText(`${month}-01`)}.` `` |
| `pricesCopy.monthly.percent` | `` (signed: string) => signed.startsWith('-') ? `${signed}%` : `+${signed}%` `` | `` (signed: string) => signed.startsWith('-') ? `${decimal(signed)}%` : `+${decimal(signed)}%` `` |
| `pricesCopy.monthly.directionHeading` | Rises and falls | Aumenti e riduzioni |
| `pricesCopy.monthly.rose` | `` (count: number, of: number) => ` rose in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => ` è aumentato in ${count} ${count === 1 ? 'paese' : 'paesi'} su ${of}.` `` |
| `pricesCopy.monthly.fell` | `` (count: number, of: number) => ` fell in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => ` è diminuito in ${count} ${count === 1 ? 'paese' : 'paesi'} su ${of}.` `` |
| `pricesCopy.monthly.noDirection` | No plan rose or fell this month. | Questo mese nessun piano è aumentato o diminuito. |
| `pricesCopy.monthly.extremesHeading` | Most and least expensive markets | I paesi più cari e più economici |
| `pricesCopy.monthly.extremesBasis` | Markets are ranked by price on a common basis and shown in their own currency. | Classifichiamo i paesi per prezzo su una base comune e mostriamo ogni prezzo nella valuta del suo paese. |
| `pricesCopy.monthly.extremes.most` | : most expensive in&#32; | . Prezzo più alto:&#32; |
| `pricesCopy.monthly.extremes.least` | , least expensive in&#32; | . Prezzo più basso:&#32; |
| `pricesCopy.monthly.extremes.price` | `` (price: string) => ` (${price})` `` | `` (price: string) => ` (${price})` `` |
| `pricesCopy.monthly.extremes.end` | . | . |
| `pricesCopy.monthly.noExtremes` | No plan has a published price in two or more markets to compare. | Nessun piano ha un prezzo pubblicato in almeno due paesi da confrontare. |
| `pricesCopy.monthly.unranked` | `` (plans: number) => `${plans} more ${plans === 1 ? 'plan has' : 'plans have'} a published price in fewer than two comparable markets, so ${plans === 1 ? 'it is' : 'they are'} not ranked.` `` | `` (plans: number) => plans === 1 ? `${plans} altro piano ha un prezzo pubblicato in meno di due paesi confrontabili, quindi non è in classifica.` : `Altri ${plans} piani hanno un prezzo pubblicato in meno di due paesi confrontabili, quindi non sono in classifica.` `` |
| `pricesCopy.paused.meta.title` | Prices are temporarily unavailable — Valstara | Prezzi temporaneamente non disponibili — Valstara |
| `pricesCopy.paused.meta.description` | Valstara price pages are temporarily unavailable. | Le pagine dei prezzi di Valstara sono temporaneamente non disponibili. |
| `pricesCopy.paused.heading` | Prices are temporarily unavailable | Prezzi temporaneamente non disponibili |
| `pricesCopy.paused.body` | Our price pages are offline for a short while. Please check back later. | Le nostre pagine dei prezzi sono offline per poco tempo. Torna più tardi. |
| `pricesCopy.paused.home` | Go to the home page | Vai alla home page |

## Helpers the Italian templates use

These declarations sit at the top of the Italian module, outside the exported copy, exactly as below.

`pricesCopy.marketName` (D-153) turns a market's English name into the name a table or list shows. In English it returns the name unchanged; in Italian it returns `italianMarkets[name].name` (for example "the United Kingdom" → "Regno Unito", "the United States" → "Stati Uniti"). A name it does not know is returned as it is. `italianMarkets` below has an entry for every name in `config/markets.json` and every `market_name` in `data/price-index/published-urls.json`, with and without "the", and for every Italian name.

The price templates receive a configured market's name already in Italian (E11.10-06a), and add the preposition and article themselves: `inMarket` gives "in Italia", "nel Regno Unito", "nei Paesi Bassi", "negli Stati Uniti", and `marketSubject` gives the subject that opens the rank sentence ("La Svizzera è …", "Gli Stati Uniti sono …"). A market removed from `config/markets.json` reaches the templates under its English ledger name, which keeps its English spelling (D-155 Q2): `inMarket` then writes "in" before it, unchanged.

Italian writes month names in lower case: "14 novembre 2026" (`dayText`), "novembre 2026" (`monthText`), and "a novembre 2026" in a sentence. The first of a month is "1º novembre 2026". `onDay` adds the article Italian puts before a date: "il 14 novembre 2026", "il 1º novembre 2026", and "l'8 novembre 2026" and "l'11 novembre 2026", where the number starts with a vowel sound. `ordinal` writes "3º". `reportLink` starts the month with a capital letter ("Ottobre 2026"), because it stands alone as a link.

The rank sentence reads "La Germania è il 3º paese più caro tra i nostri 20 paesi per Netflix — Standard." For first place it says "il paese più caro", and for a tie "Gli Stati Uniti sono, a pari merito, il 3º paese più caro …".

```ts
const monthNames = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
] as const;

/** `YYYY-MM-DD` as "14 novembre 2026"; the first of the month is "1º". */
function dayText(date: string): string {
  const [year, month, day] = date.split('-');
  const dayNumber = Number(day);
  return `${dayNumber === 1 ? '1º' : dayNumber} ${monthNames[Number(month) - 1]} ${year}`;
}

/** `YYYY-MM-DD` as "novembre 2026". */
function monthText(date: string): string {
  const [year, month] = date.split('-');
  return `${monthNames[Number(month) - 1]} ${year}`;
}

/** A date with its article: "il 14 novembre 2026", "l'8 novembre 2026", "l'11 novembre 2026". */
function onDay(date: string): string {
  const dayNumber = Number(date.split('-')[2]);
  return `${dayNumber === 8 || dayNumber === 11 ? "l'" : 'il '}${dayText(date)}`;
}

/** 1 → "1º", 3 → "3º". */
function ordinal(value: number): string {
  return `${value}º`;
}

function sentenceStart(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

export const italianMarkets: Readonly<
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
    [["the United Kingdom", "United Kingdom"], "Regno Unito", "Il Regno Unito", "nel Regno Unito", false],
    [["Germany"], "Germania", "La Germania", "in Germania", false],
    [["Spain"], "Spagna", "La Spagna", "in Spagna", false],
    [["France"], "Francia", "La Francia", "in Francia", false],
    [["Italy"], "Italia", "L'Italia", "in Italia", false],
    [["Poland"], "Polonia", "La Polonia", "in Polonia", false],
    [["Romania"], "Romania", "La Romania", "in Romania", false],
    [["Sweden"], "Svezia", "La Svezia", "in Svezia", false],
    [["Norway"], "Norvegia", "La Norvegia", "in Norvegia", false],
    [["Denmark"], "Danimarca", "La Danimarca", "in Danimarca", false],
    [["Finland"], "Finlandia", "La Finlandia", "in Finlandia", false],
    [["Switzerland"], "Svizzera", "La Svizzera", "in Svizzera", false],
    [["the Netherlands", "Netherlands"], "Paesi Bassi", "I Paesi Bassi", "nei Paesi Bassi", true],
    [["Croatia"], "Croazia", "La Croazia", "in Croazia", false],
    [["Ireland"], "Irlanda", "L'Irlanda", "in Irlanda", false],
    [["Austria"], "Austria", "L'Austria", "in Austria", false],
    [["Portugal"], "Portogallo", "Il Portogallo", "in Portogallo", false],
    [["Canada"], "Canada", "Il Canada", "in Canada", false],
    [["the United States", "United States"], "Stati Uniti", "Gli Stati Uniti", "negli Stati Uniti", true],
    [["Australia"], "Australia", "L'Australia", "in Australia", false],
  ];
  const entries: [string, { name: string; subject: string; in: string; plural: boolean }][] = [];
  for (const [english, name, subject, inPhrase, plural] of rows) {
    const entry = { name, subject, in: inPhrase, plural };
    for (const key of [...english, name]) entries.push([key, entry]);
  }
  return Object.fromEntries(entries);
})();

function inMarket(market: string): string {
  // Configured names reach the templates already in Italian (E11.10-06a). A
  // market's English ledger name keeps its spelling (D-155 Q2).
  const entry = italianMarkets[market];
  return entry?.name === market ? entry.in : `in ${market}`;
}

function marketSubject(market: string): { text: string; plural: boolean } {
  const entry = italianMarkets[market];
  return entry === undefined
    ? { text: sentenceStart(market), plural: false }
    : { text: entry.subject, plural: entry.plural };
}

function decimal(value: string): string {
  return value.replace('.', ',');
}

function price(amount: string, currency: string): string {
  return `${decimal(amount)} ${currency}`;
}

function planLabel(service: string, plan: string): string {
  return `${service} — ${plan}`;
}

function termText(months: number): string {
  return months === 1 ? '1 mese' : `${months} mesi`;
}

function hubOrderNote(ranked: number, unranked: number): string {
  if (ranked === 0) {
    return 'I paesi sono in ordine alfabetico, perché non possiamo ancora confrontarli.';
  }
  return unranked === 0
    ? 'I paesi vanno dal più caro al più economico.'
    : 'I paesi vanno dal più caro al più economico. Seguono, in ordine alfabetico, quelli che non possiamo ancora confrontare.';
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

function yearText(date: string): string {
  return date.slice(0, 4);
}

function list(items: readonly string[]): string {
  return new Intl.ListFormat('it', { type: 'conjunction' }).format(items);
}

function count(value: number, one: string, many: string): string {
  return `${value} ${value === 1 ? one : many}`;
}

function planPrices(plans: readonly PlanPrice[]): string {
  const period = plans[0]?.period ?? '';
  if (plans.length === 1) {
    return plans
      .map((item) => `Piano ${item.plan}: ${item.price} ${period}`)
      .join('');
  }
  return plans.every((item) => item.period === period)
    ? `${list(plans.map((item) => `${item.plan} ${item.price}`))} ${period}`
    : list(plans.map((item) => `${item.plan} ${item.price} ${item.period}`));
}

function namedSubscriptions(names: readonly string[], total: number): string {
  const others = total - names.length;
  if (names.length === 0) return count(total, 'abbonamento', 'abbonamenti');
  return list(
    others > 0
      ? [
          ...names,
          others === 1 ? 'un altro abbonamento' : `altri ${others} abbonamenti`,
        ]
      : names,
  );
}
```

## Measured lengths

Measured on 2026-12-23 by running the templates through the site's own price builder (`createPriceSite`) and its search-copy check (`checkPriceSearchCopy`) on the committed price data, all 422 price views. Every title fits 60 characters and every description fits 155 (the longest is 155), and every title, description and intro is unique. The title-length check covers every page kind.

Each key lists its wordings best first, and the page takes the first that fits: 162 of 380 service × country pages, 1 of 19 service hubs and the monthly reports leave out "— Valstara", because "prezzo abbonamento", the phrase people search, is worth more than the brand there. A page too long for "prezzo abbonamento" says "prezzo". Every page keeps the year.
