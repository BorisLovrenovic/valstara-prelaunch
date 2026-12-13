# French email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: French (`fr`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Vous avez été tiré au sort au jeu-concours Valstara |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Confirmez votre éligibilité avant la date limite pour recevoir votre lot. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | Vous avez été tiré au sort |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | Votre participation a été tirée au sort au jeu-concours Valstara. Avant de vous attribuer votre lot, nous devons vous demander de confirmer que vous avez 18 ans ou plus et de nous indiquer votre pays de résidence. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Merci de répondre au plus tard le ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} à ${date.toISOString().slice(11, 16)} UTC. Sans réponse de votre part d'ici là, le lot revient à la participation tirée ensuite.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Confirmer mon éligibilité |
