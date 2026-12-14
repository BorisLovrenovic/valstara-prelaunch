# German copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: German (`de`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are German. A key marked "from" reuses another key's value, as the English source does.

| Key | English | German |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}\u00a0%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Du hast ${count} ${count === 1 ? 'Empfehlungsgutschein' : 'Empfehlungsgutscheine'}` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} bis zu deinem Empfehlungsgutschein über ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)}, bis deine Stufe auf ${percent}\u00a0% steigt` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Deine Stufe hat ihr Maximum von ${percent}\u00a0% erreicht` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Gutscheine werden nacheinander nutzbar, wenn deine eingeladenen Freunde ihre erste Bestellung aufgeben, und gelten ${expiryYears} ${expiryYears === 1 ? 'Jahr' : 'Jahre'} nach dem Start.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `Bei ${target} bestätigten Empfehlungen` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Empfehlungsgutschein über ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Stufe ${percent}\u00a0%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Vorabzugang |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12. Sept. 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | Der Vorabzugang startet am 12. September 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Du bist über&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => ` dabei: Vorabzugang und ${percent}\u00a0% Rabatt auf deine erste Bestellung. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Deine Partner-Empfehlung gibt dir Vorabzugang und ${percent}\u00a0% Rabatt auf deine erste Bestellung. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Du hast Vorabzugang als eines der ersten ${firstMembers} bestätigten Mitglieder.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Du hast Vorabzugang, weil du ${threshold} bestätigte Empfehlungen erreicht hast.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Du hast Vorabzugang als aktiver Partner. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Du hast Vorabzugang über eine Partner-Empfehlung. |
| `referralLadderCopy.waveOne.other` | You have early access. | Du hast Vorabzugang. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} bis zum Vorabzugang.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} bestätigte Empfehlungen → ein Gutschein über ${percent}\u00a0%` : `${threshold} bestätigte Empfehlungen → Vorabzugang und ein Gutschein über ${percent}\u00a0%` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | Gutschein |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Danach bekommt jeder Freund einen Gutschein für seine erste Bestellung auf deiner Stufe, und du auch. Die Stufe steigt alle ${stepReferrals} Empfehlungen um ${stepPercent}\u00a0%, bis ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | Gutscheine werden freigeschaltet, sobald eine von dir eingeladene Person ihre erste Bestellung aufgibt. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Deine Gutscheine werden einzeln mit der ersten Bestellung je eines Freundes freigeschaltet und gelten ${expiryYears} ${expiryYears === 1 ? 'Jahr' : 'Jahre'} nach dem Start.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `${threshold} bestätigte Empfehlungen bringen dir außerdem Vorabzugang.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Was du fürs Empfehlen bekommst |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Empfiehl ${threshold} Freunde, die beitreten und bestätigen: Vorabzugang am ${date} und ein Empfehlungsgutschein über ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Empfiehl ${threshold} Freunde, die beitreten und bestätigen, und du bekommst einen Empfehlungsgutschein über ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `Deine Empfehlungsgutscheine liegen jetzt bei ${percent}\u00a0%: Jeder neue Freund bekommt einen Gutschein über ${percent}\u00a0%, und du auch.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Dein erster Empfehlungsgutschein gibt dir ${percent}\u00a0% zusätzlichen Rabatt auf eine Bestellung.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Nach deinen ersten ${threshold} bekommt jeder neue Freund, der bestätigt, einen Gutschein für seine erste Bestellung auf deiner Stufe, und du auch.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Deine Stufe beginnt bei ${stepPercent}\u00a0% und steigt alle ${stepReferrals} bestätigten Empfehlungen um ${stepPercent}\u00a0%, bis zu ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Jeder Freund, der über deinen Link beitritt und bestätigt, bringt dir außerdem 1 weiteres Los im Gewinnspiel. |

## Helpers the German templates use

These declarations sit at the top of the German module, outside the exported copy, exactly as below.

```ts
const referrals = (count: number) =>
  `${count} weitere bestätigte ${count === 1 ? 'Empfehlung' : 'Empfehlungen'}`;

const earlyAccessOpens =
  'Der Vorabzugang startet am 12. September 2027.';
```
