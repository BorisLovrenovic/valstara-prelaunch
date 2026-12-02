# Feature: Leaderboard

## Summary
A public top-10 by confirmed referrals, **cached and anonymised**. It exists to motivate sharing; it carries a credibility exposure in exchange, which is why it is flag-killable and why flagged accounts never appear on it (ADR-024).

## Feature flag
`leaderboard.public` — default on. **Off during a credibility incident**: the section disappears within the cache window with no deploy, and the top-10 block in the weekly email becomes the fallback surface.

## User flows
1. **Snapshot** — a job recomputes the ranked top 10 every 5 minutes into a cached structure. **The public route never runs a live query**; the leaderboard is the one route a viral spike can hammer. Each entry has a deterministic SHA-256-derived display handle; the subscriber UUID is discarded before the snapshot is retained.

**E8-07 shared snapshot (founder-authorised 2026-09-30):** Maintenance now writes each five-minute computation to `leaderboard_snapshot` regardless of `leaderboard.public`. The web process loads a persisted row into its in-process cache and publishes the ID it serves; the public route still reads only that cache. If publication fails at commit, the cache returns to the previously served row before the publication lock is released, so weekly selection sees that same row. The row contains its ID, timestamp and anonymised rank, handle and exact confirmed count only. From the scheduled time, the site holds its published ID until the weekly run records that ID; then it holds the run's ID through the send window. The weekly email queues the published ID (or the latest row if the web cache has not started). Retries render the same persisted entries even while the public flag is off. A daily capped sweep removes rows older than 14 days.
2. **Render** — the island shows rank, an anonymised display value and the confirmed count, with a visible "as of" timestamp. Its live polls bypass the browser's HTTP cache so a response cached before a flag change cannot delay the kill switch by another polling interval. The island's script always ships inline on the page. `astro.config.mjs` sets this explicitly instead of leaving it to Vite's 4 KB size default, so the rendered route shows the three islands and no fourth in every build, including the source-mapped coverage build.

**E11.5-08 page design.** The page renders the snapshot as a ranked list: rank, display handle and exact count, with the rank and count figures in mono tabular figures, and the snapshot time and age. Beside it, two lines say what counts (only referrals who verified; exact counts, anonymous handles) and a call to action links to `/#join`. For people already on the list, the call to action is a plain line pointing to the status link in their emails, not a link to `/me`: the member page authenticates only with that signed link, and a bare `/me` would be a dead end. Founder-accepted 2026-10-22. All of it sits inside the flagged section, so the kill switch removes the whole surface. The list renders exactly the snapshot's rows and is never padded.

**E11.5-11r final design (historical).** The page followed the final-design canvas (`Leaderboard.dc.html`): the heading and intro, then the board card beside the side panel from 64rem. Each row is a quiet mono rank tile, the anonymous handle and the exact count, with no medals and no avatars. The meta line gives the snapshot time and its age, and an empty snapshot shows its state card instead. While the first snapshot loads, the board shows the canvas's static skeleton (`--wash-strong` bars, no shimmer or pulse) and a loading line with the in-flight spinner. The status stays announced. The first time the island renders a snapshot, the rows enter in rank order, each `--stagger-row` (20ms) after the one above, and ten rows end by 580ms (founder decision 2026-11-11). Every count is its exact value from the first frame, and a refresh does not animate the rows. Under reduced motion nothing moves. **With the switch off** (founder decision 2026-11-11), the page server-renders the heading, the intro and the paused card only: the `pause` icon and the route's own paused message. There is no ranked list and neither side panel. This sits outside the flagged section. When a poll gets the paused 503, the island replaces the whole section with the same card, so the kill switch still removes the board, its explanation and its call to action within the cache window. The drill is unchanged. The island is still the third island; the paused card is a static component.

**E11.9-13 redesign (D-133).** The display heading is left aligned on the shared redesign grid. The heading, board and side cards stack below 1024px. From 1024px the heading and side cards use the left half, with the board on column 7 aligned to the top of the heading. Full, short, empty, loading, unavailable and paused states share the same frame. Exact counts appear at rest on the first rendered frame and on every refresh. The loading skeleton is static, with the existing spinner in the loading line. The paused card still renders on flag-off and replaces the whole flagged section on a paused poll. The snapshot, polling and public response contracts are unchanged.

The public leaderboard never identifies its visitor and never reads or validates a `status` token. **Founder-authorised 2026-09-21:** own-rank moved to `/me`; E6-04 authenticates the bearer and E6-05 computes the subscriber's rank server-side through the shared referral-status computation, independently of this snapshot and of `leaderboard.public`.

The snapshot candidates and the internal prize ranking share one integrity
boundary. Only verified subscribers with no active (`open` or `upheld`) fraud
flag are ranked; a dismissed false positive is eligible again. Filtering happens
before ranks are assigned, and neither result carries an exclusion reason or an
excluded-account count.

## Edge cases and error states
Snapshot job stops → **the last good snapshot keeps serving with its timestamp shown.** Stale is acceptable; a live query during a spike is not. Ties → ordered by earliest verification, deterministically, so the board does not shuffle between refreshes. Flagged or disqualified subscribers → **excluded from the snapshot entirely**, not shown greyed. Fewer entries than N → the board renders short; it is never padded. Flag off → `503` from the route with honest copy. The flagged section is absent from the page, and the paused card says so in the same words (E11.5-11r).

**Partner leaderboard (E11.7-10, D-066 and D-067).** The authenticated partner dashboard shows the cached top 20 and the viewer's own rank, even when it falls outside the top 20. The hourly maintenance cycle uses `partners.enabled` and publishes a single PostgreSQL snapshot atomically, in batches of 100. It ranks active, verified and unflagged partners by confirmed, non-voided signups. A referred person's signed erasure confirmation preserves verified aggregate credit. On fulfilment the edge loses the referred person's link and retains a boolean recording whether the subscriber had verified. Subsequent snapshots require that evidence for detached edges, so earlier detachments without it are excluded. Ties use earliest verification and then partner ID. The snapshot stores only its timestamp and internal partner IDs, ranks and counts. The snapshot is the rank source for E11.7-13. The dashboard shows the snapshot's time as people read it, through the public leaderboard's `formatSnapshotTimestamp` (`src/islands/leaderboard.ts`): "As of Nov 24, 2026, 08:00 AM UTC". Its `<time datetime>` attribute keeps the ISO-8601 value. Every count on the dashboard, the leaderboard's included, is grouped as `/me` groups figures ("1,830"), through `partnerDashboardCopy.count` (E11.7-15, D-074).

Every permitted dashboard render checks current eligibility, optional display name, disclosure version and full-name choice in one bounded lookup for at most 21 cached rows. Paused, terminated, flagged, disqualified, purged and erasure-pending or erased partners are omitted, including the viewer's own rank where applicable. The first render after a change commits uses those current settings. An earlier name, a blank name or a name without usable initials produces the generic label. Settings are explained in [the partner dashboard contract](partner-programme.md#pages-and-surfaces).

A failed refresh raises P2 and preserves the last complete snapshot and its timestamp. The same current checks apply to retained ranks and counts. Omitted rows leave gaps in their cached positions. A render that cannot verify the rows withholds them. Before a successful refresh or when the lookup fails, the dashboard shows the leaderboard as unavailable.

## Acceptance criteria
- [ ] The public route **reads only the cached snapshot** — asserted by a test that fails if the route touches the subscriber table
- [ ] **No email address, country, referral code or exact signup time** appears in the response
- [ ] Flagged and disqualified subscribers are excluded — asserted by test
- [ ] Ties are broken deterministically
- [ ] The **snapshot age is displayed**, and a stale snapshot still serves
- [ ] Turning the flag off removes the section without a deploy — drilled, not assumed
- [ ] **No inflated, offset or manufactured position appears anywhere** — the count shown is the count in the database

## Telemetry
Leaderboard views, share actions from the leaderboard, snapshot age distribution, correlation between board visits and subsequent referral confirmations.
