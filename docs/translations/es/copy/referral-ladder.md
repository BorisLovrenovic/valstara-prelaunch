# Spanish copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: Spanish (`es`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Spanish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Spanish |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}\u00a0%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Tienes ${count} ${count === 1 ? 'cupón por invitación' : 'cupones por invitación'}` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} para tu cupón por invitación del ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} para subir tu nivel al ${percent}\u00a0%` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Tu nivel está en su máximo del ${percent}\u00a0%` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Los cupones se pueden usar uno a uno, a medida que tus invitados hacen su primer pedido, y duran ${expiryYears} años después del lanzamiento.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `Con ${target} invitaciones confirmadas` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Cupón por invitación del ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Nivel del ${percent}\u00a0%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Acceso anticipado |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12 sept 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | El acceso anticipado se abre el 12 de septiembre de 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Te has unido gracias a&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `: acceso anticipado y un ${percent}\u00a0% de descuento en tu primer pedido. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Gracias a la invitación de un partner, tienes acceso anticipado y un ${percent}\u00a0% de descuento en tu primer pedido. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Tienes acceso anticipado por estar entre los primeros ${firstMembers} miembros confirmados.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Tienes acceso anticipado por haber llegado a ${threshold} invitaciones confirmadas.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Tienes acceso anticipado por ser partner en activo. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Tienes acceso anticipado gracias a la invitación de un partner. |
| `referralLadderCopy.waveOne.other` | You have early access. | Tienes acceso anticipado. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} para conseguir acceso anticipado.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} invitaciones confirmadas → un cupón del ${percent}\u00a0%` : `${threshold} invitaciones confirmadas → acceso anticipado y un cupón del ${percent}\u00a0%` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | cupón |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Después, cada amigo recibe un cupón para su primer pedido según tu nivel, y tú también. El nivel sube un ${stepPercent}\u00a0% cada ${stepReferrals} invitaciones, hasta el ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | Los cupones se desbloquean cuando la persona que has invitado hace su primer pedido. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Tus cupones se desbloquean uno a uno, con el primer pedido de cada amigo, y duran ${expiryYears} años después del lanzamiento.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `Con ${threshold} invitaciones confirmadas también consigues acceso anticipado.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Lo que consigues por invitar |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Invita a ${threshold} amigos que se unan y confirmen: acceso anticipado el ${date} y un cupón por invitación del ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Invita a ${threshold} amigos que se unan y confirmen, y consigues un cupón por invitación del ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `Tus cupones por invitación están ahora en el ${percent}\u00a0%: cada amigo nuevo recibe un cupón del ${percent}\u00a0%, y tú también.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Tu primer cupón por invitación te da un ${percent}\u00a0% de descuento extra en un pedido.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Después de tus primeras ${threshold}, cada amigo nuevo que confirma recibe un cupón para su primer pedido según tu nivel, y tú también.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Tu nivel empieza en el ${stepPercent}\u00a0% y sube un ${stepPercent}\u00a0% por cada ${stepReferrals} invitaciones confirmadas, hasta el ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Cada persona que se une a través de tu enlace y confirma también te da 1 participación más en el sorteo. |

## Helpers the Spanish templates use

These declarations sit at the top of the Spanish module, outside the exported copy, exactly as below. `referrals` keeps the English `count === 1` test ("1 invitación confirmada más", "3 invitaciones confirmadas más").

A percentage takes a no-break space before the sign ("15&nbsp;%"), written `\u00a0` in code. Spanish needs no change to the article before a number ("al 8&nbsp;%", "del 80&nbsp;%"), so the Spanish needs no percent helper.

```ts
const referrals = (count: number) =>
  `${count} ${count === 1 ? 'invitación confirmada' : 'invitaciones confirmadas'} más`;

const earlyAccessOpens =
  'El acceso anticipado se abre el 12 de septiembre de 2027.';
```
