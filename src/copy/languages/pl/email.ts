// Polish copy from docs/translations/pl/copy/email.md.

import { layoutCopy } from './layout.ts';

function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)
    ? few
    : many;
}

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Test doręczania Valstara ${marker}`,
    text: (marker: string) =>
      `Test doręczania Valstara ${marker}. Ta skrzynka służy do monitorowania doręczania e-maili.`,
    broadcastText: (marker: string, url: string) =>
      `Test wysyłki zbiorczej Valstara ${marker}. Link: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Test wysyłki zbiorczej Valstara ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Wypisz się',
  status: 'Zobacz swój status',
  rules: 'Przeczytaj regulamin losowania',
  logoAlt: 'Valstara',
  verify: {
    subject: 'Potwierdź e-mail na liście oczekujących Valstara',
    preheader:
      'Potwierdź adres e-mail, aby zachować miejsce na liście oczekujących.',
    firstLine: 'Potwierdź swój adres e-mail',
    body: 'Ten adres e-mail został podany przy zapisie na listę oczekujących Valstara. Potwierdź go, aby zachować swoje miejsce.',
    ignore:
      'Link działa przez 7 dni. Jeśli to nie twój zapis, możesz zignorować tę wiadomość.',
    action: 'Potwierdź adres e-mail',
  },
  reminder: {
    subject:
      'Twoje miejsce na liście oczekujących Valstara nie jest jeszcze potwierdzone',
    preheader: 'Potwierdź adres e-mail, aby dołączyć do listy oczekujących.',
    firstLine: 'Twój adres e-mail nie jest jeszcze potwierdzony',
    body: 'Zapis na listę oczekujących Valstara został rozpoczęty, ale twój adres e-mail nie jest potwierdzony. Twoje miejsce liczy się dopiero po potwierdzeniu.',
    ignore: 'Jeśli to nie twój zapis, możesz zignorować tę wiadomość.',
    action: 'Potwierdź adres e-mail',
  },
  welcome: {
    subject: 'Jesteś na liście oczekujących Valstara',
    preheader: 'Twoje miejsce jest potwierdzone. Oto twój link polecający.',
    firstLine: 'Jesteś na liście oczekujących',
    body: 'Twój adres e-mail jest potwierdzony, a twoje miejsce na liście oczekujących Valstara jest zapisane.',
    earlyAccessNotYet: (remaining: number) =>
      `Wcześniejszy dostęp otworzymy 12 września 2027. Poleć nas ${remaining} ${plural(remaining, 'znajomej osobie', 'znajomym osobom', 'znajomym osobom')}, aby go dostać.`,
    referral: (maximumPercent: number) =>
      `Każda znajoma osoba, która zapisze się przez twój link polecający i potwierdzi swój e-mail, liczy się jako polecenie. Za polecenia dostajesz też kupony z dodatkowym rabatem do ${maximumPercent}%. Z kuponu skorzystasz, gdy polecona osoba złoży pierwsze zamówienie.`,
    referralLabel: 'Twój link polecający',
    giveaway: (entries: number, drawDate: string) =>
      `Masz też ${entries} ${plural(entries, 'los', 'losy', 'losów')} w losowaniu nagród. Losowanie odbędzie się ${new Date(`${drawDate} UTC`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'Na stronie statusu zobaczysz swoje polecenia i nagrody, gdy tylko się pojawią.',
    referredByMember:
      'Jesteś na liście, bo zaprosiła cię znajoma osoba. Jeśli chcesz zrobić to samo, oto twój własny link.',
  },
  statusLink: {
    subject: 'Twój link do statusu Valstara',
    preheader: 'Otwórz stronę swojego statusu na liście oczekujących.',
    firstLine: 'Twój link do statusu',
    body: 'Oto twój link. Otwiera stronę twojego statusu, na której widać twoje polecenia i nagrody.',
    ignore:
      'Link działa przez 30 dni. Jeśli to nie twoja prośba, możesz zignorować tę wiadomość.',
  },
  winner: {
    subject: 'Twój los został wylosowany w losowaniu Valstara',
    preheader:
      'Potwierdź, że spełniasz warunki, przed upływem terminu, aby otrzymać nagrodę.',
    firstLine: 'Twój los został wylosowany',
    body: 'Twój los został wylosowany w losowaniu nagród Valstara. Zanim przyznamy ci nagrodę, musisz potwierdzić, że masz co najmniej 13 lat, i podać kraj zamieszkania.',
    deadline: (date: Date) =>
      `Odpowiedz do ${date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Jeśli do tego czasu się nie odezwiesz, nagroda przejdzie na kolejny wylosowany los.`,
    action: 'Potwierdź, że spełniasz warunki',
  },
  weekly: {
    subject: 'Cotygodniowe wieści z listy oczekujących Valstara',
    preheader: 'Ranking tego tygodnia według potwierdzonych poleceń.',
    firstLine: 'Oto wieści z listy oczekujących Valstara z tego tygodnia.',
    leaderboardHeading: '10 pierwszych miejsc według potwierdzonych poleceń',
    snapshotAsOf: (asOf: string) => `Stan rankingu na ${asOf}.`,
    empty: 'W rankingu nie ma jeszcze potwierdzonych poleceń.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} ${plural(count, 'potwierdzone polecenie', 'potwierdzone polecenia', 'potwierdzonych poleceń')}`,
    noteHeading: 'Kilka słów od założyciela:',
  },
} as const;
