# Swedish copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: Swedish (`sv`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Swedish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Swedish |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}\u00a0%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Du har ${count} ${count === 1 ? 'värvningskupong' : 'värvningskuponger'}` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} till din värvningskupong på ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} tills din nivå höjs till ${percent}\u00a0%` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Din nivå har nått sitt maximum på ${percent}\u00a0%` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Kupongerna blir användbara en i taget, när vännerna du har värvat lägger sin första beställning, och gäller i ${expiryYears} år efter lanseringen.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `Vid ${target} bekräftade värvningar` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Värvningskupong på ${percent}\u00a0%` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Nivå ${percent}\u00a0%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Tidig tillgång |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12 sep. 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | Tidig tillgång öppnar den 12 september 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Du gick med via&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `: tidig tillgång och ${percent}\u00a0% rabatt på din första beställning. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Eftersom en partner värvade dig får du tidig tillgång och ${percent}\u00a0% rabatt på din första beställning. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Du har tidig tillgång som en av de första ${firstMembers} bekräftade medlemmarna.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Du har tidig tillgång eftersom du har nått ${threshold} bekräftade värvningar.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Du har tidig tillgång som aktiv partner. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Du har tidig tillgång eftersom en partner värvade dig. |
| `referralLadderCopy.waveOne.other` | You have early access. | Du har tidig tillgång. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} till tidig tillgång.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} bekräftade värvningar → en kupong på ${percent}\u00a0%` : `${threshold} bekräftade värvningar → tidig tillgång och en kupong på ${percent}\u00a0%` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | kupong |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Sedan får varje vän en kupong för sin första beställning på din nivå, och du med. Nivån höjs med ${stepPercent}\u00a0% för varje ${stepReferrals} värvningar, upp till ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | Kupongerna låses upp efter att personen du har värvat har lagt sin första beställning. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Dina kuponger låses upp en i taget, vid varje väns första beställning, och gäller i ${expiryYears} år efter lanseringen.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `Med ${threshold} bekräftade värvningar får du också tidig tillgång.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Det här får du för att värva |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Värva ${threshold} vänner som går med och bekräftar: tidig tillgång den ${date} och en värvningskupong på ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Värva ${threshold} vänner som går med och bekräftar, så får du en värvningskupong på ${percent}\u00a0%.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `Dina värvningskuponger ligger nu på ${percent}\u00a0%: varje ny vän får en kupong på ${percent}\u00a0%, och det får du också.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Din första värvningskupong ger ${percent}\u00a0% extra rabatt på en beställning.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Efter dina första ${threshold} får varje ny vän som bekräftar en kupong för sin första beställning på din nivå, och du med.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Din nivå börjar på ${stepPercent}\u00a0% och höjs med ${stepPercent}\u00a0% för varje ${stepReferrals} bekräftade värvningar, upp till ${maximumPercent}\u00a0%.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Varje vän som går med via din länk och bekräftar ger dig också 1 lott till i utlottningen. |

## Helpers the Swedish templates use

These declarations sit at the top of the Swedish module, outside the exported copy, exactly as below. `referrals` keeps the English `count === 1` test; the adjective changes with the noun ("1 bekräftad värvning", "2 bekräftade värvningar"), and "kvar" says how many are still needed.

```ts
const referrals = (count: number) =>
  `${count} ${count === 1 ? 'bekräftad värvning' : 'bekräftade värvningar'} kvar`;

const earlyAccessOpens =
  'Tidig tillgång öppnar den 12 september 2027.';
```
