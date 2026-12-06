# Swedish email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Swedish (`sv`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | Kvitto på dina lotter i Valstaras utlottning |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Dina lotter och vilken version av reglerna som gäller för dem. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Dina lotter i utlottningen är registrerade. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Du har ${entries} ${entries === 1 ? 'lott' : 'lotter'} enligt version ${version} av reglerna.` `` |
