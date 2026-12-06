# Swedish email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: Swedish (`sv`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Swedish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Swedish |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Din veckouppdatering från Valstaras väntelista |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Veckans topplista efter bekräftade värvningar. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Här är veckans uppdatering från Valstaras väntelista. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Topp 10 efter bekräftade värvningar |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Topplistan per ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Det finns inga bekräftade värvningar på topplistan än. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${count === 1 ? 'bekräftad värvning' : 'bekräftade värvningar'}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Några rader från grundaren: |
