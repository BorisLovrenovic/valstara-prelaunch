# Spanish email: partner_welcome

- Source: `src/copy/partner-dashboard.ts` (English blob `4aa925435f829b5737c15d48f9f55d3a58b73fa9`)
- Language: Spanish (`es`)

The `partner_welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/partner-dashboard.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `partnerDashboardCopy.welcome.subject` | Your Valstara partnership is active | Tu colaboración como partner de Valstara está activa |
| Preheader | `partnerDashboardCopy.welcome.preheader` | Your dashboard, link, code and asset kit. | Tu panel, tu enlace, tu código y tu kit de materiales. |
| Body | `partnerDashboardCopy.welcome.firstLine` | Your partnership is active | Tu colaboración como partner está activa |
| Body | `partnerDashboardCopy.welcome.dashboard` | Your partner link and code now credit new signups. Your private dashboard shows your confirmed signups, your asset kit and your settings. The dashboard link works for 30 days, and you can request a new one from the dashboard at any time. | Tu enlace y tu código de partner ya cuentan los nuevos registros a tu favor. Tu panel privado muestra tus registros confirmados, tu kit de materiales y tus ajustes. El enlace al panel funciona durante 30 días, y puedes pedir uno nuevo desde el panel cuando quieras. |
| Body | `partnerDashboardCopy.welcome.checklist` | Three steps to get started: | Tres pasos para empezar: |
| Body | `partnerDashboardCopy.welcome.steps[0]` | 1. Get your code: it is below and on your dashboard. | 1. Consigue tu código: lo tienes abajo y en tu panel. |
| Body | `partnerDashboardCopy.welcome.steps[1]` | 2. Share it once: post a message from your asset kit, or print your flyer. | 2. Compártelo una vez: publica un mensaje de tu kit de materiales o imprime tu folleto. |
| Body | `partnerDashboardCopy.welcome.steps[2]` | 3. See your first confirmed signup: it shows on your dashboard once your friend confirms their email. | 3. Mira tu primer registro confirmado: aparece en tu panel cuando la persona a la que has invitado confirme su email. |
| Body | `partnerDashboardCopy.welcome.kitFiles` | Your dashboard also has files and videos to share. | En tu panel también tienes archivos y vídeos para compartir. |
| Body | `partnerDashboardCopy.welcome.code` | `` (code: string) => `Code: ${code}` `` | `` (code: string) => `Código: ${code}` `` |
| Body | `partnerDashboardCopy.welcome.link` | `` (link: string) => `Link: ${link}` `` | `` (link: string) => `Enlace: ${link}` `` |
| Body | `partnerDashboardCopy.welcome.action` | Open your partner dashboard | Abrir mi panel de partner |
| Body | `partnerDashboardCopy.welcome.flyer` | Open your print flyer | Abrir mi folleto para imprimir |
