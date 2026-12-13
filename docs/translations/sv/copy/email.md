# Swedish copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Swedish (`sv`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Swedish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Swedish |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara är ett handelsnamn för 3NITY Digital Limited, ett bolag registrerat i Hongkong. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Valstara leveranstest ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Valstara leveranstest ${marker}. Den här inkorgen används för att övervaka leveranser.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Valstara utskickstest ${marker}. Länk: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Valstara utskickstest ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Avregistrera dig |
| `emailCopy.status` | View your status | Se din status |
| `emailCopy.rules` | Read the giveaway rules | Läs reglerna för utlottningen |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Bekräfta din e-postadress för Valstaras väntelista |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Bekräfta din e-postadress för att spara din plats på väntelistan. |
| `emailCopy.verify.firstLine` | Confirm your email address | Bekräfta din e-postadress |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Du bad om att gå med i Valstaras väntelista med den här e-postadressen. Bekräfta den för att spara din plats. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | Länken gäller i 7 dagar. Om du inte har anmält dig kan du strunta i det här mejlet. |
| `emailCopy.verify.action` | Confirm email address | Bekräfta e-postadressen |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Din plats på Valstaras väntelista är inte bekräftad än |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Bekräfta din e-postadress för att gå med i väntelistan. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Din e-postadress är inte bekräftad än |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Du började gå med i Valstaras väntelista, men din e-postadress är inte bekräftad. Din plats räknas först när du har bekräftat den. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Om du inte har anmält dig kan du strunta i det här mejlet. |
| `emailCopy.reminder.action` | Confirm email address | Bekräfta e-postadressen |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Du står på Valstaras väntelista |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Din plats är bekräftad. Här är din värvningslänk. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Du står på väntelistan |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Din e-postadress är bekräftad och din plats på Valstaras väntelista är sparad. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Tidig tillgång öppnar den 12 september 2027. Värva ${remaining} ${remaining === 1 ? 'vän' : 'vänner'} för att få den.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Varje vän som går med via din värvningslänk och bekräftar sin e-postadress räknas som en värvning. Värvningar ger dig också kuponger med upp till ${maximumPercent}\u00a0% extra rabatt. Du kan använda en kupong när en värvad vän lägger sin första beställning.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Din värvningslänk |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Du har också ${entries} ${entries === 1 ? 'lott' : 'lotter'} i utlottningen. Dragningen sker den ${new Date(`${drawDate} UTC`).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | På din statussida ser du dina värvningar och belöningar när de kommer in. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Du gick med för att en vän bjöd in dig. Om du vill göra detsamma har du din egen länk här. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Din statuslänk från Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Öppna din statussida för väntelistan. |
| `emailCopy.statusLink.firstLine` | Your status link | Din statuslänk |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Här är länken du bad om. Den öppnar din statussida, där du ser dina värvningar och belöningar. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | Länken gäller i 30 dagar. Om du inte bad om den kan du strunta i det här mejlet. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Din lott drogs i Valstaras utlottning |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Bekräfta att du uppfyller villkoren före sista svarsdag för att få ditt pris. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | Din lott drogs i utlottningen |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | Din lott drogs i Valstaras utlottning. Innan vi kan dela ut ditt pris behöver du bekräfta att du är 13 år eller äldre och berätta vilket land du bor i. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Svara senast den ${date.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} kl. ${date.toISOString().slice(11, 16)} UTC. Om vi inte hör av dig till dess går priset till nästa lott som dras.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Bekräfta att du uppfyller villkoren |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Din veckouppdatering från Valstaras väntelista |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Veckans topplista efter bekräftade värvningar. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Här är veckans uppdatering från Valstaras väntelista. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Topp 10 efter bekräftade värvningar |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Topplistan per ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Det finns inga bekräftade värvningar på topplistan än. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'bekräftad värvning' : 'bekräftade värvningar'}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Några rader från grundaren: |
