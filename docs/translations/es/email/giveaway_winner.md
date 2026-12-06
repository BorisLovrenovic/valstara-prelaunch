# Spanish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Spanish (`es`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Necesitamos tu respuesta sobre tu premio provisional del sorteo |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Completa las comprobaciones de la persona ganadora antes de que termine el plazo para responder. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Has ganado de forma provisional en el sorteo de Valstara. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Tienes hasta ${date.toISOString()} para responder y completar las comprobaciones de la persona ganadora que recoge la sección 9 de las bases del sorteo.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Responder sobre mi premio provisional |
