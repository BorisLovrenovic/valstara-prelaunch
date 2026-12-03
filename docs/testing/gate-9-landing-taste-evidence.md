# Gate 9 landing Taste evidence

`GATE: FAIL 69 (round 1 of 3)` · zero waivers

This is the saved Gate 9 run 1 output for the built landing page after the referral-link fix. The giveaway was open, the 13+ signup policy was off, and price comparison was off. The run used the pinned Taste Skill at `952435f63acece7d2fcb4b4d3c1786c1c43603e0`. The transcript replaces the loopback address, local paths and one email-like field sample. Trailing alignment whitespace is omitted.

## Baseline comparison

The integrated baseline is `landing-prices-off` from E11.9-18. Both finish-gate runs end at 69 FAIL. Expanding grouped findings into one row per reported width, including the copy rows without a width, gives 81 rows in each run with the same counts by check and width. Each target matches the baseline target or the prefix printed by the gate. All 104 standalone layout findings match by check, target and width. The integrated table gives the applicable disposition for each baseline row. [Gate and layout rows by check, target and width](../design/redesign-2026-11/e11-9-18-audit.md#landing-prices-off)

- The shared dispositions cover the shell and focus readings, the approved layout and copy, the live HTML and SVG visuals, and the CSS motion. The repeated `edge-left` readings use the outer container at x=0. D-110 measures the approved inner grid and accounts for card padding. [Shared dispositions](../design/redesign-2026-11/e11-9-18-audit.md#shared-finding-dispositions) · [Container disposition 8](../design/redesign-2026-11/e11-9-18-audit.md#taste-disposition-8)
- Standalone consistency reports 139 FAIL and 64 WARN at 1440, 1024, 820, 768 and 390. At 1440 the two baseline FAILs for the hero headline and Products heading are WARN, and the first Steps arrow adds one `loop-pause` FAIL. The approved headings retain disposition 25. The native Pause animation checkbox governs both arrows, as shown in the keyboard check cited by disposition 22. That disposition already covers the same first arrow on `landing-prices-on`. [Approved copy disposition 25](../design/redesign-2026-11/e11-9-18-audit.md#taste-disposition-25) · [Pause disposition 22](../design/redesign-2026-11/e11-9-18-audit.md#taste-disposition-22) · [Comparison-on rows](../design/redesign-2026-11/e11-9-18-audit.md#landing-prices-on)
- The two standalone `nav-labels` warnings are on the desktop and compact Products links at 1440. D-138 keeps the approved Products label and section heading while making the links fragment-only to preserve signup state. [D-138 shell decision](../plan/development-plan.md#e119-02--the-site-shell-the-header-with-its-products-menu-and-the-midnight-footer)
- Copy lint reports two failing checks and one warning. It prints two `unlock` excerpts. The integrated table has those same excerpts plus one repeated coupon sentence. The five two-fragment headings and the em-dash warning have the same approved-copy disposition. [Baseline copy rows](../design/redesign-2026-11/e11-9-18-audit.md#landing-prices-off) · [Copy-lint warnings](../design/redesign-2026-11/e11-9-18-audit.md#copy-lint-warnings)

## Giveaway-off review (R1-N1)

The separate pre-PR run with the giveaway and price comparison off ended at `GATE: FAIL 62 (round 1 of 3)`. Signup, referrals and the public leaderboard were on. The local rerun reproduced both finish-gate findings below and the same final line. With the giveaway open, the standalone consistency check reported the Products-to-Seller gap as a warning. These dispositions follow D-135 and preserve the result reported by the gate. [D-135](../plan/development-plan.md#e119-18--design-qa-the-re-audits-and-founder-sign-off)

| Check and target | Viewport | Disposition and evidence |
| --- | --- | --- |
| `section-gaps` on `#products` / `#seller` | 1440 × 900 and 1024 × 768 | **Repository conflict.** Taste asks for uniform gaps. With the giveaway off, it reports 57px against a 215px median at 1440 in the finish gate and 58px against a 147px median at 1024 in standalone consistency. In the built page the section boxes meet at both widths. Each is 900px tall at 1440. At 1024 Products grows to fit its cards and Seller is 768px tall. The Seller heading starts 64px below the boundary at both widths, using `--section-gap`. Design rule 2 and E11.9-07 specify the screen-height floor and the Seller composition. [Redesign layout](../brand/page-design.md#the-redesign-e119) · [Seller statement](../brand/page-design.md#seller-statement-e119-07) · [Disposition 18](../design/redesign-2026-11/e11-9-18-audit.md#taste-disposition-18) |
| `focus-visible` on `#rewards a[href="/leaderboard"]` | 1440 × 900 | **Checker misreading.** In Chromium, Tab reached “See the leaderboard” with a solid 2px coral outline offset by 2px, and the link scrolled fully into view. This held in both themes with normal and reduced motion. Temporarily suppressing the outline in the browser made the same keyboard probe fail its outline assertion. [Rewards footer](../brand/page-design.md#rewards-e119-10-d-129) · [Disposition 4](../design/redesign-2026-11/e11-9-18-audit.md#taste-disposition-4) |

## Raw output

### Copy lint

```text
== checked.html  (1094 words)  2 FAIL, 1 WARN
  FAIL copy-slop-word       old slop words (unlock)
       - "unlock" in: Coupons 2 and 3 unlock at 21 and 39.
       - "unlock" in: 3 confirmed referrals unlock Coupon 1 at 5%.
       fix: replace each word with the fact it stands in for: the step count, the figure, the material, the place (a word in the client's own name is not counted when the logo, the title before its ":" or og:site_name writes the name)
  FAIL copy-two-fragment    two-fragment headings "X. Y.": 5, budget 1 (a tic, not a device)
       - What you can buy at launch. Each sold under its provider's own name.
       - The Triple Guarantee. Every order at launch is covered by three promises.
       - II. Protected, start to finish.
       - III. Resolved, replaced, or refunded.
       fix: spend it once where it lands hardest; give the other headings a plain label, a claim or the thing they name
  WARN copy-em-dash         3 em dashes in the body (budget 2)
       fix: use a comma, a colon, parentheses or a full stop where each is natural
  INFO copy-contrast        contrast frames ("X, not Y", isn't, rather than, instead of, without the): 1 of 2
       - ", not a" in: Valstara is an independent seller, not affiliated with or endorsed by them.
  INFO copy-response-time   response-time promises: 1 of 1
       - within 24 hours
  INFO copy-triads          9 lists of three (about one in 122 words)
       - AI tools Assistants, coding tools and workflow
       - Microsoft, security and VPN
       - Netflix, Spotify and 30
       - Assistants, coding tools and workflow
  INFO copy-rhythm          93 sentences, mean 9.9 words, spread 6.8, 17% of 4 words or fewer
```

### Consistency

```text
consistency  http://localhost/

1440x900  10 screens  47 FAIL  22 WARN
  FAIL scroll-linked   h2.seller__heading > span > span.seller__word:nth-of-type(1) > span.mo-i:nth-of-type(1)  "S"
       moves with the scroll and changes back when the scroll goes back (moves); 20 more parts of this section change with the scroll too (span.mo-i:nth-of-type(2), span.mo-i:nth-of-type(4), span.mo-i:nth-of-type(1), span.mo-i:nth-of-type(2), ...)  [1440-08-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL scroll-linked   h2#guarantee-title  "The Triple Guarantee. Every order at lau"
       fades with the scroll and changes back when the scroll goes back (opacity); 10 more parts of this section change with the scroll too (span.guarantee-sweep__travel, span.guarantee-sweep__cover, span.guarantee-sweep__cover, span.guarantee-sweep__travel, ...)  [1440-13-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL loop-pause      ol.steps__list > li.steps__card:nth-of-type(2) > div.steps__track > svg.steps__arrow
       still moving 8 s after it came on screen (384x32px of the screen changes), with no pause button  [1440-36-loop-pause.jpg]
       fix: add a pause button to the visual, or stop the loop on its finished picture within 5 s
  FAIL loop-pause      ol.steps__list > li.steps__card:nth-of-type(1) > div.steps__track > svg.steps__arrow
       still moving 8 s after it came on screen (224x32px of the screen changes), with no pause button  [1440-37-loop-pause.jpg]
       fix: add a pause button to the visual, or stop the loop on its finished picture within 5 s
  FAIL no-visual       section#seller  "Sold and guaranteed by us"
       no picture, effect or mock in this section; a feature section needs a visual  [1440-09-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL no-visual       section#rewards  "Rewards for joining."
       no picture, effect or mock in this section; a feature section needs a visual  [1440-20-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta             div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(1)  "ChatGPT — Plus · 1 month United States l"
       3 priced cards with no action in or under them: "ChatGPT — Plus · 1 m", "Netflix — Premium (4", "Spotify Premium — In"  [1440-01-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta             section#faq  "Questions"
       the last section before the footer ends with no button  [1440-24-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       an h2 at 72px, as large as the h1 (72px) or larger  [1440-10-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       h2 headings in 2 sizes, 48px ("What you can buy at laun") to 72px (x1.50)  [1440-11-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL top-stagger     div.container__content.landing-hero__container > div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards  "ChatGPT — Plus · 1 month United States l"
       3 boxes side by side start at different heights (+16, +0, +16px)  [1440-02-top-stagger.jpg]
       fix: align the tops of the boxes in the row (one floor, one ceiling)
  FAIL section-gaps    section#seller / section#guarantee
       553px between these sections, +64% against the median 337px of gaps at a change of ground  [1440-27-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  FAIL section-gaps    section#how / section#rewards
       432px between these sections, +293% against the median 110px  [1440-17-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  FAIL effect-kind     section#seller
       2 [data-moment] marks that never run: letters-assemble on section#seller (assets/moments/letters-assemble/moment.js was never loaded); line-carries-colour on section#guarantee (assets/moments/line-carries-colour/moment.js was never loaded); a moment is judged as one only when it runs
       fix: load assets/moments/moments.js (system.js does it for a page with [data-moment]) and keep the dealt id, or take the data-moment mark off the section
  FAIL section-tile    section#rewards  "Rewards for joining."
       the section is 935px tall (1.04 screens at 1440x900), not one screen or two: the screen one screen on from its top (scroll 5584px) shows none of it and 785px of the next section, its heading "Questions" on screen  [1440-21-section-tile.jpg]
       fix: set every section after the hero to one screen or two (height: calc(var(--h,1) * 100vh)) and fit its content above --padb
  FAIL empty-area      section#seller  "Sold and guaranteed by us"
       59% of the section is empty: 464px under its last (p.seller__line), in its 772px of rows (WARN over 35%, FAIL over 50%)  [1440-14-empty-area.jpg]
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  FAIL empty-area      section#how  "Join in 3 steps. Free, with a one-click "
       52% of the section is empty: 368px under its last (label.checkbox), 11% beside content that covers under half the container, in its 900px of rows (WARN over 35%, FAIL over 50%)  [1440-18-empty-area.jpg]
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  FAIL focus-visible   input#signup-marketing
       Tab stop 18, input "": the focus lands on something you cannot see  [1440-29-focus-visible.jpg]
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible   div.container__content.wrap > div.guarantee__action.guarantee__track:nth-of-type(3) > div.guarantee__block > a.text-link.text-link--on-midnight  "Read the guarantee"
       Tab stop 20, a "Read the guarantee": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible   input#pause-steps
       Tab stop 21, input "": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible   div.rewards__rows:nth-of-type(1) > article.rewards__row:nth-of-type(3) > div.rewards__copy:nth-of-type(1) > a.text-link.text-link--arrow  "Read the giveaway rules"
       Tab stop 22, a "Read the giveaway rules": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  WARN assets          (the page)
       the data file analytics/api/send did not load (404)
       fix: fix the path, or remove the reference
  WARN flush           div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       its first line sits 16px under the top edge of section#guarantee, where the ground changes  [1440-15-flush.jpg]
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  WARN hidden-visual   ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(1) > div.landing-promise.guarantee__block > div.guarantee__panel
       a picture in li.guarantee__card-track.guarantee__track:nth-of-type(1) shows only on hover or focus: at rest the card has none  [1440-33-hidden-visual.jpg]
       fix: show the picture at rest; hover may only add to it
  WARN hidden-visual   ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(2) > div.landing-promise.guarantee__block > div.guarantee__panel
       a picture in li.guarantee__card-track.guarantee__track:nth-of-type(2) shows only on hover or focus: at rest the card has none  [1440-34-hidden-visual.jpg]
       fix: show the picture at rest; hover may only add to it
  WARN hidden-visual   ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(3) > div.landing-promise.guarantee__block > div.guarantee__panel
       a picture in li.guarantee__card-track.guarantee__track:nth-of-type(3) shows only on hover or focus: at rest the card has none  [1440-35-hidden-visual.jpg]
       fix: show the picture at rest; hover may only add to it
  WARN copy-headline   h1#landing-title  "Subscriptions and AI tools for less"
       "Subscriptions and AI tools for less": no category known to check it against (pass --category, or write the <title> as "Name: what it is for whom")  [1440-03-copy-headline.jpg]
       fix: put the category noun in the h1 (and who it is for, or where), in 2 to 8 words
  WARN copy-headings   h2#products-title  "What you can buy at launch. Each sold un"
       "What you can buy at launch. Each sold under its provider's o" names no product, part, place or section (5 headings like it; at most one brand line per page) (and 4 more like it: "AI tools", "Confirm the email link", "Share your referral link", "Rewards for joining.")  [1440-06-copy-headings.jpg]
       fix: name the thing in every heading: the product, a part, the place or a section noun
  WARN copy-actions    (the page)
       the main action "Join the waitlist" does not read word for word the same in the closing section
       fix: few actions, one wording: at most 2 in the hero, the main action word for word in nav, hero and close
  WARN heading-scale   div.rewards__rows > article.rewards__row:nth-of-type(1) > div.rewards__copy > h3  "Early access in wave 1"
       h3 headings in 2 sizes, 20px ("AI tools") to 24px (x1.20)  [1440-22-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN section-gaps    section#products / section#seller
       57px between these sections, -48% against the median 110px  [1440-12-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#guarantee / section#how
       181px between these sections, -46% against the median 337px of gaps at a change of ground  [1440-16-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#faq / footer.site-footer
       uneven space at the edge of a band: 277px outside its edge, 60px inside it (the space on either side of a change of ground reads as one gap only when the two match)  [1440-26-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN nav-family      header.site-header
       the nav's links come in 2 sizes (14, 16px)  [1440-04-nav-family.jpg]
       fix: keep one nav on every screen: the same bar, fill, links and type
  WARN nav-labels      nav.site-nav > ul.site-nav__links > li:nth-of-type(1) > a  "Products"
       "Products" opens a section headed "What you can buy at launch. Each sold under its pr"  [1440-05-nav-labels.jpg]
       fix: name each nav link after the heading of the section it opens
  WARN nav-labels      div#site-mobile-menu > div.site-mobile-menu__content > nav.site-mobile-menu__links > a:nth-of-type(1)  "Products"
       "Products" opens a section headed "What you can buy at launch. Each sold under its pr"
       fix: name each nav link after the heading of the section it opens
  WARN orphan          article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__ladder > li:nth-of-type(1)  "5% 3"
       its last line holds only "3" (and 5 more like it: "10% 6", "15% 9", "20% 12", "25% 15", ...)  [1440-23-orphan.jpg]
       fix: rebalance the text (text-wrap: pretty, or a shorter line) so the last line holds more than one short word
  WARN copy-length     section#faq  "Questions"
       3 sections over 90 words a screen outside the UI mocks ("Questions" 390, "Rewards for joining." 162, "Subscriptions and AI too" 157); 132 words a screen across the page (926 words in 7 screens): a tech page says it in about 80 or fewer  [1440-25-copy-length.jpg]
       fix: cut every section to its heading, one line and the product UI: the UI says the rest; no second paragraph, no list of feature sentences
  WARN nav-current     header.site-header
       the nav stays on screen with 5 links to the page's sections, but never marks the one you are in (no link changes as the page scrolls)  [1440-07-nav-current.jpg]
       fix: mark the link of the section on screen (a colour, a weight or a line under it) as the visitor scrolls
  WARN progress-bar    li.steps__card:nth-of-type(3) > div.steps__panel > div.steps__mock > meter  "2 of 3 confirmed referrals"
       a progress or meter bar on the page, like the one in "2 of 3 confirmed referrals": the house rules have no drag or progress bars  [1440-19-progress-bar.jpg]
       fix: show the figure in words or as a number ("2 of 5 done"), not as a bar that fills
  WARN share-meta      head
       the head lacks an icon, theme-color: a shared link shows no picture or title of its own
       fix: copy the head block of starter.html: og tags, twitter:card, the icon and theme-color (references/system.md, Head)
  WARN action-repeat   div.container > div.container__content.wrap > div.site-header__actions > a.button.button--primary  "join the waitlist"
       "join the waitlist" shows 2 times on the first screen at 1440px (nav, hero): the nav's button and the hero's; nothing else on the screen may repeat it  [1440-28-action-repeat.jpg]
       fix: show the action once a screen besides the nav's button: the hero's, the close's or the phone bar's, never all at once
  FAIL hero-screen     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the hero ends at 6599px on a 900px screen, 5699px below the fold: it ends at the fold, 1px either way (SR-1)  [1440-rhythm-01-hero-screen.jpg]
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section is 765px tall (0.9 screens), 135px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)  [1440-rhythm-05-section-height.jpg]
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section starts at 6679px, 379px below the screen grid (7 x 900px): sections start on whole screens (SR-2)  [1440-rhythm-06-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the section starts at 80px, 80px below the screen grid (0 x 900px): sections start on whole screens (SR-2)  [1440-rhythm-07-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section's content does not fit it: its lowest content ends 716px below its top, past 693px (the section less 72px of bottom padding) (SR-2)  [1440-rhythm-08-section-height.jpg]
       fix: fit the content above the section's bottom padding (--padb), or make it two screens (.g2) in two groups
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the screen at scroll 6300px (stride 7) shows 219px of section 1 beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)  [1440-rhythm-09-one-section.jpg]
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)  [1440-rhythm-10-one-section.jpg]
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-section     div.container > div.container__content.wrap > section.site-footer__close > a.button.button--primary  "Join the waitlist"
       a band: a box 89% of the section wide on a ground of its own that holds only text: the section's own ground is the band (SR-4)  [1440-rhythm-11-one-section.jpg]
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-heading     h2#products-title  "What you can buy at launch. Each sold un"
       the hero holds an h2 (5): its heading is the h1, and an h2 opens the next section (SR-5)  [1440-rhythm-12-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL one-heading     h2#footer-products  "Products"
       the section holds 3 h2 headings: one per section, first in its .wrap (SR-5)  [1440-rhythm-13-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges a.skip-link  "Skip to content"
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges header.site-header  "ValstaraProductsAI toolsAssistants, codi"
       a <header> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)  [1440-rhythm-14-container-edges.jpg]
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges footer.site-footer  "Join the Valstara waitlistFree, with ear"
       a <footer> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 5 more like it: "Public launch 1 October ", "What you can buy at laun", "What you can buy at laun") (SR-6)  [1440-rhythm-15-container-edges.jpg]
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges section#guarantee  "The Triple Guarantee. Every order at lau"
       a box runs 0-1440px, outside the container lines of section 1 at 80-1360px: full width is for background layers and grounds only (SR-6)  [1440-rhythm-16-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  WARN container-edges div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       a box runs 16-1424px, outside the container lines of section 1 at 80-1360px: full width is for background layers and grounds only (it was moving as it was read: told as a WARN, look at it at rest) (and 5 more like it: div.container__content.wrap > div.guarantee__cards.guarantee__track > div.guarantee__row-sweep > span.guarantee-sweep__cover, div.container > div.container__content.wrap > div.guarantee__action.guarantee__track > span.guarantee-sweep__cover, "b") (SR-6)  [1440-rhythm-23-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  FAIL container-edges div > div.steps__pause > label.checkbox > span.checkbox__text  "Pause animation"
       1 text block starts on a left line at x 1253, 1173px from the container's left: text starts on the container's left, or on one split line (x 623, 732, 841) (SR-6)  [1440-rhythm-17-container-edges.jpg]
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges div.container__content.wrap > div > div.steps__pause > label.checkbox  "Pause animation"
       1 text block starts on a left line at x 1221, 1141px from the container's left: text starts on the container's left, or on one split line (x 623, 732, 841) (and 4 more like it: "Company", "Products", x 472) (SR-6)  [1440-rhythm-18-container-edges.jpg]
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges section#guarantee  "The Triple Guarantee. Every order at lau"
       a box over half the container wide runs 0-1440px, not on the container's lines at 80-1360px (SR-6)  [1440-rhythm-19-container-edges.jpg]
       fix: run the picture or box from the container's left line to its right line, or put it in a row or a split
  FAIL row-lines       div.container__content.landing-hero__container > div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards  "ChatGPT — Plus · 1 monthUnited States li"
       a row of 2 items: its first item starts at 240px, the container's left line at 80px; its last item ends at 1200px, the container's right line at 1360px (2px either way) (SR-7)  [1440-rhythm-20-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL split-pair      section#faq > div.container > div.container__content.wrap > div.faq__split  "QuestionsSomething else on your mind? We"
       the two columns of the split start 20px apart at the top: a split's columns are top-aligned, 8px either way (SR-8)  [1440-rhythm-21-split-pair.jpg]
       fix: top-align both columns of the split (align-items: start)
  FAIL split-pair      footer.site-footer > div.container > div.container__content.wrap > div.site-footer__grid  "ValstaraValstara sells digital goods wit"
       the split's left column starts with a picture or a box, not text: text left, the visual right, on every split (SR-8)  [1440-rhythm-22-split-pair.jpg]
       fix: put the text in the left column and the visual in the right, on every split
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open, the section's content does not fit it: its lowest content ends 716px below its top, past 693px (the section less 72px of bottom padding) (SR-2)  [1440-rhythm-24-section-height.jpg]
       fix: show answers and panels open and size the section for its open content, or make it two screens (.g2)
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open, the section starts at 7441px, 241px below the screen grid (8 x 900px): sections start on whole screens (SR-2)  [1440-rhythm-25-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open, the section starts at 80px, 80px below the screen grid (0 x 900px): sections start on whole screens (SR-2)  [1440-rhythm-26-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open the section is 7281px tall, not 6519px: nothing in a section may change its height after load (SR-2)  [1440-rhythm-27-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open the section is 765px tall, not 765px, and starts at 7441px, not 6679px: nothing in a section may change its height after load (SR-2)  [1440-rhythm-28-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  div.signup-entry > form > details.signup-referral > summary  "Have a referral code?"
       opening "Have a referral code?" changes main#main > div.landing from 6519 to 6588px: nothing in a section may change its height after load (and 1 more like it: main#main > div.landing) (SR-2)  [1440-rhythm-29-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load

1024x768  11 screens  13 FAIL  16 WARN
  FAIL row-gap         valstara-signup-form > div.signup-entry > form > button.button.button--primary  "Join the waitlist"
       fills 29% of its grid row and leaves 71% of it empty on the left  [1024-01-row-gap.jpg]
       fix: fill the row at this width: span the columns, or stack the split
  FAIL scroll-linked   h2.seller__heading > span > span.seller__word:nth-of-type(1) > span.mo-i:nth-of-type(1)  "S"
       moves with the scroll and changes back when the scroll goes back (moves); 20 more parts of this section change with the scroll too (span.mo-i:nth-of-type(2), span.mo-i:nth-of-type(4), span.mo-i:nth-of-type(1), span.mo-i:nth-of-type(2), ...)  [1024-09-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL scroll-linked   h2#guarantee-title  "The Triple Guarantee. Every order at lau"
       fades with the scroll and changes back when the scroll goes back (opacity); 10 more parts of this section change with the scroll too (span.guarantee-sweep__travel, div.guarantee__block, span.guarantee-sweep__travel, span.guarantee-sweep__cover, ...)  [1024-21-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL no-visual       section#seller  "Sold and guaranteed by us"
       no picture, effect or mock in this section; a feature section needs a visual  [1024-10-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL no-visual       section#rewards  "Rewards for joining."
       no picture, effect or mock in this section; a feature section needs a visual  [1024-26-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta             div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(1)  "ChatGPT — Plus · 1 month United States l"
       3 priced cards with no action in or under them: "ChatGPT — Plus · 1 m", "Netflix — Premium (4", "Spotify Premium — In"  [1024-05-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta             section#faq  "Questions"
       the last section before the footer ends with no button  [1024-27-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       an h2 at 58.5px, as large as the h1 (58.5px) or larger  [1024-11-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       h2 headings in 2 sizes, 40.9px ("What you can buy at laun") to 58.5px (x1.43)  [1024-12-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL top-stagger     div.container__content.landing-hero__container > div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards  "ChatGPT — Plus · 1 month United States l"
       3 boxes side by side start at different heights (+16, +0, +16px)  [1024-06-top-stagger.jpg]
       fix: align the tops of the boxes in the row (one floor, one ceiling)
  FAIL section-gaps    section#seller / section#guarantee
       463px between these sections, +125% against the median 206px of gaps at a change of ground  [1024-17-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  FAIL section-gaps    section#how / section#rewards
       294px between these sections, +165% against the median 111px  [1024-23-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  FAIL empty-area      section#seller  "Sold and guaranteed by us"
       76% of the section is empty: 352px under its last (p.seller__line), 21% beside content that covers under half the container, in its 640px of rows (WARN over 35%, FAIL over 50%)  [1024-18-empty-area.jpg]
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  WARN flush           div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       its first line sits 16px under the top edge of section#guarantee, where the ground changes  [1024-19-flush.jpg]
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  WARN fold-cut        div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(2) > p.hero-card__fact:nth-of-type(5)  "Covered by the Triple Guarantee"
       a line of the hero text is sliced by the bottom of the first screen  [1024-02-fold-cut.jpg]
       fix: size the hero so the heading ends above the fold, or starts below it
  WARN fold-cut        div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(3) > p.hero-card__fact:nth-of-type(4)  "Delivered within 24 hours"
       a line of the hero text is sliced by the bottom of the first screen  [1024-03-fold-cut.jpg]
       fix: size the hero so the heading ends above the fold, or starts below it
  WARN heading-scale   div.rewards__rows > article.rewards__row:nth-of-type(1) > div.rewards__copy > h3  "Early access in wave 1"
       h3 headings in 2 sizes, 20px ("AI tools") to 24px (x1.20)  [1024-24-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN tilt            h2.seller__heading > span > span.seller__word:nth-of-type(3) > span.mo-i:nth-of-type(4)  "r"
       rotated -0.6° (caught mid-way through a scroll-linked animation) (and 3 more like it: "n", "t", "d")  [1024-13-tilt.jpg]
       fix: set it straight
  WARN tilt            h2.seller__heading > span > span.seller__word:nth-of-type(3) > span.mo-i:nth-of-type(5)  "a"
       rotated 0.7° (caught mid-way through a scroll-linked animation) (and 1 more like it: "e")  [1024-14-tilt.jpg]
       fix: set it straight
  WARN section-gaps    section#products / section#seller
       58px between these sections, -48% against the median 111px  [1024-15-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#guarantee / section#how
       153px between these sections, -26% against the median 206px of gaps at a change of ground  [1024-22-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#seller / section#guarantee
       uneven space at the edge of a band: 447px outside its edge, 16px inside it (the space on either side of a change of ground reads as one gap only when the two match)  [1024-20-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#faq / footer.site-footer
       uneven space at the edge of a band: 145px outside its edge, 61px inside it (the space on either side of a change of ground reads as one gap only when the two match)  [1024-28-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN nav-family      header.site-header
       the nav's links come in 2 sizes (14, 16px)  [1024-04-nav-family.jpg]
       fix: keep one nav on every screen: the same bar, fill, links and type
  WARN orphan          h3#microsoft-security-title  "Microsoft, security and VPN"
       its last line holds only "VPN" (and 7 more like it: "3 confirmed referrals qu", "5% 3", "10% 6", "15% 9", ...)  [1024-16-orphan.jpg]
       fix: rebalance the text (text-wrap: pretty, or a shorter line) so the last line holds more than one short word
  WARN copy-length     h2#products-title  "What you can buy at launch. Each sold un"
       a section heading of 13 words on 4 lines at 40.9px: a paragraph set in display type  [1024-07-copy-length.jpg]
       fix: cut the heading to one short line (2 to 12 words) and move the rest into the text under it
  WARN nav-current     header.site-header
       the nav stays on screen with 5 links to the page's sections, but never marks the one you are in (no link changes as the page scrolls)  [1024-08-nav-current.jpg]
       fix: mark the link of the section on screen (a colour, a weight or a line under it) as the visitor scrolls
  WARN empty-area      section#how  "Join in 3 steps. Free, with a one-click "
       41% of the section is empty: 16px of empty rows between its content, 208px under its last (label.checkbox), 12% beside content that covers under half the container, in its 768px of rows (WARN over 35%, FAIL over 50%)  [1024-25-empty-area.jpg]
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  WARN action-repeat   div.container > div.container__content.wrap > div.site-header__actions > a.button.button--primary  "join the waitlist"
       "join the waitlist" shows 2 times on the first screen at 1024px (nav, hero): the nav's button and the hero's; nothing else on the screen may repeat it  [1024-29-action-repeat.jpg]
       fix: show the action once a screen besides the nav's button: the hero's, the close's or the phone bar's, never all at once

820x1180  9 screens  12 FAIL  6 WARN
  FAIL hero-fill       section#products  "What you can buy at launch. Each sold un"
       the next section shows on the first screen: it starts at 991px on a 1180px screen (the hero ends at 929px)  [820-01-hero-fill.jpg]
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL row-gap         valstara-signup-form > div.signup-entry > form > button.button.button--primary  "Join the waitlist"
       fills 28% of its grid row and leaves 72% of it empty on the left  [820-02-row-gap.jpg]
       fix: fill the row at this width: span the columns, or stack the split
  FAIL scroll-linked   h2.seller__heading > span > span.seller__word:nth-of-type(1) > span.mo-i:nth-of-type(1)  "S"
       moves with the scroll and changes back when the scroll goes back (moves); 20 more parts of this section change with the scroll too (span.mo-i:nth-of-type(2), span.mo-i:nth-of-type(4), span.mo-i:nth-of-type(1), span.mo-i:nth-of-type(2), ...)  [820-06-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL scroll-linked   h2#guarantee-title  "The Triple Guarantee. Every order at lau"
       fades with the scroll and changes back when the scroll goes back (opacity); 14 more parts of this section change with the scroll too (span.guarantee-sweep__cover, span.guarantee-sweep__travel, span.guarantee-sweep__cover, span.guarantee-sweep__travel, ...)  [820-11-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL no-visual       section#rewards  "Rewards for joining."
       no picture, effect or mock in this section; a feature section needs a visual  [820-14-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta             div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(1)  "ChatGPT — Plus · 1 month United States l"
       1 priced card with no action in or under it  [820-03-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta             section#faq  "Questions"
       the last section before the footer ends with no button  [820-17-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       an h2 at 51.9px, as large as the h1 (51.9px) or larger  [820-07-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       h2 headings in 2 sizes, 37.4px ("What you can buy at laun") to 51.9px (x1.39)  [820-08-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL section-gaps    section#rewards / section#faq
       138px between these sections, +60% against the median 86px  [820-18-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  FAIL empty-area      section#how  "Join in 3 steps. Free, with a one-click "
       59% of the section is empty: 160px of empty rows between its content, 64px under its last (div.steps__mock), 41% beside content that covers under half the container, in its 1208px of rows (WARN over 35%, FAIL over 50%)  [820-13-empty-area.jpg]
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  FAIL menu-toggle     div.container > div.container__content.wrap > div.site-header__actions > button.site-menu-toggle.site-menu-toggle--mobile  "Menu"
       the menu button ("Menu") has no aria-expanded: a screen reader cannot tell the menu is open or shut  [820-04-menu-toggle.jpg]
       fix: use the starter's button: <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">; system.js flips it
  WARN flush           div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       its first line sits 16px under the top edge of section#guarantee, where the ground changes  [820-12-flush.jpg]
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  WARN heading-scale   div.rewards__rows > article.rewards__row:nth-of-type(1) > div.rewards__copy > h3  "Early access in wave 1"
       h3 headings in 2 sizes, 20px ("AI tools") to 24px (x1.20)  [820-15-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN tilt            h2.seller__heading > span > span.seller__word:nth-of-type(2) > span.mo-i:nth-of-type(2)  "n"
       rotated -0.9° (caught mid-way through a scroll-linked animation) (and 8 more like it: "a", "r", "n", "t", ...)  [820-09-tilt.jpg]
       fix: set it straight
  WARN tilt            h2.seller__heading > span > span.seller__word:nth-of-type(2) > span.mo-i:nth-of-type(3)  "d"
       rotated 1.6° (caught mid-way through a scroll-linked animation) (and 5 more like it: "u", "a", "e", "e", ...)  [820-10-tilt.jpg]
       fix: set it straight
  WARN nav-family      header.site-header
       the nav's links and actions use 2 type families (Arial, Instrument Sans)  [820-05-nav-family.jpg]
       fix: keep one nav on every screen: the same bar, fill, links and type
  WARN orphan          article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__ladder > li:nth-of-type(1)  "5% 3"
       its last line holds only "3" (and 5 more like it: "10% 6", "15% 9", "20% 12", "25% 15", ...)  [820-16-orphan.jpg]
       fix: rebalance the text (text-wrap: pretty, or a shorter line) so the last line holds more than one short word

768x1024  10 screens  38 FAIL  8 WARN
  FAIL hero-fill       section#products  "What you can buy at launch. Each sold un"
       the next section shows on the first screen: it starts at 987px on a 1024px screen (the hero ends at 925px)  [768-01-hero-fill.jpg]
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL row-gap         valstara-signup-form > div.signup-entry > form > button.button.button--primary  "Join the waitlist"
       fills 28% of its grid row and leaves 72% of it empty on the left  [768-02-row-gap.jpg]
       fix: fill the row at this width: span the columns, or stack the split
  FAIL fold-cut        h2#products-title  "What you can buy at launch. Each sold un"
       a 36px line is sliced by the bottom of the first screen (7px of it below the fold)  [768-03-fold-cut.jpg]
       fix: size the hero so the heading ends above the fold, or starts below it
  FAIL scroll-linked   h2.seller__heading > span > span.seller__word:nth-of-type(1) > span.mo-i:nth-of-type(1)  "S"
       moves with the scroll and changes back when the scroll goes back (moves); 20 more parts of this section change with the scroll too (span.mo-i:nth-of-type(2), span.mo-i:nth-of-type(4), span.mo-i:nth-of-type(1), span.mo-i:nth-of-type(2), ...)  [768-06-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL scroll-linked   h2#guarantee-title  "The Triple Guarantee. Every order at lau"
       fades with the scroll and changes back when the scroll goes back (opacity); 14 more parts of this section change with the scroll too (span.guarantee-sweep__travel, span.guarantee-sweep__cover, span.guarantee-sweep__cover, span.guarantee-sweep__travel, ...)  [768-07-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL no-visual       section#seller  "Sold and guaranteed by us"
       no picture, effect or mock in this section; a feature section needs a visual  [768-08-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL no-visual       section#rewards  "Rewards for joining."
       no picture, effect or mock in this section; a feature section needs a visual  [768-16-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta             div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card--list:nth-of-type(1)  "ChatGPT — Plus · 1 month United States l"
       1 priced card with no action in or under it  [768-04-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta             section#faq  "Questions"
       the last section before the footer ends with no button  [768-19-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       an h2 at 50.2px, as large as the h1 (50.2px) or larger  [768-09-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       h2 headings in 2 sizes, 36.5px ("What you can buy at laun") to 50.2px (x1.38)  [768-10-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL off-grid        nav > ul.footer-links > li:nth-of-type(3) > a  "Storage"
       left edge at 374.5px, 21.5px off a common edge of its section at 396px (7 elements, like a.site-footer__contact)  [768-20-off-grid.jpg]
       fix: move it onto the page margin, or the column edge its section uses
  FAIL section-gaps    section#rewards / section#faq
       138px between these sections, +60% against the median 86px  [768-18-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN flush           div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       its first line sits 16px under the top edge of section#guarantee, where the ground changes  [768-11-flush.jpg]
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  WARN heading-scale   div.rewards__rows > article.rewards__row:nth-of-type(1) > div.rewards__copy > h3  "Early access in wave 1"
       h3 headings in 2 sizes, 20px ("AI tools") to 24px (x1.20)  [768-15-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN off-grid        div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       left edge at 16px, 8px off the page margin at 24px (73 elements, like p.seller__line); 1 more in this section off the grid too (span.guarantee-sweep__cover at 16px) (caught mid-way through a scroll-linked animation)  [768-12-off-grid.jpg]
       fix: move it onto the page margin, or the column edge its section uses
  WARN section-gaps    section#seller / section#guarantee
       82px between these sections, -41% against the median 138px of gaps at a change of ground  [768-13-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#seller / section#guarantee
       uneven space at the edge of a band: 66px outside its edge, 16px inside it (the space on either side of a change of ground reads as one gap only when the two match)  [768-14-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN nav-family      header.site-header
       the nav's links and actions use 2 type families (Arial, Instrument Sans)  [768-05-nav-family.jpg]
       fix: keep one nav on every screen: the same bar, fill, links and type
  WARN orphan          article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__ladder > li:nth-of-type(1)  "5% 3"
       its last line holds only "3" (and 5 more like it: "10% 6", "15% 9", "20% 12", "25% 15", ...)  [768-17-orphan.jpg]
       fix: rebalance the text (text-wrap: pretty, or a shorter line) so the last line holds more than one short word
  FAIL hero-screen     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the hero ends at 7645px on a 1024px screen, 6621px below the fold: it ends at the fold, 1px either way (SR-1)  [768-rhythm-01-hero-screen.jpg]
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section is 903px tall (0.9 screens), 121px short of one screen (1024px): every section after the hero is one screen or two, 2px either way (SR-2)  [768-rhythm-05-section-height.jpg]
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section starts at 7709px, 483px above the screen grid (8 x 1024px): sections start on whole screens (SR-2)  [768-rhythm-06-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the section starts at 80px, 80px below the screen grid (0 x 1024px): sections start on whole screens (SR-2)  [768-rhythm-07-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section's content does not fit it: its lowest content ends 854px below its top, past 831px (the section less 72px of bottom padding) (SR-2)  [768-rhythm-08-section-height.jpg]
       fix: fit the content above the section's bottom padding (--padb), or make it two screens (.g2) in two groups
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the screen at scroll 7168px (stride 7) shows 397px of section 1 and the content of 2 sections, over 24px each beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)  [768-rhythm-09-one-section.jpg]
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)  [768-rhythm-10-one-section.jpg]
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-section     div.container > div.container__content.wrap > section.site-footer__close > a.button.button--primary  "Join the waitlist"
       a band: a box 94% of the section wide on a ground of its own that holds only text: the section's own ground is the band (SR-4)  [768-rhythm-11-one-section.jpg]
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-heading     h2#products-title  "What you can buy at launch. Each sold un"
       the hero holds an h2 (5): its heading is the h1, and an h2 opens the next section (SR-5)  [768-rhythm-12-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL one-heading     h2#footer-products  "Products"
       the section holds 3 h2 headings: one per section, first in its .wrap (SR-5)  [768-rhythm-13-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges header.site-header  "ValstaraProductsAI toolsAssistants, codi"
       the nav's content runs 24px from the left and 24px from the right: the margin is 64-120px at 768px (one container, equal margins, 2px either way) (SR-6)  [768-rhythm-14-container-edges.jpg]
       fix: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone
  FAIL container-edges main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the content of section 1 runs 24px from the left and 24px from the right: the margin is 64-120px at 768px (one container, equal margins, 2px either way) (and 1 more like it: "Join the Valstara waitli") (SR-6)  [768-rhythm-15-container-edges.jpg]
       fix: use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone
  FAIL container-edges a.skip-link  "Skip to content"
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges header.site-header  "ValstaraProductsAI toolsAssistants, codi"
       a <header> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 6 more like it: "Join the Valstara waitli", "Public launch 1 October ", "What you can buy at laun") (SR-6)  [768-rhythm-16-container-edges.jpg]
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges section#guarantee  "The Triple Guarantee. Every order at lau"
       a box runs 0-768px, outside the container lines of section 1 at 24-744px: full width is for background layers and grounds only (SR-6)  [768-rhythm-17-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  WARN container-edges h2.seller__heading > span > span.seller__word:nth-of-type(4) > span.mo-i:nth-of-type(1)  "b"
       "b" runs 13-48px, outside the container lines of section 1 at 24-744px: full width is for background layers and grounds only (it was moving as it was read: told as a WARN, look at it at rest) (and 7 more like it: div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover, ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(1) > div.guarantee__stack-sweep > span.guarantee-sweep__cover, ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(2) > div.guarantee__stack-sweep > span.guarantee-sweep__cover) (SR-6)  [768-rhythm-22-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  FAIL container-edges h2#footer-company  "Company"
       the h2 starts 372px right of the container's left: every h1 and h2 starts on it, 2px either way (and 6 more like it: x 136, x 104, x 92) (SR-6)  [768-rhythm-18-container-edges.jpg]
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges input#signup-email
       a box over half the container wide runs 104-500px, not on the container's lines at 24-744px (and 1 more like it: "The Triple Guarantee. Ev") (SR-6)  [768-rhythm-19-container-edges.jpg]
       fix: run the picture or box from the container's left line to its right line, or put it in a row or a split
  FAIL row-lines       div.rewards__rows > article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__ladder  "5%310%615%920%1225%1530%18"
       a row of 6 items: its first item starts at 41px, the container's left line at 24px; its last item ends at 727px, the container's right line at 744px (2px either way) (SR-7)  [768-rhythm-20-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL row-lines       div.rewards__rows > article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__coupon-unlocks  "Coupon 2 21 referralsCoupon 3 39 referra"
       a row of 2 items: its first item starts at 41px, the container's left line at 24px; its last item ends at 727px, the container's right line at 744px (2px either way) (SR-7)  [768-rhythm-21-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open, the section's content does not fit it: its lowest content ends 854px below its top, past 831px (the section less 72px of bottom padding) (SR-2)  [768-rhythm-23-section-height.jpg]
       fix: show answers and panels open and size the section for its open content, or make it two screens (.g2)
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open, the section starts at 8585px, 393px below the screen grid (8 x 1024px): sections start on whole screens (SR-2)  [768-rhythm-24-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open, the section starts at 80px, 80px below the screen grid (0 x 1024px): sections start on whole screens (SR-2)  [768-rhythm-25-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open the section is 8441px tall, not 7565px: nothing in a section may change its height after load (SR-2)  [768-rhythm-26-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open the section is 903px tall, not 903px, and starts at 8585px, not 7709px: nothing in a section may change its height after load (SR-2)  [768-rhythm-27-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  div.signup-entry > form > details.signup-referral > summary  "Have a referral code?"
       opening "Have a referral code?" changes main#main > div.landing from 7565 to 7649px: nothing in a section may change its height after load (and 1 more like it: main#main > div.landing) (SR-2)  [768-rhythm-28-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load

390x844  14 screens  29 FAIL  12 WARN
  FAIL cut-text        div.container__content.landing-hero__container > div.landing-hero__copy > valstara-signup-form > section.signup-dock  "Email address Join the waitlist Open to "
       3 lines of its text sit where the box has no visible edge (its fill matches what is behind it there)  [390-03-cut-text.jpg]
       fix: give the text room: no overflow clipping a line, no line past its box
  FAIL scroll-linked   h2#guarantee-title  "The Triple Guarantee. Every order at lau"
       fades with the scroll and changes back when the scroll goes back (opacity); 14 more parts of this section change with the scroll too (span.guarantee-sweep__travel, span.guarantee-sweep__cover, div.guarantee__block, span.guarantee-sweep__cover, ...)  [390-04-scroll-linked.jpg]
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL no-visual       section#seller  "Sold and guaranteed by us"
       no picture, effect or mock in this section; a feature section needs a visual  [390-05-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL no-visual       section#rewards  "Rewards for joining."
       no picture, effect or mock in this section; a feature section needs a visual  [390-13-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta             section#faq  "Questions"
       the last section before the footer ends with no button  [390-16-cta.jpg]
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       an h2 at 38px, as large as the h1 (38px) or larger  [390-06-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN flush           div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       its first line sits 16px under the top edge of section#guarantee, where the ground changes  [390-07-flush.jpg]
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  WARN no-visual       section#join  "Subscriptions and AI tools for less"
       pictures, effects and mocks cover 24% of this section; a feature section needs a visual (about 25% or more)  [390-01-no-visual.jpg]
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  WARN heading-scale   section#seller > div.container > div.container__content.wrap > h2.seller__heading  "Sold and guaranteed by us"
       h2 headings in 2 sizes, 30px ("What you can buy at laun") to 38px (x1.27)  [390-08-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN heading-scale   div.rewards__rows > article.rewards__row:nth-of-type(1) > div.rewards__copy > h3  "Early access in wave 1"
       h3 headings in 2 sizes, 20px ("AI tools") to 24px (x1.20)  [390-12-heading-scale.jpg]
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  WARN off-grid        div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       left edge at 16px, 8px off the page margin at 24px (76 elements, like p.seller__line) (caught mid-way through a scroll-linked animation)  [390-09-off-grid.jpg]
       fix: move it onto the page margin, or the column edge its section uses
  WARN section-gaps    section#seller / section#guarantee
       82px between these sections, -46% against the median 151px of gaps at a change of ground  [390-10-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#rewards / section#faq
       139px between these sections, +60% against the median 87px  [390-15-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN section-gaps    section#seller / section#guarantee
       uneven space at the edge of a band: 66px outside its edge, 16px inside it (the space on either side of a change of ground reads as one gap only when the two match)  [390-11-section-gaps.jpg]
       fix: use one gap between sections (all within 25% of each other)
  WARN nav-family      header.site-header
       the nav's links and actions use 2 type families (Arial, Instrument Sans)  [390-02-nav-family.jpg]
       fix: keep one nav on every screen: the same bar, fill, links and type
  WARN orphan          article.rewards__row:nth-of-type(2) > div.rewards__picture.rewards__coupon > ul.rewards__ladder > li:nth-of-type(1)  "5% 3"
       its last line holds only "3" (and 6 more like it: "10% 6", "15% 9", "20% 12", "25% 15", ...)  [390-14-orphan.jpg]
       fix: rebalance the text (text-wrap: pretty, or a shorter line) so the last line holds more than one short word
  WARN section-tile    section#seller  "Sold and guaranteed by us"
       the section is 348px tall (0.41 screens at 390x844), shorter than the screen: its tile (the screen from its top) shows 276px of it and only 496px of the next section's ground ("The Triple Guarantee. Every or"), none of its content  [390-17-section-tile.jpg]
       fix: set every section after the hero to one screen or two (height: calc(var(--h,1) * 100vh)) and fit its content above --padb
  FAIL hero-screen     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the hero ends at 8553px on a 844px screen, 7709px below the fold: it ends at the fold, 1px either way (SR-1)  [390-rhythm-01-hero-screen.jpg]
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section is 973px tall (1.2 screens), 129px over one screen (844px): every section after the hero is one screen or two, 2px either way (SR-2)  [390-rhythm-05-section-height.jpg]
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       the section starts at 8617px, 177px below the screen grid (10 x 844px): sections start on whole screens (SR-2)  [390-rhythm-06-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the section starts at 72px, 72px below the screen grid (0 x 844px): sections start on whole screens (SR-2)  [390-rhythm-07-section-height.jpg]
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       the screen at scroll 8440px (stride 10) shows 41px of section 1 beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)  [390-rhythm-08-one-section.jpg]
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-section     main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)  [390-rhythm-09-one-section.jpg]
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-heading     h2#products-title  "What you can buy at launch. Each sold un"
       the hero holds an h2 (5): its heading is the h1, and an h2 opens the next section (SR-5)  [390-rhythm-10-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL one-heading     h2#footer-products  "Products"
       the section holds 3 h2 headings: one per section, first in its .wrap (SR-5)  [390-rhythm-11-one-heading.jpg]
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges a.skip-link  "Skip to content"
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges header.site-header  "ValstaraProductsAI toolsAssistants, codi"
       a <header> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 6 more like it: "Join the Valstara waitli", "Public launch 1 October ", "What you can buy at laun") (SR-6)  [390-rhythm-12-container-edges.jpg]
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges section#guarantee  "The Triple Guarantee. Every order at lau"
       a box runs 0-390px, outside the container lines of section 1 at 24-366px: full width is for background layers and grounds only (SR-6)  [390-rhythm-13-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  WARN container-edges div.container > div.container__content.wrap > div.guarantee__heading.guarantee__track > span.guarantee-sweep__cover
       a box runs 16-374px, outside the container lines of section 1 at 24-366px: full width is for background layers and grounds only (it was moving as it was read: told as a WARN, look at it at rest) (and 4 more like it: ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(1) > div.guarantee__stack-sweep > span.guarantee-sweep__cover, ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(2) > div.guarantee__stack-sweep > span.guarantee-sweep__cover, ol.landing-guarantee > li.guarantee__card-track.guarantee__track:nth-of-type(3) > div.guarantee__stack-sweep > span.guarantee-sweep__cover) (SR-6)  [390-rhythm-21-container-edges.jpg]
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  FAIL container-edges h2#footer-company  "Company"
       the h2 starts 183px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)  [390-rhythm-14-container-edges.jpg]
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges div.faq__support > div.faq__panel > div.faq__reply > p.faq__reply-title  "Valstara support"
       3 text blocks start on a left line at x 72, 48px from the container's left: text starts on the container's left, or on one split line (x 177, 207, 238) (also "We aim to reply within 24–48 hou", "[email redacted]") (and 5 more like it: x 65, x 61, x 57) (SR-6)  [390-rhythm-15-container-edges.jpg]
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges div.container > div.container__content.landing-hero__container > div.landing-hero__copy > a.landing-eyebrow  "Public launch 1 October 2027Wave 1 gets "
       a box over half the container wide runs 85-305px, not on the container's lines at 24-366px (SR-6)  [390-rhythm-16-container-edges.jpg]
       fix: run the picture or box from the container's left line to its right line, or put it in a row or a split
  FAIL container-edges section#guarantee  "The Triple Guarantee. Every order at lau"
       a box over half the container wide runs 0-390px, not on the container's lines at 24-366px (SR-6)  [390-rhythm-17-container-edges.jpg]
       fix: run the picture or box from the container's left line to its right line, or put it in a row or a split
  FAIL row-lines       article#ai > ul.products__panel
       a row of 3 items: its first item starts at 82px, the container's left line at 24px; its last item ends at 308px, the container's right line at 366px (2px either way) (SR-7)  [390-rhythm-18-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL row-lines       article#creative > ul.products__panel
       a row of 4 items: its first item starts at 60px, the container's left line at 24px; its last item ends at 330px, the container's right line at 366px (2px either way) (SR-7)  [390-rhythm-19-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL row-lines       li.steps__card:nth-of-type(1) > div.steps__panel > div.steps__mock > div.steps__field-row  "Email addressJoin"
       a row of 2 items: its first item starts at 56px, the container's left line at 24px; its last item ends at 334px, the container's right line at 366px (2px either way) (and 4 more like it: article#microsoft-security > ul.products__panel, article#streaming > ul.products__panel, "5%310%615%920%1225%1530%") (SR-7)  [390-rhythm-20-row-lines.jpg]
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open, the section starts at 9925px, 203px above the screen grid (12 x 844px): sections start on whole screens (SR-2)  [390-rhythm-22-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open, the section starts at 72px, 72px below the screen grid (0 x 844px): sections start on whole screens (SR-2)  [390-rhythm-23-section-height.jpg]
       fix: size each section for its content with every answer and tab open, so the tops below stay on whole screens
  FAIL section-height  main#main > div.landing  "Public launch 1 October 2027Wave 1 gets "
       with every answer and tab open the section is 9789px tall, not 8481px: nothing in a section may change its height after load (SR-2)  [390-rhythm-24-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  footer.site-footer  "Join the Valstara waitlistFree, with ear"
       with every answer and tab open the section is 973px tall, not 973px, and starts at 9925px, not 8617px: nothing in a section may change its height after load (SR-2)  [390-rhythm-25-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load
  FAIL section-height  div.signup-entry > form > details.signup-referral > summary  "Have a referral code?"
       opening "Have a referral code?" changes main#main > div.landing from 8481 to 8565px: nothing in a section may change its height after load (and 1 more like it: main#main > div.landing) (SR-2)  [390-rhythm-26-section-height.jpg]
       fix: show every answer and panel open from the start (no accordion, no tabs that resize), so nothing changes a section's height after load

first screen at 1280, 1152, 896  0 FAIL  0 WARN

the page at 320x640, walked for what runs past the screen's edge  0 FAIL

checks
  WARN assets                 PASS shader-lint            PASS gl-fallback
  PASS empty-visual           FAIL hero-fill              WARN flush
  PASS placeholder            PASS sample-label           PASS caption
  PASS credit-wall            PASS nav                    PASS nav-covers
  PASS spill                  PASS off-viewport           PASS fold-card
  PASS hover-spill            PASS overlap-text           PASS collide
  PASS tap-size               FAIL row-gap                FAIL cut-text
  FAIL fold-cut               PASS marquee                FAIL scroll-linked
  PASS scroll-reveal          PASS pinned                 FAIL loop-pause
  PASS reduced-motion         PASS hidden-content         PASS webgl
  FAIL no-visual              PASS text-only              PASS card-visual
  WARN hidden-visual          PASS card-family            PASS card-layout
  PASS nesting                PASS effect-repeat          PASS ui-fit
  PASS ui-centre              PASS dark-ground            PASS button-styles
  PASS button-shape           PASS same-action            PASS button-picture
  FAIL cta                    PASS pricing-tiers          WARN copy-headline
  PASS copy-fact              WARN copy-headings          PASS copy-buttons
  WARN copy-actions           FAIL heading-scale          PASS stagger
  FAIL top-stagger            FAIL off-grid               PASS col-edge
  PASS right-edge             PASS centre-axis            WARN tilt
  PASS contrast               PASS text-contrast          PASS body-size
  PASS busy-ground            FAIL section-gaps           PASS proximity
  PASS hole                   PASS links                  PASS forms
  PASS photo-upscale          PASS photo-set              PASS photo-credit
  WARN nav-family             WARN nav-labels             PASS link-styles
  PASS heading-align          PASS label-centre           PASS fake-button
  PASS stranded-action        WARN orphan                 PASS unit-break
  PASS tab-wrap               PASS effects-fit            PASS fade-cut
  PASS photo-weight           WARN copy-length            WARN nav-current
  WARN progress-bar           PASS photo-repeat           PASS button-contrast
  PASS photo-print            PASS grounds                PASS split-align
  PASS fact-agree             PASS fold-action            PASS action-count
  PASS one-screen             PASS hover                  PASS hover-move
  PASS product-shown          PASS same-object            PASS font-load
  PASS visual-caption         PASS visual-empty           FAIL effect-kind
  PASS hero-enter             PASS moment-none            PASS street-number
  PASS postcode               PASS coordinates            PASS company-number
  PASS phone-number           FAIL hero-screen            FAIL section-height
  PASS section-air            FAIL one-section            FAIL one-heading
  FAIL container-edges        FAIL row-lines              FAIL split-pair
  PASS motion-layer           PASS count-text             PASS loop-cycle
  FAIL section-tile           FAIL empty-area             PASS a11y-name
  PASS img-alt                PASS field-label            PASS heading-order
  PASS tabindex               PASS focus-ring             FAIL focus-visible
  PASS focus-hidden           PASS skip-link              FAIL menu-toggle
  PASS lang                   PASS page-meta              WARN share-meta
  WARN action-repeat          PASS map-link               PASS open-now
  PASS assumed                PASS run-on                 PASS form-fields
  PASS form-send

total  139 FAIL  64 WARN  (crops and report.json in [local-output-dir])
```

### Layout

```text
1440x900  lines x 0 and 1440, nav 0px, one screen 900px
  edge-left        div.landing h2 "What you can buy at launch. Each": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing h3 "AI tools": starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing p "Assistants, coding tools and wor": starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing h3 "Streaming and subscriptions": starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing p "Music, video and other subscript": starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing h3 "Design and productivity": starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing p "Tools for design, editing and co": starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 732; the lines are 0 and the column starts
  edge-left        div.landing h3 "Microsoft, security and VPN": starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing p "Microsoft software, antivirus an": starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 1058; the lines are 0 and the column starts
  edge-left        div.landing h2.seller__heading "Sold and guaranteed by us": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p.seller__line "On a marketplace, the site steps": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing h3 "Early access in wave 1": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "The first 1,000 verified members": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Early access opens after the giv": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing h3 "Coupons up to 30%": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Each coupon rises 5% every 3 mor": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons apply once a referred fr": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing h3 "5 bundles worth about €300 each": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "1 entry when you verify, 1 more ": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Members who joined under the 13+": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Friends who joined under the 13+": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "No purchase necessary · 18 and o": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p "Only confirmed, verified referra": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing h2 "Questions": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing p.faq__line "Something else on your mind? We ": starts at x 80; the lines are 0 and the column starts
  edge-left        div.landing ul.faq__links "Is Valstara legit? See the evide": starts at x 80; the lines are 0 and the column starts

1024x768  lines x 0 and 1024, nav 0px, one screen 768px
  edge-left        div.landing h2 "What you can buy at launch. Each": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "AI tools": starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing p "Assistants, coding tools and wor": starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing h3 "Streaming and subscriptions": starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing p "Music, video and other subscript": starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing h3 "Design and productivity": starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing p "Tools for design, editing and co": starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 524; the lines are 0 and the column starts
  edge-left        div.landing h3 "Microsoft, security and VPN": starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing p "Microsoft software, antivirus an": starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing ul.products__panel: starts at x 774; the lines are 0 and the column starts
  edge-left        div.landing h2.seller__heading "Sold and guaranteed by us": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p.seller__line "On a marketplace, the site steps": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Early access in wave 1": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "The first 1,000 verified members": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Early access opens after the giv": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Coupons up to 30%": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Each coupon rises 5% every 3 mor": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons apply once a referred fr": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "5 bundles worth about €300 each": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "1 entry when you verify, 1 more ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Members who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Friends who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "No purchase necessary · 18 and o": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Only confirmed, verified referra": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h2 "Questions": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p.faq__line "Something else on your mind? We ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing ul.faq__links "Is Valstara legit? See the evide": starts at x 24; the lines are 0 and the column starts

820x1180  lines x 0 and 820, nav 0px, one screen 1180px
  edge-left        div.landing h2.seller__heading "Sold and guaranteed by us": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p.seller__line "On a marketplace, the site steps": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Early access in wave 1": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "The first 1,000 verified members": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Early access opens after the giv": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Coupons up to 30%": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Each coupon rises 5% every 3 mor": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons apply once a referred fr": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "5 bundles worth about €300 each": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "1 entry when you verify, 1 more ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Members who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Friends who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "No purchase necessary · 18 and o": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Only confirmed, verified referra": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h2 "Questions": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p.faq__line "Something else on your mind? We ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing ul.faq__links "Is Valstara legit? See the evide": starts at x 24; the lines are 0 and the column starts

768x1024  lines x 0 and 768, nav 0px, one screen 1024px
  edge-left        div.landing h2.seller__heading "Sold and guaranteed by us": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Early access in wave 1": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "The first 1,000 verified members": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Early access opens after the giv": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Coupons up to 30%": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Each coupon rises 5% every 3 mor": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons apply once a referred fr": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "5 bundles worth about €300 each": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "1 entry when you verify, 1 more ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Members who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Friends who joined under the 13+": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "No purchase necessary · 18 and o": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Only confirmed, verified referra": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h2 "Questions": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p.faq__line "Something else on your mind? We ": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing ul.faq__links "Is Valstara legit? See the evide": starts at x 24; the lines are 0 and the column starts

390x844  lines x 0 and 390, nav 0px, one screen 844px
  edge-left        div.landing h2.seller__heading "Sold and guaranteed by us": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Early access in wave 1": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h3 "Coupons up to 30%": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "No purchase necessary · 18 and o": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing p "Only confirmed, verified referra": starts at x 24; the lines are 0 and the column starts
  edge-left        div.landing h2 "Questions": starts at x 24; the lines are 0 and the column starts
```

### Finish gate setup

```text
gate: build started for http://localhost/ (software), 3 rounds; finish with: node "[local-skill-dir]/scripts/gate.mjs"
```

### Finish gate

```text
gate: checking http://localhost/ (software); this takes a few minutes on a CPU Chrome
gate: 69 FAIL open
  FAIL scroll-linked    h2#guarantee-title "The Triple Guarantee. Every order at lau"  [1440, 390]
       moves with the scroll on a CSS scroll timeline (animation-timeline: view()); 10 more parts of this section change with the scroll too (span.guarantee-sweep__cover, span.guarantee-sweep__travel, span.guarantee-sweep__cove
       fix: remove the scroll-driven motion; motion lives inside a visual as a small loop
  FAIL no-visual        section#seller "Sold and guaranteed by us"  [1440, 390]
       no picture, effect or mock in this section; a feature section needs a visual
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL no-visual        section#rewards "Rewards for joining."  [1440, 390]
       no picture, effect or mock in this section; a feature section needs a visual
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL cta              div.landing-hero__frame > div.hero-offers > ul.hero-offers__cards > li.hero-card.hero-card  [1440]
       3 priced cards with no action in or under them: "ChatGPT — Plus · 1 m", "Netflix — Premium (4", "Spotify Premium — In"
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta              section#faq "Questions"  [1440, 390]
       the last section before the footer ends with no button
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL copy-headline    h1#landing-title "Subscriptions and AI tools for less"  [1440]
       "Subscriptions and AI tools for less" does not name what is sold (digital goods, digital, goods, from flags)
       fix: put the category noun in the h1 (and who it is for, or where), in 2 to 8 words
  FAIL copy-headings    h2#products-title "What you can buy at launch. Each sold un"  [1440]
       "What you can buy at launch. Each sold under its provider's o" names no product, part, place or section (5 headings like it; at most one brand line per page) (and 4 more like it: "AI tools", "Confirm the email link", "Sh
       fix: name the thing in every heading: the product, a part, the place or a section noun
  FAIL heading-scale    section#seller > div.container > div.container__content.wrap > h2.seller__heading "Sold an  [1440, 390]
       an h2 at 72px, as large as the h1 (72px) or larger
       fix: size headings by level: the h1 largest, one size per level, each level below the one above
  FAIL top-stagger      div.container__content.landing-hero__container > div.landing-hero__frame > div.hero-offers  [1440]
       3 boxes side by side start at different heights (+16, +0, +16px)
       fix: align the tops of the boxes in the row (one floor, one ceiling)
  FAIL section-gaps     section#seller / section#guarantee  [1440]
       553px between these sections, +64% against the median 337px of gaps at a change of ground
       fix: use one gap between sections (all within 25% of each other)
  FAIL section-gaps     section#how / section#rewards  [1440]
       432px between these sections, +293% against the median 110px
       fix: use one gap between sections (all within 25% of each other)
  FAIL effect-kind      section#seller  [1440]
       2 [data-moment] marks that never run: letters-assemble on section#seller (assets/moments/letters-assemble/moment.js was never loaded); line-carries-colour on section#guarantee (assets/moments/line-carries-colour/moment.j
       fix: load assets/moments/moments.js (system.js does it for a page with [data-moment]) and keep the dealt id, or take the data-moment mark off the section
  FAIL section-tile     section#rewards "Rewards for joining."  [1440]
       the section is 935px tall (1.04 screens at 1440x900), not one screen or two: the screen one screen on from its top (scroll 5584px) shows none of it and 785px of the next section, its heading "Questions" on screen
       fix: set every section after the hero to one screen or two (height: calc(var(--h,1) * 100vh)) and fit its content above --padb
  FAIL empty-area       section#seller "Sold and guaranteed by us"  [1440]
       59% of the section is empty: 464px under its last (p.seller__line), in its 772px of rows (WARN over 35%, FAIL over 50%)
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  FAIL empty-area       section#how "Join in 3 steps. Free, with a one-click "  [1440]
       52% of the section is empty: 368px under its last (label.checkbox), 11% beside content that covers under half the container, in its 900px of rows (WARN over 35%, FAIL over 50%)
       fix: fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)
  FAIL focus-visible    input#signup-marketing  [1440]
       Tab stop 18, input "": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible    div.container__content.wrap > div.guarantee__action.guarantee__track:nth-of-type(3) > div.  [1440]
       Tab stop 20, a "Read the guarantee": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible    input#pause-steps  [1440]
       Tab stop 21, input "": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL focus-visible    div.rewards__rows:nth-of-type(1) > article.rewards__row:nth-of-type(3) > div.rewards__copy  [1440]
       Tab stop 22, a "Read the giveaway rules": the focus lands on something you cannot see
       fix: keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus
  FAIL hero-screen      main#main > div.landing "Public launch 1 October 2027Wave 1 gets "  [1440]
       the hero ends at 6599px on a 900px screen, 5699px below the fold: it ends at the fold, 1px either way (SR-1)
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height   footer.site-footer "Join the Valstara waitlistFree, with ear"  [1440]
       the section is 765px tall (0.9 screens), 135px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height   main#main > div.landing "Public launch 1 October 2027Wave 1 gets "  [1440]
       the section starts at 80px, 80px below the screen grid (0 x 900px): sections start on whole screens (SR-2)
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL one-section      main#main > div.landing "Public launch 1 October 2027Wave 1 gets "  [1440]
       the screen at scroll 6300px (stride 7) shows 219px of section 1 beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-section      div.container > div.container__content.wrap > section.site-footer__close > a.button.button  [1440]
       a band: a box 89% of the section wide on a ground of its own that holds only text: the section's own ground is the band (SR-4)
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-heading      h2#products-title "What you can buy at launch. Each sold un"  [1440]
       the hero holds an h2 (5): its heading is the h1, and an h2 opens the next section (SR-5)
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL one-heading      h2#footer-products "Products"  [1440]
       the section holds 3 h2 headings: one per section, first in its .wrap (SR-5)
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges  a.skip-link "Skip to content"  [1440]
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  header.site-header "ValstaraProductsAI toolsAssistants, codi"  [1440]
       a <header> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  footer.site-footer "Join the Valstara waitlistFree, with ear"  [1440]
       a <footer> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 5 more like it: "Public launch 1 October ", "What you can buy at laun", "What you can buy at laun") (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  section#guarantee "The Triple Guarantee. Every order at lau"  [1440]
       a box runs 0-1440px, outside the container lines of section 1 at 80-1360px: full width is for background layers and grounds only (SR-6)
       fix: keep it inside the container lines (.wrap): full width is for background layers and grounds only
  FAIL container-edges  div > div.steps__pause > label.checkbox > span.checkbox__text "Pause animation"  [1440]
       1 text block starts on a left line at x 1253, 1173px from the container's left: text starts on the container's left, or on one split line (x 623, 732, 841) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  div.container__content.wrap > div > div.steps__pause > label.checkbox "Pause animation"  [1440]
       1 text block starts on a left line at x 1221, 1141px from the container's left: text starts on the container's left, or on one split line (x 623, 732, 841) (and 4 more like it: "Company", "Products", x 472) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL row-lines        div.container__content.landing-hero__container > div.landing-hero__frame > div.hero-offers  [1440]
       a row of 2 items: its first item starts at 240px, the container's left line at 80px; its last item ends at 1200px, the container's right line at 1360px (2px either way) (SR-7)
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL split-pair       section#faq > div.container > div.container__content.wrap > div.faq__split "QuestionsSomet  [1440]
       the two columns of the split start 20px apart at the top: a split's columns are top-aligned, 8px either way (SR-8)
       fix: top-align both columns of the split (align-items: start)
  FAIL split-pair       footer.site-footer > div.container > div.container__content.wrap > div.site-footer__grid "  [1440]
       the split's left column starts with a picture or a box, not text: text left, the visual right, on every split (SR-8)
       fix: put the text in the left column and the visual in the right, on every split
  FAIL cut-text         div.container__content.landing-hero__container > div.landing-hero__copy > valstara-signup-  [390]
       3 lines of its text sit where the box has no visible edge (its fill matches what is behind it there)
       fix: give the text room: no overflow clipping a line, no line past its box
  FAIL menu-toggle      div.container > div.container__content.wrap > div.site-header__actions > button.site-menu-  [390]
       the menu button ("Menu") has no aria-expanded: a screen reader cannot tell the menu is open or shut
       fix: use the starter's button: <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">; system.js flips it
  FAIL hero-fill        section#products "What you can buy at launch. Each sold un"  [768]
       the next section shows on the first screen: it starts at 987px on a 1024px screen (the hero ends at 925px)
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL edge-left        div.landing h2 "What you can buy at launch. Each"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "AI tools"  [1440]
       starts at x 732; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Assistants, coding tools and wor"  [1440]
       starts at x 732; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing ul.products__panel  [1440]
       starts at x 732; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "Streaming and subscriptions"  [1440]
       starts at x 1058; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Music, video and other subscript"  [1440]
       starts at x 1058; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "Design and productivity"  [1440]
       starts at x 732; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Tools for design, editing and co"  [1440]
       starts at x 732; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "Microsoft, security and VPN"  [1440]
       starts at x 1058; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Microsoft software, antivirus an"  [1440]
       starts at x 1058; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h2.seller__heading "Sold and guaranteed by us"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p.seller__line "On a marketplace, the site steps"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "Early access in wave 1"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "The first 1,000 verified members"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Early access opens after the giv"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "Coupons up to 30%"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Each coupon rises 5% every 3 mor"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Coupons 2 and 3 unlock at 21 and"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Coupons apply once a referred fr"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h3 "5 bundles worth about €300 each"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "1 entry when you verify, 1 more "  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Members who joined under the 13+"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Friends who joined under the 13+"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "No purchase necessary · 18 and o"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p "Only confirmed, verified referra"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing h2 "Questions"  [1440, 390]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing p.faq__line "Something else on your mind? We "  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.landing ul.faq__links "Is Valstara legit? See the evide"  [1440]
       starts at x 80; the lines are 0 and the column starts
       fix: start it on the .wrap left line
  FAIL copy-slop-word   copy "unlock" in "Coupons 2 and 3 unlock at 21 and 39."
       old slop words (unlock)
       fix: replace each word with the fact it stands in for: the step count, the figure, the material, the place (a word in the client's own name is not counted when the logo, the title before its ":" or og:site_name writes the nam
  FAIL copy-slop-word   copy "unlock" in "3 confirmed referrals unlock Coupon 1 at 5%."
       old slop words (unlock)
       fix: replace each word with the fact it stands in for: the step count, the figure, the material, the place (a word in the client's own name is not counted when the logo, the title before its ":" or og:site_name writes the nam
  FAIL copy-two-fragment copy x5: "What you can buy at l...", "The Triple Guarantee....", "II. Protect...
       two-fragment headings "X. Y.": 5, budget 1 (a tic, not a device)
       fix: spend it once where it lands hardest; give the other headings a plain label, a claim or the thing they name (references/copy-tells.md)
  26 WARN (not blocking), first: assets (the page); flush div.container > div.container__content.w; scroll-linked h2.seller__heading > span > span.seller_; copy-actions (the page); heading-scale div.rewards__rows > article.rewards__row
A FAIL you judge false: add {"check": "<id>", "target": "<its where, enough to name that one finding>", "reason": "<why, 12+ characters>"} to .taste-skill/waivers.json (one finding each, 5 at most, never for kit-edited or checker-gaming); it goes in your report. Never edit the kit's files or hide the page from the checker.
GATE: FAIL 69 (round 1 of 3)
```
