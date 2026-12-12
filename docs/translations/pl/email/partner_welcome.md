# Polish email: partner_welcome

- Source: `src/copy/partner-dashboard.ts` (English blob `4aa925435f829b5737c15d48f9f55d3a58b73fa9`)
- Language: Polish (`pl`)

The `partner_welcome` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/partner-dashboard.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `partnerDashboardCopy.welcome.subject` | Your Valstara partnership is active | Twoje partnerstwo w programie Valstara jest aktywne |
| Preheader | `partnerDashboardCopy.welcome.preheader` | Your dashboard, link, code and asset kit. | Twój panel, link, kod i zestaw materiałów. |
| Body | `partnerDashboardCopy.welcome.firstLine` | Your partnership is active | Twoje partnerstwo jest aktywne |
| Body | `partnerDashboardCopy.welcome.dashboard` | Your partner link and code now credit new signups. Your private dashboard shows your confirmed signups, your asset kit and your settings. The dashboard link works for 30 days, and you can request a new one from the dashboard at any time. | Twój link i kod partnerski przypisują ci już nowe zapisy. Twój prywatny panel pokazuje potwierdzone zapisy, zestaw materiałów i ustawienia. Link do panelu działa przez 30 dni, a o nowy możesz w każdej chwili poprosić w panelu. |
| Body | `partnerDashboardCopy.welcome.checklist` | Three steps to get started: | Trzy kroki na start: |
| Body | `partnerDashboardCopy.welcome.steps[0]` | 1. Get your code: it is below and on your dashboard. | 1. Odbierz kod: znajdziesz go poniżej i w panelu. |
| Body | `partnerDashboardCopy.welcome.steps[1]` | 2. Share it once: post a message from your asset kit, or print your flyer. | 2. Udostępnij go raz: opublikuj wiadomość z zestawu materiałów albo wydrukuj ulotkę. |
| Body | `partnerDashboardCopy.welcome.steps[2]` | 3. See your first confirmed signup: it shows on your dashboard once your friend confirms their email. | 3. Zobacz pierwszy potwierdzony zapis: pojawi się w panelu, gdy polecona osoba potwierdzi swój adres e-mail. |
| Body | `partnerDashboardCopy.welcome.kitFiles` | Your dashboard also has files and videos to share. | W panelu znajdziesz też pliki i filmy do udostępniania. |
| Body | `partnerDashboardCopy.welcome.code` | `` (code: string) => `Code: ${code}` `` | `` (code: string) => `Kod: ${code}` `` |
| Body | `partnerDashboardCopy.welcome.link` | `` (link: string) => `Link: ${link}` `` | `` (link: string) => `Link: ${link}` `` |
| Body | `partnerDashboardCopy.welcome.action` | Open your partner dashboard | Otwórz panel partnera |
| Body | `partnerDashboardCopy.welcome.flyer` | Open your print flyer | Otwórz ulotkę do druku |
