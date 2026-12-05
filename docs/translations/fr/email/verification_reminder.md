# French email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: French (`fr`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Reminder: verify your Valstara email address | Rappel&nbsp;: confirmez votre adresse e-mail pour Valstara |
| Preheader | `emailCopy.reminder.preheader` | Confirm your address if you still want to join the waitlist. | Confirmez votre adresse si vous voulez toujours rejoindre la liste d'attente. |
| Body | `emailCopy.reminder.firstLine` | Your Valstara email address is still unverified. | Votre adresse e-mail pour Valstara n'est pas encore confirmée. |
| Body | `emailCopy.reminder.body` | Use the link below if you still want to join the waitlist. | Utilisez le lien ci-dessous si vous voulez toujours rejoindre la liste d'attente. |
| Body | `emailCopy.reminder.action` | Verify email address | Confirmer mon adresse e-mail |
