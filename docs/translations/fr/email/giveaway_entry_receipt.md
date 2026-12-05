# French email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: French (`fr`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | Votre reçu de participation au jeu-concours Valstara |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Vos participations et la version du règlement qui s'y applique. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Vos participations au jeu-concours sont enregistrées. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Vous avez ${entries} ${entries > 1 ? 'participations' : 'participation'} selon la version ${version} du règlement.` `` |
