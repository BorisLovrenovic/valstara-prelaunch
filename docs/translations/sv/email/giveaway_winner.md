# Swedish email: giveaway_winner

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Swedish (`sv`)

The `giveaway_winner` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.winner.subject` | You were drawn in the Valstara giveaway | Din lott drogs i Valstaras utlottning |
| Preheader | `emailCopy.winner.preheader` | Confirm your eligibility before the deadline to receive your prize. | Bekräfta att du uppfyller villkoren före sista svarsdag för att få ditt pris. |
| Body | `emailCopy.winner.firstLine` | You were drawn in the giveaway | Din lott drogs i utlottningen |
| Body | `emailCopy.winner.body` | Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence. | Din lott drogs i Valstaras utlottning. Innan vi kan dela ut ditt pris behöver du bekräfta att du är 13 år eller äldre och berätta vilket land du bor i. |
| Body | `emailCopy.winner.deadline` | `` (date: Date) => `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.` `` | `` (date: Date) => `Svara senast den ${date.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} kl. ${date.toISOString().slice(11, 16)} UTC. Om vi inte hör av dig till dess går priset till nästa lott som dras.` `` |
| Body | `emailCopy.winner.action` | Confirm your eligibility | Bekräfta att du uppfyller villkoren |
