# Swedish email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Swedish (`sv`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Din plats på Valstaras väntelista är inte bekräftad än |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Bekräfta din e-postadress för att gå med i väntelistan. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Din e-postadress är inte bekräftad än |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Du började gå med i Valstaras väntelista, men din e-postadress är inte bekräftad. Din plats räknas först när du har bekräftat den. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Om du inte har anmält dig kan du strunta i det här mejlet. |
| Body | `emailCopy.reminder.action` | Confirm email address | Bekräfta e-postadressen |
