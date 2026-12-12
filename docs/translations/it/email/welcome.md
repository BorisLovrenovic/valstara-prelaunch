# Italian email: welcome

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Italian (`it`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Sei nella lista d'attesa di Valstara |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Il tuo posto è confermato. Ecco il tuo link di invito. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Sei nella lista d'attesa |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Il tuo indirizzo email è confermato e il tuo posto nella lista d'attesa di Valstara è salvato. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `L'accesso anticipato apre il 12 settembre 2027. Invita ${remaining} ${remaining === 1 ? 'persona amica' : 'persone amiche'} per ottenerlo.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Ogni persona amica che si iscrive con il tuo link di invito e conferma la sua email conta come un invito. Gli inviti ti fanno guadagnare anche coupon fino al ${maximumPercent}% di sconto in più. Puoi usare un coupon quando una persona che hai invitato fa il suo primo ordine.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Il tuo link di invito |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Hai anche ${entries} ${entries === 1 ? 'partecipazione' : 'partecipazioni'} al giveaway. L'estrazione è il ${new Date(`${drawDate} UTC`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | La tua pagina di stato mostra i tuoi inviti e i tuoi premi man mano che arrivano. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Sei qui grazie all'invito di una persona amica. Se vuoi fare lo stesso, ecco il tuo link. |
