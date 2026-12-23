# Italian copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: Italian (`it`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Italian. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Italian |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | Vuoi ricevere aggiornamenti da Valstara via email? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Novità e offerte via email. Puoi annullare l'iscrizione quando vuoi. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | Scegliendo sì, confermi di avere almeno 16 anni. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Sì, mandami aggiornamenti via email |
| `marketingQuestionCopy.no` | No, just my waitlist place | No, solo il mio posto nella lista d'attesa |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | Fatto. Ti manderemo aggiornamenti via email. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Nessun problema. Il tuo posto nella lista d'attesa è salvato. Puoi attivare gli aggiornamenti dalla tua pagina di stato. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Posso disattivare queste email in qualsiasi momento. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Ho almeno 16 anni e posso disattivare queste email in qualsiasi momento. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Sì, mandami via email aggiornamenti settimanali e novità sui prodotti di Valstara. Puoi annullare l'iscrizione quando vuoi. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Puoi annullare l'iscrizione quando vuoi. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Ho almeno 16 anni e posso annullare l'iscrizione quando voglio. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | Vuoi ricevere aggiornamenti da Valstara via email? Novità e offerte via email. Puoi annullare l'iscrizione quando vuoi. Sì, mandami aggiornamenti via email |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | Vuoi ricevere aggiornamenti da Valstara via email? Novità e offerte via email. Puoi annullare l'iscrizione quando vuoi. Scegliendo sì, confermi di avere almeno 16 anni. Sì, mandami aggiornamenti via email |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Puoi annullare l'iscrizione quando vuoi. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Sì, mandami via email aggiornamenti, novità e offerte di Valstara. Ho almeno 16 anni e posso annullare l'iscrizione quando voglio. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the Italian templates use

These declarations sit at the top of the Italian module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
