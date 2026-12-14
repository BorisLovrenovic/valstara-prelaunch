# French copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: French (`fr`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are French. A key marked "from" reuses another key's value, as the English source does.

| Key | English | French |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}\u00a0%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Vous avez ${count} ${count > 1 ? 'bons de réduction de parrainage' : 'bon de réduction de parrainage'}` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} pour votre bon de réduction de parrainage à ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} pour passer au niveau ${percent}\u00a0%` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Votre niveau a atteint son maximum de ${percent}\u00a0%` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Les bons deviennent utilisables un par un, à mesure que vos amis parrainés passent leur première commande, et restent valables ${expiryYears} ${expiryYears > 1 ? 'ans' : 'an'} après le lancement.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `À ${target} parrainages confirmés` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Bon de parrainage à ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Niveau ${percent}\u00a0%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Accès anticipé |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12 sept. 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | L'accès anticipé ouvre le 12 septembre 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Vous avez rejoint Valstara via&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `\u00a0: accès anticipé et ${percent}\u00a0% de réduction sur votre première commande. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Le parrainage d'un partenaire vous donne l'accès anticipé et ${percent}\u00a0% de réduction sur votre première commande. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Vous avez l'accès anticipé, car vous faites partie des ${firstMembers} premiers membres confirmés.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Vous avez l'accès anticipé, car vous avez atteint ${threshold} parrainages confirmés.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Vous avez l'accès anticipé, car votre compte partenaire est actif. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Vous avez l'accès anticipé grâce au parrainage d'un partenaire. |
| `referralLadderCopy.waveOne.other` | You have early access. | Vous avez l'accès anticipé. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} pour obtenir l'accès anticipé.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} parrainages confirmés → un bon de réduction de ${percent}\u00a0%` : `${threshold} parrainages confirmés → l'accès anticipé et un bon de réduction de ${percent}\u00a0%` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | bon de réduction |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Ensuite, chaque ami reçoit un bon pour sa première commande à votre niveau, et vous aussi. Le niveau monte de ${stepPercent}\u00a0% tous les ${stepReferrals} parrainages, jusqu'à ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | Les bons de réduction se débloquent quand la personne que vous avez parrainée passe sa première commande. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Vos bons se débloquent un par un, à la première commande de chaque ami, pendant ${expiryYears} ${expiryYears > 1 ? 'ans' : 'an'} après le lancement.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `${threshold} parrainages confirmés vous donnent aussi l'accès anticipé.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Ce que vous rapporte le parrainage |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Parrainez ${threshold} amis qui s'inscrivent et confirment\u00a0: accès anticipé le ${date} et un bon de parrainage à ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Parrainez ${threshold} amis qui s'inscrivent et confirment, et vous obtenez un bon de parrainage à ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `Vos bons de parrainage sont maintenant à ${percent}\u00a0%\u00a0: chaque nouvel ami reçoit un bon à ${percent}\u00a0%, et vous aussi.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Votre premier bon de réduction de parrainage vous donne ${percent}\u00a0% de réduction en plus sur une commande.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Après vos ${threshold} premiers parrainages, chaque nouvel ami qui confirme reçoit un bon pour sa première commande à votre niveau, et vous aussi.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Votre niveau commence à ${stepPercent}\u00a0% et augmente de ${stepPercent}\u00a0% tous les ${stepReferrals} parrainages confirmés, jusqu'à ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Chaque ami qui s'inscrit via votre lien et confirme vous donne aussi 1 participation de plus au jeu-concours. |

## Helpers the French templates use

These declarations sit at the top of the French module, outside the exported copy, exactly as below.

```ts
const referrals = (count: number) =>
  `${count} ${count > 1 ? 'parrainages confirmés' : 'parrainage confirmé'} de plus`;

const earlyAccessOpens =
  "L'accès anticipé ouvre le 12 septembre 2027.";
```
