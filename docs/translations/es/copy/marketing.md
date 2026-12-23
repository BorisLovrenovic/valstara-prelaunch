# Spanish copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: Spanish (`es`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are Spanish. A key marked "from" reuses another key's value, as the English source does.

| Key | English | Spanish |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | ¿Quieres recibir novedades de Valstara por email? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Noticias y ofertas por email. Puedes darte de baja cuando quieras. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | Al elegir que sí, confirmas que tienes 16 años o más. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Sí, envíame novedades por email |
| `marketingQuestionCopy.no` | No, just my waitlist place | No, solo mi plaza en la lista de espera |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | Listo. Te enviaremos novedades por email. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Sin problema. Tu plaza en la lista de espera está guardada. Puedes activar las novedades desde tu página de estado. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Puedo desactivarlo en cualquier momento. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Tengo 16 años o más y puedo desactivarlo en cualquier momento. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Sí, envíame por email novedades semanales y noticias sobre los productos de Valstara. Puedes darte de baja cuando quieras. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Sí, envíame por email novedades, noticias y ofertas de Valstara. Puedes darte de baja cuando quieras. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Sí, envíame por email novedades, noticias y ofertas de Valstara. Tengo 16 años o más y puedo darme de baja cuando quiera. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | ¿Quieres recibir novedades de Valstara por email? Noticias y ofertas por email. Puedes darte de baja cuando quieras. Sí, envíame novedades por email |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | ¿Quieres recibir novedades de Valstara por email? Noticias y ofertas por email. Puedes darte de baja cuando quieras. Al elegir que sí, confirmas que tienes 16 años o más. Sí, envíame novedades por email |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Sí, envíame por email novedades, noticias y ofertas de Valstara. Puedes darte de baja cuando quieras. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Sí, envíame por email novedades, noticias y ofertas de Valstara. Tengo 16 años o más y puedo darme de baja cuando quiera. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the Spanish templates use

These declarations sit at the top of the Spanish module, outside the exported copy, exactly as below.

The three wordings are consent wording, translated sentence for sentence. "I can switch this off" (v1, v2) stays in the first person, as the English does: "Puedo desactivarlo". "Unsubscribe anytime" (v3) speaks to the reader: "Puedes darte de baja cuando quieras". "I'm 16 or over" is "Tengo 16 años o más", which needs no gender.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
