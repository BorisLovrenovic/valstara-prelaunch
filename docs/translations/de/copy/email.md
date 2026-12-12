# German copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: German (`de`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are German. A key marked "from" reuses another key's value, as the English source does.

| Key | English | German |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara ist eine Handelsmarke der 3NITY Digital Limited, eingetragen in Hongkong. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Valstara-Zustelltest ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Valstara-Zustelltest ${marker}. Dieses Postfach dient der Überwachung der Zustellung.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Valstara-Rundmailtest ${marker}. Link: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Valstara-Rundmailtest ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Abmelden |
| `emailCopy.status` | View your status | Deinen Status ansehen |
| `emailCopy.rules` | Read the giveaway rules | Die Teilnahmebedingungen lesen |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Bestätige deine E-Mail-Adresse für die Valstara-Warteliste |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Bestätige deine E-Mail-Adresse, um deinen Platz auf der Warteliste zu sichern. |
| `emailCopy.verify.firstLine` | Confirm your email address | Bestätige deine E-Mail-Adresse |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Du möchtest mit dieser E-Mail-Adresse auf die Warteliste von Valstara. Bestätige sie, um deinen Platz zu sichern. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | Der Link ist 7 Tage gültig. Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren. |
| `emailCopy.verify.action` | Confirm email address | E-Mail-Adresse bestätigen |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Dein Platz auf der Valstara-Warteliste ist noch nicht bestätigt |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Bestätige deine E-Mail-Adresse, um auf die Warteliste zu kommen. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Deine E-Mail-Adresse ist noch nicht bestätigt |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Du hast angefangen, dich auf die Warteliste von Valstara einzutragen, aber deine E-Mail-Adresse ist noch nicht bestätigt. Dein Platz zählt erst, wenn du sie bestätigst. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren. |
| `emailCopy.reminder.action` | Confirm email address | E-Mail-Adresse bestätigen |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Du bist auf der Valstara-Warteliste |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Dein Platz ist bestätigt. Hier ist dein Einladungslink. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Du bist auf der Warteliste |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Deine E-Mail-Adresse ist bestätigt, und dein Platz auf der Warteliste von Valstara ist gesichert. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `Der Vorabzugang startet am 12. September 2027. Lade ${remaining} ${remaining === 1 ? 'Freund' : 'Freunde'} ein, um ihn zu bekommen.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Jeder Freund, der sich über deinen Einladungslink anmeldet und seine E-Mail-Adresse bestätigt, zählt als Empfehlung. Empfehlungen bringen dir außerdem Gutscheine mit bis zu ${maximumPercent}\u00a0% zusätzlichem Rabatt. Einen Gutschein kannst du nutzen, sobald ein eingeladener Freund seine erste Bestellung aufgibt.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Dein Einladungslink |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Außerdem hast du ${entries} ${entries === 1 ? 'Los' : 'Lose'} im Gewinnspiel. Die Ziehung ist am ${new Date(`${drawDate} UTC`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Auf deiner Statusseite siehst du deine Empfehlungen und Belohnungen, sobald sie eingehen. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Du bist dabei, weil dich ein Freund eingeladen hat. Wenn du das auch tun möchtest, ist hier dein eigener Link. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Dein Statuslink von Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Öffne deine Statusseite für die Warteliste. |
| `emailCopy.statusLink.firstLine` | Your status link | Dein Statuslink |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Hier ist der Link, den du angefordert hast. Er öffnet deine Statusseite, auf der du deine Empfehlungen und Belohnungen siehst. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | Der Link ist 30 Tage gültig. Wenn du ihn nicht angefordert hast, kannst du diese E-Mail ignorieren. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Du wurdest im Valstara-Gewinnspiel gezogen |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Bestätige vor Ablauf der Frist, dass du teilnahmeberechtigt bist, um deinen Preis zu erhalten. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | Du wurdest im Gewinnspiel gezogen |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | Dein Los wurde im Gewinnspiel von Valstara gezogen. Bevor wir dir den Preis zusprechen können, musst du bestätigen, dass du mindestens 18 Jahre alt bist, und uns dein Wohnsitzland nennen. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Bitte antworte bis zum ${date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Wenn wir bis dahin nichts von dir hören, geht der Preis an das nächste gezogene Los.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Teilnahmeberechtigung bestätigen |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Dein wöchentliches Update zur Valstara-Warteliste |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Die Rangliste dieser Woche nach bestätigten Empfehlungen. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Hier ist das Update dieser Woche zur Valstara-Warteliste. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Die besten 10 nach bestätigten Empfehlungen |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Rangliste, Stand ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Auf der Rangliste stehen noch keine bestätigten Empfehlungen. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} bestätigte ${count === 1 ? 'Empfehlung' : 'Empfehlungen'}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Eine Nachricht vom Gründer: |
