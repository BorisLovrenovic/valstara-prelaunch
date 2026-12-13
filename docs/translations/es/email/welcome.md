# Spanish email: welcome

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Spanish (`es`)

The `welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.welcome.subject` | You’re on the Valstara waitlist | Ya estás en la lista de espera de Valstara |
| Preheader | `emailCopy.welcome.preheader` | Your place is confirmed. Here’s your referral link. | Tu plaza está confirmada. Aquí tienes tu enlace de invitación. |
| Body | `emailCopy.welcome.firstLine` | You’re on the waitlist | Ya estás en la lista de espera |
| Body | `emailCopy.welcome.body` | Your email address is confirmed and your place on the Valstara waitlist is saved. | Tu dirección de email está confirmada y tu plaza en la lista de espera de Valstara está guardada. |
| Body | `emailCopy.welcome.earlyAccessNotYet` | `` (remaining: number) => `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.` `` | `` (remaining: number) => `El acceso anticipado abre el 12 de septiembre de 2027. Invita a ${remaining} ${remaining === 1 ? 'persona amiga' : 'personas amigas'} para conseguirlo.` `` |
| Body | `emailCopy.welcome.referral` | `` (maximumPercent: number) => `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.` `` | `` (maximumPercent: number) => `Cada persona amiga que se une con tu enlace de invitación y confirma su email cuenta como una invitación. Las invitaciones también te dan cupones de hasta un ${maximumPercent}\u00a0% de descuento extra. Puedes usar un cupón cuando una persona a la que invitaste haga su primer pedido.` `` |
| Body | `emailCopy.welcome.referralLabel` | Your referral link | Tu enlace de invitación |
| Body | `emailCopy.welcome.giveaway` | `` (entries: number, drawDate: string) => `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.` `` | `` (entries: number, drawDate: string) => `Además, tienes ${entries} ${entries === 1 ? 'participación' : 'participaciones'} en el sorteo. El sorteo es el ${new Date(`${drawDate} UTC`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.` `` |
| Body | `emailCopy.welcome.status` | Your status page shows your referrals and rewards as they come in. | Tu página de estado muestra tus invitaciones y recompensas a medida que llegan. |
| Body | `emailCopy.welcome.referredByMember` | You joined because a friend invited you. If you'd like to do the same, here's your own link. | Te has unido porque te ha invitado una persona amiga. Si quieres hacer lo mismo, aquí tienes tu propio enlace. |
