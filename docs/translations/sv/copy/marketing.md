# Swedish copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `e21cae730835d079a3e218b46355eb7b5a8ff923`)
- Language: Swedish (`sv`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Swedish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Swedish |
|---|---|---|
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag kan stänga av det när som helst. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag är 16 år eller äldre, och jag kan stänga av det när som helst. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Avregistrera dig när du vill. |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInCopy.version` | v3 | v3 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v3`) | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Avregistrera dig när du vill. |
| `marketingOptInSixteenCopy.version` | v2 | v2 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v2`) | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Ja, mejla mig veckovisa uppdateringar och produktnyheter från Valstara. Jag är 16 år eller äldre, och jag kan stänga av det när som helst. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the Swedish templates use

These declarations sit at the top of the Swedish module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
