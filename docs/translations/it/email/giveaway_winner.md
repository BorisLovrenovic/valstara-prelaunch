# Italian email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `22c2f6d7678385ffbcc83be871b88547ab1fea09`)
- Language: Italian (`it`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | La tua partecipazione è stata estratta nel giveaway di Valstara |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Conferma di avere i requisiti entro la scadenza per ricevere il premio. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | La tua partecipazione è stata estratta |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | La tua partecipazione è stata estratta nel giveaway di Valstara. Prima di assegnarti il premio, devi confermare di avere almeno 13 anni e indicarci il tuo paese di residenza. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Rispondi entro il ${date.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ore ${date.toISOString().slice(11, 16)} UTC. Se non riceviamo una tua risposta entro quel momento, il premio passa alla partecipazione estratta dopo.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Conferma i requisiti |
