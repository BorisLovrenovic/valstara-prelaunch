# Polish copy: src/copy/referral-ladder.ts

- Source: `src/copy/referral-ladder.ts` (English blob `f1530c605dd8f8fbd6b34efed7026faec092ffbd`)
- Language: Polish (`pl`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Polish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Polish |
|---|---|---|
| `referralLadderCopy.separator` | &#32;·&#32; | &#32;·&#32; |
| `referralLadderCopy.percent` | `` (percent: number) => `${percent}%` `` | `` (percent: number) => `${percent}%` `` |
| `referralLadderCopy.holding` | `` (count: number) => `You have ${count} referral ${count === 1 ? 'coupon' : 'coupons'}` `` | `` (count: number) => `Masz ${count} ${plural(count, 'kupon', 'kupony', 'kuponów')} za polecenia` `` |
| `referralLadderCopy.nextOwn` | `` (remaining: number, percent: number) => `${referrals(remaining)} to your ${percent}% referral coupon` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} do twojego kuponu za polecenia na ${percent}%` `` |
| `referralLadderCopy.nextLevel` | `` (remaining: number, percent: number) => `${referrals(remaining)} to raise your level to ${percent}%` `` | `` (remaining: number, percent: number) => `${referrals(remaining)} do podniesienia twojego poziomu do ${percent}%` `` |
| `referralLadderCopy.complete` | `` (percent: number) => `Your level is at its ${percent}% maximum` `` | `` (percent: number) => `Twój poziom osiągnął maksimum: ${percent}%` `` |
| `referralLadderCopy.held` | `` (expiryYears: number) => `Coupons become usable one by one, as your referred friends place first orders, and last ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Kupony aktywują się po kolei, gdy polecone osoby składają pierwsze zamówienia, i są ważne ${expiryYears} ${plural(expiryYears, 'rok', 'lata', 'lat')} od startu.` `` |
| `referralLadderCopy.nextAt` | `` (target: number) => `At ${target} confirmed referrals` `` | `` (target: number) => `Przy ${target} potwierdzonych poleceniach` `` |
| `referralLadderCopy.nextOwnPill` | `` (percent: number) => `${percent}% referral coupon` `` | `` (percent: number) => `Kupon za polecenia na ${percent}%` `` |
| `referralLadderCopy.nextLevelPill` | `` (percent: number) => `${percent}% level` `` | `` (percent: number) => `Poziom ${percent}%` `` |
| `referralLadderCopy.earlyAccessPill` | Early access | Wcześniejszy dostęp |
| `referralLadderCopy.afterHandover` | 12 Sept 2027 | 12 wrz 2027 |
| `referralLadderCopy.earlyAccessOpens` (from `earlyAccessOpens`) | Early access opens on 12 September 2027. | Wcześniejszy dostęp otworzymy 12 września 2027. |
| `referralLadderCopy.partnerWelcome.named` | You joined through&#32; | Jesteś na liście z polecenia partnera&#32; |
| `referralLadderCopy.partnerWelcome.namedBenefits` | `` (percent: number) => `: early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `: wcześniejszy dostęp i ${percent}% rabatu na pierwsze zamówienie. ${earlyAccessOpens}` `` |
| `referralLadderCopy.partnerWelcome.retained` | `` (percent: number) => `Your partner referral gives you early access and ${percent}% off your first order. ${earlyAccessOpens}` `` | `` (percent: number) => `Polecenie partnera daje ci wcześniejszy dostęp i ${percent}% rabatu na pierwsze zamówienie. ${earlyAccessOpens}` `` |
| `referralLadderCopy.waveOne.firstMembers` | `` (firstMembers: string) => `You have early access as one of the first ${firstMembers} verified members.` `` | `` (firstMembers: string) => `Masz wcześniejszy dostęp jako jedna z pierwszych ${firstMembers} osób z potwierdzonym adresem.` `` |
| `referralLadderCopy.waveOne.referrals` | `` (threshold: number) => `You have early access for reaching ${threshold} confirmed referrals.` `` | `` (threshold: number) => `Masz wcześniejszy dostęp za osiągnięcie progu ${threshold} potwierdzonych poleceń.` `` |
| `referralLadderCopy.waveOne.activePartner` | You have early access as an active partner. | Masz wcześniejszy dostęp dzięki aktywnemu kontu partnera. |
| `referralLadderCopy.waveOne.partnerReferral` | You have early access through a partner referral. | Masz wcześniejszy dostęp dzięki poleceniu partnera. |
| `referralLadderCopy.waveOne.other` | You have early access. | Masz wcześniejszy dostęp. |
| `referralLadderCopy.waveOne.notYet` | `` (remaining: number) => `${referrals(remaining)} to get early access.` `` | `` (remaining: number) => `${referrals(remaining)} do wcześniejszego dostępu.` `` |
| `referralLadderCopy.landing.sentence` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `${threshold} confirmed referrals → a ${percent}% coupon` : `${threshold} confirmed referrals → early access and a ${percent}% coupon` `` | `` (threshold: number, percent: number, qualifiesForWaveOne: boolean) => !qualifiesForWaveOne ? `Po ${threshold} potwierdzonych poleceniach → kupon rabatowy ${percent}%` : `Po ${threshold} potwierdzonych poleceniach → wcześniejszy dostęp i kupon rabatowy ${percent}%` `` |
| `referralLadderCopy.landing.couponLabel` | coupon | kupon |
| `referralLadderCopy.landing.steps` | `` ( stepPercent: number, stepReferrals: number, maximumPercent: number, ) => `Then each friend gets a first-order coupon at your level, and so do you. Levels rise ${stepPercent}% every ${stepReferrals} referrals, to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Potem każdy znajomy dostaje kupon na pierwsze zamówienie według twojego poziomu, a ty też. Poziom rośnie o ${stepPercent}% co ${stepReferrals} polecenia, do ${maximumPercent}%.` `` |
| `referralLadderCopy.landing.condition` | Coupons unlock after your referral places their first order. | Kupony odblokowują się, gdy polecona przez ciebie osoba złoży pierwsze zamówienie. |
| `referralLadderCopy.landing.held` | `` (expiryYears: number) => `Your coupons unlock one per friend's first order, for ${expiryYears} years after launch.` `` | `` (expiryYears: number) => `Twoje kupony odblokowują się po jednym przy pierwszym zamówieniu każdego znajomego i działają ${expiryYears} ${plural(expiryYears, 'rok', 'lata', 'lat')} od startu.` `` |
| `referralLadderCopy.landing.waveOne` | `` (threshold: number) => `${threshold} confirmed referrals also get you early access.` `` | `` (threshold: number) => `Po ${threshold} potwierdzonych poleceniach dostajesz też wcześniejszy dostęp.` `` |
| `referralLadderCopy.member.heading` | What you get for referring | Co dostajesz za polecanie |
| `referralLadderCopy.member.offerWithEarlyAccess` | `` (threshold: number, percent: number, date: string) => `Refer ${threshold} friends who join and confirm: early access on ${date} and a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number, date: string) => `Poleć ${threshold} znajomych, którzy dołączą i potwierdzą adres: wcześniejszy dostęp od ${date} i kupon za polecenia na ${percent}%.` `` |
| `referralLadderCopy.member.offer` | `` (threshold: number, percent: number) => `Refer ${threshold} friends who join and confirm, and you get a ${percent}% referral coupon.` `` | `` (threshold: number, percent: number) => `Poleć ${threshold} znajomych, którzy dołączą i potwierdzą adres, a dostaniesz kupon za polecenia na ${percent}%.` `` |
| `referralLadderCopy.member.levelNow` | `` (percent: number) => `Your referral coupons are now at ${percent}%: each new friend gets a ${percent}% coupon, and so do you.` `` | `` (percent: number) => `Twoje kupony za polecenia są teraz na ${percent}%: każdy nowy znajomy dostaje kupon na ${percent}%, a ty też.` `` |
| `referralLadderCopy.member.ownCoupon` | `` (percent: number) => `Your first referral coupon takes ${percent}% off an order.` `` | `` (percent: number) => `Twój pierwszy kupon za polecenia daje ${percent}% dodatkowej zniżki na jedno zamówienie.` `` |
| `referralLadderCopy.member.friendCoupons` | `` (threshold: number) => `After your first ${threshold}, each new friend who confirms gets a first-order coupon at your level, and so do you.` `` | `` (threshold: number) => `Po pierwszych ${threshold} poleceniach każdy nowy znajomy, który potwierdzi adres, dostaje kupon na pierwsze zamówienie według twojego poziomu, a ty też.` `` |
| `referralLadderCopy.member.levels` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Your level starts at ${stepPercent}% and rises ${stepPercent}% every ${stepReferrals} confirmed referrals, up to ${maximumPercent}%.` `` | `` (stepPercent: number, stepReferrals: number, maximumPercent: number) => `Twój poziom zaczyna się od ${stepPercent}% i rośnie o ${stepPercent}% co ${stepReferrals} potwierdzone polecenia, aż do ${maximumPercent}%.` `` |
| `referralLadderCopy.member.giveawayEntry` | Each friend who joins through your link and confirms also gives you 1 more giveaway entry. | Każda osoba, która dołączy przez twój link i potwierdzi adres, daje ci też 1 dodatkowy los w losowaniu. |

## Helpers the Polish templates use

These declarations sit at the top of the Polish module, outside the exported copy, exactly as below. `referrals` replaces the English `count === 1` choice with `plural`; its result always opens the line, so it starts with a capital letter. The other templates put the count after "przy", "po", "progu" or "upływu", where every count from 2 up takes the same ending, so they need no plural choice, as in the English; the coupon and year counts use `plural`.

```ts
function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

const referrals = (count: number) =>
  `Jeszcze ${count} ${plural(count, 'potwierdzone polecenie', 'potwierdzone polecenia', 'potwierdzonych poleceń')}`;

const earlyAccessOpens =
  'Wcześniejszy dostęp otworzymy 12 września 2027.';
```
