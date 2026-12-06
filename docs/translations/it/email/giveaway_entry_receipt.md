# Italian email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Italian (`it`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | La ricevuta delle tue partecipazioni al giveaway di Valstara |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Le tue partecipazioni e la versione del regolamento che vale per loro. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Abbiamo registrato le tue partecipazioni al giveaway. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Hai ${entries} ${entries === 1 ? 'partecipazione' : 'partecipazioni'} secondo la versione ${version} del regolamento.` `` |
