# Spanish email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `22c2f6d7678385ffbcc83be871b88547ab1fea09`)
- Language: Spanish (`es`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Spanish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Spanish |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your Valstara waitlist update | Novedades de la lista de espera de Valstara |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | La clasificación de esta semana por invitaciones confirmadas. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Aquí tienes el resumen de esta semana de la lista de espera de Valstara. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Los 10 primeros por invitaciones confirmadas |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Clasificación a fecha de ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Todavía no hay invitaciones confirmadas en la clasificación. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'invitación confirmada' : 'invitaciones confirmadas'}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Unas líneas de quien fundó Valstara: |
