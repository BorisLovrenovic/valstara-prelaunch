# French copy: src/copy/marketing.ts

- Source: `src/copy/marketing.ts` (English blob `a97d5f37292fdd12ba21dbca02998cb73f798cd2`)
- Language: French (`fr`)

One row per key, in source order. Text-building functions are shown as code: `${...}` placeholders, parameter names and the logic stay as written; only the words are French. A key marked "from" reuses another key's value, as the English source does.

| Key | English | French |
|---|---|---|
| `marketingQuestionCopy.version` | v6 | v6 |
| `marketingQuestionCopy.sixteenVersion` | v7 | v7 |
| `marketingQuestionCopy.heading` | Want email updates from Valstara? | Voulez-vous recevoir les actualités de Valstara par e-mail ? |
| `marketingQuestionCopy.note` | News and offers by email. Unsubscribe anytime. | Nouveautés et offres par e-mail. Désabonnement possible à tout moment. |
| `marketingQuestionCopy.ageStatement` | By choosing yes, you confirm you're 16 or over. | En choisissant oui, vous confirmez avoir 16 ans ou plus. |
| `marketingQuestionCopy.yes` | Yes, send me email updates | Oui, envoyez-moi les actualités par e-mail |
| `marketingQuestionCopy.no` | No, just my waitlist place | Non, juste ma place sur la liste d'attente |
| `marketingQuestionCopy.accepted` | Done. We'll send you email updates. | C'est fait. Nous vous enverrons nos actualités par e-mail. |
| `marketingQuestionCopy.declined` | No problem. Your waitlist place is saved. You can turn updates on from your status page. | Pas de problème. Votre place sur la liste d'attente est enregistrée. Vous pouvez activer ces e-mails depuis votre page de statut. |
| `marketingOptInWordingByVersion.v1` | Yes, email me weekly updates and product news from Valstara. I can switch this off at any time. | Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. Je peux désactiver cette option à tout moment. |
| `marketingOptInWordingByVersion.v2` | Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time. | Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. J'ai 16 ans ou plus, et je peux désactiver cette option à tout moment. |
| `marketingOptInWordingByVersion.v3` | Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime. | Oui, envoyez-moi par e-mail le point hebdomadaire et les actualités produits de Valstara. Désabonnement possible à tout moment. |
| `marketingOptInWordingByVersion.v4` | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. Désabonnement possible à tout moment. |
| `marketingOptInWordingByVersion.v5` | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. J'ai 16 ans ou plus, et je peux me désabonner à tout moment. |
| `marketingOptInWordingByVersion.v6` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. Yes, send me email updates | Voulez-vous recevoir les actualités de Valstara par e-mail ? Nouveautés et offres par e-mail. Désabonnement possible à tout moment. Oui, envoyez-moi les actualités par e-mail |
| `marketingOptInWordingByVersion.v7` (from `marketingQuestionCopy`) | Want email updates from Valstara? News and offers by email. Unsubscribe anytime. By choosing yes, you confirm you're 16 or over. Yes, send me email updates | Voulez-vous recevoir les actualités de Valstara par e-mail ? Nouveautés et offres par e-mail. Désabonnement possible à tout moment. En choisissant oui, vous confirmez avoir 16 ans ou plus. Oui, envoyez-moi les actualités par e-mail |
| `marketingOptInVersionsByAgePolicy.18_plus[0]` | v1 | v1 |
| `marketingOptInVersionsByAgePolicy.18_plus[1]` | v3 | v3 |
| `marketingOptInVersionsByAgePolicy.18_plus[2]` | v4 | v4 |
| `marketingOptInVersionsByAgePolicy.13_plus[0]` | v2 | v2 |
| `marketingOptInVersionsByAgePolicy.13_plus[1]` | v5 | v5 |
| `marketingOptInCopy.version` | v4 | v4 |
| `marketingOptInCopy.wording` (from `marketingOptInWordingByVersion.v4`) | Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime. | Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. Désabonnement possible à tout moment. |
| `marketingOptInSixteenCopy.version` | v5 | v5 |
| `marketingOptInSixteenCopy.wording` (from `marketingOptInWordingByVersion.v5`) | Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime. | Oui, envoyez-moi par e-mail les actualités, les nouveautés et les offres de Valstara. J'ai 16 ans ou plus, et je peux me désabonner à tout moment. |
| `marketingOptInCopyFor` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` | `` export function marketingOptInCopyFor(agePolicy: '18_plus' \| '13_plus'): typeof marketingOptInCopy \| typeof marketingOptInSixteenCopy { return agePolicy === '13_plus' ? marketingOptInSixteenCopy : marketingOptInCopy; } `` |

## Helpers the French templates use

These declarations sit at the top of the French module, outside the exported copy, exactly as below.

```ts
export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;
```
