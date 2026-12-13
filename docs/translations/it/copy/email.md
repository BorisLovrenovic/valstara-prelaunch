# Italian copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Italian (`it`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Italian. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Italian |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara è un marchio commerciale di 3NITY Digital Limited, società registrata a Hong Kong. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Test di consegna Valstara ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Test di consegna Valstara ${marker}. Usiamo questa casella per controllare la consegna delle email.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Test di invio Valstara ${marker}. Link: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Test di invio Valstara ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Annulla l'iscrizione |
| `emailCopy.status` | View your status | Vedi il tuo stato |
| `emailCopy.rules` | Read the giveaway rules | Leggi il regolamento del giveaway |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Conferma la tua email per la lista d'attesa di Valstara |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Conferma il tuo indirizzo email per tenerti il posto nella lista d'attesa. |
| `emailCopy.verify.firstLine` | Confirm your email address | Conferma il tuo indirizzo email |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Hai chiesto di entrare nella lista d'attesa di Valstara con questo indirizzo email. Confermalo per tenerti il posto. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | Il link vale 7 giorni. Se non hai fatto tu la richiesta, puoi ignorare questa email. |
| `emailCopy.verify.action` | Confirm email address | Conferma l'indirizzo email |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Il tuo posto nella lista d'attesa di Valstara non è ancora confermato |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Conferma il tuo indirizzo email per entrare nella lista d'attesa. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Il tuo indirizzo email non è ancora confermato |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Hai iniziato a entrare nella lista d'attesa di Valstara, ma il tuo indirizzo email non è confermato. Il tuo posto conta solo dopo la conferma. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Se non hai fatto tu la richiesta, puoi ignorare questa email. |
| `emailCopy.reminder.action` | Confirm email address | Conferma l'indirizzo email |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Sei nella lista d'attesa di Valstara |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Il tuo posto è confermato. Ecco il tuo link di invito. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Sei nella lista d'attesa |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Il tuo indirizzo email è confermato e il tuo posto nella lista d'attesa di Valstara è salvato. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `L'accesso anticipato apre il 12 settembre 2027. Invita ${remaining} ${remaining === 1 ? 'persona amica' : 'persone amiche'} per ottenerlo.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Ogni persona amica che si iscrive con il tuo link di invito e conferma la sua email conta come un invito. Gli inviti ti fanno guadagnare anche coupon fino al ${maximumPercent}% di sconto in più. Puoi usare un coupon quando una persona che hai invitato fa il suo primo ordine.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Il tuo link di invito |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Hai anche ${entries} ${entries === 1 ? 'partecipazione' : 'partecipazioni'} al giveaway. L'estrazione è il ${new Date(`${drawDate} UTC`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | La tua pagina di stato mostra i tuoi inviti e i tuoi premi man mano che arrivano. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Sei qui grazie all'invito di una persona amica. Se vuoi fare lo stesso, ecco il tuo link. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Il tuo link di stato Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Apri la tua pagina di stato nella lista d'attesa. |
| `emailCopy.statusLink.firstLine` | Your status link | Il tuo link di stato |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Ecco il link che hai chiesto. Apre la tua pagina di stato, dove vedi i tuoi inviti e i tuoi premi. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | Il link vale 30 giorni. Se non l'hai chiesto tu, puoi ignorare questa email. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | La tua partecipazione è stata estratta nel giveaway di Valstara |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Conferma di avere i requisiti entro la scadenza per ricevere il premio. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | La tua partecipazione è stata estratta |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | La tua partecipazione è stata estratta nel giveaway di Valstara. Prima di assegnarti il premio, devi confermare di avere almeno 18 anni e indicarci il tuo paese di residenza. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Rispondi entro il ${date.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ore ${date.toISOString().slice(11, 16)} UTC. Se non riceviamo una tua risposta entro quel momento, il premio passa alla partecipazione estratta dopo.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Conferma i requisiti |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Il tuo aggiornamento settimanale dalla lista d'attesa di Valstara |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | La classifica della settimana per inviti confermati. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Ecco l'aggiornamento di questa settimana dalla lista d'attesa di Valstara. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | I primi 10 per inviti confermati |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Classifica aggiornata a: ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | In classifica non ci sono ancora inviti confermati. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'invito confermato' : 'inviti confermati'}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Due righe da chi ha fondato Valstara: |
