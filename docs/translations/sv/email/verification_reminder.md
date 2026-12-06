# Swedish email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Swedish (`sv`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Reminder: verify your Valstara email address | Påminnelse: bekräfta din e-postadress för Valstara |
| Preheader | `emailCopy.reminder.preheader` | Confirm your address if you still want to join the waitlist. | Om du fortfarande vill gå med i väntelistan behöver du bekräfta din e-postadress. |
| Body | `emailCopy.reminder.firstLine` | Your Valstara email address is still unverified. | Din e-postadress för Valstara är ännu inte bekräftad. |
| Body | `emailCopy.reminder.body` | Use the link below if you still want to join the waitlist. | Använd länken nedan om du fortfarande vill gå med i väntelistan. |
| Body | `emailCopy.reminder.action` | Verify email address | Bekräfta din e-postadress |
