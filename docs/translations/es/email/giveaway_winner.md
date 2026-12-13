# Spanish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Spanish (`es`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Tu participación ha salido en el sorteo de Valstara |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Confirma que cumples los requisitos antes de que termine el plazo para recibir tu premio. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | Tu participación ha salido en el sorteo |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | Tu participación ha salido en el sorteo de Valstara. Antes de entregarte el premio, necesitamos que confirmes que tienes 13 años o más y nos digas tu país de residencia. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Responde antes del ${date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, a las ${date.toISOString().slice(11, 16)} UTC. Si no sabemos nada de ti para entonces, el premio pasa a la siguiente participación sorteada.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Confirmar que cumplo los requisitos |
