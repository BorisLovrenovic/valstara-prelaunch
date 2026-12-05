# Feature: Trust pages

## Summary
`/legit`, `/guarantee` and `/about` — the content that answers "is this a scam", built here at their **permanent URLs** so they never move, and written as **content files** so porting them into the storefront at launch is a copy operation rather than a rewrite (ADR-017).

These pages have the longest lead time, the highest conversion value, and are the only content on this site that survives into the store. They are on the **never cut** list.

## Feature flag
The pages and `/legit` Reviews profile link have no flag. They remain available as trust content. The founder removed the pre-launch TrustBox and retired its flag on 2026-10-10.

## User flows
1. **From the landing page** — a prominent, non-defensive link. The question is being asked whether or not the page exists.
2. **From search** — these pages are the site's real SEO surface; the landing page converts, these pages rank.
3. **From email** — linked in the welcome mail, where the recipient is deciding whether to stay.

## Content sourcing — a named dependency
**The prose is a founder input, not an engineering decision.** The guarantee's terms and the company details come from the brand and store documentation, and this repository must not invent them. The build delivers: the content pipeline, the routes, the schema markup, the styling and the porting contract. **A page shell with placeholder prose is a blocker, not a deliverable** — see the founder prerequisites in the development plan.

E11.10-02 removed the goods-sourcing explanation from `/about`. The landing FAQ's price answer carries the explanation in the founder's approved wording of 2026-12-04. [Brand identity guidelines §1.7](../brand/identity-guidelines.md#17-business-model)

The founder-approved page copy and claim-by-claim source notes are in `docs/prerequisites/p3b-trust-pages-copy.md`. E9-02 transcribes the page sections into `src/content/legit.md`, `guarantee.md` and `about.md`; E9-08 keeps the plain Reviews profile link. The source notes remain in the prerequisite so visitors see only page copy. The pre-launch sentence on `/guarantee` is retained without its editorial label and is removed at the storefront port. The 2026-10-01 founder revision makes these pages independent of the later privacy notice and Trustpilot link tickets.

| Content file | Permanent storefront target |
|---|---|
| `src/content/legit.md` | `/legit` |
| `src/content/guarantee.md` | `/guarantee` |
| `src/content/about.md` | `/about` |

**Presentation (E11.5-09).** The three pages use the shared document layout (`docs/brand/page-design.md#trust-legal-and-rules-pages-e115-09-final-design-e115-11s`): a "Trust" eyebrow, the content's own H1 as the band title, and the frontmatter `description` as the summary. A Triple Guarantee card with a Join button sits beside the prose as a sticky card from 64rem, and renders as a block after the prose below 64rem. Below 48rem a fixed "Join the waitlist" link bar goes to `/#join`; it is a link, not a form, and needs no script. The content files are unchanged.

**Final design (E11.5-11s).** The pages follow the final-design canvas (`TrustLegit.dc.html`, `TrustGuarantee.dc.html`, `TrustAbout.dc.html`): a full-bleed `surface` header band (`midnight` on `/guarantee`), the component library's side card, and the join bar sliding up on load. `/about` does not build the canvas's founder photo slot (`IMG-01`); its band text spans the full width. The band and side card enter at first paint; the content article never animates. Under reduced motion nothing moves. The pages still ship no script beyond the page-view emitter.

**The redesign (E11.9-14).** The three pages take the redesign's document layout (`docs/brand/page-design.md`, "The redesign (E11.9-14)"): the shell's 1280px container with 24px gutters, the content's H1 as a left-aligned Display 2 heading, and from 1024px the 12-column grid with the prose in columns 1–6 and the side card from the split line at column 7. On `/guarantee` the midnight band continues past the summary into the Triple Guarantee's three promise cards, from the landing band's own component and `landingCopy.trust` (D-130 Q1 A). They are one `aria-hidden` picture with no heading, link or focusable element, at rest from first paint, and they add only server-rendered HTML, inline SVG and same-origin CSS: no request, script, cookie or storage. No content file changes.

`/guarantee` and `/about` render on request through the bounded origin render cache, keyed by language and flag state. `/legit` renders on request and always shows the Reviews paragraph and plain profile link. It emits no Trustpilot script. The shared trust-page layout has only the approved first-party page-view emitter. The light and dark palettes follow the visitor's colour-scheme preference through `src/styles/tokens.css`.

**The Trust Ledger links (E11.8-01, founder decision D-076 Q1).** Once a Trust Ledger entry is committed, `/guarantee` carries P11 Part 3's line, "We publish our real numbers every month, the bad ones included, in the Trust Ledger.", in its side card beside the content, never in `src/content/guarantee.md`; `/partners` carries the same line in its side card; and the site footer links "Trust Ledger" after "Guarantee". **The links follow the committed entries, not the `trust_ledger.page` flag**, as D-076 requires. Since E11.10-04 the pages render on request, and link visibility still follows the entries committed at build. With no entry committed, as before December 2026, no link renders anywhere. If the flag is switched off in an incident, the links stay and lead to `404` until a deploy removes them (`docs/features/trust-ledger.md#feature-flag`).

## Edge cases and error states
Content file missing or failing frontmatter validation → **the build fails.** A trust page that 404s in production is worse than a slow build. A claim that cannot be substantiated → it does not ship; `docs/brand/copy-rules.md` governs. Content changed after the storefront port has begun → **reconcile in this repository first**, then re-port, and record the checkpoint.

## Acceptance criteria
- [ ] Pages live at `/legit`, `/guarantee`, `/about` — **the exact URLs the storefront will keep**
- [ ] All prose is in `src/content/`, **not inline in markup** — asserted by a scan for prose blocks in `.astro` files
- [ ] Frontmatter is schema-validated; **a validation failure fails the build**
- [ ] `/guarantee` and `/about` render on request with only the approved first-party page-view emitter
- [ ] `/legit` emits no Trustpilot loader and always shows the "not yet" Reviews paragraph and profile link
- [ ] Every claim is checkable and traceable to a source document
- [ ] The pages read correctly in both themes and at every breakpoint
- [ ] A **port checklist** exists recording which content files map to which storefront routes

## Telemetry
Page views by entry source, scroll depth, signup rate for visitors who read a trust page versus those who do not — the number that justifies the effort.
