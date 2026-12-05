# French email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: French (`fr`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same French, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | French |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Votre point hebdomadaire sur la liste d'attente Valstara |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Le classement de la semaine par parrainages confirmés. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Voici le point de la semaine sur la liste d'attente Valstara. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Les 10 premiers par parrainages confirmés |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Classement au ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Aucun parrainage confirmé ne figure encore au classement. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}\u00a0: ${count} ${count > 1 ? 'parrainages confirmés' : 'parrainage confirmé'}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Un mot du fondateur&nbsp;: |
