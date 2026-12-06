# Italian email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Italian (`it`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Italian, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Italian |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Il tuo aggiornamento settimanale dalla lista d'attesa di Valstara |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | La classifica della settimana per inviti confermati. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Ecco l'aggiornamento di questa settimana dalla lista d'attesa di Valstara. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | I primi 10 per inviti confermati |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Classifica aggiornata a: ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | In classifica non ci sono ancora inviti confermati. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'invito confermato' : 'inviti confermati'}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Due righe da chi ha fondato Valstara: |
