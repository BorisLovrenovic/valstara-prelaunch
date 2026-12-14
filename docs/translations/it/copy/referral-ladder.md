# Italian copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: Italian (`it`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Italian. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Italian |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Hai ${count} coupon per gli inviti` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} per il tuo coupon per gli inviti ${ofPercent(percent)}` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} per portare il tuo livello ${toPercent(percent)}` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Il tuo livello è al massimo, ${toPercent(percent)}` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `I coupon diventano utilizzabili uno alla volta, man mano che le persone invitate fanno il primo ordine, e valgono ${expiryYears} anni dopo il lancio.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `Con ${target} inviti confermati` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Coupon per gli inviti ${ofPercent(percent)}` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Livello ${percent}%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Accesso anticipato |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12 set 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | L'accesso anticipato apre il 12 settembre 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Sei qui grazie a&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `: accesso anticipato e uno sconto ${ofPercent(percent)} sul tuo primo ordine. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Grazie all'invito di un partner hai l'accesso anticipato e uno sconto ${ofPercent(percent)} sul tuo primo ordine. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Hai l'accesso anticipato perché sei tra i primi ${firstMembers} membri confermati.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Hai l'accesso anticipato perché hai raggiunto ${threshold} inviti confermati.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Hai l'accesso anticipato come partner attivo. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Hai l'accesso anticipato grazie all'invito di un partner. |
| `referralLadderCopy.waveOne.other` | You have early access. | Hai l'accesso anticipato. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} per avere l'accesso anticipato.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} inviti confermati → un coupon ${ofPercent(percent)}` : `${threshold} inviti confermati → accesso anticipato e un coupon ${ofPercent(percent)}` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | coupon |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Poi ogni amico riceve un coupon per il suo primo ordine al tuo livello, e anche tu. Il livello sale ${ofPercent(stepPercent)} ogni ${stepReferrals} inviti, fino ${toPercent(maximumPercent)}.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | I coupon si sbloccano quando la persona che hai invitato fa il suo primo ordine. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `I tuoi coupon si sbloccano uno alla volta, al primo ordine di ogni amico, e valgono ${expiryYears} anni dopo il lancio.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `Con ${threshold} inviti confermati ottieni anche l'accesso anticipato.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Cosa ottieni invitando |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Invita ${threshold} amici che si iscrivono e confermano: accesso anticipato il ${date} e un coupon per gli inviti ${ofPercent(percent)}.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Invita ${threshold} amici che si iscrivono e confermano, e ricevi un coupon per gli inviti ${ofPercent(percent)}.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `I tuoi coupon per gli inviti ora sono ${toPercent(percent)}: ogni nuovo amico riceve un coupon ${ofPercent(percent)}, e anche tu.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Il tuo primo coupon per gli inviti ti dà uno sconto extra ${ofPercent(percent)} su un ordine.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Dopo i tuoi primi ${threshold}, ogni nuovo amico che conferma riceve un coupon per il primo ordine al tuo livello, e anche tu.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Il tuo livello parte ${ofPercent(stepPercent).replace(/^del/u, 'dal')} e sale ${ofPercent(stepPercent)} ogni ${stepReferrals} inviti confermati, fino ${toPercent(maximumPercent)}.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Ogni persona che si iscrive tramite il tuo link e conferma ti dà anche 1 partecipazione in più al giveaway. |

## Helpers the Italian templates use

These declarations sit at the top of the Italian module, outside the exported copy, exactly as below. `referrals` keeps the English `count === 1` test ("1 invito confermato in più", "3 inviti confermati in più").

Italian puts an article before a percentage, and the article loses its vowel before a number that is said with a vowel sound: "al 15%" but "all'8%", "all'11%" and "all'1%"; "del 20%" but "dell'80%". `toPercent` and `ofPercent` write that form, so a template never puts "al" or "del" in front of a `${percent}` itself. Numbers from 8, 80 to 89 and 800 up start with "otto"; 1 and 11 are "uno" and "undici".

```ts
const referrals = (count: number) =>
  `${count} ${count === 1 ? 'invito confermato' : 'inviti confermati'} in più`;

const elided = (value: number) => /^(?:8|11$|1$)/.test(String(value));

/** "al 15%", "all'8%". */
const toPercent = (percent: number) =>
  `${elided(percent) ? "all'" : 'al '}${percent}%`;

/** "del 15%", "dell'8%". */
const ofPercent = (percent: number) =>
  `${elided(percent) ? "dell'" : 'del '}${percent}%`;

const earlyAccessOpens =
  "L'accesso anticipato apre il 12 settembre 2027.";
```
