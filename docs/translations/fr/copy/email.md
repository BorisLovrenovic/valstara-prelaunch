# French copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: French (`fr`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are French. A key marked "from" reuses another key's value, as the English source does.

| Key | English | French |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara est une marque commerciale de 3NITY Digital Limited, société immatriculée à Hong Kong. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Test de distribution Valstara ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Test de distribution Valstara ${marker}. Cette boîte aux lettres sert à surveiller la distribution des e-mails.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Test d'envoi groupé Valstara ${marker}. Lien\u00a0: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Test d'envoi groupé Valstara ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Se désabonner |
| `emailCopy.status` | View your status | Voir votre statut |
| `emailCopy.rules` | Read the giveaway rules | Lire le règlement du jeu-concours |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Confirmez votre e-mail pour la liste d'attente Valstara |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Confirmez votre adresse e-mail pour réserver votre place sur la liste d'attente. |
| `emailCopy.verify.firstLine` | Confirm your email address | Confirmez votre adresse e-mail |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Vous avez demandé à rejoindre la liste d'attente Valstara avec cette adresse e-mail. Confirmez-la pour réserver votre place. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | Le lien est valable 7 jours. Si vous ne vous êtes pas inscrit, vous pouvez ignorer cet e-mail. |
| `emailCopy.verify.action` | Confirm email address | Confirmer l'adresse e-mail |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Votre place sur la liste d'attente Valstara n'est pas encore confirmée |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Confirmez votre adresse e-mail pour rejoindre la liste d'attente. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Votre adresse e-mail n'est pas encore confirmée |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Vous avez commencé à rejoindre la liste d'attente Valstara, mais votre adresse e-mail n'est pas confirmée. Votre place ne compte qu'une fois l'adresse confirmée. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Si vous ne vous êtes pas inscrit, vous pouvez ignorer cet e-mail. |
| `emailCopy.reminder.action` | Confirm email address | Confirmer l'adresse e-mail |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Vous êtes sur la liste d'attente Valstara |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Votre place est confirmée. Voici votre lien de parrainage. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Vous êtes sur la liste d'attente |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Votre adresse e-mail est confirmée et votre place sur la liste d'attente Valstara est réservée. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `L'accès anticipé ouvre le 12 septembre 2027. Parrainez ${remaining} ${remaining === 1 ? 'ami' : 'amis'} pour l'obtenir.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Chaque ami qui s'inscrit avec votre lien de parrainage et confirme son e-mail compte comme un parrainage. Vos parrainages vous rapportent aussi des bons de réduction allant jusqu'à ${maximumPercent}\u00a0% de remise supplémentaire. Vous pouvez utiliser un bon dès qu'un ami parrainé passe sa première commande.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Votre lien de parrainage |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Vous avez aussi ${entries} ${entries === 1 ? 'participation' : 'participations'} au jeu-concours. Le tirage a lieu le ${new Date(`${drawDate} UTC`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Votre page de statut affiche vos parrainages et vos récompenses au fur et à mesure. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Vous avez rejoint la liste grâce à l'invitation d'un ami. Si vous voulez faire de même, voici votre propre lien. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Votre lien de statut Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Ouvrez votre page de statut sur la liste d'attente. |
| `emailCopy.statusLink.firstLine` | Your status link | Votre lien de statut |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Voici le lien que vous avez demandé. Il ouvre votre page de statut, où vous voyez vos parrainages et vos récompenses. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | Le lien est valable 30 jours. Si vous ne l'avez pas demandé, vous pouvez ignorer cet e-mail. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Vous avez été tiré au sort au jeu-concours Valstara |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Confirmez votre éligibilité avant la date limite pour recevoir votre lot. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | Vous avez été tiré au sort |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | Votre participation a été tirée au sort au jeu-concours Valstara. Avant de vous attribuer votre lot, nous devons vous demander de confirmer que vous avez 13 ans ou plus et de nous indiquer votre pays de résidence. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Merci de répondre au plus tard le ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} à ${date.toISOString().slice(11, 16)} UTC. Sans réponse de votre part d'ici là, le lot revient à la participation tirée ensuite.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Confirmer mon éligibilité |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Votre point hebdomadaire sur la liste d'attente Valstara |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Le classement de la semaine par parrainages confirmés. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Voici le point de la semaine sur la liste d'attente Valstara. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Les 10 premiers par parrainages confirmés |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Classement au ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Aucun parrainage confirmé ne figure encore au classement. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}\u00a0: ${count} ${count > 1 ? 'parrainages confirmés' : 'parrainage confirmé'}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Un mot du fondateur&nbsp;: |
