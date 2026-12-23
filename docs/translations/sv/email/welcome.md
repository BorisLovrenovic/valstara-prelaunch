# Swedish email: welcome

- Source: `src/copy/email.ts` (English blob `22c2f6d7678385ffbcc83be871b88547ab1fea09`)
- Language: Swedish (`sv`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Du står på Valstaras väntelista |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Din plats är bekräftad. Här är din värvningslänk. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Du står på väntelistan |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Din e-postadress är bekräftad och din plats på Valstaras väntelista är sparad. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Tidig tillgång öppnar den 12 september 2027. Värva ${remaining} ${remaining === 1 ? 'vän' : 'vänner'} för att få den.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Varje vän som går med via din värvningslänk och bekräftar sin e-postadress räknas som en värvning. Värvningar ger dig också kuponger med upp till ${maximumPercent}\u00a0% extra rabatt. Du kan använda en kupong när en värvad vän lägger sin första beställning.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Din värvningslänk |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Du har också ${entries} ${entries === 1 ? 'lott' : 'lotter'} i utlottningen. Dragningen sker den ${new Date(`${drawDate} UTC`).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | På din statussida ser du dina värvningar och belöningar när de kommer in. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Du gick med för att en vän bjöd in dig. Om du vill göra detsamma har du din egen länk här. |
