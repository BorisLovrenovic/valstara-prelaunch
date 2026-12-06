# Polish email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Polish (`pl`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Reminder: verify your Valstara email address | Przypomnienie: potwierdź swój adres e-mail na liście Valstara |
| Preheader | `emailCopy.reminder.preheader` | Confirm your address if you still want to join the waitlist. | Potwierdź adres, jeśli nadal chcesz dołączyć do listy oczekujących. |
| Body | `emailCopy.reminder.firstLine` | Your Valstara email address is still unverified. | Twój adres e-mail na liście oczekujących Valstara nadal nie jest potwierdzony. |
| Body | `emailCopy.reminder.body` | Use the link below if you still want to join the waitlist. | Kliknij link poniżej, jeśli nadal chcesz dołączyć do listy oczekujących. |
| Body | `emailCopy.reminder.action` | Verify email address | Potwierdź adres e-mail |
