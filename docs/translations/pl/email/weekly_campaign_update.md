# Polish email: weekly_campaign_update

- Source: `src/copy/email.ts` (English blob `af7e455a410ff7d4c66a4dfd4a2db4db5e80843b`)
- Language: Polish (`pl`)

The `weekly_campaign_update` email (`src/server/email/template-copy.ts`), as its subject, preheader and body. Each row is the same key, with the same Polish, as in `copy/email.md`. The footer, legal line and unsubscribe line every email carries are in `copy/email.md` and `copy/layout.md`.

| Part | Key | English | Polish |
|---|---|---|---|
| Subject | `emailCopy.weekly.subject` | Your weekly Valstara waitlist update | Cotygodniowe wieści z listy oczekujących Valstara |
| Preheader | `emailCopy.weekly.preheader` | This week’s leaderboard by confirmed referrals. | Ranking tego tygodnia według potwierdzonych poleceń. |
| Body | `emailCopy.weekly.firstLine` | Here is this week’s Valstara waitlist update. | Oto wieści z listy oczekujących Valstara z tego tygodnia. |
| Body | `emailCopy.weekly.leaderboardHeading` | Top 10 by confirmed referrals | 10 pierwszych miejsc według potwierdzonych poleceń |
| Body | `emailCopy.weekly.snapshotAsOf` | `` (asOf: string) => `Leaderboard as of ${asOf}.` `` | `` (asOf: string) => `Stan rankingu na ${asOf}.` `` |
| Body | `emailCopy.weekly.empty` | No confirmed referrals are on the leaderboard yet. | W rankingu nie ma jeszcze potwierdzonych poleceń. |
| Body | `emailCopy.weekly.entry` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}` `` | `` (rank: number, handle: string, count: number) => `${rank}. ${handle}: ${count} ${plural(count, 'potwierdzone polecenie', 'potwierdzone polecenia', 'potwierdzonych poleceń')}` `` |
| Body | `emailCopy.weekly.noteHeading` | A note from the founder: | Kilka słów od założyciela: |
