# Polish email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: Polish (`pl`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Twoje miejsce na liście oczekujących Valstara nie jest jeszcze potwierdzone |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Potwierdź adres e-mail, aby dołączyć do listy oczekujących. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Twój adres e-mail nie jest jeszcze potwierdzony |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Zapis na listę oczekujących Valstara został rozpoczęty, ale twój adres e-mail nie jest potwierdzony. Twoje miejsce liczy się dopiero po potwierdzeniu. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Jeśli to nie twój zapis, możesz zignorować tę wiadomość. |
| Body | `emailCopy.reminder.action` | Confirm email address | Potwierdź adres e-mail |
