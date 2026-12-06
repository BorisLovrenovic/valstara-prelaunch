# Polish email: giveaway_entry_receipt

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Polish (`pl`)

The `giveaway_entry_receipt` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.receipt.subject` | Your Valstara giveaway entry receipt | Potwierdzenie twoich losów w losowaniu nagród Valstara |
| Preheader | `emailCopy.receipt.preheader` | Your entries and the rules version that governs them. | Twoje losy i wersja regulaminu, która ich dotyczy. |
| Body | `emailCopy.receipt.firstLine` | Your giveaway entries are recorded. | Twoje losy w losowaniu nagród są zapisane. |
| Body | `emailCopy.receipt.count` | `` (entries: number, version: string) => `You have ${entries} ${entries === 1 ? 'entry' : 'entries'} under rules version ${version}.` `` | `` (entries: number, version: string) => `Masz ${entries} ${plural(entries, 'los', 'losy', 'losów')} według regulaminu w wersji ${version}.` `` |
