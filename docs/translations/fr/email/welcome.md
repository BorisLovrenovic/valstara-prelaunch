# French email: welcome

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: French (`fr`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Vous êtes sur la liste d'attente Valstara |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Votre place est confirmée. Voici votre lien de parrainage. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Vous êtes sur la liste d'attente |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Votre adresse e-mail est confirmée et votre place sur la liste d'attente Valstara est réservée. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `L'accès anticipé ouvre le 12 septembre 2027. Parrainez ${remaining} ${remaining === 1 ? 'ami' : 'amis'} pour l'obtenir.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Chaque ami qui s'inscrit avec votre lien de parrainage et confirme son e-mail compte comme un parrainage. Vos parrainages vous rapportent aussi des bons de réduction allant jusqu'à ${maximumPercent}\u00a0% de remise supplémentaire. Vous pouvez utiliser un bon dès qu'un ami parrainé passe sa première commande.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Votre lien de parrainage |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Vous avez aussi ${entries} ${entries === 1 ? 'participation' : 'participations'} au jeu-concours. Le tirage a lieu le ${new Date(`${drawDate} UTC`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Votre page de statut affiche vos parrainages et vos récompenses au fur et à mesure. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Vous avez rejoint la liste grâce à l'invitation d'un ami. Si vous voulez faire de même, voici votre propre lien. |
