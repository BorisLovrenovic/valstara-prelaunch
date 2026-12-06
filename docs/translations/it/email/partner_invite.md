# Italian email: partner_invite

- Source: `src/copy/partners.ts` (English blob `6f13088275145750fb07642016b53b61dac50905`)
- Language: Italian (`it`)

The `partner_invite` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/partners.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `partnersCopy.email.invite.subject` | An invitation to apply to the Valstara partner programme | Un invito a candidarti al programma partner di Valstara |
| Preheader | `partnersCopy.email.invite.preheader` | You can apply to promote Valstara with your own code. | Puoi candidarti per promuovere Valstara con il tuo codice. |
| Body | `partnersCopy.email.invite.firstLine` | `` (threshold: number) => `${threshold} people you referred have confirmed their place on the Valstara waitlist.` `` | `` (threshold: number) => `${threshold} persone che hai invitato hanno confermato il loro posto nella lista d'attesa di Valstara.` `` |
| Body | `partnersCopy.email.invite.body` | You are invited to apply to the Valstara partner programme. Partners promote Valstara with their own link and code, and can earn a commission once early access opens. The programme page sets out the terms. | Ti invitiamo a candidarti al programma partner di Valstara. I partner promuovono Valstara con il proprio link e il proprio codice, e possono guadagnare una commissione quando apre l'accesso anticipato. Le condizioni sono nella pagina del programma. |
| Body | `partnersCopy.email.invite.review` | The application link fills in your email address. The founder reviews every application by hand. | Il link per candidarti compila già il tuo indirizzo email. Chi ha fondato Valstara esamina personalmente ogni candidatura. |
| Body | `partnersCopy.email.invite.action` | Apply to the partner programme | Candidati al programma partner |
| Body | `partnersCopy.email.invite.programme` | Read about the partner programme | Leggi come funziona il programma partner |
