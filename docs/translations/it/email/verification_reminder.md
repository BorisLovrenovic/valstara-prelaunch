# Italian email: verification_reminder

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Italian (`it`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Il tuo posto nella lista d'attesa di Valstara non è ancora confermato |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Conferma il tuo indirizzo email per entrare nella lista d'attesa. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Il tuo indirizzo email non è ancora confermato |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Hai iniziato a entrare nella lista d'attesa di Valstara, ma il tuo indirizzo email non è confermato. Il tuo posto conta solo dopo la conferma. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Se non hai fatto tu la richiesta, puoi ignorare questa email. |
| Body | `emailCopy.reminder.action` | Confirm email address | Conferma l'indirizzo email |
