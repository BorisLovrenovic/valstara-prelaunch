# German email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `f916b18b85915eb405dcdec23a37c0e96cc59d2f`)
- Language: German (`de`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same German, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | German |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Dein wöchentliches Update zur Valstara-Warteliste |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Die Rangliste dieser Woche nach bestätigten Empfehlungen. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Hier ist das Update dieser Woche zur Valstara-Warteliste. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | Die besten 10 nach bestätigten Empfehlungen |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Rangliste, Stand ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | Auf der Rangliste stehen noch keine bestätigten Empfehlungen. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} bestätigte ${count === 1 ? 'Empfehlung' : 'Empfehlungen'}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Eine Nachricht vom Gründer: |
