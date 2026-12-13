# Spanish copy: src/copy/email.ts

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Spanish (`es`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Spanish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Spanish |
|---|---|---|
| `emailCopy.senderName` | Valstara | Valstara |
| `emailCopy.wordmark` (from `layoutCopy.siteName`) | Valstara | Valstara |
| `emailCopy.footer.legalLine` (from `layoutCopy.legalLine`) | Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong. | Valstara es una marca comercial de 3NITY Digital Limited, sociedad registrada en Hong Kong. |
| `emailCopy.footer.supportEmail` (from `layoutCopy.supportEmail`) | support@valstara.com | support@valstara.com |
| `emailCopy.seed.subject` | `` (marker: string) => `Valstara delivery seed ${marker}` `` | `` (marker: string) => `Prueba de entrega de Valstara ${marker}` `` |
| `emailCopy.seed.text` | `` (marker: string) => `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.` `` | `` (marker: string) => `Prueba de entrega de Valstara ${marker}. Usamos este buzón para comprobar que nuestros emails llegan.` `` |
| `emailCopy.seed.broadcastText` | `` (marker: string, url: string) => `Valstara broadcast seed ${marker}. Link: ${url}` `` | `` (marker: string, url: string) => `Prueba de envío de Valstara ${marker}. Enlace: ${url}` `` |
| `emailCopy.seed.broadcastHtml` | `` (marker: string, url: string) => `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>` `` | `` (marker: string, url: string) => `<p>Prueba de envío de Valstara ${marker}.</p><a href="${url}">Valstara</a>` `` |
| `emailCopy.unsubscribe` | Unsubscribe | Darme de baja |
| `emailCopy.status` | View your status | Ver mi estado |
| `emailCopy.rules` | Read the giveaway rules | Leer las bases del sorteo |
| `emailCopy.logoAlt` | Valstara | Valstara |
| `emailCopy.verify.subject` | Confirm your email for the Valstara waitlist | Confirma tu email para la lista de espera de Valstara |
| `emailCopy.verify.preheader` | Confirm your email address to save your place on the waitlist. | Confirma tu dirección de email para guardar tu plaza en la lista de espera. |
| `emailCopy.verify.firstLine` | Confirm your email address | Confirma tu dirección de email |
| `emailCopy.verify.body` | You asked to join the Valstara waitlist with this email address. Confirm it to save your place. | Has pedido unirte a la lista de espera de Valstara con esta dirección de email. Confírmala para guardar tu plaza. |
| `emailCopy.verify.ignore` | The link works for 7 days. If you didn’t sign up, you can ignore this email. | El enlace funciona durante 7 días. Si no has sido tú, puedes ignorar este email. |
| `emailCopy.verify.action` | Confirm email address | Confirmar mi email |
| `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Tu plaza en la lista de espera de Valstara aún no está confirmada |
| `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Confirma tu dirección de email para unirte a la lista de espera. |
| `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Tu dirección de email aún no está confirmada |
| `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Empezaste a unirte a la lista de espera de Valstara, pero tu dirección de email no está confirmada. Tu plaza solo cuenta cuando la confirmas. |
| `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Si no has sido tú, puedes ignorar este email. |
| `emailCopy.reminder.action` | Confirm email address | Confirmar mi email |
| `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Ya estás en la lista de espera de Valstara |
| `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Tu plaza está confirmada. Aquí tienes tu enlace de invitación. |
| `emailCopy.welcome.firstLine` | You’re on the waitlist | Ya estás en la lista de espera |
| `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Tu dirección de email está confirmada y tu plaza en la lista de espera de Valstara está guardada. |
| `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `El acceso anticipado abre el 12 de septiembre de 2027. Invita a ${remaining} ${remaining === 1 ? 'persona amiga' : 'personas amigas'} para conseguirlo.` `` |
| `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Cada persona amiga que se une con tu enlace de invitación y confirma su email cuenta como una invitación. Las invitaciones también te dan cupones de hasta un ${maximumPercent}\u00a0% de descuento extra. Puedes usar un cupón cuando una persona a la que invitaste haga su primer pedido.` `` |
| `emailCopy.welcome.referralLabel` | Your referral link | Tu enlace de invitación |
| `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Además, tienes ${entries} ${entries === 1 ? 'participación' : 'participaciones'} en el sorteo. El sorteo es el ${new Date(`${drawDate} UTC`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Tu página de estado muestra tus invitaciones y recompensas a medida que llegan. |
| `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Te has unido porque te ha invitado una persona amiga. Si quieres hacer lo mismo, aquí tienes tu propio enlace. |
| `emailCopy.statusLink.subject` | Your Valstara status link | Tu enlace de estado de Valstara |
| `emailCopy.statusLink.preheader` | Open your waitlist status page. | Abre tu página de estado en la lista de espera. |
| `emailCopy.statusLink.firstLine` | Your status link | Tu enlace de estado |
| `emailCopy.statusLink.body` | Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards. | Aquí tienes el enlace que pediste. Abre tu página de estado, donde ves tus invitaciones y recompensas. |
| `emailCopy.statusLink.ignore` | The link works for 30 days. If you didn’t ask for it, you can ignore this email. | El enlace funciona durante 30 días. Si no lo has pedido tú, puedes ignorar este email. |
| `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Tu participación ha salido en el sorteo de Valstara |
| `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Confirma que cumples los requisitos antes de que termine el plazo para recibir tu premio. |
| `emailCopy.winner.firstLine` | You were drawn in the giveaway | Tu participación ha salido en el sorteo |
| `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | Tu participación ha salido en el sorteo de Valstara. Antes de entregarte el premio, necesitamos que confirmes que tienes 18 años o más y nos digas tu país de residencia. |
| `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Responde antes del ${date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, a las ${date.toISOString().slice(11, 16)} UTC. Si no sabemos nada de ti para entonces, el premio pasa a la siguiente participación sorteada.` `` |
| `emailCopy.winner.action` | Confirm your eligibility | Confirmar que cumplo los requisitos |
| `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Tu resumen semanal de la lista de espera de Valstara |
| `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | La clasificación de esta semana por invitaciones confirmadas. |
| `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Aquí tienes el resumen de esta semana de la lista de espera de Valstara. |
| `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Los 10 primeros por invitaciones confirmadas |
| `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Clasificación a fecha de ${asOf}.` `` |
| `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Todavía no hay invitaciones confirmadas en la clasificación. |
| `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'invitación confirmada' : 'invitaciones confirmadas'}` `` |
| `emailCopy.weekly.noteHeading` | A note from the founder: | Unas líneas de quien fundó Valstara: |
