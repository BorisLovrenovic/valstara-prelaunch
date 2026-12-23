# Polish copy: src/copy/prices.ts

- Source: `src/copy/prices.ts` (English blob `f9c4a3b1f11765ed0ae078fd6f37a1696c147038`)
- Language: Polish (`pl`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Polish. A key marked "from" reuses another key's value, as the English source does. The Polish functions call the helpers at the end of this file, which put each country name and each month in the right Polish form.

| Key | English | Polish |
|---|---|---|
| `pricesCopy.dayText` (from `dayText`) | `` dayText `` | `` dayText `` |
| `pricesCopy.monthText` (from `monthText`) | `` monthText `` | `` monthText `` |
| `pricesCopy.ordinal` (from `ordinal`) | `` ordinal `` | `` ordinal `` |
| `pricesCopy.planLabel` (from `planLabel`) | `` planLabel `` | `` planLabel `` |
| `pricesCopy.marketName` | `` (englishName: string) => englishName `` | `` (englishName: string) => Object.hasOwn(polishMarkets, englishName) ? polishMarkets[englishName]!.name : englishName `` |
| `pricesCopy.breadcrumbLabel` | Breadcrumb | Ścieżka nawigacji |
| `pricesCopy.home` | Valstara | Valstara |
| `pricesCopy.page.titles` | `` (service: string, market: string, newest: string) => [ `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)} (${yearText(newest)})`, `${service} ${priceWords[service]?.one ?? 'price'} in ${searchName(market)}`, ] `` | `` (service: string, market: string, newest: string) => [ `${service}: cena ${inMarket(market)} (${yearText(newest)})`, `${service}: cena ${inMarket(market)}`, ] `` |
| `pricesCopy.page.cardTitle` | `` (service: string, market: string, newest: string) => `${service} price in ${market} (${monthText(newest)})` `` | `` (service: string, market: string, newest: string) => `${service}: cena ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.page.descriptions` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} last checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. List ${plans.length === 1 ? 'price' : 'prices'} checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `${service} in ${searchName(market)}: ${planPrices(plans)}. Checked on ${dayText(newest)}.`, `How much is ${service} in ${searchName(market)}? See ${count(plans.length, 'list price', 'list prices')}, last checked on ${dayText(newest)}.`, ] `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[]) => [ `Ile kosztuje ${service} ${inMarket(market)}? ${planPrices(plans)}. Cennik sprawdzony ${dayText(newest)}.`, `Ile kosztuje ${service} ${inMarket(market)}? ${planPrices(plans)}. Sprawdzono ${dayText(newest)}.`, `${service} ${inMarket(market)}: ${planPrices(plans)}. Sprawdzono ${dayText(newest)}.`, `Ile kosztuje ${service} ${inMarket(market)}? ${plans.length} ${plural(plans.length, 'oficjalna cena', 'oficjalne ceny', 'oficjalnych cen')}. Cennik sprawdzony ${dayText(newest)}.`, ] `` |
| `pricesCopy.page.intro` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} costs ${list(plans.map((item) => `${item.price} ${item.period} for ${item.plan}`))} in ${searchName(market)}.`, ...(change === null ? [] : [ `${change.plan} ${change.direction === 'raised' ? 'rose' : 'fell'} from ${change.oldPrice} to ${change.newPrice} in ${monthText(change.detectedOn)}.`, ]), `We last checked on ${dayText(newest)}.`, ].join(' ') `` | `` (service: string, market: string, newest: string, plans: readonly PlanPrice[], change: PlanPriceChange \| null) => [ `${service} kosztuje ${inMarket(market)} ${list(plans.map((item) => `${item.price} ${item.period} w planie ${item.plan}`))}.`, ...(change === null ? [] : [ `Cena planu ${change.plan} ${change.direction === 'raised' ? 'wzrosła' : 'spadła'} z ${change.oldPrice} do ${change.newPrice} w ${monthIn(change.detectedOn)}.`, ]), `Ostatnio sprawdziliśmy ceny ${dayText(newest)}.`, ].join(' ') `` |
| `pricesCopy.page.name` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: cena ${inMarket(market)}` `` |
| `pricesCopy.page.tableCaption` | `` (service: string, market: string) => `${service} plans and list prices in ${market}` `` | `` (service: string, market: string) => `${service}: plany i oficjalne ceny ${inMarket(market)}` `` |
| `pricesCopy.page.columns.plan` | Plan | Plan |
| `pricesCopy.page.columns.price` | List price | Oficjalna cena |
| `pricesCopy.page.columns.verified` | Last verified | Ostatnio sprawdzona |
| `pricesCopy.page.price` (from `price`) | `` price `` | `` price `` |
| `pricesCopy.page.period.month` | per month | miesięcznie |
| `pricesCopy.page.period.year` | per year | rocznie |
| `pricesCopy.page.socialCardLine` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` | `` (plan: string, price: string, period: string) => `${plan} · ${price} ${period}` `` |
| `pricesCopy.page.verifiedOn` | `` (date: string) => `Prices verified on ${dayText(date)}.` `` | `` (date: string) => `Ceny sprawdzone ${dayText(date)}.` `` |
| `pricesCopy.page.verifiedBetween` | `` (oldest: string, newest: string) => `Prices verified between ${dayText(oldest)} and ${dayText(newest)}.` `` | `` (oldest: string, newest: string) => `Ceny sprawdzone między ${dayText(oldest)} a ${dayText(newest)}.` `` |
| `pricesCopy.page.methodologyLink` | How we collect and check these prices | Jak zbieramy i sprawdzamy te ceny |
| `pricesCopy.page.notAffiliated` | `` (service: string) => `Valstara is an independent seller. It is not affiliated with or endorsed by ${service}, and the names of the services belong to their owners.` `` | `` (service: string) => `Valstara jest niezależnym sprzedawcą. Nie jest powiązana z marką ${service} ani przez nią rekomendowana, a nazwy serwisów należą do ich właścicieli.` `` |
| `pricesCopy.page.history.heading` | Price history | Historia cen |
| `pricesCopy.page.history.raised` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Raised from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Podwyżka z ${oldPrice} do ${newPrice} w ${monthIn(detectedOn)}.` `` |
| `pricesCopy.page.history.lowered` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Lowered from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (oldPrice: string, newPrice: string, detectedOn: string) => `Obniżka z ${oldPrice} do ${newPrice} w ${monthIn(detectedOn)}.` `` |
| `pricesCopy.page.comparison.heading` | Compared with our other markets | Na tle naszych innych krajów |
| `pricesCopy.page.comparison.rank` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => `${sentenceStart(market)} is ${rankPhrase(rank, tied)} of our ${markets} markets for ${plan}.` `` | `` (market: string, rank: number, tied: boolean, markets: number, plan: string) => `${sentenceStart(market)} to${tied ? ' ex aequo' : ''} ${rank === 1 ? 'najdroższy' : `${ordinal(rank)} najdroższy`} z naszych ${markets} krajów dla planu ${plan}.` `` |
| `pricesCopy.page.comparison.tableCaption` | `` (markets: number, plan: string) => `The most expensive and the cheapest of our ${markets} markets for ${plan}` `` | `` (markets: number, plan: string) => `${plan}: najdroższy i najtańszy z naszych ${markets} krajów` `` |
| `pricesCopy.page.comparison.columns.position` | Position | Miejsce |
| `pricesCopy.page.comparison.columns.market` | Market | Kraj |
| `pricesCopy.page.comparison.columns.price` | List price | Oficjalna cena |
| `pricesCopy.page.comparison.mostExpensive` | Most expensive | Najdroższy |
| `pricesCopy.page.comparison.cheapest` | Cheapest | Najtańszy |
| `pricesCopy.page.related.heading` | `` (market: string) => `Related services in ${market}` `` | `` (market: string) => `Podobne serwisy ${inMarket(market)}` `` |
| `pricesCopy.page.faq.heading` | Questions about these prices | Pytania o te ceny |
| `pricesCopy.page.faq.priceQuestion` | `` (service: string, market: string) => `How much does ${service} cost in ${market}?` `` | `` (service: string, market: string) => `Ile kosztuje ${service} ${inMarket(market)}?` `` |
| `pricesCopy.page.faq.priceAnswer` | `` (plan: string, amount: string, period: string) => `${plan} costs ${amount} ${period}.` `` | `` (plan: string, amount: string, period: string) => `${plan} kosztuje ${amount} ${period}.` `` |
| `pricesCopy.page.faq.comparisonQuestion` | `` (service: string, market: string) => `How does the ${service} price in ${market} compare with other markets?` `` | `` (service: string, market: string) => `Jak cena ${service} ${inMarket(market)} wypada na tle innych krajów?` `` |
| `pricesCopy.page.faq.historyQuestion` | `` (service: string, market: string) => `Has the ${service} price in ${market} changed?` `` | `` (service: string, market: string) => `Czy cena ${service} ${inMarket(market)} się zmieniła?` `` |
| `pricesCopy.page.faq.historyAnswer.raised` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} rose from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `Cena planu ${plan} wzrosła w ${monthIn(detectedOn)} z ${oldPrice} do ${newPrice}.` `` |
| `pricesCopy.page.faq.historyAnswer.lowered` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `${plan} fell from ${oldPrice} to ${newPrice} in ${monthText(detectedOn)}.` `` | `` (plan: string, oldPrice: string, newPrice: string, detectedOn: string) => `Cena planu ${plan} spadła w ${monthIn(detectedOn)} z ${oldPrice} do ${newPrice}.` `` |
| `pricesCopy.page.valstara.heading` | The Valstara price | Cena Valstara |
| `pricesCopy.page.valstara.tableCaption` | `` (service: string, market: string) => `${service} list prices and Valstara prices in ${market}` `` | `` (service: string, market: string) => `${service}: oficjalne ceny i ceny Valstara ${inMarket(market)}` `` |
| `pricesCopy.page.valstara.columns.plan` | Plan | Plan |
| `pricesCopy.page.valstara.columns.term` | Term | Okres |
| `pricesCopy.page.valstara.columns.list` | List price | Oficjalna cena |
| `pricesCopy.page.valstara.columns.valstara` | Valstara price | Cena Valstara |
| `pricesCopy.page.valstara.columns.below` | Below list price | Poniżej oficjalnej ceny |
| `pricesCopy.page.valstara.term` (from `termText`) | `` termText `` | `` termText `` |
| `pricesCopy.page.valstara.below` | `` (percent: string) => `${percent}% below list price` `` | `` (percent: string) => `${decimal(percent)}% poniżej oficjalnej ceny` `` |
| `pricesCopy.page.valstara.basis` | `` (plan: string, months: number, monthly: string) => `For ${termText(months)} of ${plan}, the list price shown is the monthly list price, ${monthly}, multiplied by ${months}.` `` | `` (plan: string, months: number, monthly: string) => `Dla planu ${plan} na ${termText(months)} podana oficjalna cena to miesięczna oficjalna cena, ${monthly}, pomnożona przez ${months}.` `` |
| `pricesCopy.page.cta.heading` | Join the Valstara waitlist | Dołącz do listy oczekujących Valstara |
| `pricesCopy.page.cta.body` | Join the waitlist for earlier access to Valstara, a direct seller of digital goods backed by the Triple Guarantee. | Dołącz do listy oczekujących, aby wcześniej dostać się do sklepu Valstara, bezpośredniego sprzedawcy dóbr cyfrowych z Potrójną gwarancją. |
| `pricesCopy.page.signupPaused.heading` | Signups are paused | Zapisy są wstrzymane |
| `pricesCopy.page.signupPaused.body` | We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon. | Teraz nie przyjmujemy nowych zapisów. Wróć za jakiś czas, lista oczekujących wkrótce znów się otworzy. |
| `pricesCopy.unavailable.heading` | `` (service: string, market: string) => `${service} price in ${market}` `` | `` (service: string, market: string) => `${service}: cena ${inMarket(market)}` `` |
| `pricesCopy.unavailable.title` | `` (service: string, market: string) => `${service} price in ${market} — temporarily unavailable — Valstara` `` | `` (service: string, market: string) => `${service}: cena ${inMarket(market)} chwilowo niedostępna — Valstara` `` |
| `pricesCopy.unavailable.description` | `` (service: string, market: string) => `The ${service} price in ${market} is temporarily unavailable on Valstara.` `` | `` (service: string, market: string) => `Cena ${service} ${inMarket(market)} jest chwilowo niedostępna na stronie Valstara.` `` |
| `pricesCopy.unavailable.note` | This price is temporarily unavailable. We show a price only while we have a verified one, so this page has none right now. | Ta cena jest chwilowo niedostępna. Pokazujemy cenę tylko wtedy, gdy mamy ją sprawdzoną, więc na tej stronie na razie jej nie ma. |
| `pricesCopy.hubs.pricesCrumb` | Prices | Ceny |
| `pricesCopy.hubs.notAffiliated` | Valstara is an independent seller. It is not affiliated with or endorsed by the services listed, and the names of the services belong to their owners. | Valstara jest niezależnym sprzedawcą. Nie jest powiązana z wymienionymi markami ani przez nie rekomendowana, a nazwy serwisów należą do ich właścicieli. |
| `pricesCopy.hubs.columns.market` | Market | Kraj |
| `pricesCopy.hubs.columns.plan` | Plan | Plan |
| `pricesCopy.hubs.columns.price` | List price | Oficjalna cena |
| `pricesCopy.hubs.columns.verified` | Last verified | Ostatnio sprawdzona |
| `pricesCopy.hubs.categories.ai` | AI tools | Narzędzia AI |
| `pricesCopy.hubs.categories.streaming` | Streaming | Streaming |
| `pricesCopy.hubs.categories.music` | Music | Muzyka |
| `pricesCopy.hubs.categories.productivity` | Productivity | Produktywność |
| `pricesCopy.hubs.categories.learning` | Learning | Nauka |
| `pricesCopy.hubs.categories.fitness` | Fitness | Fitness |
| `pricesCopy.hubs.index.heading` | Subscription prices by service and country | Ceny subskrypcji według serwisów i krajów |
| `pricesCopy.hubs.index.title` | Subscription prices by service and country — Valstara | Ceny subskrypcji według serwisów i krajów — Valstara |
| `pricesCopy.hubs.index.cardTitle` | Subscription prices by service and country | Ceny subskrypcji według serwisów i krajów |
| `pricesCopy.hubs.index.descriptions` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency, last checked on ${dayText(newest)}.`, `What ${namedSubscriptions(names, services)} cost in ${count(markets, 'country', 'countries')}. List prices in local currency.`, ] `` | `` (names: readonly string[], services: number, markets: number, newest: string) => [ `Ile kosztują ${namedSubscriptions(names, services)} w ${count(markets, 'kraju', 'krajach')}. Oficjalne ceny w lokalnej walucie, sprawdzone ${dayText(newest)}.`, `Ile kosztują ${namedSubscriptions(names, services)} w ${count(markets, 'kraju', 'krajach')}. Oficjalne ceny w lokalnej walucie.`, ] `` |
| `pricesCopy.hubs.index.intro` | `` (services: number, markets: number, newest: string) => `Subscription prices by service and country. We list ${count(services, 'service', 'services')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (services: number, markets: number, newest: string) => `Ceny subskrypcji według serwisów i krajów. Śledzimy ${services} ${plural(services, 'serwis', 'serwisy', 'serwisów')} w ${count(markets, 'kraju', 'krajach')}. Ostatnio sprawdziliśmy cenę ${dayText(newest)}.` `` |
| `pricesCopy.hubs.index.emptyDescription` | List prices of the subscriptions Valstara tracks, by service and by country, in local currency. | Oficjalne ceny subskrypcji, które śledzi Valstara, według serwisów i krajów, w lokalnej walucie. |
| `pricesCopy.hubs.index.emptyIntro` | Each price is a list price in the local currency of its market, with the date we last verified it. | Każda cena to oficjalna cena w lokalnej walucie danego kraju, z datą, kiedy ostatnio ją sprawdziliśmy. |
| `pricesCopy.hubs.index.servicesHeading` | Prices by service | Ceny według serwisów |
| `pricesCopy.hubs.index.marketsHeading` | Prices by country | Ceny według krajów |
| `pricesCopy.hubs.index.empty` | No prices are published yet. We publish a price only once we have verified it. | Nie opublikowaliśmy jeszcze żadnych cen. Publikujemy cenę dopiero wtedy, gdy ją sprawdzimy. |
| `pricesCopy.hubs.service.titles` | `` (service: string, newest: string) => [ `${service} ${priceWords[service]?.many ?? 'prices'} by country (${yearText(newest)})`, `${service} ${priceWords[service]?.many ?? 'prices'} by country`, ] `` | `` (service: string, newest: string) => [ `${service}: ceny według krajów (${yearText(newest)})`, `${service}: ceny według krajów`, ] `` |
| `pricesCopy.hubs.service.cardTitle` | `` (service: string, newest: string) => `${service} prices by country (${monthText(newest)})` `` | `` (service: string, newest: string) => `${service}: ceny według krajów (${monthText(newest)})` `` |
| `pricesCopy.hubs.service.descriptions` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `What ${service} costs in ${count(markets, 'country', 'countries')}: ${list(plans)} list prices in local currency. Last checked on ${dayText(newest)}.`, `What ${service} costs in ${count(markets, 'country', 'countries')}: list prices in local currency. Last checked on ${dayText(newest)}.`, ] `` | `` (service: string, plans: readonly string[], markets: number, newest: string) => [ `Ile kosztuje ${service} w ${count(markets, 'kraju', 'krajach')}: oficjalne ceny ${list(plans)} w lokalnej walucie. Ostatnio sprawdzone ${dayText(newest)}.`, `Ile kosztuje ${service} w ${count(markets, 'kraju', 'krajach')}: oficjalne ceny w lokalnej walucie. Ostatnio sprawdzone ${dayText(newest)}.`, ] `` |
| `pricesCopy.hubs.service.intro` | `` (service: string, plans: number, markets: number, newest: string) => `${service} ${priceWords[service]?.many ?? 'prices'} by country: we list ${count(plans, 'plan', 'plans')} across ${count(markets, 'country', 'countries')}. We last checked a price on ${dayText(newest)}.` `` | `` (service: string, plans: number, markets: number, newest: string) => `${service}: ceny według krajów. Śledzimy ${plans} ${plural(plans, 'plan', 'plany', 'planów')} w ${count(markets, 'kraju', 'krajach')}. Ostatnio sprawdziliśmy cenę ${dayText(newest)}.` `` |
| `pricesCopy.hubs.service.name` | `` (service: string) => `${service} prices by country` `` | `` (service: string) => `${service}: ceny według krajów` `` |
| `pricesCopy.hubs.service.tableCaption` | `` (plan: string) => `${plan} list prices by market` `` | `` (plan: string) => `${plan}: oficjalne ceny według krajów` `` |
| `pricesCopy.hubs.service.orderNote` (from `hubOrderNote`) | `` hubOrderNote `` | `` hubOrderNote `` |
| `pricesCopy.hubs.market.titles` | `` (market: string, newest: string) => [ `Subscription prices in ${searchName(market)} (${yearText(newest)})`, `Subscription prices in ${searchName(market)}`, ] `` | `` (market: string, newest: string) => [ `Ceny subskrypcji ${inMarket(market)} (${yearText(newest)})`, `Ceny subskrypcji ${inMarket(market)}`, ] `` |
| `pricesCopy.hubs.market.cardTitle` | `` (market: string, newest: string) => `Subscription prices in ${market} (${monthText(newest)})` `` | `` (market: string, newest: string) => `Ceny subskrypcji ${inMarket(market)} (${monthText(newest)})` `` |
| `pricesCopy.hubs.market.descriptions` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}${names.length > 0 && names.length < services ? `, including ${list(names)}` : ''}. List prices in ${currency}, last checked on ${dayText(newest)}.`, `What ${count(services, 'subscription costs', 'subscriptions cost')} in ${searchName(market)}. List prices in ${currency}, last checked on ${dayText(newest)}.`, ] `` | `` (market: string, names: readonly string[], services: number, currency: string, newest: string) => [ `Ile ${plural(services, 'kosztuje', 'kosztują', 'kosztuje')} ${services} ${plural(services, 'subskrypcja', 'subskrypcje', 'subskrypcji')} ${inMarket(market)}${names.length > 0 && names.length < services ? `, w tym ${list(names)}` : ''}. Oficjalne ceny w ${currency}, ostatnio sprawdzone ${dayText(newest)}.`, `Ile ${plural(services, 'kosztuje', 'kosztują', 'kosztuje')} ${services} ${plural(services, 'subskrypcja', 'subskrypcje', 'subskrypcji')} ${inMarket(market)}. Oficjalne ceny w ${currency}, ostatnio sprawdzone ${dayText(newest)}.`, ] `` |
| `pricesCopy.hubs.market.intro` | `` (market: string, plans: number, services: number, newest: string) => `Subscription prices in ${searchName(market)}: we list ${count(plans, 'plan', 'plans')} from ${count(services, 'service', 'services')}. We last checked a price on ${dayText(newest)}.` `` | `` (market: string, plans: number, services: number, newest: string) => `Ceny subskrypcji ${inMarket(market)}: śledzimy ${plans} ${plural(plans, 'plan', 'plany', 'planów')} z ${count(services, 'serwisu', 'serwisów')}. Ostatnio sprawdziliśmy cenę ${dayText(newest)}.` `` |
| `pricesCopy.hubs.market.name` | `` (market: string) => `Subscription prices in ${market}` `` | `` (market: string) => `Ceny subskrypcji ${inMarket(market)}` `` |
| `pricesCopy.hubs.market.tableCaption` | `` (category: string, market: string) => `${category} list prices in ${market}` `` | `` (category: string, market: string) => `${category}: oficjalne ceny ${inMarket(market)}` `` |
| `pricesCopy.hubs.pageLinksHeading` | More prices | Więcej cen |
| `pricesCopy.priceIndex.crumb` | Price index | Indeks cen |
| `pricesCopy.priceIndex.dataset.name` | Valstara subscription price index | Indeks cen subskrypcji Valstara |
| `pricesCopy.priceIndex.dataset.description` | Official list prices of the subscriptions Valstara tracks, in each market it serves, in local currency. We collect them once a month from public price listings, and check them by hand against providers' own pricing pages where needed. | Oficjalne ceny subskrypcji, które śledzi Valstara, w każdym kraju, w którym sprzedaje, w lokalnej walucie. Zbieramy je raz w miesiącu z publicznych cenników, a w razie potrzeby sprawdzamy ręcznie na stronach z cenami samych marek. |
| `pricesCopy.priceIndex.reportsHeading` | Monthly reports | Raporty miesięczne |
| `pricesCopy.priceIndex.noReports` | No monthly report is published yet. | Nie opublikowaliśmy jeszcze żadnego raportu miesięcznego. |
| `pricesCopy.priceIndex.reportLink` | `` (month: string) => monthText(`${month}-01`) `` | `` (month: string) => sentenceStart(monthText(`${month}-01`)) `` |
| `pricesCopy.priceIndex.pricesLink` | See prices by service and country | Zobacz ceny według serwisów i krajów |
| `pricesCopy.monthly.name` | `` (month: string) => `Subscription price changes: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Zmiany cen subskrypcji: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.cardTitle` | `` (month: string) => `Price index report: ${monthText(`${month}-01`)}` `` | `` (month: string) => `Raport indeksu cen: ${monthText(`${month}-01`)}` `` |
| `pricesCopy.monthly.description` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `No list price we track changed in ${monthText(`${month}-01`)}.${compared ? ` See where each compared plan costs the most and the least across ${count(markets, 'country', 'countries')}.` : ''}` : `${count(changes, 'list price change', 'list price changes')} in ${monthText(`${month}-01`)} across ${count(services, 'subscription', 'subscriptions')} and ${count(markets, 'country', 'countries')}${compared ? ', and where each compared plan costs the most and the least' : ''}.` `` | `` (month: string, changes: number, services: number, markets: number, compared: boolean) => changes === 0 ? `W ${monthIn(`${month}-01`)} nie zmieniła się żadna oficjalna cena, którą śledzimy.${compared ? ` Zobacz, gdzie każdy porównywany plan kosztuje najwięcej, a gdzie najmniej.` : ''}` : `${changes} ${plural(changes, 'zmiana oficjalnych cen', 'zmiany oficjalnych cen', 'zmian oficjalnych cen')} w ${monthIn(`${month}-01`)} wśród ${count(services, 'subskrypcji', 'subskrypcji')} w ${count(markets, 'kraju', 'krajach')}${compared ? `, a także gdzie każdy porównywany plan kosztuje najwięcej, a gdzie najmniej` : ''}.` `` |
| `pricesCopy.monthly.intro` | `` (markets: number, builtOn: string) => `List prices across our ${markets} ${markets === 1 ? 'market' : 'markets'}, from the price index as updated on ${dayText(builtOn)}. Every price is in its market's own currency.` `` | `` (markets: number, builtOn: string) => `Oficjalne ceny w ${markets === 1 ? `naszym ${markets} kraju` : `naszych ${markets} krajach`}, według indeksu cen zaktualizowanego ${dayText(builtOn)}. Każda cena jest w walucie swojego kraju.` `` |
| `pricesCopy.monthly.changesHeading` | Price changes | Zmiany cen |
| `pricesCopy.monthly.changesCaption` | `` (month: string) => `List price changes in ${monthText(`${month}-01`)}, largest first` `` | `` (month: string) => `Zmiany oficjalnych cen w ${monthIn(`${month}-01`)}, od największej` `` |
| `pricesCopy.monthly.columns.plan` | Plan | Plan |
| `pricesCopy.monthly.columns.market` | Market | Kraj |
| `pricesCopy.monthly.columns.was` | Was | Było |
| `pricesCopy.monthly.columns.now` | Now | Jest |
| `pricesCopy.monthly.columns.change` | Change | Zmiana |
| `pricesCopy.monthly.noChanges` | `` (month: string) => `No list price we track changed in ${monthText(`${month}-01`)}.` `` | `` (month: string) => `W ${monthIn(`${month}-01`)} nie zmieniła się żadna oficjalna cena, którą śledzimy.` `` |
| `pricesCopy.monthly.percent` | `` (signed: string) => signed.startsWith('-') ? `${signed}%` : `+${signed}%` `` | `` (signed: string) => signed.startsWith('-') ? `${decimal(signed)}%` : `+${decimal(signed)}%` `` |
| `pricesCopy.monthly.directionHeading` | Rises and falls | Podwyżki i obniżki |
| `pricesCopy.monthly.rose` | `` (count: number, of: number) => ` rose in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => `: podwyżka w ${count} z ${of} ${of === 1 ? 'kraju' : 'krajów'}.` `` |
| `pricesCopy.monthly.fell` | `` (count: number, of: number) => ` fell in ${count} of ${of} ${of === 1 ? 'market' : 'markets'}.` `` | `` (count: number, of: number) => `: obniżka w ${count} z ${of} ${of === 1 ? 'kraju' : 'krajów'}.` `` |
| `pricesCopy.monthly.noDirection` | No plan rose or fell this month. | W tym miesiącu żaden plan nie podrożał ani nie potaniał. |
| `pricesCopy.monthly.extremesHeading` | Most and least expensive markets | Najdroższe i najtańsze kraje |
| `pricesCopy.monthly.extremesBasis` | Markets are ranked by price on a common basis and shown in their own currency. | Kraje porównujemy według ceny przeliczonej na wspólną podstawę, a każdą cenę pokazujemy w walucie jej kraju. |
| `pricesCopy.monthly.extremes.most` | : most expensive in&#32; | . Najdrożej:&#32; |
| `pricesCopy.monthly.extremes.least` | , least expensive in&#32; | . Najtaniej:&#32; |
| `pricesCopy.monthly.extremes.price` | `` (price: string) => ` (${price})` `` | `` (price: string) => ` (${price})` `` |
| `pricesCopy.monthly.extremes.end` | . | . |
| `pricesCopy.monthly.noExtremes` | No plan has a published price in two or more markets to compare. | Żaden plan nie ma opublikowanej ceny w co najmniej dwóch krajach, które można porównać. |
| `pricesCopy.monthly.unranked` | `` (plans: number) => `${plans} more ${plans === 1 ? 'plan has' : 'plans have'} a published price in fewer than two comparable markets, so ${plans === 1 ? 'it is' : 'they are'} not ranked.` `` | `` (plans: number) => `Jeszcze ${plans} ${plural(plans, 'plan ma', 'plany mają', 'planów ma')} opublikowaną cenę w mniej niż dwóch porównywalnych krajach, więc ${plans === 1 ? 'nie jest uwzględniony' : 'nie są uwzględnione'} w rankingu.` `` |
| `pricesCopy.paused.meta.title` | Prices are temporarily unavailable — Valstara | Ceny są chwilowo niedostępne — Valstara |
| `pricesCopy.paused.meta.description` | Valstara price pages are temporarily unavailable. | Strony z cenami Valstara są chwilowo niedostępne. |
| `pricesCopy.paused.heading` | Prices are temporarily unavailable | Ceny są chwilowo niedostępne |
| `pricesCopy.paused.body` | Our price pages are offline for a short while. Please check back later. | Nasze strony z cenami są na chwilę wyłączone. Wróć trochę później. |
| `pricesCopy.paused.home` | Go to the home page | Przejdź do strony głównej |

## Helpers the Polish templates use

These declarations sit at the top of the Polish module, outside the exported copy, exactly as below.

`pricesCopy.marketName` (D-153) turns a market's English name into the form a table or list shows. In English it returns the name unchanged; in Polish it returns `polishMarkets[name].name` (for example "the United Kingdom" → "Wielka Brytania"). A name it does not know is returned as it is. `polishMarkets` below has an entry for every name in `config/markets.json` and every `market_name` in `data/price-index/published-urls.json`, with and without "the", and for every Polish name.

The price templates receive a configured market's name already in Polish (E11.10-06a). `inMarket` gives the name with "w" or "we" in the right case: "w Wielkiej Brytanii", "we Francji", "w Stanach Zjednoczonych". The rank sentence opens with the plain name and "to" ("Niemcy to 2. najdroższy …"), so it needs no verb that changes with the country. A market removed from `config/markets.json` reaches the templates under its English ledger name, which keeps its English spelling (D-155 Q2): `inMarket` then writes "w" before it unchanged.

Three month lists are needed because Polish changes the month's ending: "14 listopada 2026" (`dayText`), "listopad 2026" (`monthText`) and "w listopadzie 2026" (`monthIn`). `ordinal` writes the number and a full stop ("2."), as Polish does. `reportLink` starts the month with a capital letter ("Październik 2026"), because it stands alone as a link; Polish writes month names in lower case inside a sentence.

```ts
const monthNames = [
  'styczeń',
  'luty',
  'marzec',
  'kwiecień',
  'maj',
  'czerwiec',
  'lipiec',
  'sierpień',
  'wrzesień',
  'październik',
  'listopad',
  'grudzień',
] as const;

const monthNamesOf = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
] as const;

const monthNamesIn = [
  'styczniu',
  'lutym',
  'marcu',
  'kwietniu',
  'maju',
  'czerwcu',
  'lipcu',
  'sierpniu',
  'wrześniu',
  'październiku',
  'listopadzie',
  'grudniu',
] as const;

/** `YYYY-MM-DD` as "14 listopada 2026". */
function dayText(date: string): string {
  const [year, month, day] = date.split('-');
  return `${Number(day)} ${monthNamesOf[Number(month) - 1]} ${year}`;
}

/** `YYYY-MM-DD` as "listopad 2026". */
function monthText(date: string): string {
  const [year, month] = date.split('-');
  return `${monthNames[Number(month) - 1]} ${year}`;
}

/** `YYYY-MM-DD` as "listopadzie 2026", for "w listopadzie 2026". */
function monthIn(date: string): string {
  const [year, month] = date.split('-');
  return `${monthNamesIn[Number(month) - 1]} ${year}`;
}

/** 1 → "1.", 2 → "2.": Polish writes an ordinal as the number and a full stop. */
function ordinal(value: number): string {
  return `${value}.`;
}

function sentenceStart(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

const polishMarkets: Readonly<
  Record<string, { readonly name: string; readonly in: string }>
> = (() => {
  const rows: readonly (readonly [readonly string[], string, string])[] = [
    [['the United Kingdom', 'United Kingdom'], 'Wielka Brytania', 'w Wielkiej Brytanii'],
    [['Germany'], 'Niemcy', 'w Niemczech'],
    [['Spain'], 'Hiszpania', 'w Hiszpanii'],
    [['France'], 'Francja', 'we Francji'],
    [['Italy'], 'Włochy', 'we Włoszech'],
    [['Poland'], 'Polska', 'w Polsce'],
    [['Romania'], 'Rumunia', 'w Rumunii'],
    [['Sweden'], 'Szwecja', 'w Szwecji'],
    [['Norway'], 'Norwegia', 'w Norwegii'],
    [['Denmark'], 'Dania', 'w Danii'],
    [['Finland'], 'Finlandia', 'w Finlandii'],
    [['Switzerland'], 'Szwajcaria', 'w Szwajcarii'],
    [['the Netherlands', 'Netherlands'], 'Holandia', 'w Holandii'],
    [['Croatia'], 'Chorwacja', 'w Chorwacji'],
    [['Ireland'], 'Irlandia', 'w Irlandii'],
    [['Austria'], 'Austria', 'w Austrii'],
    [['Portugal'], 'Portugalia', 'w Portugalii'],
    [['Canada'], 'Kanada', 'w Kanadzie'],
    [['the United States', 'United States'], 'Stany Zjednoczone', 'w Stanach Zjednoczonych'],
    [['Australia'], 'Australia', 'w Australii'],
  ];
  const entries: [string, { name: string; in: string }][] = [];
  for (const [english, name, inPhrase] of rows) {
    const entry = { name, in: inPhrase };
    for (const key of [...english, name]) entries.push([key, entry]);
  }
  return Object.fromEntries(entries);
})();

function inMarket(market: string): string {
  // Configured names reach the templates already in Polish (E11.10-06a). A
  // market's English ledger name keeps its spelling (D-155 Q2).
  const entry = polishMarkets[market];
  return entry?.name === market ? entry.in : `w ${market}`;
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
  return `${months} ${plural(months, 'miesiąc', 'miesiące', 'miesięcy')}`;
}

function hubOrderNote(ranked: number, unranked: number): string {
  if (ranked === 0) {
    return 'Kraje są w kolejności alfabetycznej, bo nie możemy ich jeszcze porównać.';
  }
  return unranked === 0
    ? 'Kraje są ułożone od najdroższego do najtańszego.'
    : 'Kraje są ułożone od najdroższego do najtańszego, a po nich, alfabetycznie, kraje, których nie możemy jeszcze porównać.';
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
  return new Intl.ListFormat('pl', { type: 'conjunction' }).format(items);
}

function count(value: number, one: string, many: string): string {
  return `${value} ${value === 1 ? one : many}`;
}

function planPrices(plans: readonly PlanPrice[]): string {
  const period = plans[0]?.period ?? '';
  if (plans.length === 1) {
    return plans
      .map((item) => `Plan ${item.plan}: ${item.price} ${period}`)
      .join('');
  }
  return plans.every((item) => item.period === period)
    ? `${list(plans.map((item) => `${item.plan} ${item.price}`))} ${period}`
    : list(plans.map((item) => `${item.plan} ${item.price} ${item.period}`));
}

function namedSubscriptions(names: readonly string[], total: number): string {
  const others = total - names.length;
  if (names.length === 0)
    return `${total} ${plural(total, 'subskrypcja', 'subskrypcje', 'subskrypcji')}`;
  return list(
    others > 0
      ? [
          ...names,
          `${others} ${plural(others, 'inna subskrypcja', 'inne subskrypcje', 'innych subskrypcji')}`,
        ]
      : names,
  );
}
```
