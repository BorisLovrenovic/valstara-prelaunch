# Polish email: welcome

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Polish (`pl`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Jesteś na liście oczekujących Valstara |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Twoje miejsce jest potwierdzone. Oto twój link polecający. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Jesteś na liście oczekujących |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Twój adres e-mail jest potwierdzony, a twoje miejsce na liście oczekujących Valstara jest zapisane. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Wcześniejszy dostęp otworzymy 12 września 2027. Poleć nas ${remaining} ${plural(remaining, 'znajomej osobie', 'znajomym osobom', 'znajomym osobom')}, aby go dostać.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Każda znajoma osoba, która zapisze się przez twój link polecający i potwierdzi swój e-mail, liczy się jako polecenie. Za polecenia dostajesz też kupony z dodatkowym rabatem do ${maximumPercent}%. Z kuponu skorzystasz, gdy polecona osoba złoży pierwsze zamówienie.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Twój link polecający |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Masz też ${entries} ${plural(entries, 'los', 'losy', 'losów')} w losowaniu nagród. Losowanie odbędzie się ${new Date(`${drawDate} UTC`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Na stronie statusu zobaczysz swoje polecenia i nagrody, gdy tylko się pojawią. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Jesteś na liście, bo zaprosiła cię znajoma osoba. Jeśli chcesz zrobić to samo, oto twój własny link. |
