# Polish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Polish (`pl`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Potrzebna twoja odpowiedź w sprawie wstępnie przyznanej nagrody |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Przejdź weryfikację zwycięzcy przed upływem terminu odpowiedzi. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Wstępnie przyznaliśmy ci nagrodę w losowaniu Valstara. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Odpowiedz do ${date.toISOString()}, aby przejść weryfikację zwycięzcy opisaną w punkcie 9 regulaminu losowania.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Odpowiedz w sprawie wstępnie przyznanej nagrody |
