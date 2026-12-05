# French email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: French (`fr`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Réponse requise pour l'attribution provisoire de votre lot |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Effectuez les vérifications prévues pour les gagnants avant la date limite de réponse. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Vous avez provisoirement gagné au jeu-concours Valstara. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Répondez au plus tard le ${date.toISOString()} pour effectuer les vérifications prévues pour les gagnants à la section 9 du règlement du jeu-concours.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Répondre à l'attribution provisoire de votre lot |
