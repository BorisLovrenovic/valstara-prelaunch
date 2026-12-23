# German email: welcome

- Source: `src/copy/email.ts` (English blob `22c2f6d7678385ffbcc83be871b88547ab1fea09`)
- Language: German (`de`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Du bist auf der Valstara-Warteliste |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Dein Platz ist bestätigt. Hier ist dein Einladungslink. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Du bist auf der Warteliste |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Deine E-Mail-Adresse ist bestätigt, und dein Platz auf der Warteliste von Valstara ist gesichert. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Der Vorabzugang startet am 12. September 2027. Lade ${remaining} ${remaining === 1 ? 'Freund' : 'Freunde'} ein, um ihn zu bekommen.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Jeder Freund, der sich über deinen Einladungslink anmeldet und seine E-Mail-Adresse bestätigt, zählt als Empfehlung. Empfehlungen bringen dir außerdem Gutscheine mit bis zu ${maximumPercent}\u00a0% zusätzlichem Rabatt. Einen Gutschein kannst du nutzen, sobald ein eingeladener Freund seine erste Bestellung aufgibt.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Dein Einladungslink |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Außerdem hast du ${entries} ${entries === 1 ? 'Los' : 'Lose'} im Gewinnspiel. Die Ziehung ist am ${new Date(`${drawDate} UTC`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Auf deiner Statusseite siehst du deine Empfehlungen und Belohnungen, sobald sie eingehen. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Du bist dabei, weil dich ein Freund eingeladen hat. Wenn du das auch tun möchtest, ist hier dein eigener Link. |
