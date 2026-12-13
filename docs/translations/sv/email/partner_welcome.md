# Swedish email: partner_welcome

- Source: `src/copy/partner-dashboard.ts` (English blob `4aa925435f829b5737c15d48f9f55d3a58b73fa9`)
- Language: Swedish (`sv`)

The `partner_welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/partner-dashboard.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `partnerDashboardCopy.welcome.subject` | Your Valstara partnership is active | Ditt partnerskap med Valstara är aktivt |
| Preheader | `partnerDashboardCopy.welcome.preheader` | Your dashboard, link, code and asset kit. | Din partnerpanel, länk, kod och ditt materialpaket. |
| Body | `partnerDashboardCopy.welcome.firstLine` | Your partnership is active | Ditt partnerskap är aktivt |
| Body | `partnerDashboardCopy.welcome.dashboard` | Your partner link and code now credit new signups. Your private dashboard shows your confirmed signups, your asset kit and your settings. The dashboard link works for 30 days, and you can request a new one from the dashboard at any time. | Nu räknas nya anmälningar via din partnerlänk och kod till dig. Din privata partnerpanel visar dina bekräftade anmälningar, ditt materialpaket och dina inställningar. Länken till partnerpanelen gäller i 30 dagar, och du kan när som helst be om en ny från partnerpanelen. |
| Body | `partnerDashboardCopy.welcome.checklist` | Three steps to get started: | Tre steg för att komma i gång: |
| Body | `partnerDashboardCopy.welcome.steps[0]` | 1. Get your code: it is below and on your dashboard. | 1. Hämta din kod: den står nedan och i din partnerpanel. |
| Body | `partnerDashboardCopy.welcome.steps[1]` | 2. Share it once: post a message from your asset kit, or print your flyer. | 2. Dela den en gång: publicera ett meddelande från ditt materialpaket eller skriv ut ditt flygblad. |
| Body | `partnerDashboardCopy.welcome.steps[2]` | 3. See your first confirmed signup: it shows on your dashboard once your friend confirms their email. | 3. Se din första bekräftade anmälan: den syns i din partnerpanel när din vän har bekräftat sin e-postadress. |
| Body | `partnerDashboardCopy.welcome.kitFiles` | Your dashboard also has files and videos to share. | I din partnerpanel finns också filer och videor att dela. |
| Body | `partnerDashboardCopy.welcome.code` | `` (code: string) => `Code: ${code}` `` | `` (code: string) => `Kod: ${code}` `` |
| Body | `partnerDashboardCopy.welcome.link` | `` (link: string) => `Link: ${link}` `` | `` (link: string) => `Länk: ${link}` `` |
| Body | `partnerDashboardCopy.welcome.action` | Open your partner dashboard | Öppna din partnerpanel |
| Body | `partnerDashboardCopy.welcome.flyer` | Open your print flyer | Öppna ditt flygblad för utskrift |
