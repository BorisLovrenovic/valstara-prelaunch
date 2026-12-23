// French copy from docs/translations/fr/copy/prices.md.

const monthNames = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

function dayText(date: string): string {
  const [year, month, day] = date.split('-');
  const dayNumber = Number(day);
  return `${dayNumber === 1 ? '1er' : dayNumber} ${monthNames[Number(month) - 1]} ${year}`;
}

function monthText(date: string): string {
  const [year, month] = date.split('-');
  return `${monthNames[Number(month) - 1]} ${year}`;
}

function ordinal(value: number): string {
  return value === 1 ? '1er' : `${value}e`;
}

export const frenchMarkets: Readonly<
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
      'Royaume-Uni',
      'Le Royaume-Uni',
      'au Royaume-Uni',
      false,
    ],
    [['Germany'], 'Allemagne', "L'Allemagne", 'en Allemagne', false],
    [['Spain'], 'Espagne', "L'Espagne", 'en Espagne', false],
    [['France'], 'France', 'La France', 'en France', false],
    [['Italy'], 'Italie', "L'Italie", 'en Italie', false],
    [['Poland'], 'Pologne', 'La Pologne', 'en Pologne', false],
    [['Romania'], 'Roumanie', 'La Roumanie', 'en Roumanie', false],
    [['Sweden'], 'Suède', 'La Suède', 'en Suède', false],
    [['Norway'], 'Norvège', 'La Norvège', 'en Norvège', false],
    [['Denmark'], 'Danemark', 'Le Danemark', 'au Danemark', false],
    [['Finland'], 'Finlande', 'La Finlande', 'en Finlande', false],
    [['Switzerland'], 'Suisse', 'La Suisse', 'en Suisse', false],
    [
      ['the Netherlands', 'Netherlands'],
      'Pays-Bas',
      'Les Pays-Bas',
      'aux Pays-Bas',
      true,
    ],
    [['Croatia'], 'Croatie', 'La Croatie', 'en Croatie', false],
    [['Ireland'], 'Irlande', "L'Irlande", 'en Irlande', false],
    [['Austria'], 'Autriche', "L'Autriche", 'en Autriche', false],
    [['Portugal'], 'Portugal', 'Le Portugal', 'au Portugal', false],
    [['Canada'], 'Canada', 'Le Canada', 'au Canada', false],
    [
      ['the United States', 'United States'],
      'États-Unis',
      'Les États-Unis',
      'aux États-Unis',
      true,
    ],
    [['Australia'], 'Australie', "L'Australie", 'en Australie', false],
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
  // Configured names reach the templates already in French (E11.10-06a). A
  // market's English ledger name keeps its spelling (D-155 Q2).
  const entry = frenchMarkets[market];
  return entry?.name === market ? entry.in : `en ${market}`;
}

function marketSubject(market: string): { text: string; plural: boolean } {
  const entry = frenchMarkets[market];
  return entry === undefined
    ? {
        text: `${market.charAt(0).toUpperCase()}${market.slice(1)}`,
        plural: false,
      }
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
  return `${months} mois`;
}

function hubOrderNote(ranked: number, unranked: number): string {
  if (ranked === 0) {
    return 'Classés par ordre alphabétique, car nous ne pouvons pas encore comparer ces pays.';
  }
  return unranked === 0
    ? 'Classés du pays le plus cher au moins cher.'
    : 'Classés du pays le plus cher au moins cher, puis par ordre alphabétique les pays que nous ne pouvons pas encore comparer.';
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
  return new Intl.ListFormat('fr', { type: 'conjunction' }).format(items);
}

function count(value: number, one: string, many: string): string {
  return `${value} ${value === 1 ? one : many}`;
}

function planPrices(plans: readonly PlanPrice[]): string {
  const period = plans[0]?.period ?? '';
  if (plans.length === 1) {
    return plans
      .map((item) => `Formule ${item.plan}\u00a0: ${item.price} ${period}`)
      .join('');
  }
  return plans.every((item) => item.period === period)
    ? `${list(plans.map((item) => `${item.plan} ${item.price}`))} ${period}`
    : list(plans.map((item) => `${item.plan} ${item.price} ${item.period}`));
}

/** Up to three well-known names, then how many more there are. */
function namedSubscriptions(names: readonly string[], total: number): string {
  const others = total - names.length;
  if (names.length === 0) return count(total, 'abonnement', 'abonnements');
  return list(
    others > 0
      ? [...names, count(others, 'autre abonnement', 'autres abonnements')]
      : names,
  );
}

export const pricesCopy = {
  dayText: dayText,
  monthText: monthText,
  ordinal: ordinal,
  planLabel: planLabel,
  marketName: (englishName: string) =>
    Object.hasOwn(frenchMarkets, englishName)
      ? frenchMarkets[englishName]!.name
      : englishName,
  breadcrumbLabel: "Fil d'Ariane",
  home: 'Valstara',
  page: {
    titles: (service: string, market: string, newest: string) => [
      `${service}\u00a0: prix de l'abonnement ${inMarket(market)} (${yearText(newest)})`,
      `${service}\u00a0: prix ${inMarket(market)} (${yearText(newest)})`,
      `${service}\u00a0: prix ${inMarket(market)}`,
    ],
    cardTitle: (service: string, market: string, newest: string) =>
      `${service}\u00a0: prix ${inMarket(market)} (${monthText(newest)})`,
    descriptions: (
      service: string,
      market: string,
      newest: string,
      plans: readonly PlanPrice[],
    ) => [
      `Combien coûte ${service} ${inMarket(market)}\u00a0? ${planPrices(plans)}. ${plans.length === 1 ? 'Prix officiel, vérifié' : 'Prix officiels, vérifiés'} le ${dayText(newest)}.`,
      `Combien coûte ${service} ${inMarket(market)}\u00a0? ${planPrices(plans)}. ${plans.length === 1 ? 'Prix vérifié' : 'Prix vérifiés'} le ${dayText(newest)}.`,
      `${service} ${inMarket(market)}\u00a0: ${planPrices(plans)}. ${plans.length === 1 ? 'Prix vérifié' : 'Prix vérifiés'} le ${dayText(newest)}.`,
      `Combien coûte ${service} ${inMarket(market)}\u00a0? ${count(plans.length, 'prix officiel, vérifié', 'prix officiels, vérifiés')} le ${dayText(newest)}.`,
    ],
    intro: (
      service: string,
      market: string,
      newest: string,
      plans: readonly PlanPrice[],
      change: PlanPriceChange | null,
    ) =>
      [
        `${service} coûte ${list(plans.map((item) => `${item.price} ${item.period} pour ${item.plan}`))} ${inMarket(market)}.`,
        ...(change === null
          ? []
          : [
              `Le prix de ${change.plan} est passé de ${change.oldPrice} à ${change.newPrice} en ${monthText(change.detectedOn)}.`,
            ]),
        `Dernière vérification le ${dayText(newest)}.`,
      ].join(' '),
    name: (service: string, market: string) =>
      `${service}\u00a0: prix ${inMarket(market)}`,
    tableCaption: (service: string, market: string) =>
      `${service}\u00a0: formules et prix officiels ${inMarket(market)}`,
    columns: {
      plan: 'Formule',
      price: 'Prix officiel',
      verified: 'Dernière vérification',
    },
    price: price,
    period: {
      month: 'par mois',
      year: 'par an',
    },
    socialCardLine: (plan: string, price: string, period: string) =>
      `${plan} · ${price} ${period}`,
    verifiedOn: (date: string) => `Prix vérifiés le ${dayText(date)}.`,
    verifiedBetween: (oldest: string, newest: string) =>
      `Prix vérifiés entre le ${dayText(oldest)} et le ${dayText(newest)}.`,
    methodologyLink: 'Comment nous relevons et vérifions ces prix',
    notAffiliated: (service: string) =>
      `Valstara est un vendeur indépendant. Valstara n'est ni affilié à ${service}, ni approuvé par ${service}, et les noms des services appartiennent à leurs propriétaires.`,
    history: {
      heading: 'Historique des prix',
      raised: (oldPrice: string, newPrice: string, detectedOn: string) =>
        `Hausse de ${oldPrice} à ${newPrice} en ${monthText(detectedOn)}.`,
      lowered: (oldPrice: string, newPrice: string, detectedOn: string) =>
        `Baisse de ${oldPrice} à ${newPrice} en ${monthText(detectedOn)}.`,
    },
    comparison: {
      heading: 'Par rapport à nos autres pays',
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
            ? 'le pays le plus cher'
            : `le ${ordinal(rank)} pays le plus cher`;
        return `${text} ${plural ? 'sont' : 'est'}${tied ? ', à égalité,' : ''} ${place} de nos ${markets} pays pour ${plan}.`;
      },
      tableCaption: (markets: number, plan: string) =>
        `${plan}\u00a0: le pays le plus cher et le moins cher de nos ${markets} pays`,
      columns: {
        position: 'Position',
        market: 'Pays',
        price: 'Prix officiel',
      },
      mostExpensive: 'Le plus cher',
      cheapest: 'Le moins cher',
    },
    related: {
      heading: (market: string) => `Services similaires ${inMarket(market)}`,
    },
    faq: {
      heading: 'Questions sur ces prix',
      priceQuestion: (service: string, market: string) =>
        `Combien coûte ${service} ${inMarket(market)}\u00a0?`,
      priceAnswer: (plan: string, amount: string, period: string) =>
        `${plan} coûte ${amount} ${period}.`,
      comparisonQuestion: (service: string, market: string) =>
        `Comment se situe le prix ${service} ${inMarket(market)} par rapport aux autres pays\u00a0?`,
      historyQuestion: (service: string, market: string) =>
        `Le prix ${service} ${inMarket(market)} a-t-il changé\u00a0?`,
      historyAnswer: {
        raised: (
          plan: string,
          oldPrice: string,
          newPrice: string,
          detectedOn: string,
        ) =>
          `${plan} a augmenté en ${monthText(detectedOn)}, de ${oldPrice} à ${newPrice}.`,
        lowered: (
          plan: string,
          oldPrice: string,
          newPrice: string,
          detectedOn: string,
        ) =>
          `${plan} a baissé en ${monthText(detectedOn)}, de ${oldPrice} à ${newPrice}.`,
      },
    },
    valstara: {
      heading: 'Le prix Valstara',
      tableCaption: (service: string, market: string) =>
        `${service}\u00a0: prix officiels et prix Valstara ${inMarket(market)}`,
      columns: {
        plan: 'Formule',
        term: 'Durée',
        list: 'Prix officiel',
        valstara: 'Prix Valstara',
        below: 'Sous le prix officiel',
      },
      term: termText,
      below: (percent: string) =>
        `${decimal(percent)}\u00a0% sous le prix officiel`,
      basis: (plan: string, months: number, monthly: string) =>
        `${plan}, ${termText(months)}\u00a0: le prix officiel affiché est le prix officiel mensuel, ${monthly}, multiplié par ${months}.`,
    },
    cta: {
      heading: "Rejoignez la liste d'attente Valstara",
      body: "Rejoignez la liste d'attente pour accéder plus tôt à Valstara, un vendeur direct de biens numériques couvert par la Triple garantie.",
    },
    signupPaused: {
      heading: 'Les inscriptions sont suspendues',
      body: "Nous ne prenons pas de nouvelles inscriptions pour le moment. Revenez un peu plus tard, la liste d'attente rouvrira bientôt.",
    },
  },
  unavailable: {
    heading: (service: string, market: string) =>
      `${service}\u00a0: prix ${inMarket(market)}`,
    title: (service: string, market: string) =>
      `${service}\u00a0: prix ${inMarket(market)} temporairement indisponible — Valstara`,
    description: (service: string, market: string) =>
      `Le prix ${service} ${inMarket(market)} est temporairement indisponible sur Valstara.`,
    note: "Ce prix est temporairement indisponible. Nous affichons un prix seulement quand nous en avons un vérifié, et cette page n'en a pas pour le moment.",
  },
  hubs: {
    pricesCrumb: 'Prix',
    notAffiliated:
      "Valstara est un vendeur indépendant. Valstara n'est affilié à aucun des services cités, ni approuvé par eux, et les noms des services appartiennent à leurs propriétaires.",
    columns: {
      market: 'Pays',
      plan: 'Formule',
      price: 'Prix officiel',
      verified: 'Dernière vérification',
    },
    categories: {
      ai: "Outils d'IA",
      streaming: 'Streaming',
      music: 'Musique',
      productivity: 'Productivité',
      learning: 'Apprentissage',
      fitness: 'Fitness',
    },
    index: {
      heading: 'Prix des abonnements par service et par pays',
      title: 'Prix des abonnements par service et par pays — Valstara',
      cardTitle: 'Prix des abonnements par service et par pays',
      descriptions: (
        names: readonly string[],
        services: number,
        markets: number,
        newest: string,
      ) => [
        `Ce que coûtent ${namedSubscriptions(names, services)} dans ${count(markets, 'pays', 'pays')}. Prix officiels en monnaie locale, vérifiés le ${dayText(newest)}.`,
        `Ce que coûtent ${namedSubscriptions(names, services)} dans ${count(markets, 'pays', 'pays')}. Prix officiels en monnaie locale.`,
      ],
      intro: (services: number, markets: number, newest: string) =>
        `Prix des abonnements par service et par pays. Nous suivons ${count(services, 'service', 'services')} dans ${count(markets, 'pays', 'pays')}. Dernière vérification d'un prix le ${dayText(newest)}.`,
      emptyDescription:
        'Les prix officiels des abonnements suivis par Valstara, par service et par pays, en monnaie locale.',
      emptyIntro:
        'Chaque prix est un prix officiel dans la monnaie locale de son pays, avec la date de notre dernière vérification.',
      servicesHeading: 'Prix par service',
      marketsHeading: 'Prix par pays',
      empty:
        "Aucun prix n'est encore publié. Nous publions un prix seulement après l'avoir vérifié.",
    },
    service: {
      titles: (service: string, newest: string) => [
        `${service}\u00a0: prix par pays (${yearText(newest)})`,
        `${service}\u00a0: prix par pays`,
      ],
      cardTitle: (service: string, newest: string) =>
        `${service}\u00a0: prix par pays (${monthText(newest)})`,
      descriptions: (
        service: string,
        plans: readonly string[],
        markets: number,
        newest: string,
      ) => [
        `Ce que coûte ${service} dans ${count(markets, 'pays', 'pays')}\u00a0: prix officiels de ${list(plans)} en monnaie locale. Dernière vérification le ${dayText(newest)}.`,
        `Ce que coûte ${service} dans ${count(markets, 'pays', 'pays')}\u00a0: prix officiels en monnaie locale. Dernière vérification le ${dayText(newest)}.`,
      ],
      intro: (
        service: string,
        plans: number,
        markets: number,
        newest: string,
      ) =>
        `${service}\u00a0: prix par pays. Nous suivons ${count(plans, 'formule', 'formules')} dans ${count(markets, 'pays', 'pays')}. Dernière vérification d'un prix le ${dayText(newest)}.`,
      name: (service: string) => `${service}\u00a0: prix par pays`,
      tableCaption: (plan: string) => `${plan}\u00a0: prix officiels par pays`,
      orderNote: hubOrderNote,
    },
    market: {
      titles: (market: string, newest: string) => [
        `Prix des abonnements ${inMarket(market)} (${yearText(newest)})`,
        `Prix des abonnements ${inMarket(market)}`,
      ],
      cardTitle: (market: string, newest: string) =>
        `Prix des abonnements ${inMarket(market)} (${monthText(newest)})`,
      descriptions: (
        market: string,
        names: readonly string[],
        services: number,
        currency: string,
        newest: string,
      ) => [
        `Ce que ${services === 1 ? 'coûte' : 'coûtent'} ${count(services, 'abonnement', 'abonnements')} ${inMarket(market)}${names.length > 0 && names.length < services ? `, dont ${list(names)}` : ''}. Prix officiels en ${currency}, vérifiés le ${dayText(newest)}.`,
        `Ce que ${services === 1 ? 'coûte' : 'coûtent'} ${count(services, 'abonnement', 'abonnements')} ${inMarket(market)}. Prix officiels en ${currency}, vérifiés le ${dayText(newest)}.`,
      ],
      intro: (
        market: string,
        plans: number,
        services: number,
        newest: string,
      ) =>
        `Prix des abonnements ${inMarket(market)}\u00a0: nous suivons ${count(plans, 'formule', 'formules')} de ${count(services, 'service', 'services')}. Dernière vérification d'un prix le ${dayText(newest)}.`,
      name: (market: string) => `Prix des abonnements ${inMarket(market)}`,
      tableCaption: (category: string, market: string) =>
        `${category}\u00a0: prix officiels ${inMarket(market)}`,
    },
    pageLinksHeading: 'Plus de prix',
  },
  priceIndex: {
    crumb: 'Indice des prix',
    dataset: {
      name: 'Indice Valstara des prix des abonnements',
      description:
        'Les prix officiels des abonnements suivis par Valstara, dans chaque pays où Valstara vend, en monnaie locale. Nous les relevons une fois par mois dans des grilles tarifaires publiques et, si nécessaire, nous les vérifions à la main sur les pages de prix des marques elles-mêmes.',
    },
    reportsHeading: 'Rapports mensuels',
    noReports: "Aucun rapport mensuel n'est encore publié.",
    reportLink: (month: string) => monthText(`${month}-01`),
    pricesLink: 'Voir les prix par service et par pays',
  },
  monthly: {
    name: (month: string) =>
      `Changements de prix des abonnements\u00a0: ${monthText(`${month}-01`)}`,
    cardTitle: (month: string) =>
      `Rapport de l'indice des prix\u00a0: ${monthText(`${month}-01`)}`,
    description: (
      month: string,
      changes: number,
      services: number,
      markets: number,
      compared: boolean,
    ) =>
      changes === 0
        ? `Aucun prix officiel que nous suivons n'a changé en ${monthText(`${month}-01`)}.${compared ? ` Voyez où chaque formule comparée coûte le plus et le moins, dans ${count(markets, 'pays', 'pays')}.` : ''}`
        : `${count(changes, 'changement de prix officiel', 'changements de prix officiels')} en ${monthText(`${month}-01`)} sur ${count(services, 'abonnement', 'abonnements')} et ${count(markets, 'pays', 'pays')}${compared ? `, et où chaque formule comparée coûte le plus et le moins` : ''}.`,
    intro: (markets: number, builtOn: string) =>
      `Prix officiels dans ${markets > 1 ? 'nos' : 'notre'} ${markets} pays, selon l'indice des prix mis à jour le ${dayText(builtOn)}. Chaque prix est dans la monnaie de son pays.`,
    changesHeading: 'Changements de prix',
    changesCaption: (month: string) =>
      `Changements de prix officiels en ${monthText(`${month}-01`)}, les plus importants en premier`,
    columns: {
      plan: 'Formule',
      market: 'Pays',
      was: 'Avant',
      now: 'Maintenant',
      change: 'Variation',
    },
    noChanges: (month: string) =>
      `Aucun des prix officiels que nous suivons n'a changé en ${monthText(`${month}-01`)}.`,
    percent: (signed: string) =>
      signed.startsWith('-')
        ? `${decimal(signed)}\u00a0%`
        : `+${decimal(signed)}\u00a0%`,
    directionHeading: 'Hausses et baisses',
    rose: (count: number, of: number) =>
      ` a augmenté dans ${count} pays sur ${of}.`,
    fell: (count: number, of: number) =>
      ` a baissé dans ${count} pays sur ${of}.`,
    noDirection: "Aucune formule n'a augmenté ni baissé ce mois-ci.",
    extremesHeading: 'Pays les plus chers et les moins chers',
    extremesBasis:
      'Nous classons les pays selon leur prix sur une base commune, et affichons chaque prix dans la monnaie de son pays.',
    extremes: {
      most: '. Le plus cher\u00a0: ',
      least: '. Le moins cher\u00a0: ',
      price: (price: string) => ` (${price})`,
      end: '.',
    },
    noExtremes:
      "Aucune formule n'a de prix publié dans au moins deux pays à comparer.",
    unranked: (plans: number) =>
      plans > 1
        ? `${plans} autres formules ont un prix publié dans moins de deux pays comparables, elles ne sont donc pas classées.`
        : `${plans} autre formule a un prix publié dans moins de deux pays comparables, elle n'est donc pas classée.`,
  },
  paused: {
    meta: {
      title: 'Prix temporairement indisponibles — Valstara',
      description:
        'Les pages de prix de Valstara sont temporairement indisponibles.',
    },
    heading: 'Prix temporairement indisponibles',
    body: 'Nos pages de prix sont hors ligne pour un court moment. Revenez un peu plus tard.',
    home: "Aller à la page d'accueil",
  },
} as const;
