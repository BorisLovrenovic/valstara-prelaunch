# Swedish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Swedish (`sv`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Svar behövs för din preliminära vinst i utlottningen |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Slutför vinnarkontrollerna innan tiden för att svara går ut. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Du är preliminär vinnare i Valstaras utlottning. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Svara senast ${date.toISOString()} för att slutföra vinnarkontrollerna i avsnitt 9 i reglerna för utlottningen.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Svara om din preliminära vinst |
