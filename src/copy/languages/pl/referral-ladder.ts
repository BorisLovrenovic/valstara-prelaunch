// Polish copy from docs/translations/pl/copy/referral-ladder.md.

function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)
    ? few
    : many;
}

const referrals = (count: number) =>
  `Jeszcze ${count} ${plural(count, 'potwierdzone polecenie', 'potwierdzone polecenia', 'potwierdzonych poleceń')}`;

const earlyAccessOpens = 'Wcześniejszy dostęp otworzymy 12 września 2027.';

export const referralLadderCopy = {
  separator: ' · ',
  percent: (percent: number) => `${percent}%`,
  holding: (count: number) =>
    `Masz ${count} ${plural(count, 'kupon', 'kupony', 'kuponów')} za polecenia`,
  nextOwn: (remaining: number, percent: number) =>
    `${referrals(remaining)} do twojego kuponu za polecenia na ${percent}%`,
  nextLevel: (remaining: number, percent: number) =>
    `${referrals(remaining)} do podniesienia twojego poziomu do ${percent}%`,
  complete: (percent: number) => `Twój poziom osiągnął maksimum: ${percent}%`,
  held: (expiryYears: number) =>
    `Kupony aktywują się po kolei, gdy polecone osoby składają pierwsze zamówienia, i są ważne ${expiryYears} ${plural(expiryYears, 'rok', 'lata', 'lat')} od startu.`,
  nextAt: (target: number) => `Przy ${target} potwierdzonych poleceniach`,
  nextOwnPill: (percent: number) => `Kupon za polecenia na ${percent}%`,
  nextLevelPill: (percent: number) => `Poziom ${percent}%`,
  earlyAccessPill: 'Wcześniejszy dostęp',
  afterHandover: '12 wrz 2027',
  earlyAccessOpens: earlyAccessOpens,
  partnerWelcome: {
    named: 'Jesteś na liście z polecenia partnera ',
    namedBenefits: (percent: number) =>
      `: wcześniejszy dostęp i ${percent}% rabatu na pierwsze zamówienie. ${earlyAccessOpens}`,
    retained: (percent: number) =>
      `Polecenie partnera daje ci wcześniejszy dostęp i ${percent}% rabatu na pierwsze zamówienie. ${earlyAccessOpens}`,
  },
  waveOne: {
    firstMembers: (firstMembers: string) =>
      `Masz wcześniejszy dostęp jako jedna z pierwszych ${firstMembers} osób z potwierdzonym adresem.`,
    referrals: (threshold: number) =>
      `Masz wcześniejszy dostęp za osiągnięcie progu ${threshold} potwierdzonych poleceń.`,
    activePartner: 'Masz wcześniejszy dostęp dzięki aktywnemu kontu partnera.',
    partnerReferral: 'Masz wcześniejszy dostęp dzięki poleceniu partnera.',
    other: 'Masz wcześniejszy dostęp.',
    notYet: (remaining: number) =>
      `${referrals(remaining)} do wcześniejszego dostępu.`,
  },
  landing: {
    sentence: (
      threshold: number,
      percent: number,
      qualifiesForWaveOne: boolean,
    ) =>
      !qualifiesForWaveOne
        ? `Po ${threshold} potwierdzonych poleceniach → kupon rabatowy ${percent}%`
        : `Po ${threshold} potwierdzonych poleceniach → wcześniejszy dostęp i kupon rabatowy ${percent}%`,
    couponLabel: 'kupon',
    steps: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Potem każdy znajomy dostaje kupon na pierwsze zamówienie według twojego poziomu, a ty też. Poziom rośnie o ${stepPercent}% co ${stepReferrals} polecenia, do ${maximumPercent}%.`,
    condition:
      'Kupony odblokowują się, gdy polecona przez ciebie osoba złoży pierwsze zamówienie.',
    held: (expiryYears: number) =>
      `Twoje kupony odblokowują się po jednym przy pierwszym zamówieniu każdego znajomego i działają ${expiryYears} ${plural(expiryYears, 'rok', 'lata', 'lat')} od startu.`,
    waveOne: (threshold: number) =>
      `Po ${threshold} potwierdzonych poleceniach dostajesz też wcześniejszy dostęp.`,
  },
  member: {
    heading: 'Co dostajesz za polecanie',
    offerWithEarlyAccess: (threshold: number, percent: number, date: string) =>
      `Poleć ${threshold} znajomych, którzy dołączą i potwierdzą adres: wcześniejszy dostęp od ${date} i kupon za polecenia na ${percent}%.`,
    offer: (threshold: number, percent: number) =>
      `Poleć ${threshold} znajomych, którzy dołączą i potwierdzą adres, a dostaniesz kupon za polecenia na ${percent}%.`,
    levelNow: (percent: number) =>
      `Twoje kupony za polecenia są teraz na ${percent}%: każdy nowy znajomy dostaje kupon na ${percent}%, a ty też.`,
    ownCoupon: (percent: number) =>
      `Twój pierwszy kupon za polecenia daje ${percent}% dodatkowej zniżki na jedno zamówienie.`,
    friendCoupons: (threshold: number) =>
      `Po pierwszych ${threshold} poleceniach każdy nowy znajomy, który potwierdzi adres, dostaje kupon na pierwsze zamówienie według twojego poziomu, a ty też.`,
    levels: (
      stepPercent: number,
      stepReferrals: number,
      maximumPercent: number,
    ) =>
      `Twój poziom zaczyna się od ${stepPercent}% i rośnie o ${stepPercent}% co ${stepReferrals} potwierdzone polecenia, aż do ${maximumPercent}%.`,
    giveawayEntry:
      'Każda osoba, która dołączy przez twój link i potwierdzi adres, daje ci też 1 dodatkowy los w losowaniu.',
  },
} as const;
