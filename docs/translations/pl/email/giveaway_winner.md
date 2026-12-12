# Polish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Polish (`pl`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Twój los został wylosowany w losowaniu Valstara |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Potwierdź, że spełniasz warunki, przed upływem terminu, aby otrzymać nagrodę. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | Twój los został wylosowany |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 18 or older and tell us your country of residence. | Twój los został wylosowany w losowaniu nagród Valstara. Zanim przyznamy ci nagrodę, musisz potwierdzić, że masz co najmniej 18 lat, i podać kraj zamieszkania. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Odpowiedz do ${date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Jeśli do tego czasu się nie odezwiesz, nagroda przejdzie na kolejny wylosowany los.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Potwierdź, że spełniasz warunki |
