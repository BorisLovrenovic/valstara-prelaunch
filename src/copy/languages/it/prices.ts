// Italian copy from docs/translations/it/copy/prices.md.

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
    [
      ['the United Kingdom', 'United Kingdom'],
      'Regno Unito',
      'Il Regno Unito',
      'nel Regno Unito',
      false,
    ],
    [['Germany'], 'Germania', 'La Germania', 'in Germania', false],
    [['Spain'], 'Spagna', 'La Spagna', 'in Spagna', false],
    [['France'], 'Francia', 'La Francia', 'in Francia', false],
    [['Italy'], 'Italia', "L'Italia", 'in Italia', false],
    [['Poland'], 'Polonia', 'La Polonia', 'in Polonia', false],
    [['Romania'], 'Romania', 'La Romania', 'in Romania', false],
    [['Sweden'], 'Svezia', 'La Svezia', 'in Svezia', false],
    [['Norway'], 'Norvegia', 'La Norvegia', 'in Norvegia', false],
    [['Denmark'], 'Danimarca', 'La Danimarca', 'in Danimarca', false],
    [['Finland'], 'Finlandia', 'La Finlandia', 'in Finlandia', false],
    [['Switzerland'], 'Svizzera', 'La Svizzera', 'in Svizzera', false],
    [
      ['the Netherlands', 'Netherlands'],
      'Paesi Bassi',
      'I Paesi Bassi',
      'nei Paesi Bassi',
      true,
    ],
    [['Croatia'], 'Croazia', 'La Croazia', 'in Croazia', false],
    [['Ireland'], 'Irlanda', "L'Irlanda", 'in Irlanda', false],
    [['Austria'], 'Austria', "L'Austria", 'in Austria', false],
    [['Portugal'], 'Portogallo', 'Il Portogallo', 'in Portogallo', false],
    [['Canada'], 'Canada', 'Il Canada', 'in Canada', false],
    [
      ['the United States', 'United States'],
      'Stati Uniti',
      'Gli Stati Uniti',
      'negli Stati Uniti',
      true,
    ],
    [['Australia'], 'Australia', "L'Australia", 'in Australia', false],
  ];
  const entries: [
    string,
    { name: string; subject: string; in: string; plural: boolean },
  ][] = [];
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
  return `${decimal(amount)}\u00a0${currency}`;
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

/** `YYYY-MM-DD` as "14 november 2026". */

/** `YYYY-MM-DD` as "november 2026". */

/** 1 → "1:a", 2 → "2:a", 3 → "3:e", 11 → "11:e", 21 → "21:a". */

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

/** Up to three well-known names, then how many more there are. */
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

export const pricesCopy = {
  dayText,
  monthText,
  ordinal,
  planLabel,
  marketName: (englishName: string) =>
    Object.hasOwn(italianMarkets, englishName)
      ? italianMarkets[englishName]!.name
      : englishName,
  breadcrumbLabel: 'Percorso di navigazione',
  home: 'Valstara',
  page: {
    titles: (service: string, market: string, newest: string) => [
      `${service}: prezzo abbonamento ${inMarket(market)} (${yearText(newest)})`,
      `${service}: prezzo ${inMarket(market)} (${yearText(newest)})`,
      `${service}: prezzo ${inMarket(market)}`,
    ],
    cardTitle: (service: string, market: string, newest: string) =>
      `${service}: prezzo ${inMarket(market)} (${monthText(newest)})`,
    descriptions: (
      service: string,
      market: string,
      newest: string,
      plans: readonly PlanPrice[],
    ) => [
      `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Prezzo di listino verificato' : 'Prezzi di listino verificati'} ${onDay(newest)}.`,
      `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Prezzo verificato' : 'Prezzi verificati'} ${onDay(newest)}.`,
      `Quanto costa ${service} ${inMarket(market)}? ${planPrices(plans)}. ${plans.length === 1 ? 'Verificato' : 'Verificati'} ${onDay(newest)}.`,
      `${service} ${inMarket(market)}: ${planPrices(plans)}. ${plans.length === 1 ? 'Verificato' : 'Verificati'} ${onDay(newest)}.`,
      `Quanto costa ${service} ${inMarket(market)}? ${count(plans.length, 'prezzo di listino, verificato', 'prezzi di listino, verificati')} ${onDay(newest)}.`,
    ],
    intro: (
      service: string,
      market: string,
      newest: string,
      plans: readonly PlanPrice[],
      change: PlanPriceChange | null,
    ) =>
      [
        `${service} costa ${list(plans.map((item) => `${item.price} ${item.period} per ${item.plan}`))} ${inMarket(market)}.`,
        ...(change === null
          ? []
          : [
              `Il prezzo di ${change.plan} è passato da ${change.oldPrice} a ${change.newPrice} a ${monthText(change.detectedOn)}.`,
            ]),
        `Ultima verifica: ${dayText(newest)}.`,
      ].join(' '),
    name: (service: string, market: string) =>
      `${service}: prezzo ${inMarket(market)}`,
    tableCaption: (service: string, market: string) =>
      `${service}: piani e prezzi di listino ${inMarket(market)}`,
    columns: {
      plan: 'Piano',
      price: 'Prezzo di listino',
      verified: 'Ultima verifica',
    },
    price,
    period: {
      month: 'al mese',
      year: "all'anno",
    },
    socialCardLine: (plan: string, price: string, period: string) =>
      `${plan} · ${price} ${period}`,
    verifiedOn: (date: string) => `Prezzi verificati ${onDay(date)}.`,
    verifiedBetween: (oldest: string, newest: string) =>
      `Prezzi verificati tra ${onDay(oldest)} e ${onDay(newest)}.`,
    methodologyLink: 'Come raccogliamo e verifichiamo questi prezzi',
    notAffiliated: (service: string) =>
      `Valstara è un venditore indipendente. Non è affiliata a ${service} né approvata da ${service}, e i nomi dei servizi appartengono ai rispettivi proprietari.`,
    history: {
      heading: 'Storico dei prezzi',
      raised: (oldPrice: string, newPrice: string, detectedOn: string) =>
        `Aumento a ${monthText(detectedOn)}: da ${oldPrice} a ${newPrice}.`,
      lowered: (oldPrice: string, newPrice: string, detectedOn: string) =>
        `Riduzione a ${monthText(detectedOn)}: da ${oldPrice} a ${newPrice}.`,
    },
    comparison: {
      heading: 'Confronto con gli altri nostri paesi',
      rank: (
        market: string,
        rank: number,
        tied: boolean,
        markets: number,
        plan: string,
      ) => {
        const { text, plural } = marketSubject(market);
        const place =
          rank === 1
            ? 'il paese più caro'
            : `il ${ordinal(rank)} paese più caro`;
        return `${text} ${plural ? 'sono' : 'è'}${tied ? ', a pari merito,' : ''} ${place} tra i nostri ${markets} paesi per ${plan}.`;
      },
      tableCaption: (markets: number, plan: string) =>
        `${plan}: il paese più caro e il più economico tra i nostri ${markets} paesi`,
      columns: {
        position: 'Posizione',
        market: 'Paese',
        price: 'Prezzo di listino',
      },
      mostExpensive: 'Il più caro',
      cheapest: 'Il più economico',
    },
    related: {
      heading: (market: string) => `Servizi simili ${inMarket(market)}`,
    },
    faq: {
      heading: 'Domande su questi prezzi',
      priceQuestion: (service: string, market: string) =>
        `Quanto costa ${service} ${inMarket(market)}?`,
      priceAnswer: (plan: string, amount: string, period: string) =>
        `${plan} costa ${amount} ${period}.`,
      comparisonQuestion: (service: string, market: string) =>
        `Com'è il prezzo di ${service} ${inMarket(market)} rispetto agli altri paesi?`,
      historyQuestion: (service: string, market: string) =>
        `Il prezzo di ${service} ${inMarket(market)} è cambiato?`,
      historyAnswer: {
        raised: (
          plan: string,
          oldPrice: string,
          newPrice: string,
          detectedOn: string,
        ) =>
          `A ${monthText(detectedOn)} il prezzo di ${plan} è salito da ${oldPrice} a ${newPrice}.`,
        lowered: (
          plan: string,
          oldPrice: string,
          newPrice: string,
          detectedOn: string,
        ) =>
          `A ${monthText(detectedOn)} il prezzo di ${plan} è sceso da ${oldPrice} a ${newPrice}.`,
      },
    },
    valstara: {
      heading: 'Il prezzo Valstara',
      tableCaption: (service: string, market: string) =>
        `${service}: prezzi di listino e prezzi Valstara ${inMarket(market)}`,
      columns: {
        plan: 'Piano',
        term: 'Durata',
        list: 'Prezzo di listino',
        valstara: 'Prezzo Valstara',
        below: 'Sotto il prezzo di listino',
      },
      term: termText,
      below: (percent: string) =>
        `${decimal(percent)}% sotto il prezzo di listino`,
      basis: (plan: string, months: number, monthly: string) =>
        `Per ${termText(months)} di ${plan}, il prezzo di listino indicato è quello mensile, ${monthly}, moltiplicato per ${months}.`,
    },
    cta: {
      heading: "Iscriviti alla lista d'attesa di Valstara",
      body: "Iscriviti alla lista d'attesa per accedere prima a Valstara, che vende beni digitali direttamente e li copre con la Tripla garanzia.",
    },
    signupPaused: {
      heading: 'Le iscrizioni sono sospese',
      body: "Al momento non accettiamo nuove iscrizioni. Torna tra poco: la lista d'attesa riaprirà presto.",
    },
  },
  unavailable: {
    heading: (service: string, market: string) =>
      `${service}: prezzo ${inMarket(market)}`,
    title: (service: string, market: string) =>
      `${service}: prezzo ${inMarket(market)} non disponibile per ora — Valstara`,
    description: (service: string, market: string) =>
      `Il prezzo di ${service} ${inMarket(market)} è temporaneamente non disponibile su Valstara.`,
    note: 'Questo prezzo è temporaneamente non disponibile. Mostriamo un prezzo solo quando ne abbiamo uno verificato, e al momento questa pagina non ne ha.',
  },
  hubs: {
    pricesCrumb: 'Prezzi',
    notAffiliated:
      'Valstara è un venditore indipendente. Non è affiliata ai servizi elencati né approvata da loro, e i nomi dei servizi appartengono ai rispettivi proprietari.',
    columns: {
      market: 'Paese',
      plan: 'Piano',
      price: 'Prezzo di listino',
      verified: 'Ultima verifica',
    },
    categories: {
      ai: 'Strumenti di IA',
      streaming: 'Streaming',
      music: 'Musica',
      productivity: 'Produttività',
      learning: 'Formazione',
      fitness: 'Fitness',
    },
    index: {
      heading: 'Prezzi degli abbonamenti per servizio e paese',
      title: 'Prezzi degli abbonamenti per servizio e paese — Valstara',
      cardTitle: 'Prezzi degli abbonamenti per servizio e paese',
      descriptions: (
        names: readonly string[],
        services: number,
        markets: number,
        newest: string,
      ) => [
        `Quanto costano ${namedSubscriptions(names, services)} in ${count(markets, 'paese', 'paesi')}. Prezzi di listino in valuta locale, verificati ${onDay(newest)}.`,
        `Quanto costano ${namedSubscriptions(names, services)} in ${count(markets, 'paese', 'paesi')}. Prezzi di listino in valuta locale.`,
      ],
      intro: (services: number, markets: number, newest: string) =>
        `Prezzi degli abbonamenti per servizio e paese. Monitoriamo ${count(services, 'servizio', 'servizi')} in ${count(markets, 'paese', 'paesi')}. Ultima verifica di un prezzo: ${dayText(newest)}.`,
      emptyDescription:
        'I prezzi di listino degli abbonamenti che Valstara monitora, per servizio e per paese, in valuta locale.',
      emptyIntro:
        'Ogni prezzo è un prezzo di listino nella valuta locale del suo paese, con la data della nostra ultima verifica.',
      servicesHeading: 'Prezzi per servizio',
      marketsHeading: 'Prezzi per paese',
      empty:
        'Non abbiamo ancora pubblicato prezzi. Pubblichiamo un prezzo solo dopo averlo verificato.',
    },
    service: {
      titles: (service: string, newest: string) => [
        `${service}: prezzi per paese (${yearText(newest)})`,
        `${service}: prezzi per paese`,
      ],
      cardTitle: (service: string, newest: string) =>
        `${service}: prezzi per paese (${monthText(newest)})`,
      descriptions: (
        service: string,
        plans: readonly string[],
        markets: number,
        newest: string,
      ) => [
        `Quanto costa ${service} in ${count(markets, 'paese', 'paesi')}: prezzi di listino di ${list(plans)} in valuta locale. Ultima verifica: ${dayText(newest)}.`,
        `Quanto costa ${service} in ${count(markets, 'paese', 'paesi')}: prezzi di listino in valuta locale. Ultima verifica: ${dayText(newest)}.`,
      ],
      intro: (
        service: string,
        plans: number,
        markets: number,
        newest: string,
      ) =>
        `${service}: prezzi per paese. Monitoriamo ${count(plans, 'piano', 'piani')} in ${count(markets, 'paese', 'paesi')}. Ultima verifica di un prezzo: ${dayText(newest)}.`,
      name: (service: string) => `${service}: prezzi per paese`,
      tableCaption: (plan: string) => `${plan}: prezzi di listino per paese`,
      orderNote: hubOrderNote,
    },
    market: {
      titles: (market: string, newest: string) => [
        `Prezzi abbonamenti ${inMarket(market)} (${yearText(newest)})`,
        `Prezzi abbonamenti ${inMarket(market)}`,
      ],
      cardTitle: (market: string, newest: string) =>
        `Prezzi abbonamenti ${inMarket(market)} (${monthText(newest)})`,
      descriptions: (
        market: string,
        names: readonly string[],
        services: number,
        currency: string,
        newest: string,
      ) => [
        `Quanto ${services === 1 ? 'costa' : 'costano'} ${count(services, 'abbonamento', 'abbonamenti')} ${inMarket(market)}${names.length > 0 && names.length < services ? `, tra cui ${list(names)}` : ''}. Prezzi di listino in ${currency}, verificati ${onDay(newest)}.`,
        `Quanto ${services === 1 ? 'costa' : 'costano'} ${count(services, 'abbonamento', 'abbonamenti')} ${inMarket(market)}. Prezzi di listino in ${currency}, verificati ${onDay(newest)}.`,
      ],
      intro: (
        market: string,
        plans: number,
        services: number,
        newest: string,
      ) =>
        `Prezzi abbonamenti ${inMarket(market)}: monitoriamo ${count(plans, 'piano', 'piani')} di ${count(services, 'servizio', 'servizi')}. Ultima verifica di un prezzo: ${dayText(newest)}.`,
      name: (market: string) => `Prezzi abbonamenti ${inMarket(market)}`,
      tableCaption: (category: string, market: string) =>
        `${category}: prezzi di listino ${inMarket(market)}`,
    },
    pageLinksHeading: 'Altri prezzi',
  },
  priceIndex: {
    crumb: 'Indice dei prezzi',
    dataset: {
      name: 'Indice Valstara dei prezzi degli abbonamenti',
      description:
        'I prezzi di listino ufficiali degli abbonamenti che Valstara monitora, in ogni paese in cui Valstara vende, in valuta locale. Li raccogliamo una volta al mese dai listini pubblici e, quando serve, li verifichiamo a mano sulle pagine dei prezzi dei marchi stessi.',
    },
    reportsHeading: 'Rapporti mensili',
    noReports: 'Non abbiamo ancora pubblicato un rapporto mensile.',
    reportLink: (month: string) => sentenceStart(monthText(`${month}-01`)),
    pricesLink: 'Vedi i prezzi per servizio e paese',
  },
  monthly: {
    name: (month: string) =>
      `Variazioni di prezzo degli abbonamenti: ${monthText(`${month}-01`)}`,
    cardTitle: (month: string) =>
      `Rapporto sull'indice dei prezzi: ${monthText(`${month}-01`)}`,
    description: (
      month: string,
      changes: number,
      services: number,
      markets: number,
      compared: boolean,
    ) =>
      changes === 0
        ? `Nessun prezzo di listino che monitoriamo è cambiato a ${monthText(`${month}-01`)}.${compared ? ` Scopri dove ogni piano confrontato costa di più e di meno, in ${count(markets, 'paese', 'paesi')}.` : ''}`
        : `${count(changes, 'variazione dei prezzi di listino', 'variazioni dei prezzi di listino')} a ${monthText(`${month}-01`)} su ${count(services, 'abbonamento', 'abbonamenti')} e ${count(markets, 'paese', 'paesi')}${compared ? `, e dove ogni piano confrontato costa di più e di meno` : ''}.`,
    intro: (markets: number, builtOn: string) =>
      `Prezzi di listino ${markets === 1 ? `nel nostro ${markets} paese` : `nei nostri ${markets} paesi`}, secondo l'indice dei prezzi aggiornato ${onDay(builtOn)}. Ogni prezzo è nella valuta del suo paese.`,
    changesHeading: 'Variazioni di prezzo',
    changesCaption: (month: string) =>
      `Variazioni dei prezzi di listino a ${monthText(`${month}-01`)}, dalla più ampia`,
    columns: {
      plan: 'Piano',
      market: 'Paese',
      was: 'Prima',
      now: 'Ora',
      change: 'Variazione',
    },
    noChanges: (month: string) =>
      `Nessun prezzo di listino che monitoriamo è cambiato a ${monthText(`${month}-01`)}.`,
    percent: (signed: string) =>
      signed.startsWith('-') ? `${decimal(signed)}%` : `+${decimal(signed)}%`,
    directionHeading: 'Aumenti e riduzioni',
    rose: (count: number, of: number) =>
      ` è aumentato in ${count} ${count === 1 ? 'paese' : 'paesi'} su ${of}.`,
    fell: (count: number, of: number) =>
      ` è diminuito in ${count} ${count === 1 ? 'paese' : 'paesi'} su ${of}.`,
    noDirection: 'Questo mese nessun piano è aumentato o diminuito.',
    extremesHeading: 'I paesi più cari e più economici',
    extremesBasis:
      'Classifichiamo i paesi per prezzo su una base comune e mostriamo ogni prezzo nella valuta del suo paese.',
    extremes: {
      most: '. Prezzo più alto: ',
      least: '. Prezzo più basso: ',
      price: (price: string) => ` (${price})`,
      end: '.',
    },
    noExtremes:
      'Nessun piano ha un prezzo pubblicato in almeno due paesi da confrontare.',
    unranked: (plans: number) =>
      plans === 1
        ? `${plans} altro piano ha un prezzo pubblicato in meno di due paesi confrontabili, quindi non è in classifica.`
        : `Altri ${plans} piani hanno un prezzo pubblicato in meno di due paesi confrontabili, quindi non sono in classifica.`,
  },
  paused: {
    meta: {
      title: 'Prezzi temporaneamente non disponibili — Valstara',
      description:
        'Le pagine dei prezzi di Valstara sono temporaneamente non disponibili.',
    },
    heading: 'Prezzi temporaneamente non disponibili',
    body: 'Le nostre pagine dei prezzi sono offline per poco tempo. Torna più tardi.',
    home: 'Vai alla home page',
  },
} as const;
