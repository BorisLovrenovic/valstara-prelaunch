# Polish copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: Polish (`pl`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Polish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Polish |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | Chcesz dostawać e-mailem aktualności od sklepu Valstara? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Nowości i oferty e-mailem. Wypisać się można w każdej chwili. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | Wybierając „tak”, potwierdzasz, że masz ukończone 16 lat. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Tak, chcę dostawać aktualności e-mailem |
| `marketingQuestionCopy.no` | No, just my waitlist place | Nie, tylko moje miejsce na liście |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | Gotowe. Będziemy wysyłać ci aktualności e-mailem. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Nie ma sprawy. Twoje miejsce na liście oczekujących jest zapisane. Aktualności możesz włączyć na swojej stronie statusu. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Mogę to wyłączyć w każdej chwili. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Mam ukończone 16 lat i mogę to wyłączyć w każdej chwili. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Tak, chcę dostawać e-mailem cotygodniowe aktualności i nowości produktowe od sklepu Valstara. Wypisać się można w każdej chwili. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Wypisać się można w każdej chwili. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Mam ukończone 16 lat i mogę się wypisać w każdej chwili. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | Chcesz dostawać e-mailem aktualności od sklepu Valstara? Nowości i oferty e-mailem. Wypisać się można w każdej chwili. Tak, chcę dostawać aktualności e-mailem |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | Chcesz dostawać e-mailem aktualności od sklepu Valstara? Nowości i oferty e-mailem. Wypisać się można w każdej chwili. Wybierając „tak”, potwierdzasz, że masz ukończone 16 lat. Tak, chcę dostawać aktualności e-mailem |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Wypisać się można w każdej chwili. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Tak, chcę dostawać e-mailem aktualności, nowości i oferty od sklepu Valstara. Mam ukończone 16 lat i mogę się wypisać w każdej chwili. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the Polish templates use

These declarations sit at the top of the Polish module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
