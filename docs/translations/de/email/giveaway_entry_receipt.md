# German email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: German (`de`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | Deine Teilnahmebestätigung für das Valstara-Gewinnspiel |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Deine Lose und die Version der Teilnahmebedingungen, die für sie gilt. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Deine Lose für das Gewinnspiel sind erfasst. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Du hast ${entries} ${entries === 1 ? 'Los' : 'Lose'} nach der Version ${version} der Teilnahmebedingungen.` `` |
