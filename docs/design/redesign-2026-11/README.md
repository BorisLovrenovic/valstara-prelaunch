# Redesign prototype — local snapshot

This folder is a snapshot of the landing-page prototype the founder accepted as the new design direction on 2026-11-29 ("this looks like an actual standard website now"). **Epic E11.9 builds from it.** `docs/plan/development-plan.md` (Epic E11.9) holds the binding rules.

**The prototype sets the direction. It is not the finished design.** Each E11.9 ticket's Build says what to take from it and what changes. Where a ticket and the prototype differ, the ticket wins.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The prototype's page, as the founder reviewed it: its markup, copy and page CSS |
| `renders/landing-1440.png` | A full-page render at 1440 px wide, reduced motion |
| `renders/landing-390.png` | A full-page render at 390 px wide, reduced motion |
| `SHA256SUMS` | The hash of every file above, as saved |

## How it was made

The page was built outside this repository with the Taste Skill (`design-taste-frontend` 2.5.1, MIT licence, commit `952435f`), an agent skill that supplies layout rules, a copy linter and a browser checker. It passed the skill's finish gate at 1440 and 390 px. Two founder-approved deviations from the skill's own rules are kept: the brand's colours and typeface instead of the skill's dealt ones, and arrows between the "How it works" steps.

## What is not built from it

- **The kit's files.** `index.html` links the skill's stylesheets and scripts under `assets/`, which are not in this repository, so it does not render from this folder. Read values from the HTML and composition from the renders. The kit's scripts never ship: one reads the browser's user agent, and the site allows no new script (E11.9 design rule 7).
- **The sage panels, the near-black band and the WebGL hero ground.** The palette is LOCKED, so the band and footer are `midnight` and the panels take `--panel-ground` (E11.9-01).
- **The four-group catalogue as drawn.** The founder's split replaces it (E11.9-06), and the hero's product window is replaced by price cards (E11.9-04).
- **The member status mock's figures** (6 referrals, 7 entries) are illustrative state, never page copy.
- **The list prices in the hero window** are the price index's German records of 20 November 2026, shown only to judge the layout.

Nothing under `src/` imports these files, and none of them ships.

To check the snapshot is unchanged, run this from this folder:

```bash
sha256sum -c SHA256SUMS
```

## Superseded after the review

- **The hero pill's early-access date ("Early access opens 1 September 2027").** GATE-8's decisions D-088 to D-090 (2026-11-28 and 2026-11-29) removed every early-access date: early access opens after the giveaway awards are resolved and the handover to the store is verified, and only the 1 October 2027 public launch is dated. E11.9-03, E11.9-10 and E11.9-11 follow those decisions, not the prototype.
