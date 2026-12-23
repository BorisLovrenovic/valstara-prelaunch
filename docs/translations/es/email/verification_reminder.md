# Spanish email: verification_reminder

- Source: `src/copy/email.ts` (English blob `22c2f6d7678385ffbcc83be871b88547ab1fea09`)
- Language: Spanish (`es`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Tu plaza en la lista de espera de Valstara aún no está confirmada |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Confirma tu dirección de email para unirte a la lista de espera. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Tu dirección de email aún no está confirmada |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Empezaste a unirte a la lista de espera de Valstara, pero tu dirección de email no está confirmada. Tu plaza solo cuenta cuando la confirmas. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Si no has sido tú, puedes ignorar este email. |
| Body | `emailCopy.reminder.action` | Confirm email address | Confirmar mi email |
