# German email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: German (`de`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Du wurdest im Valstara-Gewinnspiel gezogen |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Bestätige vor Ablauf der Frist, dass du teilnahmeberechtigt bist, um deinen Preis zu erhalten. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | Du wurdest im Gewinnspiel gezogen |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | Dein Los wurde im Gewinnspiel von Valstara gezogen. Bevor wir dir den Preis zusprechen können, musst du bestätigen, dass du mindestens 13 Jahre alt bist, und uns dein Wohnsitzland nennen. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Bitte antworte bis zum ${date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Wenn wir bis dahin nichts von dir hören, geht der Preis an das nächste gezogene Los.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Teilnahmeberechtigung bestätigen |
