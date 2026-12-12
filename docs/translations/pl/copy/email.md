# Polish copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Polish (`pl`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Polish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Polish |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara jest marką handlową spółki 3NITY Digital Limited, zarejestrowanej w Hongkongu. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Test doręczania Valstara ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Test doręczania Valstara ${marker}. Ta skrzynka służy do monitorowania doręczania e-maili.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Test wysyłki zbiorczej Valstara ${marker}. Link: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Test wysyłki zbiorczej Valstara ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Wypisz się |
| `emailCopy.status` | View your status | Zobacz swój status |
| `emailCopy.rules` | Read the giveaway rules | Przeczytaj regulamin losowania |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Potwierdź e-mail na liście oczekujących Valstara |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Potwierdź adres e-mail, aby zachować miejsce na liście oczekujących. |
| `emailCopy.verify.firstLine` | Confirm your email address | Potwierdź swój adres e-mail |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Ten adres e-mail został podany przy zapisie na listę oczekujących Valstara. Potwierdź go, aby zachować swoje miejsce. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | Link działa przez 7 dni. Jeśli to nie twój zapis, możesz zignorować tę wiadomość. |
| `emailCopy.verify.action` | Confirm email address | Potwierdź adres e-mail |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Twoje miejsce na liście oczekujących Valstara nie jest jeszcze potwierdzone |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Potwierdź adres e-mail, aby dołączyć do listy oczekujących. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Twój adres e-mail nie jest jeszcze potwierdzony |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Zapis na listę oczekujących Valstara został rozpoczęty, ale twój adres e-mail nie jest potwierdzony. Twoje miejsce liczy się dopiero po potwierdzeniu. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Jeśli to nie twój zapis, możesz zignorować tę wiadomość. |
| `emailCopy.reminder.action` | Confirm email address | Potwierdź adres e-mail |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Jesteś na liście oczekujących Valstara |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Twoje miejsce jest potwierdzone. Oto twój link polecający. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Jesteś na liście oczekujących |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Twój adres e-mail jest potwierdzony, a twoje miejsce na liście oczekujących Valstara jest zapisane. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Wcześniejszy dostęp otworzymy 12 września 2027. Poleć nas ${remaining} ${plural(remaining, 'znajomej osobie', 'znajomym osobom', 'znajomym osobom')}, aby go dostać.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Każda znajoma osoba, która zapisze się przez twój link polecający i potwierdzi swój e-mail, liczy się jako polecenie. Za polecenia dostajesz też kupony z dodatkowym rabatem do ${maximumPercent}%. Z kuponu skorzystasz, gdy polecona osoba złoży pierwsze zamówienie.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Twój link polecający |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Masz też ${entries} ${plural(entries, 'los', 'losy', 'losów')} w losowaniu nagród. Losowanie odbędzie się ${new Date(`${drawDate} UTC`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Na stronie statusu zobaczysz swoje polecenia i nagrody, gdy tylko się pojawią. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Jesteś na liście, bo zaprosiła cię znajoma osoba. Jeśli chcesz zrobić to samo, oto twój własny link. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Twój link do statusu Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Otwórz stronę swojego statusu na liście oczekujących. |
| `emailCopy.statusLink.firstLine` | Your status link | Twój link do statusu |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Oto twój link. Otwiera stronę twojego statusu, na której widać twoje polecenia i nagrody. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | Link działa przez 30 dni. Jeśli to nie twoja prośba, możesz zignorować tę wiadomość. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Twój los został wylosowany w losowaniu Valstara |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Potwierdź, że spełniasz warunki, przed upływem terminu, aby otrzymać nagrodę. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | Twój los został wylosowany |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | Twój los został wylosowany w losowaniu nagród Valstara. Zanim przyznamy ci nagrodę, musisz potwierdzić, że masz co najmniej 18 lat, i podać kraj zamieszkania. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Odpowiedz do ${date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Jeśli do tego czasu się nie odezwiesz, nagroda przejdzie na kolejny wylosowany los.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Potwierdź, że spełniasz warunki |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Cotygodniowe wieści z listy oczekujących Valstara |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Ranking tego tygodnia według potwierdzonych poleceń. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Oto wieści z listy oczekujących Valstara z tego tygodnia. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | 10 pierwszych miejsc według potwierdzonych poleceń |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Stan rankingu na ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | W rankingu nie ma jeszcze potwierdzonych poleceń. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${plural(count, 'potwierdzone polecenie', 'potwierdzone polecenia', 'potwierdzonych poleceń')}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Kilka słów od założyciela: |

## Helpers the Polish templates use

These declarations sit at the top of the Polish module, outside the exported copy, exactly as below. `receipt.count` and `weekly.entry` replace the English `=== 1` choices with `plural`.

```ts
function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}
```
