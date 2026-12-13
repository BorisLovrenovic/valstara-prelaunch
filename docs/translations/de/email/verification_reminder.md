# German email: verification_reminder

- Source: `src/copy/email.ts` (English blob `f5c2a0130d13bc64d09c8b1eec765adddaae3c2e`)
- Language: German (`de`)

The `verification_reminder` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.reminder.subject` | Your Valstara waitlist place isn’t confirmed yet | Dein Platz auf der Valstara-Warteliste ist noch nicht bestätigt |
| Preheader | `emailCopy.reminder.preheader` | Confirm your email address to join the waitlist. | Bestätige deine E-Mail-Adresse, um auf die Warteliste zu kommen. |
| Body | `emailCopy.reminder.firstLine` | Your email address isn’t confirmed yet | Deine E-Mail-Adresse ist noch nicht bestätigt |
| Body | `emailCopy.reminder.body` | You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it. | Du hast angefangen, dich auf die Warteliste von Valstara einzutragen, aber deine E-Mail-Adresse ist noch nicht bestätigt. Dein Platz zählt erst, wenn du sie bestätigst. |
| Body | `emailCopy.reminder.ignore` | If you didn’t sign up, you can ignore this email. | Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren. |
| Body | `emailCopy.reminder.action` | Confirm email address | E-Mail-Adresse bestätigen |
