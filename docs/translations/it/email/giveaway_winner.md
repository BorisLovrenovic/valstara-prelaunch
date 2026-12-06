# Italian email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Italian (`it`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Serve una tua risposta per il premio provvisorio del giveaway |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Completa i controlli per la vincita entro la scadenza per rispondere. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Hai vinto in via provvisoria nel giveaway di Valstara. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Rispondi entro ${date.toISOString()} per completare i controlli per la vincita previsti dalla sezione 9 del regolamento del giveaway.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Rispondi per il tuo premio provvisorio |
