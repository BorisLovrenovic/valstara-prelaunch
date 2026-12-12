# French email: partner_welcome

- Source: `src/copy/partner-dashboard.ts` (English blob `4aa925435f829b5737c15d48f9f55d3a58b73fa9`)
- Language: French (`fr`)

The `partner_welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/partner-dashboard.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `partnerDashboardCopy.welcome.subject` | Your Valstara partnership is active | Votre partenariat Valstara est actif |
| Preheader | `partnerDashboardCopy.welcome.preheader` | Your dashboard, link, code and asset kit. | Votre tableau de bord, votre lien, votre code et votre kit de partage. |
| Body | `partnerDashboardCopy.welcome.firstLine` | Your partnership is active | Votre partenariat est actif |
| Body | `partnerDashboardCopy.welcome.dashboard` | Your partner link and code now credit new signups. Your private dashboard shows your confirmed signups, your asset kit and your settings. The dashboard link works for 30 days, and you can request a new one from the dashboard at any time. | Votre lien et votre code partenaire vous attribuent désormais les nouvelles inscriptions. Votre tableau de bord privé affiche vos inscriptions confirmées, votre kit de partage et vos paramètres. Le lien vers le tableau de bord est valable 30 jours, et vous pouvez à tout moment en demander un nouveau depuis le tableau de bord. |
| Body | `partnerDashboardCopy.welcome.checklist` | Three steps to get started: | Trois étapes pour commencer&nbsp;: |
| Body | `partnerDashboardCopy.welcome.steps[0]` | 1. Get your code: it is below and on your dashboard. | 1. Récupérez votre code&nbsp;: il figure ci-dessous et sur votre tableau de bord. |
| Body | `partnerDashboardCopy.welcome.steps[1]` | 2. Share it once: post a message from your asset kit, or print your flyer. | 2. Partagez-le une fois&nbsp;: publiez un message de votre kit de partage ou imprimez votre flyer. |
| Body | `partnerDashboardCopy.welcome.steps[2]` | 3. See your first confirmed signup: it shows on your dashboard once your friend confirms their email. | 3. Voyez votre première inscription confirmée&nbsp;: elle apparaît sur votre tableau de bord dès que la personne que vous avez parrainée confirme son adresse e-mail. |
| Body | `partnerDashboardCopy.welcome.kitFiles` | Your dashboard also has files and videos to share. | Votre tableau de bord propose aussi des fichiers et des vidéos à partager. |
| Body | `partnerDashboardCopy.welcome.code` | `` (code: string) => `Code: ${code}` `` | `` (code: string) => `Code\u00a0: ${code}` `` |
| Body | `partnerDashboardCopy.welcome.link` | `` (link: string) => `Link: ${link}` `` | `` (link: string) => `Lien\u00a0: ${link}` `` |
| Body | `partnerDashboardCopy.welcome.action` | Open your partner dashboard | Ouvrir votre tableau de bord partenaire |
| Body | `partnerDashboardCopy.welcome.flyer` | Open your print flyer | Ouvrir votre flyer à imprimer |
