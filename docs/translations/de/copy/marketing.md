# German copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: German (`de`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are German. A key marked "from" reuses another key's value, as the English source does.

| Key | English | German |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | Möchtest du Updates von Valstara per E-Mail? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Neuigkeiten und Angebote per E-Mail. Abmelden jederzeit möglich. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | Mit Ja bestätigst du, dass du 16 Jahre oder älter bist. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Ja, schickt mir Updates per E-Mail |
| `marketingQuestionCopy.no` | No, just my waitlist place | Nein, nur mein Platz auf der Warteliste |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | Erledigt. Wir schicken dir Updates per E-Mail. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Kein Problem. Dein Platz auf der Warteliste ist gespeichert. Du kannst Updates auf deiner Statusseite einschalten. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Ich kann das jederzeit abschalten. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Ich bin 16 Jahre oder älter und kann das jederzeit abschalten. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Ja, schickt mir wöchentliche Neuigkeiten und Produktnachrichten von Valstara per E-Mail. Abmelden jederzeit möglich. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Abmelden jederzeit möglich. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Ich bin 16 Jahre oder älter und kann mich jederzeit abmelden. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | Möchtest du Updates von Valstara per E-Mail? Neuigkeiten und Angebote per E-Mail. Abmelden jederzeit möglich. Ja, schickt mir Updates per E-Mail |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | Möchtest du Updates von Valstara per E-Mail? Neuigkeiten und Angebote per E-Mail. Abmelden jederzeit möglich. Mit Ja bestätigst du, dass du 16 Jahre oder älter bist. Ja, schickt mir Updates per E-Mail |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Abmelden jederzeit möglich. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Ja, schickt mir Updates, Neuigkeiten und Angebote von Valstara per E-Mail. Ich bin 16 Jahre oder älter und kann mich jederzeit abmelden. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the German templates use

These declarations sit at the top of the German module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
