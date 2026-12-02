# E11.9-18 integrated redesign audit

`GATE: FAIL 69 (round 1 of 3)` on the integrated landing page. The review is open. Founder sign-off is pending the completed contact sheet, audit results and disposition of the Taste findings.

## What the audit covers

The reviewed application is the E11.9-01 through E11.9-17 redesign built from `01a9a24`, with the E11.9-18 audit changes. The rendered-route inventory has 183 entries: 24 file-derived routes, including four archived rules and the built 500 document, 158 routes from the committed price data, and the Trust Ledger from its published-content fixture. The `data-reveal` test and full contact-sheet manifest use those concrete paths. The two route-list tests compare them with the page inventory and the price data, including a planted missing price route and missing Ledger capture.

The contact-sheet manifest has 296 page states plus email previews. It uses the repository's existing local fixture database and browser harness. The Trust Ledger capture uses a separate build of the same app when the checkout has no published entry. Review output is generated locally with `node --import tsx scripts/design/full-contact-sheet.mjs` under `.design-contact-sheets/e11-9-18/`. Its JSON index lists the state, route, theme, width and file for each completed page capture.

The nine old geometry and measurement files under `test/fixtures/final-ui/` are retired. The closing and Rewards suites read the E11.9 dimensions directly and keep their assertions for the live grid, contrast, contents, controls and motion.

## Local verification

| Scope | Result |
| --- | --- |
| Taste installer and local repository checks | `npm run taste-skill -- check` verified the pinned skill and Chromium. `npm run check` passed lint, format, typecheck, the security and privacy scans, and the build check. |
| Inventory and manifest | All nine assertions in the two test files passed, including the deliberately omitted data routes. The capture run reached the landing variants and first signup states before it was stopped. One landing state failed to capture, and there is no complete contact sheet to sign off. |
| Claims and privacy | The claims suite and number trace passed, including the committed hero list prices. The rendered privacy crawls passed for public pages, the built error pages, the price fixture and all committed price paths, partner states and the Ledger fixture. |
| Accessibility | The baseline run had 93 passes and six failures. The price-route axe test timed out in navigation on `/prices/apple-music/austria`. The named test passed on retry, and a separate host Chromium probe also found zero violations across all 158 price routes at all eight repository design widths in both themes. The five hero-price tests initially stopped in WSL's port inventory. The isolated hero-price retry passed all five, including the flag-on maximum saving and axe. |
| Changed browser suites | In the first run 80 of 81 passed, including all closing and Rewards assertions. The new route guard caught a 503 on a data route served by the database-free harness. It now serves price routes and the Ledger from an audit build with a migrated fixture. The rerun passed the loop, moment, reveal, reduced-motion and keyboard walk guards across all 183 routes. |

## Landing Taste results

The pinned Taste Skill rendered the integrated landing page with signup, referral, leaderboard and giveaway enabled in a disposable database. The layout check ran at 1440×900, 1024×768, 820×1180, 768×1024 and 390×844. The finish gate ran its normal checks, with zero waivers. Its report and screenshot crops are under `.taste-skill/e11-9-18/01-landing/`.

| Width | Layout findings | Governing rule |
| --- | ---: | --- |
| 1440 | 31 | `edge-left` reads the outer landing wrapper's x=0. Design rule 2 uses the 80px inner container edge and its grid. |
| 1024 | 31 | `edge-left` reads x=0. Design rule 2 uses the 24px inner edge and its grid. |
| 820 | 18 | `edge-left` reads x=0 on the stacked sections. The inner edge is 24px. |
| 768 | 17 | Same stacked-container reading. |
| 390 | 7 | Same stacked-container reading. |

The separate copy lint flagged both instances of “unlock” and the two-fragment heading budget. These are the approved Rewards, FAQ, Products and Guarantee wording from E11.9-06, E11.9-08, E11.9-10 and D-122. It also recorded three em dashes against the skill's budget of two. The repository claims and forbidden-copy suite checks the approved language separately.

The full consistency command exceeded its first 200-second bound on the landing page. The gate's own consistency pass did finish. A completed 1440/390 gate run and a five-width layout run are different evidence. The five-width consistency sweep and the remaining template checks are still required.

### Integrated measurements carried from earlier decisions

| Check | Integrated reading | Disposition |
| --- | --- | --- |
| D-118 seller heading and supporting line | x=80 at 1440 and x=24 at 1024 and 390, equal to their container's inner left edge | The layout check compares these against x=0. Design rule 2 governs the measured grid. |
| D-118 seller to Steps and D-128 seller to Guarantee | Seller supporting line to Guarantee heading is 615px at 1440×900 and 525px at 1024×768 with reduced motion. The seller and Guarantee section boxes touch at both sizes. The supporting line to Steps heading is 1515px and 1361px respectively. Steps follows the Guarantee band under D-127. | The 1440 gate reads 553px in its sweep. The readings are still open for integrated visual review under design rule 2. The previous 463px at 1024 and the earlier seller-to-Steps reading were taken on different builds. |
| Guarantee and Giveaway rules link focus | Both links show a visible 2px outline on the focused control at 1440. Guarantee uses coral-lift on midnight. Giveaway rules uses coral on paper. | The repository keyboard ring is present. Reconcile the skill's scroll-position focus readings before waiving them. |
| Signup and Steps checkbox focus | The keyboard focuses the native input and CSS paints `--ring-focus` on its visible adjacent box. | E11.5-11i and E11.9-09 specify that focus treatment. |
| Signup text at 390 | Repository layout probe returns zero issues at 390×844 with the form at rest. | Keep the skill's `cut-text` finding open until its reported lines are identified in the same state. |

### Gate findings

The register below groups equivalent outer-edge readings. The raw gate output lists every selector and width. Entries marked “open review” still require investigation. This register does not apply any waivers.

| Gate check | Surface | Repository requirement or investigation |
| --- | --- | --- |
| `scroll-linked` | Guarantee heading and its cover | Design rule 5 and E11.9-08 require this contained CSS scroll moment. The motion guard checks it. |
| `no-visual` | Seller, Rewards | D-115 uses the Seller statement as its visual. Design rule 3 accepts the live HTML/SVG reward pictures required by E11.9-10. |
| `cta` | Hero cards, FAQ | E11.9-04 uses the cards as price evidence for the waitlist. E11.9-02 and E11.9-11 put the closing signup action in the footer. |
| `copy-headline`, `copy-headings` | Hero H1, Products and step titles | E11.9-03, E11.9-06 and E11.9-09 fix the wording under design rule 6. |
| `heading-scale` | Seller H2 | E11.9-07 requires the largest display size for the statement. |
| `top-stagger`, `row-lines` | Hero price card row | E11.9-04 requires the middle card to rise by 16px under D-112. |
| `section-gaps` | Seller/Guarantee, Steps/Rewards | Design rule 2 sets a desktop minimum section height. D-127 fixes the section order. The measured inter-section text gaps remain in open review. |
| `effect-kind` | Seller and Guarantee | Design rules 5, 7 and 8 require the two CSS moments and forbid the Taste kit's moment scripts. |
| `section-tile` | Rewards at 1440 | Design rule 2 is a minimum. The section grows to 935px at 1440×900 to fit E11.9-10's reward and eligibility copy. |
| `empty-area` | Seller, Steps | D-115 allows the Seller's text-only composition. E11.9-09 sets the Steps layout and the design rule 2 floor. The open review includes the resulting spacing. |
| `focus-visible` | Signup and Steps checkboxes | E11.5-11i and E11.9-09 draw the ring on the visible adjacent checkbox box. |
| `focus-visible` | Guarantee and Giveaway rules links | The focused link's 2px ring was observed in the repository probe. See the open review above. |
| `hero-screen`, `section-height`, `one-section` | `main > div.landing` | D-107 records the wrapper as the checker target. The repository's hero fold test measures `#join`, and design rule 2 measures each actual section. |
| `section-height`, `one-section`, `one-heading`, `container-edges`, `split-pair` | Footer, its close and Products heading | E11.9-02 sets a natural-height link footer, its columns and the signup action. |
| `one-heading` | Products heading | E11.9-06 sets the section's approved two-part heading. |
| `container-edges` | Skip link, header, Guarantee, Steps pause | E11.9-02 specifies the fixed shell and skip link focus. E11.9-08 specifies the full-bleed band. E11.9-09 puts the pause control at the end of the Steps row. |
| `split-pair` | FAQ | E11.9-11 uses the existing FAQ primitive's summary padding and shared grid, as recorded in D-122. |
| `cut-text` | Signup at 390 | Open review. No repository layout finding was reproduced at rest. |
| `menu-toggle` | Mobile menu | E11.9-02 requires `popovertarget` and native state. The skill asks for an explicit `aria-expanded` managed by the kit, which design rule 7 precludes. The local accessibility snapshot listed “Menu” before and after activation. Verify spoken state before classifying this as a checker conflict. |
| `hero-fill` | Products at 768 | Design rule 2 sets natural-height landing sections below 1024px. |
| `edge-left` | Products, Seller, Rewards and FAQ | D-110 and D-122 record the shared Container reading. The skill measures the outer landing wrapper, while design rule 2 requires the inner container edge and column starts. |
| `copy-slop-word`, `copy-two-fragment` | Rewards, FAQ, Products and Guarantee | Approved text under E11.9-06, E11.9-08, E11.9-10 and D-122. |

### Verification recovery template

The no-token `/verify` recovery page completed copy lint, consistency and layout at all five design-rule widths, and its finish gate reported `GATE: FAIL 21 (round 1 of 3)`. The logs are under `.taste-skill/e11-9-18/02-verify/`. This is the recovery state. D-110's success-state findings still need a render reached by confirming a synthetic link.

| Gate and consistency checks | Repository requirement or investigation |
| --- | --- |
| `copy-headline`, `copy-fact` on “Request a new link” | E11.9-12 and design rules 1 and 6 keep the task-specific heading from the copy layer. |
| `moment-none` | Design rule 5 reserves the two scroll moments to the landing page. |
| `hero-screen`, `section-height`, `one-section` | E11.9-12 uses a task grid with natural height and E11.9-02 uses the link footer. Design rule 2 places the one-screen floor on landing sections at desktop widths. |
| `one-heading`, `container-edges`, `split-pair`, `off-grid`, `menu-toggle` in the shell | E11.9-02 specifies the link columns, shared container and native menu. Check the footer's small-width link alignment and Privacy focus in the integrated sheet. |
| `container-edges` on the task wrapper and H1, `edge-left` on the task card | D-110 records the outer-track reading. Design rule 2 uses the task card and its content grid. |
| `flush` at 390 | Open review. Compare the task illustration's bottom spacing against the footer at 390px. |
| `focus-visible` on the footer's Privacy link | Open review. Read the actual link's focus ring during the keyboard sweep. |

The local focus probe found a 2px coral ring on the Privacy links at 390px on `/verify` and `/unsubscribe`, and measured 64px and 240px respectively from the displayed task card to the footer. The Unsubscribe reading is for the invalid-link state. The D-114 confirmation state needs its own check. At the same width the Guarantee Button and price TextLink showed a 2px outline. The partner application's email input and channel checkbox showed a coral focus shadow. The member preference switch, Leave button and status notice still need their authenticated-state checks.

### Member recovery template

The unauthenticated `/me` recovery page completed copy lint, five-width consistency and layout. Its finish gate reported `GATE: FAIL 22 (round 1 of 3)`. The evidence is under `.taste-skill/e11-9-18/03-member/`.

The recovery heading's `copy-headline` and `copy-fact` findings meet the task copy fixed under design rules 1 and 6. `moment-none` follows the landing-only motion in rule 5. `hero-screen`, `section-height` and `one-section` apply the skill's full-screen convention where D-133 and rule 2 use fit-to-content layouts. The wrapper's `edge-left` reads x=0 while the task card sits on the inner grid. The remaining shell layout and native menu findings repeat the `/verify` readings. The `focus-ring` findings name the notice and preference switch CSS even on this recovery page. They require D-134's check in the authenticated state before closure.

### Leaderboard unavailable template

The empty audit database rendered the unavailable snapshot. Copy lint and five-width consistency ran on that state. The separate layout check exceeded its first bound, and the finish gate reported `GATE: FAIL 27 (round 1 of 3)`. The evidence is under `.taste-skill/e11-9-18/04-leaderboard/`.

`copy-headline` and `copy-headings` flag the approved leaderboard and sidebar labels under rules 1 and 6. `moment-none` follows rule 5. The section and heading checks ask for full-screen composition where D-133 uses a ranked snapshot with adjacent panels and a natural-height shell under rule 2. `no-visual` identifies the unavailable snapshot at 390px. The populated snapshot is the interface picture under rule 3 and D-134, and needs a seeded rerun. The `container-edges` and `edge-left` findings read the outer wrapper or the sidebar's inner padding under rule 2, and the shared footer and menu findings repeat those on `/verify`.

## Decision needed

Design rule 8 says the session “waives each that does [conflict] in the skill's `.taste-skill/waivers.json`” and attaches output ending in `GATE: PASS` or `GATE: OPEN`. The pinned gate accepts at most five waivers, each for one finding. D-096 and the earlier ticket decisions kept additional findings in a per-finding register for those tickets. On the integrated landing there are already more than five separately reported inner-container edge findings, in addition to other conflicts.

Approve the evidence format for the integrated audit. The earlier format uses up to five one-to-one waivers, keeps the remaining rule conflicts in the report against the actual gate result and leaves any reproduced repository defect open. The other option is to authorise a specific change to the redesign requirements where they conflict with the checker. Founder visual review and sign-off remain a separate step after the contact sheet and report are complete.
