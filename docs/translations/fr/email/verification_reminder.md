# French email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: French (`fr`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Votre place sur la liste d'attente Valstara n'est pas encore confirmée |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Confirmez votre adresse e-mail pour rejoindre la liste d'attente. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Votre adresse e-mail n'est pas encore confirmée |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Vous avez commencé à rejoindre la liste d'attente Valstara, mais votre adresse e-mail n'est pas confirmée. Votre place ne compte qu'une fois l'adresse confirmée. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Si vous ne vous êtes pas inscrit, vous pouvez ignorer cet e-mail. |
| Body | `emailCopy.reminder.action` | Confirm email address | Confirmer l'adresse e-mail |
