# German email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: German (`de`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | Response needed for your provisional giveaway award | Antwort nötig zu deinem vorläufigen Gewinn |
| Preheader | `emailCopy.winner.preheader` | Complete the winner checks before the response deadline. | Schließ die Gewinnerprüfung vor Ablauf der Antwortfrist ab. |
| Body | `emailCopy.winner.firstLine` | You are a provisional Valstara giveaway winner. | Du bist ein vorläufiger Gewinner des Valstara-Gewinnspiels. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Respond by ${date.toISOString()} to complete the winner checks in Section 9 of the giveaway rules.` `` | `` (date: Date) => `Antworte bis ${date.toISOString()}, um die Gewinnerprüfung nach Abschnitt 9 der Teilnahmebedingungen abzuschließen.` `` |
| Body | `emailCopy.winner.action` | Respond to your provisional award | Auf deinen vorläufigen Gewinn antworten |
