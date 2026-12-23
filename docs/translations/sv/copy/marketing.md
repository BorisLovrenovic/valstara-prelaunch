# Swedish copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: Swedish (`sv`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Swedish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Swedish |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | Vill du få uppdateringar från Valstara via mejl? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Nyheter och erbjudanden via mejl. Avregistrera dig när du vill. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | Genom att välja ja bekräftar du att du är 16 år eller äldre. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Ja, mejla mig uppdateringar |
| `marketingQuestionCopy.no` | No, just my waitlist place | Nej, bara min plats på väntelistan |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | Klart. Vi mejlar dig uppdateringar. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Inga problem. Din plats på väntelistan är sparad. Du kan slå på uppdateringar från din statussida. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag kan stänga av det när som helst. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag är 16 år eller äldre, och jag kan stänga av det när som helst. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Avregistrera dig när du vill. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Avregistrera dig när du vill. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Jag är 16 år eller äldre, och jag kan avregistrera mig när som helst. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | Vill du få uppdateringar från Valstara via mejl? Nyheter och erbjudanden via mejl. Avregistrera dig när du vill. Ja, mejla mig uppdateringar |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | Vill du få uppdateringar från Valstara via mejl? Nyheter och erbjudanden via mejl. Avregistrera dig när du vill. Genom att välja ja bekräftar du att du är 16 år eller äldre. Ja, mejla mig uppdateringar |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Avregistrera dig när du vill. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Ja, mejla mig uppdateringar, nyheter och erbjudanden från Valstara. Jag är 16 år eller äldre, och jag kan avregistrera mig när som helst. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the Swedish templates use

These declarations sit at the top of the Swedish module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
