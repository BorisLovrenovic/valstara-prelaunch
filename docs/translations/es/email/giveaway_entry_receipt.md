# Spanish email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Spanish (`es`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | El comprobante de tus participaciones en el sorteo de Valstara |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Tus participaciones y la versión de las bases que se les aplica. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Hemos registrado tus participaciones en el sorteo. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Tienes ${entries} ${entries === 1 ? 'participación' : 'participaciones'} según la versión ${version} de las bases.` `` |
