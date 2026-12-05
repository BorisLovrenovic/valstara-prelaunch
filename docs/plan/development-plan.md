# Valstara Pre-Launch — Development Plan v1

Date: 2026-08-25 · Source: `prelaunch-stack-decisions.md` v2, the 24 accepted ADRs, 14 feature specs and 10 module docs.

**Scope is the 8–12 week pre-launch waitlist site on `valstara.com`, and nothing else.** Store scope lives in the storefront repository. Where this plan touches the store, it touches only the handoff.

---

## 0. How this plan is governed

**This file is the single source of truth for what gets built.** Not the ADRs, not the feature specs, not the stack decisions document, not any conversation — those are *inputs* the tickets reference. When they disagree, the plan is what an agent builds, and the disagreement is a defect to be fixed here.

Four rules follow, and they are binding:

1. **No ticket is added, removed, resized or reordered without founder authorisation.** An agent that believes a ticket is wrong **stops and asks** — it never edits the plan and never builds around it.
2. **An agent reads the whole plan before implementing any ticket.** It is then the check on the plan: if a ticket contradicts its epic's goal, the standing rules, what earlier tickets built, or what later tickets assume, that is a `BLOCKED:` output, not a judgement call. **A contradiction caught now costs one question; caught six tickets later it costs a rewrite.**
3. **Ticket scope is exact.** No scope creep, no unrequested refactors, no scaffolding for future tickets, no drive-by improvements.
4. **Changes are made here first, then implemented.** Never the reverse.

**The order and status of the work live in [`ticket-register.md`](ticket-register.md)** (founder-authorised 2026-11-11). This plan says what each ticket builds; the register says which ticket runs next and which are done. A ticket added to this plan gets its register row in the same change. **A founder decision is recorded on its ticket's entry here**, by the decision session, after the founder accepts and before anything is built on it (`docs/engineering/prompts/00-USAGE.md#decisions`). That is the only way a session edits this plan.

### Ticket anatomy
Every ticket carries: **Model** and reasoning level (§3) · **Priority** · **Flag** · **Area** · why that model where it is not obvious · **Build** · **Acceptance criteria** (the contract) · **Tests** · **Docs** it must read. Each is sized for **one focused agent run producing one PR.**

### The campaign clock
This plan is written against a **12-week campaign**, and three of its constraints are calendar constraints rather than engineering ones: the Article 27 appointments, the DNS and email authentication warm-up, and the ESP tier upgrades. They are in §2 as founder prerequisites, not as tickets, because no agent can complete them.

---

## 1. Environment and workflow

**Local → production. No staging** (`docs/engineering/ci-cd.md`). There is no live traffic before the campaign opens, so the risk staging normally guards against does not exist yet.

**One consequence applies from early on:** production carries **real sending credentials and a real domain reputation** the moment email is configured. From the first live Resend key onward, a mistake in production is a deliverability event. Sandbox keys never reach production; live keys never reach local.

**Per-ticket cycle:** implement (fresh session, the ticket's model) → **pre-PR review in a fresh session that has not seen the implementation** → fix the findings, at most four review rounds → pre-push checks → push, PR, CI, squash-merge to `main`. Prompts, the review cap and the decision procedure are in `docs/engineering/prompts/00-USAGE.md`.

**Local checks, full suite in CI (founder-authorised 2026-10-23, narrowed 2026-11-19).** Before committing, a session runs only the quick local checks: `npm run check`, and `npm run test:changed` naming the ticket's Tests-line files. From E11.6-11a, `test:changed` runs exactly the named files and the test files the branch adds or changes; tests reached only by import, file read, dependency or browser reach run in CI, not locally. The full suite runs once per pull request in CI, under coverage, split across parallel runners by recorded file timings (four, and eight from E11.6-11a), and every check must be green before merge (`docs/engineering/ci-cd.md#how-the-suite-runs`).

**`main` is the only long-lived branch.** **Merged is not deployed:** before the campaign opens, deploying is a deliberate command; from campaign open, a **release tag** deploys.

**Definition of Done** is `docs/testing/strategy.md#definition-of-done`.

---

## 2. Founder prerequisites — not agent tickets

Items no agent can complete. Each gates something, and the gate is stated so it is not discovered late.

| # | Item | Nature | Gates | Start by |
|---|---|---|---|---|
| **P1** | ~~DNS records and email authentication~~ — **SATISFIED 2026-09-27.** SPF, DKIM and DMARC `p=none` are published for `send.valstara.com` and `mail.valstara.com`; Resend and Brevo report their respective domains as verified. `subslush.com` is out of scope (ADR-028). Sender-reputation warming continues | Configuration | Nothing. E8 is unblocked; warming is evidenced at E11-08/E12-07 | Done |
| **P2** | **EU and UK Article 27 representatives waived by founder decision, 2026-10-01** (ADR-029) | Founder decision | No representative gate | Done |
| **P3a** | ~~Brand token values~~ — **SATISFIED.** In the repository at `docs/brand/identity-guidelines.md` §5 (colour) and §6 (typography), LOCKED | — | Nothing. E2-01 is unblocked | Done |
| **P3b** | **Trust-page prose** — `/legit`, `/guarantee`, `/about` | Founder input from the brand and store documentation | E9-02. **A page shell with placeholder text is not a deliverable** | Before E9 |
| **P4** | **Giveaway prize and the final text of the single global rules page (Hong Kong law)** — **supplied 2026-09-25:** 5 bundles at €300 (€1,500), entries 1 Oct 2026 – 1 Mar 2027, draw 1 Apr 2027, the promoter **3NITY DIGITAL LIMITED** (Business Registration No. 79886556) with its registered address and contacts, and the layered substitution rule. The approved text is in `docs/prerequisites/p4-rules-page-draft.md`. **P4 is complete.** **Dates superseded 2026-11-24 (founder):** entries close 31 Aug 2027 and the draw is on 1 Sep 2027, published by E11.8-05. Bundle contents (due before the draw) and the sanctions list (due before the first award) are deliberately **not** blockers (ADR-026) | Founder input. One global page under Hong Kong law — no per-country rules or local review (founder decision, 2026-09-25, ADR-026) | Nothing now — satisfied | Done |
| **P6** | **Provision the production VPS** | Purchase and provisioning | **E12 entirely.** Nothing before E12 requires it — founder decision, 2026-08-27: the site is built and verified locally first, then the host is provisioned once | Before E12 |
| **P5** | **Upgrade Resend and Brevo past the free tiers** | Purchase — Resend free is 100/day, Brevo 300/day | **Turning `giveaway.open` on.** Upgrade *before* the giveaway opens, not when the limits hit | Before E7 exit |
| **P7** | **Create the four seed mailboxes** — one each at Gmail, Outlook.com, GMX and Web.de, IMAP access enabled, used for seed tests and nothing else. Outlook.com allows IMAP only through OAuth, not a password. Credentials go to the production secret manager; none is committed (founder-authorised 2026-09-29) | Account setup, free | **E12-07:** the first live seed run and the rendering check | Before E12 |
| **P8** | **Launch provider list and logo files** — for each provider shown on the landing page: display name, category (E11.5-02's v2 taxonomy), confirmation that its goods are on the launch catalogue, the official SVG logo (plus a dark-theme variant where the provider supplies one) from the provider's published brand resources with its source URL, and its brand colour (founder-authorised 2026-10-19). **SUPPLIED 2026-10-25** for 34 providers across four categories (AI tools, Streaming and subscriptions, Software, In-game currency), recorded in `docs/prerequisites/p8-provider-list.md`. Founder-authorised amendments 2026-10-25: a logo without a source URL records its source as `founder-supplied` with the supply date, and a brand colour may be derived from the supplied logo by the rule in that record. AION2's logo is a WebP raster, the only non-SVG logo, by founder exception (no SVG exists) | Founder input | **E11.5-04** only. A showcase with placeholder logos is not a deliverable | Done |
| **P9** | **Price-index answers and source capture.** The brief's open questions and D1–D6 were **answered 2026-11-17** (the brief amendments are verbatim in `docs/features/price-index.md#founder-amendments-17-november-2026-verbatim`; D1–D6 are recorded on E11.6-04, E11.6-05, E11.6-10, E11.6-12 and E11.6-13). **Still to do: the founder captures the source pages for E11.6-01** by `docs/prerequisites/p9-source-capture.md` | A founder capture | E11.6-01 | Before E11.6-01 |
| **P11** | **The Trust Ledger's "How we count" text and its first entry's founder sections**: build progress, supply readiness counts with the founder's definitions of an evaluated, verified and rejected supplier, partner-programme counts, policy changes, corrections, launch status and the three closing sections; plus the line that links `/guarantee` to the Ledger (founder-authorised 2026-11-24). **SUPPLIED 2026-11-25**, recorded in `docs/prerequisites/p11-trust-ledger-text.md`: 207 suppliers evaluated, 27 verified, 180 rejected; 33 launch products, all with verified supply; policy dates 1 December 2026, the planned go-live. The launch list moves as products come and go (34 in P8, 33 on 2026-11-25, when Perplexity Pro left it), and each entry states the count on its day | Founder input | **E11.8-01** only. A Ledger page with placeholder text is not a deliverable | Done |
| **P12** | **A lawyer's review of the privacy notice, the terms and the age change** (widened by the founder, 2026-11-25): the whole of `/privacy` and `/terms`, which ADR-030 waived; and, for the age change, the wording of the 13+ age statement, the 16+ marketing box, the 18+ giveaway box (at signup and on `/me`), the rules revision's entry sentence, and whether a referral by a member who did not tick the 18+ box earns their referrer a giveaway entry; **and the rules revision's platform section and sharing paragraph** (added by the founder, 2026-11-26, from VAL-13; see E11.8-07) | Founder input (lawyer) | **Only E11.8-07, which runs after E12.** No development before it waits on P12 (founder, 2026-11-25): E11.8-06 builds the mechanics with draft wording behind a flag that stays off | Before `waitlist.age_13` is switched on |
| **P10** | **Partner asset kit files** — the images and PDFs partners download (committed under `public/partners/kit/`), and the links to any videos, each with the right to share it (founder-authorised 2026-11-17) | Founder input | **Nothing.** E11.7-11 ships without them, and the founder adds files and video links later as a content change (founder, 2026-11-24, amending D-068). No placeholder file ever ships | Any time |
| **P13** | **Valstara launch prices for the hero's products** — for each product the founder wants in the landing hero (up to three), its Valstara launch price for one market, plan and term, in that market's currency, entered in `config/valstara-prices.json` with its `hero` position (founder-authorised 2026-11-29) | Founder input | **Only switching `prices.valstara_comparison` on.** E11.9-04 builds and tests the cards with fixtures; with no entries the hero shows its no-saving form. No Valstara price is ever invented | Before `prices.valstara_comparison` is switched on |
| **P14** | **A photograph of the person who answers Valstara support** — a real, recent photograph the founder has the right to publish, with the person's consent, for the questions section (founder-authorised 2026-11-29) | Founder input | **Nothing.** E11.9-11 ships the support card alone until it is supplied; adding it later is a content change. No stock photograph stands in | Any time |
| **P15** | ~~Local-language price pages: yes or no, and on what terms~~ — **ANSWERED 2026-12-05 (founder), and widened to the whole site.** (a) Yes, now, before launch: **every page and every email** in German, French, Polish, Swedish, Italian and Spanish, beside English. (b) One copy module per language with no i18n library fits `AGENTS.md`'s rule, which stays unchanged; ADR-034 records it. (c) Everything is translated, including the header, footer, signup form and member area. The privacy notice, terms and giveaway rules are translated with a line saying the English version is binding. Visitors choose a language from a menu in the header; there is no automatic redirect and no cookie. (d) No outside reviewer: a fresh AI session reviews each language and the founder approves. This replaces the tech lead's D-146 (2026-12-05), which had moved the language tickets to after launch | Founder decision | E11.10-04 to E11.10-17 | Done |

**A ticket blocked on one of these reports `BLOCKED:` and stops.** It does not invent a placeholder and it does not build around it. **The one exception is a registered stand-in** (founder-authorised 2026-12-02; `AGENTS.md`, "Stop and ask"): the ticket then carries on, and what is missing is listed for the founder.

---

## 3. Model assignment policy

**Every session runs on Claude Opus 5.5 — founder-authorised 2026-11-11.** A ticket's **Model** line names Opus 5.5 and a reasoning level; sessions other than implementation take the levels in `docs/engineering/prompts/00-USAGE.md`, and QA gates the levels in §6.

**The tech lead writes a ticket whose Model line names it (founder-authorised 2026-12-05).** A Model line may carry `**Agent:** the tech lead (Claude)`. That ticket's implement, fix and pre-push sessions then run on the tech lead's Claude account, at the level on the line, and its pre-PR review runs on a development account, so the reviewer is never the writer (orchestrator D-066). E11.10's translation tickets use it: Claude writes every translation, and the code agent only builds what Claude wrote.

**Reasoning level:**
- **Medium** for contained, fully specified work;
- **High** when the ticket spans several modules, owns a privacy, security or sending-reputation property, or is terminal and operations work;
- **Extra High** for the deepest work, where a subtle error invalidates a whole class of work;
- **Low** only for routine operations against a clear spec.

**Escalation rule:** on a second failed attempt at the same ticket or finding, move one level up: Low → Medium → High → Extra High. **A third failure is a signal that the ticket is wrong, not the agent** — stop and revisit the plan entry.

**History.** Tickets merged before 2026-09-28 were planned under two tiers — **Tier A**, the founder's fast implementation model, and **Tier B**, the strongest, for money-adjacent logic, personal data, privacy, concurrency, security and anything architecture-bearing. From 2026-09-28 the Model lines named Codex models chosen by benchmark (GPT-6 Sol for code, GPT-6 Astra for operations and audits, GPT-6 Luna for small tickets); the founder ran each on Opus 5.5 at the same level. Model lines on merged tickets keep the names they were planned under, as history; they are not read again.

---

## 4. Standing rules for every ticket

These are not restated per ticket. **Violating one fails review.** They are the same rules as `AGENTS.md`, listed here because the plan is what an agent reads first.

1. **No non-essential cookie, no browser-storage identifier, no fingerprinting API, no third-party request from a rendered page.** Three CI gates enforce it (ADR-007, ADR-013).
2. **Nothing counts an unverified subscriber** — not the leaderboard, a tier, an entry, the broadcast list or the export (ADR-011).
3. **A high-value referral reward can never settle from a verification alone** (ADR-012).
4. **Referral attribution is server-side and signed** — no cookie, no client-side path (ADR-008).
5. **Email is normalised before any uniqueness check.**
6. **Every public, unauthenticated write route verifies Turnstile server-side first. A write authenticated by a single-use signed token consumes that token first, in place of Turnstile. Rate limiting applies to both kinds** (ADR-006; founder-authorised amendment 2026-09-28).
7. **No code path sets `disqualified` without a recorded human actor.**
8. **One email per business key; suppression re-checked at dispatch.**
9. **A full IP address is never stored, logged or returned** — truncate, then hash.
10. **No analytics event property, and no public response, carries personal data.**
11. **The audit log is append-only, enforced by database permissions.**
12. **Every sweep, export and bulk operation caps its batch size.**
13. **Every state that waits on a person has a defined expiry and a defined fallback.**
14. **Business logic in server modules, not routes. Only `server/db` issues SQL.**
15. **Every feature behind its registered flag** with a code-level fail-safe default; the flag-off path is tested (ADR-023).
16. **No literal colour, font, radius, spacing or duration in a component; no prose inline in markup** (ADR-015, ADR-017).
17. **No forbidden copy string ships** (`docs/brand/copy-rules.md`) — CI-scanned.
18. **Docs and ADRs update in the same PR.** Doc drift is a review blocker.
19. **Constraints ship with the structure they constrain.** A ticket that creates a table also creates its permissions, triggers, indexes, defaults and checks. Never in a later ticket — a structure that violates a standing rule between the ticket that creates it and the ticket that constrains it is a defect in this plan.
20. **Every ticket is self-contained.** Its acceptance criteria are reachable using only what it builds and what earlier tickets already delivered. If they are not, the plan is wrong: **stop and report**, never build ahead and never work around.

---

## 5. Epic dependency graph

```mermaid
flowchart TD
  E1[E1 Foundations] --> E2[E2 Design system and shell]
  E1 --> E3[E3 Signup and double opt-in]
  E2 --> E3
  E3 --> E4[E4 Referral engine]
  E3 --> E5[E5 Fraud and integrity]
  E4 --> E6[E6 Leaderboard, survey, member area]
  E5 --> E6
  S01[S-01 Hong Kong giveaway alignment] --> E7
  E4 --> E7[E7 Giveaway]
  E5 --> E7
  E1 --> E8[E8 Email]
  E3 --> E8
  E2 --> E9[E9 Content, trust, legal, SEO]
  E1 --> E10[E10 Analytics and admin]
  E3 --> E10
  E6 --> E11[E11 Hardening and campaign launch]
  E7 --> E11
  E8 --> E11
  E9 --> E11
  E10 --> E11
  E11 --> E115[E11.5 Frontend design]
  E115 --> E116[E11.6 Price index and price pages]
  E116 --> E117[E11.7 Pre-launch partner programme]
  E117 --> E118[E11.8 Trust Ledger, reporting and pre-launch revisions]
  E118 --> E119[E11.9 The redesign]
  E119 --> E1110[E11.10 Trust-page copy and price-page search copy]
  E1110 --> E12[E12 Production bring-up]
```

**E11.5 runs after E11 and before E12 (founder-authorised 2026-10-19).** It redesigns every surface a visitor sees without changing behaviour, then re-runs E11's accessibility, claims and privacy audits on the new surfaces, so E12 deploys and measures the final build.

**E11.6 runs after E11.5 and before E12 (founder-authorised 2026-11-17).** It adds the price index — a separate tool the founder runs by hand once a month — and the price pages built from its data, in local currency only, so E12 deploys, load-tests and gates the site with them.

**E11.7 runs after E11.6 and before E12 (founder-authorised 2026-11-17).** It adds the temporary partner programme and replaces the campaign's reward rules with wave 1 and the coupon ladder, so E12 deploys and gates the site with them.

**E11.7-11 runs after E11.7-14 and before E11.7-15 (founder-authorised 2026-11-24, D-068).** D-068 placed it there to wait on P10. Later the same day the founder decided it no longer waits on P10 (E11.7-11, founder decision 2); it keeps its place in the register.

**E11.8 runs after E11.7 and before E12 (founder-authorised 2026-11-24).** It adds the Trust Ledger page, whose first entry is due when the site goes live in December 2026, the founder's per-platform signup report, the founder note in the weekly update, the referral reminder, the giveaway's new dates and the 13+ waitlist mechanics, so E12 deploys and gates the site with them. **E11.8-08** (added 2026-11-25) takes Perplexity Pro off the site's launch list and runs after E11.8-06, before GATE-8. **E11.8-07, the lawyer's reviewed wording (P12), runs after E12-07** and is the only ticket that waits on the lawyer (founder, 2026-11-25).

**E11.9 runs after GATE-8 and before E12, with its own gate, GATE-9 (founder-authorised 2026-11-29).** It rebuilds every surface a visitor can reach to the redesign the founder accepted on 2026-11-29, so E12 deploys, load-tests and gates the final design. P13 (the hero's prices) and P14 (the support photograph) gate no development.

**E11.9-06 runs immediately after E11.9-01 and merges before E11.9-02 resumes (founder-authorised 2026-11-30, D-098 Q1 A).** The Products section and its four group anchors are prerequisites for the shell links. The other tickets keep their relative order.

**E11.10 runs after GATE-9 and before E12, with its own gate, GATE-10 (founder-authorised 2026-12-04; widened 2026-12-05).** It rewrites `/guarantee` and `/about` by the landing page's three-way copy method and the English price pages' search copy from the founder's keyword research. Then it adds the language layer and translates every page and every email into German, French, Polish, Swedish, Italian and Spanish (P15, answered 2026-12-05). Every ticket runs now, before launch; none moves after E12.

**Everything through E11 is built and verified locally.** The VPS is provisioned once, at the end, and **E12 collects every piece of evidence that needs real infrastructure** — the rollback RTO, a restore from R2, capacity on the actual box (founder decision, 2026-08-27).

**S-01 is a standalone ticket outside every epic (founder-authorised 2026-09-25).** It brings everything already built into line with ADR-026 and ADR-027 and **must be merged before any E7 ticket starts.**

**E1 proves the whole path end to end before any feature work.** E3 is the spine: E4, E5, E8 and E10 all depend on a verified subscriber existing. **E9 is independent of the mechanics and has the longest founder-input lead time — start its content tickets early, in parallel.** E11 is the campaign gate.

---

## 6. QA gates

A gate runs after the listed epics, in a fresh session on `main`, using the integrated-QA prompt. **No next epic opens on a NO-GO.** Each gate is a row in `ticket-register.md`, after the last ticket it audits.

**One run per gate, on one model — founder decision 2026-11-11.** The dual gates, with a second run on a model from a different family, are retired. The gates that cover something unrecoverable ran at Extra High instead. **From 2026-12-02, every gate runs at High** (founder-authorised 2026-12-02).

| Gate | After | Model |
|---|---|---|
| 1 | E1 | Opus 5.5 — High |
| 2 | E2 + E3 | Opus 5.5 — Extra High |
| 3 | E4 + E5 | Opus 5.5 — Extra High |
| 4 | S-01 + E6 + E7 | Opus 5.5 — Extra High |
| 5 | E8 | Opus 5.5 — Extra High |
| 6 | E9 + E10 | Opus 5.5 — High |
| 7 | E11 + E11.5 | Opus 5.5 — Extra High |
| 8 | E11.6 + E11.7 + E11.8 | Opus 5.5 — Extra High |
| 9 | E11.9 | Opus 5.5 — High |
| 10 | E11.10 | Opus 5.5 — High |

**Gates 2, 3, 4, 5, 7 and 8 run at Extra High because each covers something unrecoverable**: the privacy properties, the fraud invariants, the prize draw, the sending reputation, the launch surface with its privacy re-audit, and, in gate 8, hundreds of new public pages carrying the signup island and published price claims (E11.6) together with partners' personal data and the rewritten reward rules under the reward-gating invariant (E11.7) (founder-authorised 2026-11-17). **Gate 8 runs once, after E11.8, and audits E11.6, E11.7 and E11.8 together** (founder-authorised 2026-11-17; E11.8 added 2026-11-24); it replaces the separate gates 8 and 9 first planned for them. **Gate 9 audits E11.9 at High** (founder-authorised 2026-11-29; level changed 2026-12-02): it is the launch surface again, with the signup island restyled, savings claims published in the hero, and the privacy and accessibility re-audits on every route. It also confirms that every E11.9 pull request carries the Taste Skill report its design rule 8 requires. **Gate 10 audits E11.10 at High** (founder-authorised 2026-12-04; widened 2026-12-05): the rewritten trust pages under the claims audit, the price pages' search copy and its uniqueness, and the site in seven languages: every route, `hreflang`, the language menu, emails in the member's language, and the privacy and accessibility re-audits in each language. A gate added with new epics names its model here, at High.

**Founder decisions (2026-11-28):**
1. **Require a pinned storefront rehearsal before the Gate 8 rerun (D-089 Q6 B).** Schedule the affiliate attribution importer and `/r/{CODE}` implementation in the storefront repository. On a pinned runnable revision and isolated synthetic staging data, import the same handoff and attribution files twice. Record counts and reconciliation by record kind, with zero additional records on the second import and one held coupon when present in both inputs. Record the four exact redirects for lowercase active, paused, member and unknown codes with the documented status, location, cache, body and cookie checks. Keep the live pre- and post-switch checks. The waitlist gate remains NO-GO until the rehearsal evidence is attached and the integrated rerun on `main` passes. E12 follows a Gate 8 GO. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-30):**
1. **Move the storefront rehearsal from Gate 8 to the attribution freeze (D-094 Q1 B, amending D-089 Q6 B).** Gate 8 may reach GO without the storefront rehearsal once every other finding is closed and the integrated rerun on `main` passes; G8-2-B1 closes as moved, not passed. The rehearsal itself is unchanged: on a pinned runnable storefront revision and isolated synthetic staging data, import the same handoff and attribution files twice, record counts and reconciliation by record kind with zero additional records on the second import and one held coupon when present in both inputs, and record the four exact lowercase redirects for active, paused, member and unknown codes with the documented status, location, cache, body and cookie checks. It becomes a precondition of the handoff sequence alongside D-088 Q1's resolved-draw condition: no full freeze, no export and no `/r/` switch until the evidence is attached. Keep the live pre- and post-switch checks. The founder schedules the importer and `/r/` tickets in the storefront repository to finish before the freeze. E12 follows a Gate 8 GO.

**Founder decisions (2026-12-03):**
1. **Posting the saved Taste reports awaits the founder's decision; registered stand-in P-002 takes its place (D-139 Q2).** PLACEHOLDER P-002: Post nothing and change no rule, gate, test or plan text: only repair the git-ignored archive locally (remove the home path in 213-2.md, add the missing saved output for #213, #221, #224 and #235 only where it already exists and say so where it does not, never rerun a check and present it as the old run, then search every file again for tokens, private links, emails, home paths and full IP addresses), and give the founder the unzipped folder's path and the posting command without running it. In the last point under Evidence provenance in docs/testing/gate-9-audit-supplement.md, add the registered FOUNDER-INPUT marker and say that posting awaits the founder's decision, that nothing has been posted or accepted in its place, and that Gate 9's report requirement is still open and unchanged. The founder supplies later: Decide whether the saved design-check reports may be posted publicly on the 18 old redesign pull requests, and if yes, run the one command the team gives you. The alternative is to say that the combined report, or cleaned copies in the repository, is enough, which changes what Gate 9 asks for. This is needed before Gate 9 can confirm that every redesign pull request carries its report. Please also know that the public description of pull request #213 already shows this computer's user-name path. *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

---

# Epics and tickets

## Epic E1 — Foundations

**Goal:** the repository, the stack, the pipeline, the database, and one thin end-to-end slice — a signup that writes a row, sends a verification mail in sandbox, and verifies — proving the architecture and toolchain before any feature work. *12 tickets.*

**Exit criteria:** a signup made against production-shaped infrastructure produces a verified subscriber, with every CI gate green, backups proven by restore, and a rollback drilled.

### E1-01 — Repository scaffold: Astro, Node adapter, strict TypeScript
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this tier:** the layout and the island discipline are inherited by all 87 later tickets; a wrong answer here is expensive to unwind.

**Build:** Scaffold the root of the layout in `docs/architecture/modules.md#repository-layout` — which is the **target-state** tree, the shape this repository has after all 88 tickets, not the shape it has now. **This ticket creates the top-level structure only**: Astro with the **Node adapter in standalone mode**, TypeScript strict, ESLint flat config, Prettier, and the empty directories `src/server/`, `src/copy/`, `src/content/` and `src/styles/`. Add `AGENTS.md` and `docs/` as-is. Pin the Astro major and commit the lockfile.

**Create no file that a later ticket owns.** The standing rule against scaffolding for future tickets applies here exactly as it does everywhere else — an empty `src/pages/index.astro` or `src/server/referral/` is a scope violation, not a head start.

**Verify, do not assume:** the production build runs and serves from the Node adapter, and a page with no island **ships zero client JavaScript** — measured from the build output, not asserted.

**Acceptance criteria:**
- `npm install && npm run build` succeeds from a clean clone; the built server starts and serves
- **A page with no island emits no client JavaScript bundle** — evidenced in the PR from the build output
- TypeScript strict with **no `any`**; lint and format clean
- The top-level tree (`src/`, `infra/`, `scripts/`, `.github/workflows/`, `AGENTS.md`, `docs/`) and **every directory this ticket creates** appear in the layout doc — tree diff in the PR. **Files belonging to later tickets are absent, and their absence is correct**
- **`origin/main` exists and is pushed** — the precondition every later ticket assumes. If it does not, **STOP and report**; never seed the trunk

**Tests:** None (scaffold). The zero-JS evidence is the deliverable.
**Docs:** `docs/architecture/modules.md#repository-layout` · `docs/architecture/adr/001-astro-node-adapter.md` · `docs/engineering/standards.md`

### E1-02 — Local Compose stack: PostgreSQL, the app, Umami
**Model:** Tier A — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Build:** `infra/compose/docker-compose.yml` bringing up **PostgreSQL 17 with the `valstara_waitlist` database**, the app, and Umami with its own database. **Hard `mem_limit` per service with `memswap_limit` equal to it** — the box has no swap deliberately. No host ports on data services beyond local development.

**Acceptance criteria:**
- `docker compose up -d` yields a working local stack, and **the app's configured `DATABASE_URL` authenticates against `valstara_waitlist`** — proven by an authenticated query using the app container's **actual runtime value**, asserting `current_database()`, with a **red-path test showing invalid credentials fail**. *The application connection pool is E1-03; a container liveness probe does not satisfy this criterion*
- **Memory limits present on every service with swap disabled** — asserted by inspecting the running config, not by reading the file
- Umami reachable locally with its own separate database
- `infra/ENV.md` started, listing every variable with its purpose

**Tests:** A script asserting the memory limits and the database separation, **plus an authenticated query with the app's own connection string and a red-path case proving wrong credentials fail the assertion.**
**Docs:** `docs/architecture/adr/003-self-hosted-vps.md` · `docs/architecture/adr/004-separate-waitlist-database.md`

### E1-03 — Data layer, migration runner and the initial schema
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** the schema is designed against the launch-day import, and every later epic writes to it. Getting the constraints wrong here is discovered in E11.

**Build:** `src/server/db` — the connection pool, transaction helper, and a **forward-only migration runner with a `migration_ledger` recording filename, checksum and applied timestamp.** Then the initial schema per `docs/data/model.md`: `subscriber`, `verification_token`, `referral_edge`, `milestone_award`, `survey_response`, `giveaway_entry`, `giveaway_draw`, `fraud_flag`, `email_send`, `suppression`, `campaign_flag`, `audit_log`, `rate_limit_bucket`.

**The constraints are the deliverable, not the columns.** `subscriber.email_normalised` unique · `referral_edge.referred_id` unique · `email_send.business_key` unique · `giveaway_entry (subscriber_id, method, source_edge_id)` unique · `milestone_award (subscriber_id, tier, reward_kind)` unique · `subscriber.referred_by_id` **write-once, enforced by trigger**.

**Including `audit_log`'s permissions.** This ticket creates `audit_log`, and standing rule 11 says that table is append-only **enforced by database permissions**. So this ticket grants the application role `INSERT` and `SELECT` only — no `UPDATE`, no `DELETE` — and provisions that role with a login and password **in the migration path**, not in a first-boot init hook, so an existing volume upgrades correctly. **E1-09 owns the `audit` service on top of this; it does not own the table or its permissions** (standing rule 19).

**`subscriber.referral_code` is nullable.** E4-01 generates a code only at verification, so a `pending` row has no code. Founder-authorised 2026-08-26.

**Acceptance criteria:**
- Migrations run once each and are recorded with a checksum; **a checksum mismatch on an already-applied migration aborts**
- Every constraint named above exists **in the database** — asserted by querying the catalogue, not by reading the migration
- **`referred_by_id` cannot be updated once set** — asserted by an attempted update that fails
- The schema is reproducible from the migration files alone, into an empty database
- **No query helper permits an unbounded result set** — every list method takes an explicit limit
- **`subscriber.referral_code` is nullable**, and a `pending` subscriber is inserted with a null code
- **`UPDATE` and `DELETE` against `audit_log` are rejected at the database level** for the application role — asserted by test, not by convention
- **The application role authenticates with a password provisioned by the migration path** — asserted against a database created before this ticket ran, so an existing volume is proven to upgrade

**Tests:** *(this list is the contract — implement exactly these, plus unit tests for new logic)*
1. Ledger records filename, checksum and timestamp; a second run applies nothing.
2. An edited already-applied migration aborts on checksum mismatch.
3. Each of the five named unique constraints exists **in the PostgreSQL catalogue**, and each rejects a duplicate. **The `email_normalised` case uses two different raw addresses that normalise to the same value** (`user+a@gmail.com` and `u.s.e.r@gmail.com`), so the test fails if the constraint is moved to `email`.
4. `referred_by_id` accepts its first value and rejects reassignment.
5. The schema reproduces from the migration files alone into an empty database.
6. `list()` requires a positive explicit limit; `execute()` rejects result-returning statements.
7. **A `pending` subscriber inserts with a null `referral_code`, and two null codes coexist** under the unique index.
8. **`UPDATE` and `DELETE` on `audit_log` are rejected for the application role.**
9. **The app's real credentials authenticate against a database created before this ticket's migrations ran** (upgrade path).
10. **`runMigrations()` called concurrently** — genuine parallel calls against one disposable database — applies each migration exactly once.
**Docs:** `docs/data/model.md` · `docs/modules/platform.md#db` · `docs/engineering/standards.md#data-and-queries`

### E1-04 — CI PR pipeline: lint, typecheck, test, build, coverage
**Model:** Tier A — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Build:** GitHub Actions PR workflow: frozen-lockfile install, lint, typecheck, tests against a disposable PostgreSQL service container, the Astro production build, and a **coverage gate at 80% changed code with the 90% list configured but not yet enforced** (those modules do not exist). Path-filtered so `docs/**`-only changes run nothing.

**Acceptance criteria:**
- The pipeline is green on `main`; a fixture PR dropping coverage below the bar fails
- A docs-only change runs **nothing**
- All jobs are mandatory review gates, named per `docs/engineering/git-workflow.md#review-gate-check-names`

**Tests:** A red-path fixture branch per gate proving each fails.
**Docs:** `docs/engineering/ci-cd.md#pr-pipeline` · `docs/engineering/git-workflow.md`

**Founder-authorised amendment (2026-10-23):** the `test` and `coverage` jobs no longer each run the whole suite. The suite runs once, under coverage, in four `test (n/4)` shards planned from recorded file timings. Each shard builds the app once and tests reuse that build while it is fresh. `coverage` merges the shard reports, fails unless every discovered test file ran exactly once, and applies the same 80% changed-line gate; it fails, not skips, when a shard fails. The E1-04 red-path harness, which the coverage run skips to avoid nesting coverage, runs in its own `red-paths` job. The workflow can also be dispatched by hand, so a QA gate runs the full suite on `main` in CI. Every gate and red-path fixture is unchanged (`docs/engineering/ci-cd.md#how-the-suite-runs`).

### E1-05 — CI security and privacy gates
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** these gates are what make "no consent banner" a verified property rather than an intention. A gate that silently stops working is worse than no gate.

**Build:** The mandatory security stage, seven scans, **each with a planted red-path fixture committed in-repo**:

1. **Secret scan** — no committed credential; a `.env` path added anywhere in the PR range fails, while `.env.example` is scanned as ordinary content
2. **Dependency scan** — an allowlist entry requires a written justification **and a future expiry date**
3. **Cookie and storage rule** — `document.cookie`, `Set-Cookie`, `localStorage`, `sessionStorage` outside the single permitted theme-preference write
4. **Fingerprinting rule** — canvas, font-enumeration, WebGL and timing-entropy APIs anywhere
5. **Third-party request rule** — any off-origin request from a rendered page; Cloudflare Turnstile on protected forms is the sole allowlisted exception
6. **Vendor-boundary rule** — an email SDK imported outside its provider module. **Runtime `import()` targets must resolve statically; an unresolved target fails closed**
7. **Forbidden-copy scan** — over `src/copy/`, `src/content/` and every `.astro` file. **This ticket creates `scripts/forbidden-copy.json` and seeds it from the never-use table in `docs/brand/copy-rules.md`**, so the gate is live the moment it exists. E2-08 later moves copy into the layer the scan already covers; it does not create the list (standing rule 20)

**Acceptance criteria:**
- **Each scan fails on its planted fixture and passes on `main`**
- **An allowlist entry without an expiry date fails CI**
- The cookie, fingerprinting and third-party rules each fire on a deliberate violation
- The vendor-boundary rule fails closed on an unresolvable dynamic import
- Every fixture is committed in-repo, so a scan that stops working is caught

**Tests:** Planted-violation fixtures per gate in a dedicated job.

**Founder decisions (2026-11-17):**
1. **The 2026-11 Astro advisories are fixed by upgrade on a dedicated branch merged to `main` before GATE-7 merges, not by allowlist (D-009).** GHSA-mh32-jxcr-mh9f and GHSA-r3h5-4585-7x3w (npm 1246685–1246687) fail the dependency scan on `main` at astro 7.3.3 and @astrojs/node 11.1.4. The dedicated branch, cut from `main`, pins `astro` 7.4.12 and `@astrojs/node` 11.1.13. Every patched Astro release declares `node >=22.23.4`, so the same change moves the Node runtime from 22.22.3 to 22.23.5 everywhere it is pinned: `Dockerfile` (both stages), the three `infra/compose/docker-compose.yml` images, `.github/workflows/pr.yml` and `main-image.yml`, `.nvmrc`, `package.json` engines (`>=22.23.5 <23`), `infra/compose/assert-production-stack.mjs` and `infra/ENV.md`. The allowlist stays empty. Nothing new loads in the browser. The full suite runs in CI on that pull request; once merged, GATE-7 merges `main` and re-runs its pre-push checks. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **`pr.yml` moves all seven of its Node pins, and D-009's count is corrected (D-010).** `.github/workflows/pr.yml` pins Node in 7 places, not 4; all 7 move to 22.23.5. `.github/workflows/main-image.yml` pins no Node version (it builds the `Dockerfile`) and needs no change. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **The cross-site form guard in `src/middleware.ts` compares `Origin` with the request's scheme and its own `Host` header, not with `context.url.origin` (D-010).** From Astro 7.4.0, `context.url` uses the `Host` header only when it matches `security.allowedDomains`; any other host becomes `localhost:<port>`, so the guard rejected genuine same-origin form posts on every host but `valstara.com`. A form-like or body-typeless write now passes only when `Origin` equals `new URL(context.url.protocol + '//' + Host).origin`. That is what `context.url.origin` was under Astro 7.3.3. A missing or unparseable `Host` or `Origin`, or any other value, still gets the 403 with `securityCopy.crossSiteForm`. The `/api/unsubscribe` and `/api/webhooks/*` exemptions are unchanged. `security.allowedDomains` stays exactly `valstara.com`, and trust in `X-Forwarded-For` is unchanged. New tests, run through the built server, check five cases. A same-origin form post on `127.0.0.1:<port>` passes the guard. A foreign `Origin` gets 403, and so does a same-host `Origin` with a different scheme. With `Host: valstara.com` and `X-Forwarded-Proto: https`, `Origin: https://valstara.com` passes and a foreign `Origin` gets 403. No existing assertion changes. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-17):** `test/security-gates.test.mjs`, "Astro remote-image caching uses only the expected policy methods": the pinned version changes from `'7.3.3'` to `'7.4.12'`, after re-confirming that `http-cache-semantics` is consumed only by `assets/build/remote.js` through `storable()` and `timeToLive()`; every other assertion stays. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-17):** `test/ci-pipeline.test.mjs`, "developer, CI, and local Compose Node versions satisfy lint plugin engines": `.nvmrc` `22.22.3` → `22.23.5`, engines `>=22.22.3 <23` → `>=22.23.5 <23`, and the compose image pattern `node:22.22.3-bookworm-slim` → `node:22.23.5-bookworm-slim`, still exactly 3 matches; nothing else changes. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-17):** `test/ci-pipeline.test.mjs`, "the PR workflow exposes the mandatory E1-04 and E1-05 check names": `node-version: 22\.22\.3` → `node-version: 22\.23\.5`, still exactly 7 matches; nothing else changes. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-18):**
1. **picomatch advisory 1247710 (GHSA-fc5q-39xc-vjpf, ReDoS through repeated extglobs, `<=4.0.7`, no patched release) is allowlisted until 2026-12-18 on a dedicated branch merged to `main`, with a guard test, not held for a patch (D-022).** The branch `fix/deps-picomatch-advisory`, cut from `main`, adds one entry to `scripts/ci/dependency-allowlist.json`: `"package": "picomatch"`, `"advisory": 1247710`, `"expiresAt": "2026-12-18"`, and the justification "GHSA-fc5q-39xc-vjpf: ReDoS in picomatch <=4.0.7 (4.0.7 and the 2.3.2 copy under anymatch) through repeated extglobs; no patched npm release as of 2026-11-18. picomatch ships in the production image as a dependency of astro and @astrojs/node, but the built server never imports it; it runs only in build, lint and typecheck tooling, on glob patterns written in this repository, none of which uses extglobs. test/security-gates.test.mjs verifies the built server does not reach it. Remove this entry when patched releases cover both the 4.x and 2.x lines." A new test in `test/security-gates.test.mjs`, beside the `http-cache-semantics` check, walks the static and resolved dynamic imports from the built server entry (`dist/server/entry.mjs`) and fails if any module under `picomatch`, `anymatch`, `tinyglobby`, `fdir` or `@astrojs/internal-helpers/dist/create-filter.js` is reached; it carries a planted red path showing that a reached picomatch import fails it. `docs/security/threat-model.md` records the exception, its basis and its expiry in place of "The dependency allowlist is empty". Nothing changes in `package.json` or `package-lock.json`, and nothing new loads in the browser. When the entry expires, the gate fails on every branch: upgrade if a patch exists, otherwise bring a new decision to the founder; never extend the date without one. The full suite runs in CI on that pull request; once it is merged, branches waiting on it merge `main` and re-run their pre-push checks. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-12-01):**
1. **The 2026-12-01 cross-spawn and glob advisories are fixed by upgrade on a dedicated branch merged to `main` before E11.9-02 merges, not by allowlist (D-105).** Advisory 1250823 (GHSA-ghv9-86vm-4v8m, cross-spawn `>=7.0.0 <7.1.0`) and advisory 1250818 (GHSA-qxr8-q827-836c, glob `>=13.0.5 <=14.0.5`) fail the dependency scan on `main`. Both are development-only, reached through `c8` and `eslint`, and pruned from the production image. The dedicated branch `fix/deps-cross-spawn-glob-advisories`, cut from `main`, raises the `glob` override in `package.json` from `14.0.3` to an exact patched 14.0.x release (at least `14.0.6`) and updates the lockfile's `cross-spawn` entries to a patched 7.x release (at least `7.1.0`) without an override, because every parent already declares `^7.0.6`. `npm audit` then reports neither advisory, and `npm ls cross-spawn glob` shows only patched copies. `docs/security/threat-model.md` records the new glob version and both advisories in its override paragraph, and the cross-spawn lockfile update beside it. The allowlist is unchanged. Nothing new loads in the browser. The full suite runs in CI on that pull request; once it is merged, E11.9-02 and any other waiting branch merge `main` and re-run their pre-push checks. If the upgrade breaks coverage or lint, bring a new decision; never allowlist by default. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-12-02):**
1. **The 2026-12-02 minimatch advisories are fixed by upgrade on a dedicated branch merged to `main` before E11.9-05 merges, not by allowlist (D-125).** Advisories 1251016 (GHSA-cf2h-pxjq-68xw, `>=11.0.0 <=11.0.6`), 1251034 (GHSA-c859-jr93-m5j4, `>=7.4.0 <=11.0.7`) and 1251035 (GHSA-hqmv-qgp3-jx75, `>=11.0.3 <=11.0.7`) fail the dependency scan on `main` at the `minimatch` 11.0.4 override. All three are development-only, reached through `c8`'s `test-exclude`, `eslint`, `@eslint/config-array` and `typescript-eslint`'s `typescript-estree`, and pruned from the production image. The dedicated branch `fix/deps-minimatch-advisories`, cut from `main`, raises the `minimatch` override in `package.json` from `11.0.4` to an exact patched 11.0.x release of at least `11.0.8` (11.0.7 is still affected by 1251034 and 1251035), preferring the latest that passes, and regenerates `package-lock.json`. No other package is upgraded, and `typescript-eslint` stays at 8.68.0. `npm audit` then reports none of the three advisories, and `npm ls minimatch` shows only the patched copy. `docs/security/threat-model.md` records the new minimatch version and all three advisories in its override paragraph. The allowlist is unchanged. Nothing new loads in the browser. The full suite runs in CI on that pull request; once it is merged, E11.9-05 and any other waiting branch merge `main` and re-run their pre-push checks. If the upgrade breaks coverage or lint, bring a new decision; never allowlist by default. *(Accepted under the founder's standing rule of 2026-11-11.)*

**Docs:** `docs/security/threat-model.md#ci-security-gates` · `docs/architecture/adr/007-cookieless-analytics.md` · `docs/architecture/adr/013-no-fingerprinting.md`

### E1-06 — Image build, GHCR push, production Compose behind Cloudflare
**Model:** Tier A — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Build:** Multi-stage Dockerfile. Main-branch workflow building and pushing to GHCR tagged with the commit SHA, retention last three, path-filtered to `src/**`, `infra/**`, `scripts/**`. Production Compose mirroring local with the same hard memory limits, plus **Caddy terminating TLS on the origin and health-gating the upstream**. Cloudflare proxied in front.

**Acceptance criteria:**
- A merge to `main` touching application code produces a SHA-tagged GHCR image; a docs-only change builds nothing
- Production Compose starts the SHA-tagged image and passes health checks
- **Caddy removes an unhealthy backend and returns it only after recovery** — demonstrated
- Production Compose runs **locally**; it is the same file E12 deploys to the VPS unchanged. **Cloudflare proxying and origin lock-down are E12-05** — there is no origin to lock down yet

**Tests:** The pipeline is the test; a docs-only commit demonstrably builds nothing.
**Docs:** `docs/engineering/ci-cd.md#main-pipeline` · `docs/architecture/adr/003-self-hosted-vps.md`

### E1-07 — Deploy with a migration audit, and a drilled rollback
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this tier:** a deploy that silently mis-records a migration is exactly the failure this exists to prevent, and it is discovered at the worst moment.

**Build:** `infra/deploy/deploy.sh`: pull the SHA image → run migrations → health-gated restart. **Record for every deploy: the image SHA or tag, the migrations applied, the timestamp and the outcome** — persisted, not just logged. `rollback.sh` redeploys the previous identifier, one command.

**Acceptance criteria:**
- A deploy writes a **durable record answering *which migration ran, when, on which release***
- **A checksum mismatch on an already-applied migration aborts before anything restarts**
- A failed health check aborts the rollout, leaving the previous version serving
- **Rollback logic is drilled and recorded in the PR** — against the production Compose definition running locally, proving the script pulls, migrates, health-gates and restores. **The timed five-minute RTO is E12-03**: the number is dominated by a real registry pull to a real host, so it cannot be measured here and a local figure must not be recorded as the RTO
- Failed attempts are records too, including migrations committed before a later one failed

**Tests:** A staged bad-image deploy proving the health gate and the rollback; an induced checksum mismatch.
**Docs:** `docs/engineering/ci-cd.md#deploy-and-the-migration-audit`

### E1-08 — Backups: the waitlist database into pgBackRest, and a proven restore
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this tier:** a backup that has never been restored is a hypothesis, and this list is the campaign's only durable asset.

**Build:** The pgBackRest configuration for `valstara_waitlist` — weekly full, daily differential, continuous WAL, **repository encryption on** — and the restore-to-scratch-container drill script. Prove the whole cycle **against the local stack**, backing up to a local repository. Document the passphrase procedure in `infra/ENV.md` without containing the production value.

**Nothing this ticket adds may make an existing command fail.** The local stack is started by earlier tickets' tests and drills; a new required variable breaks all of them.

**The R2 remote, the schedule and the off-host passphrase are E12-04.** What this ticket owns is that the configuration is correct and the restore genuinely works; where the repository lives is a deployment detail.

**Acceptance criteria:**
- A full backup, a differential and WAL archiving all succeed against the local stack
- **A restore into a scratch container succeeds and is verified against known rows — evidenced in the PR**
- Repository encryption is on, and the passphrase comes from `PGBACKREST_REPO1_CIPHER_PASS` **with a local-only default**, exactly as every other credential in the local stack. **It must not be a required variable** — making it mandatory breaks every command that starts the local stack, including earlier tickets' drills
- **The real passphrase, held off-host, is E12-04's.** "Absent from the repository" is a production property; a local-only default documented as local-only satisfies this ticket
- The drill is a script, runnable unattended, not a sequence of documented commands
- **Local restore timing recorded as a floor, explicitly not the production RTO** — E12-04 measures that

**Tests:** The restore drill is the test.
**Docs:** `docs/engineering/ci-cd.md#backups`

### E1-09 — Append-only audit log
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** append-only enforced at the permission layer is a security property that later tickets assume without re-checking.

**Build:** `src/server/audit` per `docs/modules/audit.md` — `record()`, an admin-only batch-capped `query()`, and the required action registry.

**The table and its append-only permissions already exist**, created by E1-03 under standing rule 19. This ticket builds the service on top and **must not alter the schema or the grants.**

**Acceptance criteria:**
- **The append-only grants from E1-03 are still in force** — re-asserted here by test, because this is the ticket that starts writing through them
- **`record()` failure on a disqualification, export, draw or DSR fulfilment raises an error**, never a warning
- **No code path can write a token, secret, raw IP or full email into `detail`** — a redaction test runs over every call site
- `query()` honours its limit

**Tests:** Permission-level rejection · redaction over every call site · the raise-on-failure cases.
**Docs:** `docs/modules/audit.md` · `docs/data/model.md#audit_log`

### E1-10 — Campaign flags with code-level fail-safe defaults
**Model:** Tier A — High · **Priority:** Highest · **Flag:** — · **Area:** backend

**Build:** `src/server/flags` per `docs/modules/flags.md`. All seven current flags registered in code with declared defaults, **matching `docs/features/README.md#flag-registry` exactly**. The former `trustpilot.widget` flag was retired by the founder's E11-05 decision on 2026-10-10.

**Includes a forward-only migration changing `audit_log.subject_id` from `uuid` to `text`.** E1-03 typed it `uuid` because `docs/data/model.md` listed `audit_log`'s columns without types — the one table where it did. The column is **polymorphic by design**: `subject_type` discriminates, a subscriber subject is a UUID, a flag subject is a key like `leaderboard.public`, and an export has no natural subject. Auditing a flag change is impossible until this is corrected, so it is this ticket's. Founder-authorised 2026-08-27.

The change is additive-safe — `USING subject_id::text` preserves every existing value, and text accepts what a previous image would write. **Two default off: `giveaway.open` and `email.broadcast`**; the other five default on. In-process cache with a short TTL, invalidated immediately on `set()`. Every change audited with an actor.

**Acceptance criteria:**
- **An unregistered key throws** — never a silent `false`
- **Database unavailable returns the code default** — fail-safe, never fail-open
- **Every registered flag has a declared default** — asserted by a test over the registry
- **The registry matches `docs/features/README.md#flag-registry` exactly** — same seven current keys, same defaults — asserted by a test, so the table and the code cannot drift
- **`audit_log.subject_id` is `text`**, existing UUID values preserved as strings — asserted against the PostgreSQL catalogue
- **A flag change writes an audit record whose `subject_id` is the flag key** — the case that was previously impossible
- `set()` takes effect within the documented TTL, and **the worst-case propagation delay is documented**
- Every change is audited with an actor

**Tests:** Unregistered key · database-down fallback · registry completeness · propagation within the TTL.
**Docs:** `docs/modules/flags.md` · `docs/features/README.md#flag-registry` · `docs/architecture/adr/023-campaign-flags.md`

### E1-11 — Thin end-to-end slice: signup → row → verification mail → verified
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** the first pass through the whole architecture; it shapes the conventions every later epic follows.

**Build:** A deliberately minimal vertical slice: a bare form posting to `/api/signup`, **server-side Turnstile verification**, a `subscriber` row, a verification token, a mail through Resend **in test mode**, and `/verify` consuming the token to set `verified`. **No abstraction beyond what this slice needs** — the real modules are E3.

**`docs/api/README.md` describes the finished `/api/signup`. This ticket implements the subset below and nothing else** — the list is closed, and a step absent from it is correct rather than missing. Implement what is here **in the documented order**; a step may be absent, it may not be out of sequence.

| Step | E1-11 implements | Completed by |
|---|---|---|
| Verify Turnstile server-side, **fail closed** on an invalid or missing token | **Yes** — inline, no module | E3-03: module extraction, provider-timeout accept-and-flag, other routes |
| Rate-limit per hashed IP prefix | **Yes** — one window, one limit, honest `rate_limited` response | E3-02/E5-03: per-identity limits, tuning, the shared module |
| Validate the email's shape | **Yes** | E3-02: full schema validation and the closed code set |
| Lowercase into `email_normalised` | **Yes** — the column is `NOT NULL UNIQUE`, so something must be written | **E3-01: the real rule** — `+tag` stripping, Gmail dots |
| Insert the subscriber as `pending` | **Yes** | E3-02 |
| Issue a verification token, queue the mail | **Yes** — Resend in test mode | E3-06/E8-01 |
| `/verify` consumes the token, sets `verified` | **Yes** | E3-07 |
| Blocklist and MX · referral attribution · fraud signals · giveaway eligibility · country selector · survey | **No** | E5-01 · E4-02/03 · E5-02 · E7-01 · E3-04 · E6-03 |

**Turnstile and the rate limit are in the subset because they are abuse defence on a public write route**, and standing rule 19 puts a route's protections in the ticket that creates the route. **Normalisation is deliberately not** — lowercasing satisfies the column, and getting the uniqueness rule right is E3-01's whole purpose, worth doing once and properly.

A walking skeleton that skips the site's own standing rules proves nothing about the architecture.

**Acceptance criteria:**
- A signup produces exactly **one** subscriber, **one** token and **one** queued email
- **A double submission produces no second row and no second email**
- `/verify` sets `verified`; **a replayed token returns success, not an error**
- The slice runs locally against Compose. **Running it on the real host is E12-02**
- **Turnstile is verified server-side before any other work**, and an invalid or missing token is rejected — asserted by test
- **The route is rate-limited per hashed IP prefix**, returning `rate_limited` with an honest wait — **never a silent no-op that looks like success**
- **The implemented steps run in the order `docs/api/README.md` documents** — asserted by test, because a route that does work before its challenge cannot be reordered later without re-auditing what was built on it
- **No step outside the subset table is implemented** — later tickets own them
- **No cookie is set anywhere in the flow** — asserted by a rendered-page check

**Tests:** Integration test through the full path, including double submission and token replay.
**Docs:** `docs/architecture/overview.md#runtime-flow-1--signup-to-verified-subscriber` · `docs/api/README.md`

### E1-12 — Validated configuration and the environment inventory
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** infra

**Build:** `src/server/config.ts` validating every environment variable **at boot, failing fast** on missing or malformed values. Complete `infra/ENV.md` — name, purpose, where used, whether the value is live or sandbox. **No value in the repository.**

**Acceptance criteria:**
- **A missing or malformed variable fails at boot with a named error**, never at first use
- **A missing Turnstile secret cannot start the application** — the failure this prevents is a site that silently accepts every bot
- Every variable is documented in `infra/ENV.md`; **no secret value is in the repository** — verified by the secret scan
- The passphrase and pepper procedures are documented without containing the secrets

**Tests:** Boot failure per missing required variable; a shape test over the documented inventory versus the validated schema.
**Docs:** `docs/engineering/ci-cd.md#secrets` · `docs/engineering/standards.md`

---

## Epic E2 — Design system and site shell

**Goal:** the portable token file, the type stack, the three-island discipline, the page shell, and the accessibility and copy baselines every later page inherits. *8 tickets.*

**Exit criteria:** the landing page renders in both themes at every breakpoint with a passing accessibility gate, and the token file is copyable into the storefront verbatim.

### E2-01 — The portable token file
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this tier:** this is the single artifact the storefront inherits verbatim (ADR-015), and getting its structure wrong costs 15–25 hours later rather than an hour now.

**Build:** `src/styles/tokens.css` — every token as a CSS custom property, with **no framework coupling of any kind.** Structure and names per `docs/brand/tokens.md`.

**Transcribe the values from `docs/brand/identity-guidelines.md` §5 and §6 — they are in this repository and LOCKED.** Do not invent, tint, blend or "improve" a value. Light palette on bare `:root`; dark values redefining the same names in **both** a `@media (prefers-color-scheme: dark) { :root:not([data-theme]) }` block and a `:root[data-theme="dark"]` block, per `docs/brand/tokens.md`. Both are required — the media block is what renders the system theme with JavaScript disabled, the attribute block is what lets an explicit choice win. Start the port checklist.

**Use the brand document's own token names** — `--coral`, `--midnight`, `--ink-600` — not invented role names. They are LOCKED vocabulary shared with the storefront, and the file must transfer verbatim (ADR-015).

**Acceptance criteria:**
- Every token in `docs/brand/tokens.md` is present with **the exact value from `identity-guidelines.md` §5/§6** — asserted against the source, not eyeballed
- **The file has no framework coupling and no import** — it is copyable into a Next.js project unchanged
- **No token's only definition lives inside a media query or a theme block** — the light palette is the base
- **The two dark blocks declare the identical set of token names** — asserted by test, so one cannot gain a token the other lacks
- **Every text/background pairing clears WCAG AA in both themes** — asserted by an automated contrast test over the token matrix, not read off the guidelines
- **`--error` is visibly distinct from `--coral`**
- The port checklist exists and names the storefront target

**Tests:** Contrast assertion over every declared pairing; a parse test proving no framework syntax.
**Docs:** `docs/brand/tokens.md` · `docs/architecture/adr/015-portable-design-tokens.md`

### E2-02 — Self-hosted fonts with metric-matched fallbacks
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** Instrument Sans and JetBrains Mono self-hosted as WOFF2, subset to the Latin ranges used, preloaded for above-the-fold faces only. **Metric-matched fallbacks with `size-adjust` and `ascent-override`** so the eventual Söhne swap is one `@font-face` change plus a QA pass.

**Acceptance criteria:**
- **No request to `fonts.googleapis.com` or `fonts.gstatic.com`** — asserted by the third-party request gate
- Fallbacks are metric-matched; **measured cumulative layout shift from the font swap is zero** — evidenced
- Only above-the-fold faces are preloaded
- Mono is used for every figure that changes, **with tabular figures on**

**Tests:** Third-party request assertion; a layout-shift measurement in the rendered-page checks.
**Docs:** `docs/brand/tokens.md#type` · `docs/architecture/adr/016-self-hosted-fonts.md`

### E2-03 — Theme toggle island
**Model:** Tier A — High · **Priority:** High · **Flag:** — · **Area:** frontend
**Why this tier:** the no-flash requirement and the single permitted storage write are both easy to get subtly wrong, and the second one is a privacy-gate violation if it is.

**Build:** The theme toggle — one of the three islands. **Light-first; dark is a user toggle, never the default.** Respects `prefers-color-scheme` when no preference is set. **No flash of the wrong theme on load.** The preference is **the single permitted storage write in the codebase** and is documented in the cookie and storage inventory.

**Acceptance criteria:**
- **No flash on load in either theme** — evidenced, not asserted
- With no stored preference, `prefers-color-scheme` decides; **with one, the toggle wins in both directions**
- **The storage write is the only one in the repository** — the cookie/storage gate passes with it explicitly allowlisted and nothing else
- Keyboard-operable, correctly labelled, and announced on change
- Works with JavaScript disabled to the extent of rendering the system-preferred theme

**Tests:** No-flash check in the rendered-page suite; the three preference states; the storage-gate allowlist has exactly one entry.
**Docs:** `docs/brand/tokens.md` · `docs/architecture/adr/007-cookieless-analytics.md`

### E2-04 — Interface primitives
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** Button, input, select, field with error, card, pill, accordion — as **zero-JS Astro components** except where interaction genuinely requires it. Every one references tokens; **no literal values anywhere.**

**Acceptance criteria:**
- **No literal colour, font, radius, spacing or duration value in any component** — CI-scanned
- Every interactive primitive is keyboard-operable with a visible focus state that clears contrast requirements
- Error states are announced to assistive technology, not only coloured
- **The accordion works without JavaScript** (native disclosure), because the FAQ must be readable and indexable
- All primitives render correctly in both themes

**Tests:** The literal-value scan; keyboard and focus tests; a no-JS render test for the accordion.
**Docs:** `docs/brand/tokens.md` · `docs/engineering/standards.md`

### E2-05 — Layout, navigation and footer
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** The base layout: skip link, landmark structure, header with the theme toggle, footer carrying the legal and trust links. **Each page sets its own title and description through the layout's props** — a working mechanism used by the pages that exist now, not an empty slot for later (standing rule 20). E9-06 adds canonical, structured data and the sitemap on top.

**Acceptance criteria:**
- One `<main>`, correct landmark structure, a working skip link as the first focusable element
- The footer links to `/legit`, `/guarantee`, `/about`, `/terms`, `/privacy` — **the permanent URLs**
- Zero client JavaScript beyond the theme toggle island
- Responsive from 320px up with **no horizontal scroll at any breakpoint**

**Tests:** Landmark and skip-link assertions in the accessibility suite; a horizontal-overflow check across breakpoints.
**Docs:** `docs/architecture/modules.md` · `docs/features/seo.md`

### E2-06 — The landing page
**Model:** Tier A — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend

**Build:** The landing page sections: hero with the signup form slot, what Valstara is, the trust signals, the FAQ accordion, and the footer. **Fully static except the form island.** All prose from the copy layer.

**Acceptance criteria:**
- **The page ships one island** — the form — plus the toggle. Measured from the build output
- **No countdown timer, no scarcity claim, no position display, no exit-intent behaviour** — asserted by the copy scan and by review
- Every string comes from the copy layer; **none is inline**
- Renders correctly at every breakpoint in both themes
- With `signup.enabled` off, **an honest paused message replaces the form** — never a form that fails on submit

**Tests:** Island-count assertion from the build output; the flag-off path; the copy scan.
**Docs:** `docs/features/signup.md` · `docs/brand/copy-rules.md`

### E2-07 — Accessibility baseline and the CI gate
**Model:** Tier B — Medium · **Priority:** High · **Flag:** — · **Area:** frontend
**Why this tier:** retrofitting accessibility is far more expensive than building it, and these components are being ported into the storefront where the standard is a legal one.

**Build:** Wire an automated axe pass over the built pages **in both themes** as a mandatory CI gate. Fix what it finds. Ensure `prefers-reduced-motion` is respected everywhere, focus is never trapped, and no information is conveyed by colour alone.

**Acceptance criteria:**
- **The axe gate runs over every built page in both themes and is mandatory**
- Zero violations at WCAG 2.2 AA on the pages that exist
- **`prefers-reduced-motion` is respected by every animation** — asserted, and not only on decorative elements
- No focus trap anywhere; tab order matches visual order
- **A planted violation fails the gate** — a fixture proves it works

**Tests:** The gate itself, plus its planted fixture.
**Docs:** `docs/testing/strategy.md` · `docs/legal/compliance.md#6-accessibility`

### E2-08 — The copy layer and the forbidden-copy scan
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** `src/copy/` as the single home for interface strings, and move every existing inline string into it. **`scripts/forbidden-copy.json` already exists and is live from E1-05** — this ticket reviews it against `docs/brand/copy-rules.md`, adds any term the brand guidelines list that is missing, and ensures every entry names its replacement. Add the inline-prose scan over `.astro` files.

**Acceptance criteria:**
- Every customer-visible string in the codebase lives in the copy layer — **a scan finds no inline prose in `.astro` files**
- The forbidden list is populated from the brand guidelines, **not invented**, and **every entry names a replacement**
- **The scan fails on a planted forbidden string** and passes on `main`
- Failure output tells a developer what to write instead, not only what not to

**Tests:** The planted-string fixture; the inline-prose scan with its own fixture.
**Docs:** `docs/brand/copy-rules.md` · `docs/architecture/adr/024-no-dark-patterns.md`

---

## Epic E3 — Signup and double opt-in

**Goal:** the spine of the campaign — a real person's address, normalised, challenged, verified, and monitored for the silent failure that would otherwise look like poor conversion. *10 tickets.*

**Exit criteria:** a signup through the production-shaped route queues verification mail in test mode, its token produces a verified subscriber through `/verify`, an unverified one expires on schedule, and a collapse in verification rate raises a P1 alert.

**Scope note (founder-authorised 2026-09-10):** E3 proves the token, queue and verify path with mail queued and sent only in test mode. Operational transactional dispatch belongs to E8-01, and E8-02 owns the authenticated Resend sending domain; the real-browser signup → delivered email → verified-subscriber end-to-end criterion therefore moves to E8. No E8 delivery implementation is part of E3.

### E3-01 — Email normalisation and the uniqueness rule
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** this single function is the cheapest and highest-value anti-fraud control in the campaign, and every uniqueness guarantee downstream depends on it being right.

**Build:** `normaliseEmail()` in `src/server/subscriber`: lowercase, strip `+tag`, **remove dots for Gmail-family domains only**, validate shape. Store the raw address for display and sending, the normalised address as the unique key, and the domain denormalised.

**Acceptance criteria:**
- `user+tag@gmail.com`, `u.s.e.r@gmail.com` and `user@gmail.com` **collide on one row**
- **A non-Gmail domain keeps its dots** — dot-stripping is Gmail-family behaviour, not general
- `+tag` stripping applies generally; the raw address is preserved unchanged
- **Normalisation runs before any uniqueness check** — asserted at the call site, not just in the function
- Unicode and internationalised domains are handled without throwing

**Tests:** Table test over the normalisation cases including the non-Gmail counterexample · a call-site assertion that no uniqueness check precedes normalisation.
**Docs:** `docs/modules/subscriber.md` · `docs/features/fraud-review.md`

### E3-02 — The signup route
**Model:** Tier B — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** backend
**Why this tier:** the campaign's only write path, publicly exposed, with a documented and load-bearing order of operations.

**Build:** The E3-owned subset of `POST /api/signup` per `docs/api/README.md#post-apisignup`, in this exact order: verify Turnstile → rate-limit → validate → normalise → upsert subscriber → issue a verification token → queue the verification mail → respond. Typed errors from the closed code set. The current implementation remains the integration point; blocklist/MX and fraud signals belong to E5, referral attribution to E4, and giveaway eligibility/rules stamping to E7.

**Acceptance criteria:**
- **The order of operations matches the documented order** — asserted by test, because doing work before the challenge is the failure mode
- **The response contains no position, count or rank**
- Idempotent on `email_normalised`: a repeat for `pending` re-queues subject to its own limit; a repeat for `verified` sends nothing. **Unknown, pending and verified addresses return the identical accepted response** — the route exposes no membership oracle
- **A double submission produces one subscriber, one edge and one email** — asserted **under genuine concurrency against a real database**
- Every error maps to a code in the closed set; **an unmapped error fails a test**
- With the flag off, the route returns an honest paused response
- **A send failure never rolls back the subscriber row**

**Tests:** Order-of-operations assertion · concurrent double-submit against a real database · unknown/pending/verified response equivalence · the closed-code-set completeness test · flag-off path.
**Docs:** `docs/api/README.md` · `docs/features/signup.md` · `docs/modules/subscriber.md`

### E3-03 — Turnstile verification
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** the distinction between "token invalid" and "provider unreachable" is the entire design, and getting it backwards either opens the door or rejects real people.

**Build:** `src/server/turnstile` — server-side verification, the only consumer of the secret. **E1-11 already verifies tokens inline on the signup route and fails closed**; this ticket extracts that into the module, adds the behaviour E1-11 did not need, and applies it to every write route. **Fail closed on an invalid or replayed token. On a provider timeout, accept, apply strict rate limits, and flag the row.**

**Flagging mechanism — founder-authorised 2026-09-07.** "Flag the row" on a provider timeout means a `fraud_flag` for review, but E1-03's `fraud_flag.kind` set carried no value for it and the fraud module (E5) that owns `fraud_flag` writes does not exist yet. Rather than reject real people or leave the criterion unmet, this ticket owns the Turnstile-timeout flag end to end: a forward-only additive migration (`0005`) adds a `challenge_timeout` kind, and the signup route writes it through a minimal `server/db` path. This mirrors the E1-10 precedent (a migration into an E1-03 table assigned to the ticket that needs it). The E5 fraud module owns every other kind and the review workflow; it does not raise `challenge_timeout`.

**Acceptance criteria:**
- Verification happens **server-side, before any other work**, on every write route
- **An invalid or replayed token is rejected**
- **A provider timeout accepts-and-flags under strict limits** — asserted, because rejecting real people because Cloudflare is slow is the worse error
- **The secret appears in no log line** and no response
- No client code contains the secret

**Tests:** Invalid, replayed and timeout paths · a log-scan assertion for the secret.
**Docs:** `docs/modules/platform.md#turnstile` · `docs/architecture/adr/006-turnstile.md`

### E3-04 — Country selector with geo prefill
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

> **Superseded by ADR-026 (founder decision, 2026-09-25).** No country or region is collected at signup. The selector, the region field, the geo module and the stored columns this ticket built are removed by **S-01**. The text below is kept as history.

**Build:** `src/server/geo` returning a **suggestion** from `CF-IPCountry`, and the country dropdown prefilled from it. **Always overridable.** The Canada-only region field appears when Canada is selected, because Quebec changes eligibility.

**Acceptance criteria:**
- **The `geo` module has no method that can decide eligibility** — the interface shape is the guardrail
- A missing or `XX` header renders the selector **unfilled**, never guessed
- **Changing the selection submits the changed value** — asserted, because silent detection overriding a person's answer is the failure
- The region field appears **only for Canada** and is required there
- The confirmed value, not the detected one, is what is stored as `country`

**Tests:** Header cases including absent and `XX` · an override test · the Canada region path · a scan proving no consumer reads the header directly.
**Docs:** `docs/modules/platform.md#geo` · `docs/architecture/adr/018-giveaway-jurisdictions.md`

### E3-05 — The signup form island
**Model:** Tier A — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend

**Build:** The form island: inline validation, submission states, error rendering from the closed code set, the signed ref carried as a hidden field, and Turnstile mounted invisibly. Submission requires JavaScript because Turnstile has no no-JS token path; the server-rendered form remains visible and its `<noscript>` notice tells visitors to enable JavaScript.

**Turnstile client mount and the no-third-party-request property — founder-authorised 2026-09-08 (Option A), reconciled 2026-10-10.** Mounting Turnstile client-side loads `challenges.cloudflare.com/turnstile/v0/api.js`, an off-origin request that the standing "no third-party request from a rendered page" rule and `docs/legal/compliance.md#3` otherwise forbid. Cloudflare's widget reads and writes `cf.turnstile.u` only when a protected form runs; the Article 5(3) no-banner basis is the strictly-necessary exemption for security of the form the visitor submits (founder-authorised 2026-10-10, subject to legal sign-off). The site runs no device-fingerprinting API; Cloudflare processes IP, TLS and user-agent signals server-side as a security processor. This ticket — the first to put Turnstile in the browser — owns the reconciliation under standing rule 19: the third-party-request gate permits the **always-on** (no flag) `challenges.cloudflare.com` entry scoped to protected forms, adds the public `TURNSTILE_SITE_KEY` config (a temporary placeholder until the real Cloudflare key is provisioned; E12-05 swaps it in with the production secret), and updates ADR-006, ADR-007, `docs/legal/compliance.md#3` and the threat model. The signed ref field itself remains E4-02's to render; the island only carries it through unchanged.

**Acceptance criteria:**
- With JavaScript disabled the form still renders, explains that JavaScript is required, and a native submission is rejected for its missing/empty Turnstile token
- Inline validation never blocks a submission the server would accept
- Errors render from the copy layer with the field association assistive technology needs
- The signed ref is carried through unchanged; **the island never reads or writes the ref itself**
- **No cookie and no Valstara source-code storage write occurs** in the flow; Cloudflare's protected-form widget may read and write the published `cf.turnstile.u` entry under the E11-05 amendment
- Submission is disabled during flight; a double-click cannot double-submit

**Tests:** Real-route no-JS missing/empty-token rejection · delayed Turnstile resolution in the submitted body · error rendering per code · expiry/error retry · double-click prevention · the storage-gate check over the rendered page.
**Docs:** `docs/features/signup.md` · `docs/api/README.md`

### E3-06 — Verification tokens
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** a token system that leaks, replays incorrectly, or crosses purposes is an account-takeover primitive, even on a waitlist.

**Build:** `src/server/verification` per `docs/modules/verification.md`. Single-use, **stored only as SHA-256**, expiring, with a **purpose discriminator** (`verify` · `status` · `unsubscribe`) and per-purpose expiry.

**Acceptance criteria:**
- **The plaintext is never persisted** — asserted across every table, log line and audit detail
- **A replayed token returns `already`**, which the caller renders as success
- **A token issued for one purpose is invalid for another** — asserted, because a status link that could verify an address would be a takeover primitive
- **`expired` and `invalid` produce the identical customer-facing response**
- Expiry is honoured under an injected clock; the purge sweep is batch-capped

**Tests:** Replay · cross-purpose rejection · plaintext-absence scan · clock-injected expiry · purge limit.
**Docs:** `docs/modules/verification.md` · `docs/architecture/adr/011-double-opt-in.md`

### E3-07 — The verify endpoint and the success page
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** this route performs five state transitions in one request, and a partial application of them is a corrupt subscriber.

**Build:** Non-mutating `GET /verify?token=` renders a confirmation page so scanners and prefetchers are inert. Its token-authenticated `POST /verify` consumes the token and, **in one transaction**: sets `verified`, **generates the referral code** (E4-01's `generateCode`, invoked here because it happens at verification and the success page must render the link), confirms existing referral edges regardless of the new-attribution flag, settles cheap rewards, holds high-value ones, and assigns/promotes access windows. Then the success page carries the referral link, survey questions and status link. Invalid and expired posts render the identical generic response and request-new-link control.

**Scope note (2026-09-08):** two dependencies are resolved into this ticket. (1) **Referral code generation** — E4-01 owns the algorithm and its entropy/collision/case-insensitive/no-pending-row tests; those travel with the implementation brought forward here, and E3-07's transaction calls `generateCode` inside the same transaction so the link can be rendered. (2) **Survey** — E3-07 renders the two questions as a **static, progressively-enhanced `<form>`** (no client hydration, no fourth island). **Submission stays in E6-03**: `POST /api/survey` is token-authenticated (the signed `status` token), so it is **exempt from Turnstile-first** (`docs/api/README.md`, rule 2), and its "answerable without a page load" enhancement is a **minimal inline handler, not a fourth island** (the E6-05 precedent). ADR-001's three-island rule is unchanged.

**Acceptance criteria:**
- **All five transitions commit together or none do** — asserted by an induced mid-transaction failure
- **A high-value reward enters `held`, never `settled`** — the anti-fraud invariant
- A replayed token renders the **same success page**
- The referral link, the survey questions and the status link are all present
- The page is static apart from the survey interaction; **no cookie is set**

**Tests:** Scanner/prefetch GET inertness · transactional atomicity under induced failure · full cheap/held reward matrix · referral flag-off existing-edge regression and bounded stranded-row reconciliation · invalid/expired equivalence with recovery control · replay rendering.
**Docs:** `docs/features/double-opt-in.md` · `docs/modules/referral.md` · `docs/architecture/adr/012-reward-gating.md`

### E3-08 — The reminder ladder and unverified expiry
**Model:** Tier A — High · **Priority:** High · **Flag:** — · **Area:** backend

**Build:** The reminder job at **+1h, +24h, +72h** — **three reminders**, stopping immediately on verification, deduplicated by business key. Then the expiry sweep moving `pending` rows past the horizon to `expired`. Both batch-capped, both clock-injected.

**Scope note (2026-09-09):** two clarifications resolved. (1) **Reminder count is three** (+1h, +24h, +72h) — authoritative per ADR-011, `docs/features/double-opt-in.md` and the offsets here; `docs/architecture/fallbacks.md` said "Two reminders" in error and is corrected to "Three." (2) **Expired-exclusion is asserted only against surfaces that exist at this ticket** (standing rule 20). Ranking (E6-01) and the exports (E10-04, E11-06) are later tickets; each owns its own exclusion assertion. See the AC below.

**Acceptance criteria:**
- Reminders fire at the documented offsets and **stop on verification** — table-tested with an injected clock
- **Exactly one reminder per offset per subscriber**, enforced by business key
- **An `expired` row is excluded from every count and query this ticket can reach** — asserted at the shared status-filter layer every consumer uses (standing rule 2), not just at the table. **Ranking (E6-01) and export (E10-04, E11-06) are later surfaces and cannot be tested here (standing rule 20)**; each asserts the same exclusion in its own suite. The exports already scope their set to *verified* rows, which an expired row is not.
- Both jobs honour their batch caps
- **If the job stops, no subscriber is lost** — the row still verifies from the original mail

**Tests:** Clock-injected ladder table (three offsets) · deduplication · an expired-exclusion assertion at the shared status-filter/query layer · batch-cap tests.
**Docs:** `docs/features/double-opt-in.md` · `docs/architecture/fallbacks.md`

### E3-09 — Resend-verification, without an enumeration oracle
**Model:** Tier B — Medium · **Priority:** High · **Flag:** — · **Area:** security
**Why this tier:** the obvious implementation leaks list membership, and it leaks it to anyone.

**Build:** `POST /api/resend-verification` — Turnstile, hard rate limits per address **and** per IP prefix, and **an identical response whether or not the address exists.**

**Acceptance criteria:**
- **The response, status code and timing are indistinguishable for a known and an unknown address** — asserted including timing
- Rate-limited per address **and** per IP prefix
- A verified address receives no new verification mail; the response is unchanged
- Turnstile is verified first

**Tests:** Known/unknown equivalence including a timing assertion · both rate-limit dimensions.
**Docs:** `docs/api/README.md` · `docs/security/threat-model.md#t1--the-email-list-leaks`

### E3-10 — Verification-rate monitoring
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this ticket exists:** without it, the campaign's most dangerous failure is indistinguishable from a page that simply is not converting — and it is discovered weeks later, with the list already lost.

**Build:** An hourly job computing the verification rate over a rolling window against a baseline, alerting **P1 on a collapse.** Export the current rate, baseline and per-mailbox-provider breakdown from `src/server/verification-rate` so the authenticated admin health view can surface it. Include the provider breakdown so the alert points at a cause.

**Scope note (updated 2026-09-16):** `GET /api/admin/health` remains E10-05's route, behind the MFA boundary built by E5-03a. This ticket supplies its verification-rate health result; E10-05 renders that result in the route. Creating the route here would require building E10-05's health-view work ahead of its ticket, contrary to standing rule 20. Founder-authorised 2026-09-09; authentication split founder-authorised 2026-09-16.

**Monitoring configuration (2026-09-09):** compare the current rolling 24-hour signup cohort with the preceding seven days; the cohort is eligible once it contains 50 signups; raise P1 at a relative rate drop of 50% or greater. Report mailbox-provider groups Gmail, Microsoft, GMX, Web.de and other. These values are validated configuration, so operations can change them without code; they are the founder-authorised defaults for this ticket.

**Acceptance criteria:**
- **The alert is on the *rate*, not the count** — a drop in traffic must not fire it, and a drop in conversion must
- The baseline is rolling and configurable; **the first hours of the campaign do not produce a false alarm**
- The breakdown is per mailbox provider, because "Gmail only" and "everywhere" are different incidents
- **The alert fires in a simulated collapse** — drilled, not assumed
- The metric is available through the verification-rate health result consumed by `GET /api/admin/health` in E10-05

**Tests:** Simulated collapse · a traffic-drop scenario that must **not** alert · cold-start behaviour.
**Docs:** `docs/architecture/fallbacks.md#the-two-silent-failures` · `docs/ops/runbook.md`

---

## Epic E4 — Referral engine

**Goal:** the mechanic the campaign's growth depends on, built so its numbers can be defended afterwards. *9 tickets.*

**Exit criteria:** a referral link produces an attributed edge, confirms on verification, settles the cheap reward, holds the valuable one, and the counters recompute idempotently from the edges.

### E4-01 — Referral code generation
**Model:** Tier A — Medium · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend

**Build:** Unguessable, non-sequential codes from an unambiguous alphabet (no `0`/`O`, `1`/`l`), case-insensitive on lookup, collision-checked on write. Generated at verification.

**Acceptance criteria:**
- **Codes are unguessable and non-sequential** — asserted by an entropy and distribution test over a large generated sample
- Collisions are handled by regeneration, and the unique constraint is the backstop
- Lookup is case-insensitive; the ambiguous characters are absent
- Generated at verification, **never for a pending row**

**Tests:** Entropy and collision over a large sample; case-insensitive lookup; the pending-row assertion.
**Docs:** `docs/modules/referral.md`

### E4-02 — Server-side ref capture and the signed field
**Model:** Tier B — High · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend
**Why this tier:** this is the decision that keeps the whole site outside ePrivacy (ADR-008). A client-side shortcut here costs the no-banner property.

**Build:** Read `?ref=` **on the server during the rendering request**; sign it with an expiry; render it as a hidden field. `verifyRef()` on submit, **returning `null` rather than throwing** on tamper or expiry.

**Acceptance criteria:**
- **The ref is read server-side and never touches a cookie or browser storage** — asserted by the storage gate and by a scan for any client-side ref path
- The field is signed and expiring; **a tampered value returns `null`** and the signup proceeds unattributed
- **A bad or expired ref never costs a signup** — asserted
- The signature cannot be forged from public information
- Also capture UTM parameters server-side on the same request, consistently

**Tests:** Tamper, expiry and absent cases · a repository scan proving no client-side attribution path exists · signature forgery attempt.
**Docs:** `docs/modules/referral.md` · `docs/architecture/adr/008-server-side-referral-attribution.md`

### E4-03 — Attribution and the edge
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend

**Build:** On signup with a valid ref, write a `referral_edge` in `attributed`. **Self-referral is rejected and flagged, and the signup still completes.** An existing subscriber keeps their original `referred_by_id`, which is never reassigned.

**Acceptance criteria:**
- **One edge per referred person, enforced by the database** — asserted under genuine concurrency
- **Self-referral is rejected with `self_referral`, flagged, and the signup still succeeds**
- `referred_by_id` is write-once — asserted at the schema level
- An unknown code produces no edge and no error
- **Only one referral level exists** — a repository scan finds no code walking a referral chain

**Tests:** Concurrent duplicate-edge attempt · self-referral path · write-once assertion · the single-level scan.
**Docs:** `docs/modules/referral.md` · `docs/features/referral.md`

### E4-04 — Confirmation on verification
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend

**Build:** On the referred person's verification, move the edge to `confirmed`, recompute `confirmed_referrals` from the edges, and evaluate milestones. Part of the E3-07 transaction.

**Acceptance criteria:**
- **An edge confirms only on the referred person's verification** — never on signup, never on the referrer's action
- `confirmed_referrals` is **recomputed from edges**, never blindly incremented
- Milestone evaluation is idempotent — re-running produces no second award
- The whole path is inside the verification transaction

**Tests:** Confirmation timing · counter derivation · idempotent milestone evaluation.
**Docs:** `docs/modules/referral.md`

### E4-05 — Milestone ladder and tiers
**Model:** Tier A — Medium · **Priority:** High · **Flag:** `referral.enabled` · **Area:** backend

**Build:** The tier ladder as configuration, evaluated on each confirmation. `milestone_award` unique on `(subscriber_id, tier, reward_kind)` so the tier's settled wave upgrade and held discount coexist. No milestone bonus draw entries are configured (founder-authorised 2026-10-11). Tier 1 ships; **the five-referral tier is cut-list item 7 and can be added mid-campaign** without a migration.

**Acceptance criteria:**
- A tier is awarded **exactly once**, enforced by the unique constraint
- **The ladder is configuration** — adding a tier mid-campaign requires no migration and no schema change
- Adding a tier mid-campaign **does not retroactively award it to people who already passed it** unless deliberately backfilled, and the backfill is a separate audited action
- `referral_tier` is derived from settled awards

**Tests:** Duplicate-award rejection · a mid-campaign tier addition scenario · derivation from awards.
**Docs:** `docs/modules/referral.md` · `docs/features/README.md#cut-list-in-order`

### E4-06 — Reward gating
**Model:** Tier B — **Extra High** · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend
**Why this tier:** this is the campaign's central anti-fraud invariant (ADR-012). Every other fraud control is secondary to it, and a subtle path that settles a high-value reward from a verification undoes all of them at once.

**Build:** The pre-launch reward state machine: `none` → `settled` for cheap rewards on confirmation and `none` → `held` for milestone discounts on confirmation. The classification is configuration. Tier 1 has settled tier progress/`wave_upgrade` and a held 15% discount; Tier 2, if enabled, has settled tier progress/`wave_upgrade` and a held 25% discount. No milestone draw-entry reward is configured. The storefront (Medusa) owns both `held` → `settled` when any one of the owner's confirmed referred people places a first order before the qualification deadline, and `held` → `void` after the deadline, which is store launch plus 90 days. This repository never reads or writes Medusa. Founder-authorised 2026-10-11: legacy bonus-entry awards, if any, are voided with a recorded audited reason; eligible held discounts are carried at handoff.

**Acceptance criteria:**
- **No code path settles a high-value reward from a verification** — asserted by enumerating every transition into `settled` and proving each one's precondition
- Cheap rewards settle on confirmation
- No configured milestone reward is a draw entry; any legacy bonus-entry award is voided with an audited reason, never deleted
- The classification is configuration, changeable without a migration

**Tests:** **A generated test over every transition into `settled`, asserting its precondition** · a seeded property test over generated referral graphs asserting no held reward settles without a qualifying order · no milestone draw-entry reward is configured · the audited legacy bonus-entry void path.
**Docs:** `docs/architecture/adr/012-reward-gating.md` · `docs/modules/referral.md` · `docs/security/threat-model.md#t2--referral-fraud-discredits-the-leaderboard`

### E4-07 — Access-window assignment
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** backend

**Build:** Assign `access_window` (`wave-1`…`wave-4`) at verification from tier and verification order. **The wave is a handoff field** — it becomes a Medusa customer group, so its values are fixed and documented.

**Acceptance criteria:**
- Assignment is deterministic and recorded at verification
- **The wave values match exactly what the handoff expects** — asserted against `docs/data/model.md#the-launch-day-handoff-contract`
- A later tier increase can promote a wave, and the promotion is audited
- Wave distribution is configuration

**Tests:** Deterministic assignment table · the handoff-value assertion · promotion path.
**Docs:** `docs/data/model.md` · `docs/ops/launch-cutover.md`

### E4-08 — Referral status in email and on `/me`
**Model:** Tier A — Medium · **Priority:** High · **Flag:** `referral.enabled` · **Area:** backend

**Scope correction (founder-authorised 2026-09-14):** This ticket is reduced to the shared computation and remains in sequence. E6-05 owns the `/me` rendering; E8-03 owns the welcome and milestone email renderings and the final cross-surface parity assertion.

**Build:** The single shared referral-status computation in the referral module: `ReferralService.status(subscriberId)`. It returns the referral link from the subscriber's code, the **exact** stored confirmed count with no rounding or inflation, the tier derived only from settled awards, and the per-reward **settled-versus-held** breakdown. **Do not build an email template or `/me` markup in this ticket.**

**Acceptance criteria:**
- The computation returns the **exact count in the database** — no rounding, no inflation
- The tier derives only from settled awards; held awards do not raise it
- Every active reward is labelled `settled` or `held` correctly

**Tests:** Computation-level tests for the exact count, settled-only tier derivation and per-reward state.
**Docs:** `docs/features/member-status.md` · `docs/brand/copy-rules.md`

### E4-09 — The counter repair job
**Model:** Tier B — Medium · **Priority:** High · **Flag:** — · **Area:** backend
**Why this ticket exists:** a leaderboard whose counters can drift from their edges is a leaderboard that cannot be defended when someone disputes it — and the drift is invisible until then.

**Build:** A daily job recomputing `confirmed_referrals` and `referral_tier` from the edge and award tables, batch-capped, idempotent. **Alerts on any non-zero correction.**

**Acceptance criteria:**
- **Idempotent — asserted by a seeded property test over generated referral graphs**
- **Any non-zero correction raises an alert** — a silently repaired counter hides the bug that caused it
- Batch-capped, and safe to run while the site is taking signups
- The correction count is recorded, not just alerted

**Tests:** Seeded property test over generated graphs · a deliberately corrupted counter, restored and alerted · a concurrent-signup run proving safety.
**Docs:** `docs/modules/referral.md` · `docs/architecture/fallbacks.md`

---

## Epic E5 — Fraud and integrity

**Goal:** make fraud visible and cheap to review, without punishing real people and without collecting anything that would cost the no-banner property. *8 tickets.*

**Exit criteria:** the signals fire on seeded fraud patterns, an operator can clear a false positive in one action, and no code path can disqualify without a human.

### E5-01 — Disposable-domain blocklist and MX check
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** backend

**Build:** A configurable disposable-domain blocklist and an MX lookup at signup, both in `src/server/fraud`. **An MX timeout accepts and flags** rather than rejecting.

**Founder-authorised resolution (2026-09-14):** E5-01 owns the complete operator override path. The blocklist is the `disposable-email-domains` CC0 1.0 dataset, pinned to commit `28bb67b2b6398e87d6f0ee5bf4f6096420d456ee`, stored as a versioned file and loaded into an in-memory set at boot; source, version, licence and checksum travel with it. A forward-only migration creates `domain_allow` (`domain` normalised primary key, `allowed_by`, `created_at`). `FraudService.allowDomain(domain, actor)` writes the override and append-only audit record atomically, and `scripts/allow-domain.ts` is the operator surface; no admin route is added. Screening order is normalise domain → allow override → blocklist → bounded, per-domain-cached MX lookup.

**Acceptance criteria:**
- A blocklisted domain is rejected with `blocked_domain` and plain copy
- An address with **no MX record** is rejected with `invalid_email`
- **An MX lookup timeout accepts the signup and flags it** — asserted, because a slow resolver must never cost a real person
- The blocklist is **configuration, not code**, and an operator can allow a domain, audited
- The MX lookup has a bounded timeout and is cached per domain

**Tests:** Blocklist hit · no-MX rejection · **the timeout accept-and-flag path** · the domain-allow action.
**Docs:** `docs/modules/fraud.md` · `docs/features/fraud-review.md`

### E5-02 — Self-referral and duplicate-identity flags
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** backend

**Build:** Flag kinds `self_referral` and `duplicate_identity`, raised at signup. **Flags only — nothing changes the subscriber's status.**

**Acceptance criteria:**
- Self-referral raises a flag **and rejects the edge**, while the signup completes
- Duplicate-identity heuristics raise a flag and **nothing else**
- **No flag path writes to `subscriber.status`** — asserted over every write site
- Flag detail is structured enough for an operator to decide without opening the database

**Tests:** Both flag kinds · the no-status-write assertion · detail completeness.
**Docs:** `docs/modules/fraud.md`

### E5-03 — IP velocity flags with truncated, hashed prefixes
**Model:** Tier B — Medium · **Priority:** High · **Flag:** — · **Area:** security
**Why this tier:** this is the one place the campaign touches an identifier that is unambiguously personal data, and the retention obligation attaches immediately.

**Build:** `hashIpPrefix()` — **truncate first** (IPv4 /24, IPv6 /64), then hash with a **server-side pepper held outside the database.** A velocity flag over a rolling window. The daily purge job at 90 days. **Founder-authorised 2026-09-15:** `IP_VELOCITY_WINDOW_MINUTES` and `IP_VELOCITY_THRESHOLD` are optional positive-integer environment variables with defaults of `60` and `10` respectively.

**Acceptance criteria:**
- **A full IP address is never stored, logged, returned or passed to another module** — asserted by a scan and by a test over the module's outputs
- Truncation happens **before** hashing
- The pepper is not in the database and not in the repository
- The velocity window and threshold are configuration
- **The purge runs daily, is batch-capped, and its failure is a compliance alert** — not a hygiene one
- A velocity flag on a shared network is expected behaviour, not a bug

**Tests:** Truncate-then-hash ordering · full-address absence across outputs and logs · purge honouring retention and its limit · the alert on purge failure.
**Docs:** `docs/data/model.md#ip-handling` · `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing`

### E5-03a — Admin authentication (the single-operator MFA boundary)
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** one credential guards disqualification, export and the draw, and every later admin route inherits this boundary.

**Founder-authorised split (2026-09-16):** Admin authentication moves here from E10-05 so E5-04 never creates an unauthenticated admin route. E10-05 is reduced to the health view and consumes this boundary.

**Build:** A single operator credential with TOTP MFA, enforced by fail-closed middleware over `/api/admin/*`. The credential is a bearer secret and the six-digit TOTP travels separately; neither creates a password system or session. Add the central admin-route registry and the generated assertion that every admin route source is registered and protected. Because no functional admin route exists yet, register and exercise a protected probe fixture so the assertion is non-vacuous. Authenticated requests carry the fixed single-operator actor for downstream audit records. Admin routes are excluded in `robots.txt` and unlinked from the public site. No user system or permission matrix.

**Acceptance criteria:**
- **Both factors are required and verified** — a missing or wrong credential or TOTP fails closed; a valid pair reaches the route
- **Every admin route requires authentication** — a generated test reconciles the registered route set with `src/pages/api/admin` and exercises every registration through the middleware, so a new route cannot be added unprotected
- The generated assertion is non-vacuous before E5-04: a registered protected probe fixture rejects an unauthenticated request and accepts an authenticated one
- Every authenticated admin request carries the single operator actor, so every later admin action can audit a human actor
- Admin routes are excluded in `robots.txt` and unlinked from the public site
- **No authentication response contains a raw IP address, credential, TOTP or token**
- `ADMIN_CREDENTIAL` and `ADMIN_TOTP_SECRET` are validated at boot, documented, test-only locally and live only in the production secret manager; no value is committed
- No user system, permission matrix, password or session is built

**Tests:** RFC 6238 vector and clock-window cases · both-factor rejection matrix · fail-closed middleware · non-vacuous protected probe · generated registry/filesystem/auth reconciliation · actor propagation · response-content assertion · robots/unlinked assertion · configuration validation.
**Docs:** `docs/features/admin.md` · `docs/api/README.md` · `docs/security/threat-model.md#t7--admin-compromise` · `docs/architecture/modules.md` · `infra/ENV.md`

### E5-04 — The flag review queue
**Model:** Tier A — High · **Priority:** High · **Flag:** — · **Area:** admin

**Build:** Behind E5-03a's authentication boundary, `GET /api/admin/fraud` and `POST /api/admin/fraud/:id` — open flags with their evidence, dismiss or uphold. Batch-capped, audited. Dependency ordering founder-authorised 2026-09-16.

**Acceptance criteria:**
- Open flags list with enough detail to decide **without opening the database**
- Dismiss and uphold are both audited with an actor
- The list is batch-capped and ordered by a useful priority, not by insertion
- **No response contains a raw IP address or a token**

**Tests:** Both outcomes audited · batch cap · the response-content assertion.
**Docs:** `docs/features/admin.md` · `docs/modules/fraud.md`

### E5-05 — Disqualification, audited, with the published rule
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this tier:** it is irreversible-feeling from the outside, it affects a prize, and it must be defensible afterwards.

**Build:** Upholding a flag sets `disqualified`, rejects the referrer's edges, and voids their referral-derived entries — **all audited.** Reversal is possible and equally audited, and **restores the edges the disqualification rejected.** Founder-authorised 2026-09-16: defer publication of the disqualification rule to E7-02; no standalone rule copy is published in this ticket because P4 is outstanding and `giveaway.open` remains off until P4/P5. Since 2026-09-25 (ADR-026) E7-02 is the single global rules page.

**Acceptance criteria:**
- **`disqualified` is reachable only through `review(_, 'upheld')` with an actor** — asserted over every write site
- Rejecting a referrer's edges **changes no referred subscriber's status** — nobody is punished for their referrer
- Their referral-derived entries are voided; **the entries of the people they referred are not**
- Reversal restores the rejected edges and is audited
- **Deferred to E7-02:** the rule is published on the global rules page before `giveaway.open` can be enabled

**Tests:** The single-path assertion · the referred-subscriber isolation · the entry-voiding scope · reversal restoring edges.
**Docs:** `docs/features/fraud-review.md` · `docs/modules/fraud.md`

### E5-06 — Leaderboard integrity
**Model:** Tier A — Medium · **Priority:** High · **Flag:** — · **Area:** backend

**Build:** Exclude flagged and disqualified subscribers from the leaderboard snapshot and from prize ranking. **Excluded, not greyed out** — a visibly penalised account invites an argument the campaign does not need.

**Acceptance criteria:**
- Flagged and disqualified subscribers **do not appear in the snapshot at all**
- Their exclusion does not leave a gap in the rank sequence
- The exclusion applies to prize ranking as well as display
- **No response reveals that a specific account was excluded**

**Tests:** Exclusion from snapshot and ranking; rank contiguity; the no-disclosure assertion.
**Docs:** `docs/features/leaderboard.md`

### E5-07 — The top-20 review gate
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** this is the last human checkpoint before real money is given away, and a procedural version of it will be skipped under time pressure.

**Build:** Rank the raw, non-voided `giveaway_entry` ledger directly (including flagged accounts; this is not E6's anonymised snapshot) and record a human actor and outcome for every account in the top 20. Expose a **server-side** `top-20 reviewed and current` precondition. Not a checklist — E7-05's draw/publish path must call this precondition before recording or publishing an award. A changed top-20 membership invalidates the review and requires a re-check.

**Scoping/deferred seam (founder-authorised 2026-09-17):** E5-07 provides the ranking, review workflow and precondition now, using seeded `giveaway_entry` rows. E7-05 owns wiring that precondition into draw/publish; E5-07 does not build E7-03's `accrue()` or E7-06's award record. This follows E3-08's deferred-surface pattern under standing rule 20.

**Acceptance criteria:**
- **An award cannot be recorded until the top 20 are reviewed** — enforced server-side, not by UI order
- The review records an actor and an outcome per account
- A change in the top 20 after review **invalidates the review** and requires a re-check
- The gate is audited

**Tests:** The cannot-award-without-review assertion · review invalidation on a changed top 20.
**Docs:** `docs/features/giveaway.md` · `docs/security/threat-model.md#t2--referral-fraud-discredits-the-leaderboard`

---

## Epic E6 — Leaderboard, survey and member area

**Goal:** the three surfaces that keep a verified subscriber engaged, each built so it can be switched off without breaking a page. *5 tickets.*

**Exit criteria:** the leaderboard serves from a cached snapshot under load, the survey writes back, `/me` shows only the bearer's data, and every one of them degrades gracefully with its flag off.

### E6-01 — Leaderboard snapshot
**Model:** Tier B — Medium · **Priority:** High · **Flag:** `leaderboard.public` · **Area:** backend
**Why this tier:** this is the one route a viral spike can hammer, on a box with hard memory limits and no swap.

**Build:** A job recomputing the ranked, **anonymised** snapshot every five minutes into an in-process cache with an `as_of` timestamp. Deterministic tie-breaking by earliest verification. Flagged and disqualified excluded.

**Acceptance criteria:**
- **The public route reads only the snapshot** — asserted by a test that fails if the route touches `subscriber`
- **No email address, country, referral code or exact signup time is in the snapshot**
- **Pending and `expired` rows never appear in the snapshot** — asserted; this is E3-08's deferred ranking-exclusion assertion, owned here (standing rule 20)
- Ties break deterministically; **the board does not shuffle between refreshes**
- **A stopped job leaves the last good snapshot serving**, with its age visible
- The snapshot computation is batch-safe and does not hold the full table in memory

**Tests:** The route-isolation assertion · anonymisation over the response shape · the pending/expired-exclusion assertion · tie determinism across repeated computations · stale-snapshot serving.
**Docs:** `docs/features/leaderboard.md` · `docs/architecture/adr/024-no-dark-patterns.md`

**Shared-snapshot amendment (founder-authorised 2026-09-30):** E8-07 persists the E6-01 computation as the single source shared by the site and weekly email. Maintenance refreshes it every five minutes regardless of `leaderboard.public`; the web process loads the latest persisted row into its in-process cache. The public route remains cache-only. The previous in-process computation is superseded by this amendment, not a second ranking source.

### E6-02 — The leaderboard island and the kill switch
**Model:** Tier A — Medium · **Priority:** High · **Flag:** `leaderboard.public` · **Area:** frontend

**Build:** The third and final island. Renders the anonymised public snapshot with its `as_of` timestamp. **With the flag off, the section is absent from the page** — not broken, not empty-stated. It does not identify a visitor, read or validate a `status` token, or derive personal content from the public snapshot.

**Scope move (founder-authorised 2026-09-21):** the earlier own-rank clause moved to the authenticated `/me` surface. E6-04 authenticates the bearer with the `status` token; E6-05 computes and renders that subscriber's own rank server-side against the referral ordering through the shared `ReferralService.status` result. It is gated by `member.dashboard`, independently of `leaderboard.public`. E6-02 remains anonymous and reads only E6-01's snapshot.

**Acceptance criteria:**
- **Flipping the flag off removes the section within the flag TTL, with no deploy** — drilled, not assumed
- The snapshot age is visible
- **The count shown is the count in the snapshot** — no inflation, no offset, no "approximately"
- A short board renders short; **it is never padded**
- This is the **third** island; the build output confirms no fourth

**Tests:** The flag-off drill · the island-count assertion · the short-board case.
**Docs:** `docs/features/leaderboard.md` · `docs/modules/flags.md`

### E6-03 — Survey capture and write-back
**Model:** Tier A — Medium · **Priority:** High · **Flag:** `survey.enabled` · **Area:** backend

**Build:** The two questions on the verification success page, validated against a **versioned** question set, stored as `survey_response`, with `category_preference` denormalised onto the subscriber because that is the handoff field.

**Acceptance criteria:**
- Answers validate against the versioned set, and **the version is stored**
- **A version change never rewrites earlier responses**
- `category_preference` is written to the subscriber
- **Skipping is a first-class outcome with no follow-up prompt**
- An unverified subscriber cannot submit
- A resubmission replaces and is audited

**Tests:** Version handling across a change · the skip path · the unverified rejection · resubmission audit.
**Docs:** `docs/features/survey.md`

### E6-04 — The signed status link
**Model:** Tier B — Medium · **Priority:** High · **Flag:** `member.dashboard` · **Area:** security
**Why this tier:** it is the only route that renders one person's data, with no session behind it.

**Build:** `/me?t=` using the `status` token purpose. **No password, no session, no cookie.** An expired link offers a one-click re-send, rate-limited. The authenticated subscriber identity is the only identity E6-05 may use to request the bearer's own rank; the public leaderboard and `leaderboard.public` flag are not involved.

**Acceptance criteria:**
- **A tampered token and an expired token produce the identical response**
- **The page renders only the bearer's own data** — asserted
- **No cookie and no session is created**
- Re-request is one click and rate-limited
- **The forwarded-link exposure is documented as accepted** in the feature spec, not discovered in review

**Tests:** Tamper/expiry equivalence · a cross-subject access attempt · the no-cookie assertion.
**Docs:** `docs/features/member-status.md` · `docs/modules/verification.md`

### E6-05 — The member dashboard
**Model:** Tier A — Medium · **Priority:** Medium · **Flag:** `member.dashboard` · **Area:** frontend

**Build:** The `/me` content: status, confirmed referrals, **the authenticated subscriber's own rank**, tier, wave, entries and eligibility, the referral link with a copy control, the survey re-answer path, and unsubscribe. The referral section renders from `ReferralService.status`; if that shared result does not yet expose own rank, this ticket adds it there as the single source, computed server-side against the referral ordering for E6-04's authenticated subscriber. Own rank is gated by `member.dashboard`, not `leaderboard.public`. **With the flag off, the equivalent information is in email** — this is cut-list item 3. Referral-status rendering ownership assigned here by founder authorisation on 2026-09-14; own-rank ownership moved here by founder authorisation on 2026-09-21.

**Acceptance criteria:**
- Every field comes from the **one shared status computation** used by the emails
- The `/me` referral section renders directly from `ReferralService.status`
- The visitor's own rank is computed server-side for E6-04's authenticated subscriber and is independent of `leaderboard.public`
- **The held-versus-settled reward distinction is stated plainly**
- The copy control works without a permanent island — a minimal inline handler, not a fourth island
- **With the flag off, the welcome and weekly emails carry the same information** — tested
- Renders in both themes and passes the accessibility gate

**Tests:** Parity with the email surfaces; the flag-off fallback; accessibility.
**Docs:** `docs/features/member-status.md`

> **Amended by S-01 (2026-09-25).** The country-based `giveaway_eligible` value this ticket rendered is removed, and `/me` gains the marketing on/off control required by ADR-027. S-01 owns both changes.

---

## Standalone ticket — outside every epic

### S-01 — Align the built campaign with the Hong Kong giveaway strategy
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** it removes a collected field and adds a consent record across the only public write path, the schema, verification and `/me`. Those are privacy properties that are expensive to get subtly wrong.

**Founder-authorised 2026-09-25.** Implements the built-code consequences of **ADR-026** (one global giveaway under Hong Kong law, with no country collected, no per-country rules, 18+ and one person per registration, prize limits, and location checks only at award time) and **ADR-027** (joining and entering are separate from marketing consent). **Merge it before any E7 ticket starts.** Branch: `feat/S-01-hong-kong-giveaway-alignment`. The docs were updated with the plan change on 2026-09-25. This ticket keeps them true and fixes any doc it finds still stale (standing rule 18).

**Build — remove what ADR-026 retires:**
1. **Signup form and landing page** (built in E2-06, E3-04 and E3-05): remove the country dropdown, the Canada region field and its CSS `:has()` reveal, the `CF-IPCountry` prefill in `src/pages/index.astro`, `src/copy/country.ts`, and the country and region wording in `src/copy/signup.ts` (`invalidInput`, `countryRequired`, `regionRequired`).
2. **Signup route and subscriber module** (E3-02, E3-04): stop reading, validating and storing `country` and `region` in `src/pages/api/signup.ts` (including the `CANADA_COUNTRY_CODE` check), `src/server/subscriber/signup.ts` and `src/server/db/subscriber.ts`. A request that still sends either field is handled exactly like one that does not, and neither value is stored.
3. **Geo module and landing cache:** delete `src/server/geo`. Remove the country header from `landingCacheVary` in `src/server/cache/landing.ts`, so the landing cache varies by flag generation alone. Keep the header scan, rewritten to assert that **nothing** reads `CF-IPCountry`.
4. **Fraud review** (E5-04): remove `country` from the review-queue item in `src/server/db/fraud-review.ts` and `src/server/fraud/review.ts`.
5. **`/me` and the shared status** (E6-05): remove `giveawayEligible` from `ReferralService.status` (`src/server/referral/service.ts`, `src/server/referral/status.ts`, `src/server/db/referral.ts`), and remove the eligibility row and its copy from `src/pages/me.astro`. The entries count stays.
6. **Database:** one forward-only migration (the next number, `0023`). It drops `subscriber.country`, `subscriber.country_detected`, `subscriber.region` and `subscriber.giveaway_eligible`, and drops `giveaway_entry.jurisdiction`. It narrows the `giveaway_entry.method` check to `base` and `referral`, and **refuses to run if `giveaway_entry` has any row** (E7 has not been built, so it must be empty). It adjusts every grant that referenced a dropped column. `subscriber.giveaway_rules_version` stays, with the meaning given in `docs/data/model.md`.
7. **Tests:** delete the tests that exist only for retired behaviour (`test/country-selector-rendered-page.test.mjs`, `test/signup-region.test.ts`, `test/geo-suggest-country.test.ts`). Update every test and fixture that sends or asserts `country` or `region` (signup form, route and subscriber tests, fraud, referral, leaderboard and rendered-page tests, and `test/fixtures/interface-primitives`). **Never weaken an unrelated assertion to get green.**

**Build — add what ADR-027 requires:**
8. **Signup form:** an optional, **unticked** marketing opt-in checkbox whose wording comes from the copy layer and carries a version, visually separate from the submit action. Next to the submit button, the statement "Open to people aged 18 and over." from the copy layer. No other new field.
9. **Signup route:** accept `marketing_opt_in`. On a new or `pending` row, a ticked box sets `marketing_opt_in_pending` and `marketing_opt_in_pending_version` to the wording version shown. A later ticked submission on a still-pending row overwrites the pending version with the newer one. It never touches an existing confirmed consent, and it never changes the response: the identical accepted response and the no-membership-oracle property are preserved.
10. **Subscriber schema** (same migration): add `marketing_consent_at`, `marketing_consent_version`, `marketing_consent_source` (`signup` or `member_status`), `marketing_opt_in_pending` and `marketing_opt_in_pending_version`. Check that the first three are all null or all set, and that `marketing_opt_in_pending` is true exactly when `marketing_opt_in_pending_version` is not null. Add the application grants. **Founder-authorised 2026-09-25:** the pending-version column preserves the wording actually shown at signup before consent takes effect.
11. **Verification** (E3-07): in the same transaction that sets `verified`, a pending opt-in becomes consent (source `signup`), copying `marketing_opt_in_pending_version` to `marketing_consent_version`, clearing both pending fields and auditing `consent.marketing_granted`. An unticked signup verifies exactly as before. Do not read the version from the audit log or use the current wording version at verification time.
12. **`/me`** (E6-05): show the current marketing preference and an on/off form posting to `POST /api/me/marketing`. The form is authenticated by the E6-04 status token, Turnstile-protected (extend the third-party gate's allowlist scope to this form) and rate-limited. A grant sets the consent fields with source `member_status`. A withdrawal clears them. Each is audited as `consent.marketing_granted` or `consent.marketing_withdrawn`. **Neither touches status, referral edges, wave or entries.**
13. **Audit:** add both consent actions to the required set. A failure to record either raises an error, so consent never changes without its evidence.

**Acceptance criteria:**
- **No country, region or location field exists** on the signup form, in the signup route's accepted fields, in `subscriber`, in `giveaway_entry` or in any response. A request carrying `country` or `region` succeeds and stores neither
- **Nothing reads `CF-IPCountry`** — the scan asserts zero readers, and the landing cache key varies only by flag generation
- The migration is forward-only, refuses to run when `giveaway_entry` has rows, and passes the migration audit
- **Signup and verification behave identically whether the marketing box is ticked or not** — waitlist status, referral code, wave and future entries never depend on it (GDPR Art. 7(4))
- The marketing box renders **unticked**, with versioned wording from the copy layer
- A ticked signup has **no marketing consent until verification**; verification records and audits it in the same transaction
- `/me` shows the current preference. Grant and withdrawal each write the consent fields and an audit event, and **withdrawal leaves status, referral edges, wave and entries untouched**
- The `/me` marketing route is Turnstile-protected and rate-limited, and gives the identical response for a tampered or an expired token
- The 18+ statement renders next to the submit button, from the copy layer
- `/me` no longer shows an eligibility row; the entries count still shows
- The fraud-review queue item no longer carries `country`
- Every retired test is removed or rewritten, no unrelated assertion is weakened, and lint, typecheck, test and build are green

**Tests:** The no-location assertion over form, route, schema and responses · the zero-reader `CF-IPCountry` scan · the migration (drops, consent check constraints, refusal with rows present) · ticked-versus-unticked signup-and-verify equivalence · consent recorded only at verification · the pending version is written at signup and copied into consent at verification even if the current wording version changes between them · `/me` grant and withdrawal with the untouched-entries assertion · tampered/expired token equivalence on the marketing route · 18+ copy presence · the rendered-page privacy gates still clean.
**Docs:** `docs/architecture/adr/026-global-giveaway-hong-kong-law.md` · `docs/architecture/adr/027-entry-separate-from-marketing-consent.md` · `docs/legal/compliance.md` · `docs/data/model.md` · `docs/api/README.md` · `docs/features/signup.md` · `docs/features/member-status.md` · `docs/modules/platform.md`

---

## Epic E7 — Giveaway

**Goal:** one global prize draw under Hong Kong law (ADR-026) that is honest in its mechanics and can be reproduced when someone asks. *6 tickets.*

**Exit criteria:** the single rules page is published and immutable per version; entries accrue idempotently for verified people with the rules version and hash they entered under; the free entry route is disclosed; and a draw reproduces from its recorded seed with a reserve list, followed by award-time checks.

**Requires S-01 merged first.** **Not blocked on P4:** the founder supplied it in full on 2026-09-25. Bundle contents and the sanctions list are deliberately not blockers (ADR-026). **P5 gates turning `giveaway.open` on.** **Implementation order: E7-02 → E7-01 → E7-03 → E7-04 → E7-05 → E7-06**, because E7-02 is the source of `rules_version`.

### E7-01 — Entry eligibility: verified, 18+, one person
**Model:** Tier A — Medium · **Priority:** Highest · **Flag:** `giveaway.open` · **Area:** backend

**Build:** The single eligibility rule for the global giveaway (ADR-026), in `src/server/giveaway`. `isEligible(subscriberId)` returns true only when the subscriber is `verified` and the giveaway is open. **There is no location input:** the function takes no country, region or header. The 18+ requirement is a rules condition confirmed with provisional winners at award time (E7-06), not collected at entry. One registration per natural person is enforced by the existing normalisation and fraud controls (E3-01, E5).

**Acceptance criteria:**
- **The eligibility function has no location parameter, and a scan finds no location read in eligibility or entry accrual paths**
- `pending`, `expired`, `unsubscribed`, `bounced` and `disqualified` subscribers are not eligible — a table test covers every status
- **Entry never depends on marketing consent** — asserted with consent absent and with it present (ADR-027)
- With `giveaway.open` off, `isEligible` returns false for every subscriber and the waitlist is unaffected

**Tests:** The status table · the no-location scan · consent independence · the flag-off path.
**Docs:** `docs/architecture/adr/026-global-giveaway-hong-kong-law.md` · `docs/modules/giveaway.md` · `docs/legal/compliance.md#4-giveaway--one-global-draw-under-hong-kong-law`

**Scope amendment (founder-authorised 2026-09-25):** stamping `subscriber.giveaway_rules_version` on first entry, and the 'nothing accrues with the flag off' assertion, moved to E7-03, which owns `accrue()`. E7-01 is limited to the eligibility decision.

**Location-scan clarification (founder-authorised 2026-09-27):** The no-location scan covers eligibility and entry accrual paths, not the whole `src/server/giveaway` directory. E7-06 must collect country of residence from provisional winners in that module after the draw. Its separate winner-only test asserts that boundary; eligibility and entry still never read location.

### E7-02 — The global rules page (Hong Kong law)
**Model:** Tier A — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** `/giveaway/rules`, built from one content file carrying every section listed in `docs/legal/compliance.md#4`: eligibility (18+, one registration per person, excluded persons), entry methods including the free route and how referral entries work, the entry period in UTC, the draw date and method, the odds basis, the prize description with approximate retail value and substitution clause, taxes and delivery, award-time verification (age, sanctions, country of residence with no postal address, the Canadian skill-testing question and the response deadline), the disqualification rule, winner publicity, governing law (Hong Kong) and the promoter's identity. **Each published revision gets an immutable `rules_version`** in the form `VAL-GW-<campaign>-<YYYYMMDD>-r<N>`, a SHA-256 of its rendered content, and a permanent URL at `/giveaway/rules/<rules_version>`. `/giveaway/rules` always serves the current version. Any text change creates a new revision; no revision is ever overwritten.

**Deferred assertion from E5-05 (founder-authorised 2026-09-16):** this ticket publishes the disqualification rule, and it must be on the page before `giveaway.open` can be enabled.

**P4 inputs (2026-09-25):** transcribe the founder-approved text in `docs/prerequisites/p4-rules-page-draft.md`. Bundle contents may stay "to be announced".

**Acceptance criteria:**
- **Every required section is present** — schema-validated; a missing section or a placeholder marker **fails the build**
- **Each prize's stated approximate retail value is €449 or less, and the pool is below US$5,000 at the conservative euro-to-dollar rate recorded in the content file** — validated at build time, so a content file that breaks the ADR-026 limits fails the build
- **Bundle contents may be "to be announced"**: the page then states the prize by value and says the products will be listed before the draw. Dummy products are allowed only in test fixtures — a scan asserts the production content file lists none
- **Governing law is Hong Kong, and the promoter is the Hong Kong company, named with its legal identity**
- The page states "No purchase necessary", 18+, one registration per person, one prize per person, the ADR-026 odds wording, that winners pay any local taxes, and the award-time checks
- **Every revision is immutable at its versioned URL, and its recorded SHA-256 matches the bytes served** — asserted
- The current `rules_version` and hash are available to the server from the same source that renders the page
- Prose is in content files, never inline; structured data validates; pages are **retained, not redirected**, at store launch

**Structured-data ownership (founder-authorised 2026-10-03):** E9-06 fulfils this ticket's outstanding "structured data validates" criterion for the current rules page and every published revision. The published rules content and recorded article hashes remain unchanged.

**E11-04 revision (founder-authorised 2026-10-09):** `VAL-GW-LAUNCH-20261009-r1` removes only the now-false Article 27 representative sentence from the 2026-10-01 text. Both earlier revisions remain immutable and reachable. The current URL and entry stamping use the new revision.

**Tests:** Section completeness · the prize-limit build-failure fixture · the placeholder fixture · the "to be announced" rendering and the no-dummy-products scan · revision immutability and hash match · the required-statement checks.
**Docs:** `docs/legal/compliance.md` · `docs/architecture/adr/026-global-giveaway-hong-kong-law.md` · `docs/features/legal-and-dsr.md` · `docs/ops/launch-cutover.md`

**Wording correction (founder-authorised 2026-09-25):** 'address' in the award-time verification list here, in E9-03 and in `docs/legal/compliance.md#4` changed to 'country of residence, no postal address', to match ADR-026.

### E7-03 — The entry ledger
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** `giveaway.open` · **Area:** backend

**Build:** `accrue()` writes `giveaway_entry` with `rules_version`, `rules_sha256` and `source_edge_id`, and is idempotent through the unique constraint. In the same transaction as a subscriber's first accrual, it writes the current global `rules_version` to `subscriber.giveaway_rules_version` once and never overwrites it. One base entry on verification, plus one entry for each confirmed referral (a unique referred person who verifies). A forward-only migration adds `giveaway_entry.rules_sha256` as not-null, with its constraint, and grants the application permission to update `subscriber.giveaway_rules_version` (standing rule 19).

**Acceptance criteria:**
- **No entry accrues for a subscriber E7-01 finds ineligible**
- **A retry never double-credits** — asserted under genuine concurrency against a real database
- Every accrual stores the `rules_version` and `rules_sha256` in force
- The current global rules version is stamped on the subscriber's first accrual only, and never overwritten
- **Entries already accrued keep their rules version when the rules change** — asserted
- With `giveaway.open` off, nothing accrues
- Voiding a referrer's entries **leaves the entries of the people they referred intact**

**Tests:** Concurrent double accrual · the ineligible rejection · rules version stamped on first accrual only, never overwritten · the flag-off path · a mid-campaign rules-revision scenario · the voiding scope.
**Docs:** `docs/modules/giveaway.md` · `docs/data/model.md#giveaway_entry`

**Scope amendment (founder-authorised 2026-09-25):** receives from E7-01 the one-time stamping of `subscriber.giveaway_rules_version` on first accrual (never overwritten), its column grant, and the 'nothing accrues with `giveaway.open` off' assertion.

**Rules-based entitlement and reconciliation (founder-authorised 2026-09-26):** A `verified`, non-disqualified subscriber whose `verified_at` falls within the published entry period (from 00:00 UTC 1 October 2026, or the waitlist's later go-live, through 23:59:59 UTC 1 March 2027) is entitled to one base entry and to one referral entry per edge confirmed within that period. The flag controls when entries are written, not whether qualifying verification and confirmation events earn them. While `giveaway.open` is on, E7-03 accrues at verification and runs a batch-capped, idempotent reconciliation when the flag turns on and on a schedule while it remains on. Backfilled entries use the current rules version and hash when written; the subscriber's first rules version remains write-once. Every run audits its counts as `giveaway.entries_backfilled`. Verification or confirmation after the close never accrues, and nothing accrues while the flag is off. Tests cover the flag-off cohort after reopening, rerun idempotency, close cutoff, disqualification and the batch cap.

**Launch-time implementation decision (founder-authorised 2026-09-26):** Record the actual UTC waitlist go-live timestamp in validated `WAITLIST_LIVE_AT` configuration at launch. The effective entry start is the later of that timestamp and 00:00 UTC 1 October 2026. Production refuses to enable `giveaway.open` until this value is set; it does not require the flag to be enabled before the first signup.

### E7-04 — The free entry route and its disclosure
**Model:** Tier A — Medium · **Priority:** Highest · **Flag:** `giveaway.open` · **Area:** backend

**Build:** **There is no separate AMOE endpoint** (ADR-026, ADR-027). The ordinary verified signup is the free entry route, and this ticket proves and discloses it. A direct signup with no referral, no purchase and no marketing consent receives the same one base entry as anyone else. Every base and referral ledger row is exactly one unit, enforced by a validated database check constraint. A "No purchase necessary" line, with a link to `/giveaway/rules`, sits next to the primary signup call to action and beside every giveaway claim, from the copy layer.

**Acceptance criteria:**
- **Entry is reachable without a referral, without a purchase and without marketing consent** — asserted end to end
- **Every ledger row is one unit** — base and referral accrual each produce one row with `entries = 1`; the database rejects any other value, including during migration validation
- The disclosure renders next to the primary call to action and links to the current rules page
- No `POST /api/amoe` route exists, and the `amoe` method value is absent (S-01 removed it)

**Tests:** End-to-end entry with no referral and no consent · one-unit base and referral rows and constraint validation · disclosure presence · route absence.
**Docs:** `docs/features/giveaway.md` · `docs/legal/compliance.md`

**Founder-authorised 2026-09-26:** E7-04 proves the ledger side of equal weight. A forward-only migration adds and validates a check constraint requiring `giveaway_entry.entries = 1`; tests assert one unit for both base and referral accrual and database rejection of any other value. The assertion that draw selection treats base and referral rows indistinguishably moves to E7-05.

### E7-05 — The reproducible draw
**Model:** Tier B — **Extra High** · **Priority:** Highest · **Flag:** `giveaway.open` · **Area:** backend
**Why this tier:** a draw that cannot be reproduced cannot be defended, and this is the moment the campaign hands prizes to real people who will ask how it was decided.

**Build:** `POST /api/admin/draw`. Close entries and snapshot the non-voided entry ledger. **Record and commit the snapshot hash before the seed exists**, then derive the seed from an unpredictable source that is recorded with the draw and obtainable only after the commit. Select winners deterministically from the seed and snapshot, applying **one prize per person**: once a person is selected, their remaining entries leave the pool. In the same execution, produce an **ordered reserve list** for award-time replacements. **`reproduceDraw()` must return true before the result can be published.** A second execution is refused.

**Acceptance criteria:**
- **The draw reproduces exactly from its recorded seed and snapshot hash**, including the reserve list — asserted, and the publication path checks it
- **The snapshot hash is committed before the seed exists** — asserted from the recorded timestamps
- **A result that does not reproduce cannot be published** — enforced in code
- **A second execution is refused**; replacements come only from the reserve list
- **No person wins more than one prize** — asserted
- **The draw refuses to execute unless the current rules revision lists the bundle contents** — so a "to be announced" prize can never be awarded
- Selection is proportional to entries and **verifiably so** — tested statistically over a seeded run
- Base and referral ledger rows are indistinguishable to selection; every row has equal draw weight — asserted by the seeded proportionality test
- The top-20 review gate (E5-07) must have passed
- The whole execution is audited with an actor

**Tests:** Reproduction including reserves · commit-before-seed ordering · refusal while bundle contents are unannounced · refusal to publish on a mismatch · refusal of a second execution · one prize per person · a seeded statistical proportionality test · the review-gate precondition.
**Docs:** `docs/modules/giveaway.md` · `docs/features/giveaway.md`

**Founder-authorised 2026-09-26:** The seeded proportionality test also asserts that every ledger row has equal weight in the draw: selection is proportional to the number of rows a person holds, with base and referral rows indistinguishable. E7-04 enforces one unit per row in the database.

**Founder-authorised 2026-09-26 — randomness source:** E7-05 uses the public drand beacon, with no local seed fallback. The committed record includes the non-voided ledger snapshot hash, commit time, configured drand chain hash and the first round scheduled at least five minutes after that time. If the round already exists at commit, abort and recommit. Once published, fetch the target round from at least two configured relays and verify its signature against the configured chain public key with the official drand JS client. Derive `SHA-256(snapshot_hash || round_number || round_randomness)` and record the round, randomness, signature, chain hash and relay on `giveaway_draw`. A fetch or verification outage leaves the draw pending with bounded retries and an operator alert; there is no locally generated seed. `reproduceDraw()` verifies the recorded signature offline. Changing the source needs a founder decision and a rules revision. Tests cover future-round commitment, a recorded real-round seed fixture, signature rejection, outage and alert behavior, and offline reproduction. The drand client is server-only.

### E7-06 — Award-time checks, notification and the award record
**Model:** Tier B — Medium · **Priority:** High · **Flag:** `giveaway.open` · **Area:** backend
**Why this tier:** it is the only place the campaign collects any location, and it runs the sanctions check before a prize is delivered.

**Build:** Notify provisional winners, with notification idempotent on its business key. Then collect **from provisional winners only**, through a status-token-authenticated, Turnstile-protected form: their country of residence and confirmation that they are 18 or over. **No postal address:** prizes are Valstara digital goods, delivered electronically. **Screen the country against the sanctioned-jurisdiction list**, which is configuration rather than code. A winner resident in Canada must answer a skill-testing question correctly. A provisional winner who fails a check, or does not respond by the deadline stated in the rules, is replaced by the next reserve from E7-05, never by a new draw. Record the award against the entry snapshot that produced it, and apply the ADR-026 substitution path when a product is unavailable: the winner first chooses replacement products so the bundle keeps at least its stated retail value, and if they want none, the promoter pays the unavailable product's retail value in cash, as a last resort. A product that isn't available in the winner's region follows the same substitution path. Winner publicity follows the rules, and any photograph or testimonial needs separate, optional permission. This ticket creates `giveaway_award`, with its constraints, grants and retention (standing rule 19).

**Acceptance criteria:**
- **Only a provisional winner's country of residence is collected, and no postal address** — asserted; no other path stores location
- **A winner in a sanctioned jurisdiction is replaced from the reserve list**, and the list is configuration — asserted. **An empty list is valid** (the founder adds it later) and must not fail an award
- A winner resident in Canada cannot be confirmed without a correct skill-testing answer
- Missing the response deadline, or failing the age confirmation, moves the prize to the next reserve — tested with an injected clock
- **The award record references the entry snapshot that produced it**, not the current state
- The substitution path is implemented in its three steps — replacement products chosen by the winner keeping at least the stated retail value, then cash for the unavailable product only if the winner declines — because the rules page promises it
- Every award, replacement and check outcome is audited; publicity consent is separate and optional

**Tests:** Winner-only collection · sanctions replacement, including an empty list · the Canadian skill-testing question · deadline expiry with an injected clock · the snapshot reference · idempotent notification · the substitution path.
**Docs:** `docs/features/giveaway.md` · `docs/legal/compliance.md#4-giveaway--one-global-draw-under-hong-kong-law` · `docs/data/model.md`

**Notification scope (founder-authorised 2026-09-27):** "Notify provisional winners" means queueing only in E7-06, following the E3 verification and status-link precedent. Insert a `queued` `email_send` row through `src/server/db` with a deterministic business key per provisional winner per draw; `uq_email_send_business_key` makes concurrent repeats no-ops. Operational dispatch belongs to E8-01. The response deadline starts at the recorded notification time, using the injected clock. E7-06 does not build `src/server/email`, `queue()`, `dispatch()`, a provider or a template renderer.

**Substitution source (founder-authorised 2026-09-27):** A founder-approved award catalog in this repository is the authority for each bundle product's retail value and regional availability and for eligible replacement products. The award flow validates choices and cash amounts against that catalog. It may remain empty until the founder lists the bundle contents, but an award requiring product checks cannot proceed without approved entries.

**Substitution timing (founder-authorised 2026-09-27):** The 14-day response window applies only to the Section 9 checks: age, country of residence and, for Canada, the skill-testing answer. Passing confirms the award against its snapshot. An unavailable bundle product opens a separate substitution offer on the confirmed award, with a configurable 14-day deadline from the recorded offer time. A winner may choose catalog-validated replacement goods so the bundle retains at least its stated retail value, or explicitly decline for cash equal only to the unavailable product value. No choice by the offer deadline settles that same cash amount. None of these substitution outcomes forfeits the award or advances to a reserve. Audit the offer, choice, decline and expiry-to-cash. Test expiry with an injected clock.

---

## Epic E8 — Email

**Goal:** verification mail that arrives, and campaign mail that cannot damage it. *10 tickets.*

**Exit criteria:** both domains authenticate, a real-browser signup receives its delivered verification email and produces a verified subscriber, the weekly seed harness is scheduled with its spam alert drilled, and the quota projection alerts a week ahead.

**Seed and rendering evidence moved (founder-authorised 2026-09-29):** a seed test landing in the inbox at all four major providers is live sending from `send.valstara.com`, and live sending keys stay off local machines until E12-07 (`infra/ENV.md`). The first live inbox landing and the manual rendering check in real email clients are therefore both E12-07's, not E8 exit criteria.

**Scope change (founder-authorised 2026-09-27, ADR-028):** E8-08, the SubSlush migration send, is removed. `subslush.com` is kept fully separate from Valstara's domain, DNS and email providers, and the founder sends the one announcement to existing SubSlush customers manually, outside this system. Nothing in E8 builds, tests or authenticates anything for it. The remaining ticket numbers are unchanged.

**P1 satisfied 2026-09-27 (founder-authorised).** Sender-reputation warming continues and is evidenced at E11-08/E12-07.

### E8-01 — The email service
**Model:** Tier B — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** two of the campaign's three unrecoverable failures live in this module, and both of them are silent.

**Build:** `src/server/email` per `docs/modules/email.md`: `queue()` with a unique `business_key`, batch-capped `dispatch()` with backoff, suppression **re-checked at dispatch**, and the provider interface. **Broadcast (marketing) messages also re-check current marketing consent at dispatch** (ADR-027), so a withdrawal written after queueing still stops the send. **A send failure never rolls back or blocks the caller's transaction.** For each queued message, mint an `unsubscribe`-purpose token and bind it to its originating `email_send` row, which is the server-side source of its template. The required binding schema and constraints ship in this ticket with token minting.

**Acceptance criteria:**
- **One email per business key** — enforced by the database, asserted under genuine concurrency
- **A suppression written between queue and dispatch stops the send** — asserted by test
- **A marketing-consent withdrawal written between queue and dispatch stops a broadcast send**, and does not stop a transactional one — asserted by test
- Each unsubscribe token resolves its source template through its bound `email_send` row, never from caller input
- **A provider outage leaves the subscriber row committed** and the send queued — asserted
- Dispatch is batch-capped with bounded backoff, and a permanent failure raises an operator task
- The `Message` type requires a plain-text body. Dispatch refuses to send a message without a text alternative or a bound `unsubscribe` token. For a valid message, dispatch builds RFC 8058 `List-Unsubscribe` and `List-Unsubscribe-Post` headers from the bound token and a configured base URL, with no literal URL in code. **E6-06 proves the one-click route works; E8-03 supplies real plain-text alternatives for every template.**
- **No vendor SDK is imported outside `providers/`** — the boundary gate passes

**Tests:** Concurrent duplicate-key attempt · the queue-then-suppress race · the queue-then-withdraw race for broadcast versus transactional · unsubscribe-token binding to an `email_send` template · outage isolation · batch cap · backoff bounds · fixture messages proving dispatch refuses missing text or bound token and builds both RFC 8058 headers for a valid message.
**Docs:** `docs/modules/email.md` · `docs/architecture/adr/009-split-email-providers.md`

**Existing queue handoff (founder-authorised 2026-09-27):** E8-01 takes over every existing direct `email_send` insert for verification, status links and giveaway winner notifications, moving each onto `EmailService.queue()`. E7-06 only queues winner notification records; E8-01 owns their operational dispatch.

**Durable payload and staged dispatch (founder-authorised 2026-09-27):** Verify, status and unsubscribe tokens are base64url HMAC-SHA256 of their token ID under the required `EMAIL_TOKEN_SECRET`; only SHA-256 of the resulting token is stored. Rotation invalidates outstanding tokens. `email_send.payload` is not-null JSONB containing references only, with a database check forbidding email addresses, tokens and copy text. `email_send.unsubscribe_token_id` references an unsubscribe-purpose token minted at queue time. Legacy queued rows without reconstructible payload are marked `failed` with `last_error = 'legacy_unrecoverable'`. Dispatch reconstructs tokens and message content from references, reads the recipient, re-checks suppression and broadcast consent, and uses the business key as provider idempotency key. An unregistered provider or renderer leaves a row queued, consumes no attempt and appears in the health signal. E8-01 proves dispatch through injected fixture providers and renderers; the existing E1-11 direct test sender remains until E8-02 removes it. Tests additionally assert identical retry URLs, hash-only storage, payload rejection of personal data, and invalidation on secret rotation.

### E6-06 — Unsubscribe and preferences
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this tier:** a failed unsubscribe is a legal problem and a trust problem in the same moment.

**Build:** One-click unsubscribe (RFC 8058 `List-Unsubscribe-Post`) and a confirmable page. **Per ADR-027, unsubscribing from a marketing message withdraws marketing consent only** (an audited `consent.marketing_withdrawn` event); the person keeps their waitlist place and giveaway entries. Unsubscribing from a transactional message, or choosing "leave the waitlist" on the page, writes `suppression`. Consume the `unsubscribe`-purpose token and resolve its source template **server-side from the E8-01 token-to-`email_send` binding**, never from caller input. E8-01 owns the dispatch-time suppression re-check and its queue-then-suppress race assertion; E8-03 embeds this route's URL in every template. Founder-authorised reorder 2026-09-23: E8-01 → E6-06 → E8-03.

**Acceptance criteria:**
- **One click, no confirmation maze, no retention plea** — the copy rules forbid it and so does the law's spirit
- A marketing-message unsubscribe withdraws marketing consent, leaves waitlist status and giveaway entries untouched, and is audited
- A transactional-message unsubscribe or "leave the waitlist" writes one global suppression that applies to **both** providers
- The token is single-use per the verification module's rules
- Every unsubscribe is recorded with its source template resolved from the token binding
- A caller-supplied template value is rejected and cannot affect the recorded source

**Tests:** The one-click POST path · single-use consumption · marketing-only withdrawal leaving entries intact · cross-provider global suppression · source-template resolution from the bound `email_send` row, including rejection of a form-supplied template.
**Docs:** `docs/modules/email.md` · `docs/legal/compliance.md`

**Criterion ownership (founder-authorised 2026-09-27):** E6-06 proves the unsubscribe link actually works through its one-click POST tests. E8-01 builds and tests the bound-token headers; E8-03 embeds the route URL in each template.

**Recovery and member action (founder-authorised 2026-09-28):** A failed unsubscribe transaction emits a P1 `operator_task` alert containing `token_sha256` and request action, even if database lookup fails; bound IDs may then be null. The operator CLI applies by token ID or hash, requires `--action leave_waitlist` for an explicit leave task, and records its actor. `/me` offers its own Turnstile-first, rate-limited leave action authenticated by the reusable status token, using the same transactional suppression and audit service. An explicit leave also sets a verified subscriber's status to `unsubscribed` and stamps `unsubscribed_at` in that transaction, so leaving removes draw eligibility. The member page does not pass that status token to `/unsubscribe`.

### E8-02 — The Resend provider and domain authentication
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend

**Build:** `providers/resend.ts` on `send.valstara.com`, declaring its capabilities. Verify **SPF, DKIM and DMARC** for the domain as a startup or health check, not as a one-time manual step.

**Acceptance criteria:**
- **The sending domain is asserted in configuration and tested** — transactional mail cannot go out on the broadcast domain
- **SPF, DKIM and DMARC verification is a checked condition**, exported as a health result that E10-05 surfaces; a failure raises P1
- Capabilities are declared, not assumed
- The API key is validated at boot (E1-12) and appears in no log
- **Production configuration requires `RESEND_KEY_MODE=live`, no `RESEND_TEST_RECIPIENT`, and the From domain `send.valstara.com`; outside production, `RESEND_KEY_MODE=live` is rejected. The marker cannot prove the installed key's identity; E12-07 evidences a sending-only, domain-restricted key in the Resend dashboard.**

**Tests:** Domain assertion · exact configured DNS match · changed DKIM key · wrong return-path CNAME · missing DMARC · each production configuration rejection · valid production configuration boot.
**Docs:** `docs/modules/email.md` · `docs/engineering/ci-cd.md#campaign-open-sequencing`

**Provider registration (founder-authorised 2026-09-27):** Register the Resend provider with E8-01's dispatcher and remove the E1-11 direct test-mode sender at the same time, so no mail is sent twice.

**Health-result ownership (founder-authorised 2026-09-28):** E8-02 exports `domainAuthenticationHealth()` with per-domain SPF, DKIM and DMARC pass/fail, sanitized reason codes and `checkedAt` from an injected clock. Run it at startup; failure does not block boot, and instead logs a sanitized code and raises P1 through the existing alert path. E10-05 owns rendering this result in the admin health view.

**Production-key and DNS criteria (founder-authorised 2026-09-28):** Resend exposes no sandbox marker in an API key, so boot validates the explicit configuration marker and From-domain isolation described above; E12-07 verifies the actual key in the dashboard. Domain health uses public DNS without a domain-read credential and compares DKIM and both return-path CNAMEs exactly with non-secret configured expected values. It also requires the resolved send return-path TXT to start with `v=spf1`, and reports a present `v=DMARC1` policy, including valid `p=none`. Missing or mismatched records produce distinct sanitized codes and P1.

### E8-03 — The seven transactional templates
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** Verification, verification reminder, welcome, milestone reached, status link, giveaway entry receipt (entries, and a link to the immutable global rules version that governs them — no jurisdiction), and provisional winner notification. One shared layout, tokens where email clients support them, **plain-text alternative for every one.** All copy from the copy layer. The welcome and milestone templates render referral status from `ReferralService.status`, including a plain settled-versus-held distinction. Those renderings and the cross-surface parity assertion were assigned here by founder authorisation on 2026-09-14.

**Acceptance criteria:**
- All seven exist with plain-text alternatives
- **The verification mail says what it is in the first line** — its only job is one click
- **The milestone mail plainly states which reward is settled and which is held**
- The welcome and milestone referral sections render directly from `ReferralService.status`
- The email and `/me` renderings derive from one `ReferralService.status` result shape, so field-level divergence is impossible by construction
- **Subject lines are descriptive, not curiosity-baiting** — the copy rules bind here as on the site
- Every mail to a verified subscriber carries the status link; every mail carries a working one-click unsubscribe
- No forbidden copy string — the scan covers templates

**Tests:** Template rendering with plain-text parity · the copy scan over templates · required-element presence per template · parity between the email and `/me` renderings from one `ReferralService.status` result.
**Docs:** `docs/features/email-campaign.md` · `docs/brand/copy-rules.md#email-copy`

**Criterion ownership (founder-authorised 2026-09-27):** E8-03 supplies and tests a real plain-text alternative for every template. E8-01 requires a text body at the `Message` boundary and refuses to dispatch without one.

**Provisional winner notification (founder-authorised 2026-09-27):** E8-03's seventh template has a plain-text alternative, copy from the copy layer, a status link, the response deadline and a link to the governing rules version. E7-06 queues this notification; E8-01 dispatches it.

**Renderer registration (founder-authorised 2026-09-27):** Register the seven real renderers with E8-01's dispatcher. Until a renderer is registered, its queued rows remain queued without an attempt and are counted in the health signal.

**Status-link exemption and renderer contract (founder-authorised 2026-09-28; unsubscribe URL correction also authorised 2026-09-28):** Verification and verification-reminder mail have only the verify-link call to action, no `/me` status link, and still carry an unsubscribe link. The required-element test asserts the status link on the other five templates and its absence on these two. Extend E8-01's `TemplateRenderer.render()` input with `unsubscribePageUrl: string`. Dispatch builds the body confirmation-page URL (`GET /unsubscribe?t=…`) and the header one-click URL (`POST /api/unsubscribe?token=…`) once from the same bound token and configured base URL. The template receives only `unsubscribePageUrl`; it neither mints tokens nor builds unsubscribe URLs. Test every template's HTML and plain-text body link, the matching token in the `List-Unsubscribe` header, and that opening the page with GET does not consume the token. Update E8-01's fixture-renderer tests.

**Template-only scope (founder-authorised 2026-09-28):** E8-03 owns the seven renderers and tests them with fixture payloads. E8-03a owns the missing welcome, milestone and giveaway entry-receipt queue producers and their live event wiring.

### E8-03a — Transactional queue producers
**Model:** Tier B — Medium · **Priority:** Highest · **Flag:** `giveaway.open` (receipt only) · **Area:** backend

**Build:** Queue the three messages without existing producers through `EmailService.queue()` inside each triggering event's transaction. Each producer mints a `status`-purpose token and stores its `status_token_id` in a reference-only payload. Welcome queues once on the first transition to `verified` in E3-07, with business key `welcome:{subscriber_id}` and no flag. Milestone reached queues once per tier in E4-05's tier transition, with business key `milestone:{subscriber_id}:{tier}` and payload `{ tier, status_token_id }`; render time reads `ReferralService.status`. Giveaway entry receipt queues once per subscriber per rules version when the first entry under that version accrues in E7-03, with business key `giveaway-receipt:{subscriber_id}:{rules_version}` and payload `{ rules_version, status_token_id }`. It is behind `giveaway.open`; later entries under the same version queue nothing and appear on `/me`. The required reference-payload schema change ships with these producers.

**Acceptance criteria:**
- Each producer queues exactly one row per business key under genuine concurrency
- A queue failure never rolls back its triggering event
- Payloads contain no personal data
- With `giveaway.open` off, no receipt is queued
- E6-05's dashboard-flag-off welcome parity is proven end to end from verification to rendered mail

**Tests:** Concurrent duplicate-event test for each producer · triggering event commits on queue failure · one receipt per rules version and none for later entries · receipt flag-off path · E6-05 welcome parity end to end.
**Docs:** `docs/modules/email.md` · `docs/features/email-campaign.md` · `docs/data/model.md` (the three business-key formats).

### E8-04 — Rendering QA and seed tests
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** A **weekly automated seed test** into the four mailbox providers — Gmail, Outlook, GMX and Web.de — recording where each lands. The rendering pass across five clients (those four plus Apple Mail) is no longer part of this ticket: it is a manual check at E12-07 (see the note below).

**Acceptance criteria:**
- **The weekly seed test runs automatically and records inbox-versus-spam placement for each of the four providers** — proven against injected mailbox fakes; the first live run is E12-07's
- A seed test landing in spam **alerts** — this is one of the two silent-failure guards
- Results are exported as a health result that E10-05 surfaces

**Tests:** The seed harness itself; an induced spam-placement alert.
**Docs:** `docs/architecture/fallbacks.md#the-two-silent-failures` · `docs/ops/runbook.md`

**Health-result ownership (founder-authorised 2026-09-28):** E8-04 exports seed-test results as a health result; E10-05 owns displaying them.

**Evidence without live sending (founder-authorised 2026-09-29):** mail from `send.valstara.com` to a real inbox is live sending, and live sending keys stay off local machines until E12-07 (`infra/ENV.md`). E8-04 therefore proves the harness against injected mailbox fakes: the weekly schedule, placement recorded per provider, the spam-placement alert and the health result. Nothing is sent, no seed mailbox is used, and E8-04 does not depend on P7. The first live seed run, from the production host with the live key, is E12-07's. So is the manual rendering check: every transactional template, delivered to the seed mailboxes, viewed in all five clients. Apple Mail is a client, not a mailbox provider, so it is a rendering target only.

**Brevo broadcast seed extension (founder-authorised 2026-09-29):** E8-05 extends the weekly seed harness with an internal Brevo probe to the same four seed mailboxes. It runs independently of `email.broadcast`, which gates customer campaign sends, so the provider can be checked before enabling the flag. Inspect delivered raw MIME: a real `text/plain` part must be present, no tracking pixel may be injected, and the first-party probe link must not be rewritten. Failures alert P1. Local tests use injected mailbox messages; the first live Brevo seed and account-level tracking verification remain E12-07's. This does not add a broadcast campaign template before E8-07.

### E8-05 — The Brevo provider and contact sync
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `email.broadcast` · **Area:** backend

**Build:** `providers/brevo.ts` on `mail.valstara.com`. **Idempotent, resumable contact sync keyed on `email_normalised`**, syncing only verified, unsuppressed subscribers **with current marketing consent** (ADR-027). A withdrawal removes the contact from broadcast lists on the next sync, and dispatch re-checks consent regardless.

**Acceptance criteria:**
- **Only verified, unsuppressed, marketing-consented subscribers are synced** — asserted, including a withdrawn subscriber being removed
- The sync is **idempotent and resumable on partial failure** — a retry produces no duplicates
- **PostgreSQL remains the source of truth**; Brevo state is never read back as authoritative
- The flag gates all broadcast sending; **transactional mail is unaffected by it**
- Batch-capped

**Tests:** Idempotent resync · a partial-failure resume · the verified-and-consented-only assertion · withdrawal removal · flag isolation from transactional.
**Docs:** `docs/modules/email.md`

**Header contract and MIME evidence (founder-authorised 2026-09-29):** The founder's real `POST /v3/smtp/email` send delivered exactly one `List-Unsubscribe` — the E8-01 bound-token header, unchanged — and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Both were covered by Brevo's DKIM signature for `mail.valstara.com`; SPF, DKIM and DMARC passed. E8-05 passes both headers in Brevo's `headers` payload and tests that payload. The same send showed Brevo converted `textContent`-only input to HTML-only output, so the provider must send both `htmlContent` and `textContent`. It also showed an injected open-tracking pixel. Account-level open and click tracking must be disabled on both providers. E8-04's broadcast seed extension checks delivered Brevo output; E12-07 confirms both account settings and obtains the first live seed evidence.

### E8-06 — Bounce and complaint handling
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** an unhandled complaint stream is how a sending reputation dies, and webhook handling is where signature and idempotency mistakes hide.

**Build:** `/api/webhooks/{provider}` — **provider authentication verified before the payload is parsed** (Resend raw-body Svix signature; Brevo bearer token checked before the body is read), idempotent on the recorded event key, writing hard bounces and complaints into `suppression`. Plus **hourly reconciliation**: Brevo provider reads and Resend webhook-gap detection.

**Acceptance criteria:**
- **Provider authentication is verified before parsing** — Resend signature and Brevo bearer token asserted
- **A replayed webhook is a no-op**
- A hard bounce and a complaint both write suppression; **a soft bounce does not**
- **The hourly reconciliation catches a deliberately dropped webhook** — by provider read for Brevo, and by gap detection plus an operator task for Resend. Resend gap detection covers messages with no recorded terminal event. A complaint or bounce after a recorded `delivered` is covered by the webhook-failure alert and weekly review, not gap detection
- **A suppressed address receives nothing from either provider** afterwards
- **Accepted and recorded lags:** Brevo up to about one hour (hourly provider read); Resend up to about three hours (the configured two-hour gap window plus the next hourly run). Resend's own suppression list prevents any Resend re-send to a bounced or complaining address during that time

**Tests:** Signature-before-parse and bearer-before-body-read · replay, including a Brevo replay with a changed `ts_event` · bounce-type handling · a dropped-webhook reconciliation scenario · verified-but-unstorable Resend event raises a sanitized P1 · delivered-then-complained with the complaint dropped is not flagged by gap detection.
**Docs:** `docs/modules/email.md` · `docs/architecture/fallbacks.md#email`

**Brevo one-click contract (founder-authorised 2026-09-29):** The real E8-05 send confirmed that Brevo preserves the application's bound RFC 8058 headers, so E8-06's one-click route and marketing-only withdrawal contract remain the paths for Brevo broadcasts. No Brevo-managed unsubscribe event is added to this ticket.

**Webhook and reconciliation contract (founder-authorised 2026-09-30):** Resend authenticates raw bodies with Svix before parsing and deduplicates on its Svix event ID. Brevo authenticates with `BREVO_WEBHOOK_TOKEN`, validated at boot and compared in constant time against `Authorization` before reading the body; a missing or wrong token returns 401. Its only ingested events are `hard_bounce` and `spam`; deduplicate on SHA-256 of `provider | message-id | event`, without recipient or timestamp, and store only the key. No Brevo-managed unsubscribe event is ingested. The hourly Brevo reconciliation reads transactional events and blocklist with the existing key in bounded batches. Resend has no read credential: after a configurable window (default two hours), a `sent` row with no recorded terminal event raises one aggregated sanitized P2 operator task with counts and `email_send` IDs, requesting dashboard replay. All non-2xx Resend webhook responses are counted by sanitized reason; a signature-verified request that cannot be ingested raises P1, and repeated authentication failures raise P2. The runbook requires weekly review of failed Resend webhook deliveries and replay. Resend's provider suppression and roughly one-day webhook retries protect its own sends while local suppression awaits recovery. A delivered event followed by a lost complaint or bounce has no detectable gap; webhook-failure alert and dashboard review are its fallbacks.

### E8-07 — The weekly campaign update
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `email.broadcast` · **Area:** frontend

**Build:** The weekly broadcast composed from a shared layout, **including the top-10 block that is the leaderboard's designed fallback surface** when `leaderboard.public` is off.

**Acceptance criteria:**
- Composed from the shared layout with a plain-text alternative
- **The top-10 block renders from the same snapshot the site uses** — one source, no divergence
- **The counts are real** — no rounding, no inflation
- Sent only to verified, unsuppressed subscribers **with current marketing consent** (ADR-027)
- With `leaderboard.public` off, **this block is the surface, and it still works**

**Tests:** Snapshot parity with the site · the flag-off scenario · the recipient-set assertion.
**Docs:** `docs/features/email-campaign.md` · `docs/features/leaderboard.md`

**Shared-snapshot decision (founder-authorised 2026-09-30):** Add a constrained, permissioned `leaderboard_snapshot` table holding an ID, `as_of` and only ranked anonymised entries (rank, display handle and exact confirmed count). Maintenance writes the existing E6-01 computation every five minutes even when `leaderboard.public` is off; the web process loads the latest persisted row into its cache, and the public route remains cache-only. The weekly payload stores `snapshot_id`, so retries render the same top 10. A daily, batch-capped sweep purges rows older than 14 days. Tests prove site/email snapshot-ID parity, email fallback with the public flag off, last-good serving on both surfaces when refresh stops, and absence of personal fields in stored rows. E6-01's tests remain green.

**Schedule and key decision (founder-authorised 2026-09-30):** Send Tuesday at 09:00 UTC, configurable rather than literal in code. The per-person business key is `weekly:{ISO-8601 UTC week}:{subscriber_id}`. An hourly maintenance run queues capped batches after the scheduled time and only within the following 24 hours. A missed window skips that week, records it and raises P2; no late send. Queueing runs only while `email.broadcast` is on and selects verified, unsuppressed, currently marketing-consented subscribers. Dispatch re-checks consent. Tests cover the boundary time with an injected clock, same-week rerun, partial-batch resume, missed-window P2 and flag-off.

### E8-08 — Removed
Removed by founder decision on 2026-09-27 (ADR-028, superseding ADR-010). The SubSlush announcement is sent manually by the founder, outside this system. Do not build it.

### E8-09 — Quota projection and the free-tier gate
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend

**Build:** A daily projection of send volume against each provider's cap, **alerting at a week's headroom.** Plus a hard precondition: **`giveaway.open` cannot be turned on while either provider is on its free tier.**

**Acceptance criteria:**
- **The projection alerts at a week of headroom**, per provider — pre-empted, not handled
- **`giveaway.open` refuses to turn on while a provider is on a free tier** — enforced in code, because "upgrade before the giveaway opens" is exactly the kind of instruction that gets skipped
- Resend's 100/day and Brevo's 300/day free caps are configuration, not hard-coded assumptions
- Current consumption and projection are exported as a health result that E10-05 surfaces

**Tests:** Projection triggering at the threshold · the flag precondition refusing · configuration override.
**Docs:** `docs/features/email-campaign.md` · `docs/architecture/adr/009-split-email-providers.md`

**Health-result ownership (founder-authorised 2026-09-28):** E8-09 exports quota consumption and projection as a health result; E10-05 owns displaying them.

**Quota calculation and gate (founder-authorised 2026-09-30):** Use the last seven complete UTC days per provider, counting zero-send days. Forecast the busiest day plus seven times the positive part of the least-squares daily slope across those days: `max(daily totals) + 7 × max(0, slope)`. Brevo's forecast is at least the current count of verified, unsuppressed, marketing-consented subscribers. Alert P2 when forecast reaches or exceeds the configured daily cap, at most once per provider per UTC day; alert P1 if an observed day has reached the cap. Count provider-accepted `email_send` rows by acceptance time and the Resend and Brevo seed rows by `sent_at`; exclude failed/unaccepted attempts and contact sync. Inject the clock. Export tier, cap, daily consumption, forecast and alert state per provider. `RESEND_TIER` and `BREVO_TIER` are explicit server settings (`free | paid`) defaulting to free. Daily caps are configurable, defaulting to 100 and 300 respectively; boot rejects `paid` when the configured cap is no higher than that provider's free cap. The founder sets paid only after verifying P5. Enabling `giveaway.open` refuses and audits the actor while either provider is free; disabling always remains possible.

---

## Epic E9 — Content, trust, legal and SEO

**Goal:** the pages that survive into the storefront, at their permanent URLs, plus the legal content and rights machinery. *8 tickets.*

**Exit criteria:** the trust and legal pages are live at permanent URLs with real prose, data-subject rights work, and the port checklist is complete.

**Start this epic's content tickets early, in parallel with E3–E5.** It has the longest founder-input lead time and the highest conversion value, and it is on the never-cut list.

### E9-01 — The content pipeline
**Model:** Tier A — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** Astro content collections for trust and legal prose, with **schema-validated frontmatter** including the **declared storefront port target** for each file.

**Acceptance criteria:**
- **A frontmatter validation failure fails the build**
- **Every content file declares its port target** — this mapping is the port checklist
- A scan finds **no prose block inline in any `.astro` file**
- Content renders with **zero client JavaScript**

**Tests:** The validation-failure fixture · the inline-prose scan · the port-target completeness assertion.
**Docs:** `docs/architecture/adr/017-content-files.md` · `docs/modules/platform.md#content`

### E9-02 — Trust pages at permanent URLs
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** `/legit`, `/guarantee`, `/about` from content files. **BLOCKED if P3 prose is outstanding** — a page shell with placeholder text is not a deliverable.

**Acceptance criteria:**
- Pages exist at **the exact URLs the storefront will keep**
- All prose is from content files; **no placeholder text ships** — asserted by a scan for placeholder markers
- **Every claim is traceable to a source document** — this repository does not author guarantee terms
- Zero client JavaScript; both themes; accessibility gate passes
- The port checklist names each file's storefront target

**Tests:** Placeholder scan · the URL assertion · accessibility · zero-JS.
**Docs:** `docs/features/trust-pages.md` · `docs/brand/copy-rules.md#claims-that-must-stay-true`

### E9-03 — Legal pages and the representative gate
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this model:** these are public legal pages for a system holding personal data, and their contents must match the recorded founder decision.

**Build:** `/terms` and `/privacy` from content files. Founder decision 2026-10-01 (ADR-029): do not appoint EU or UK Article 27 representatives; remove the representative assertion and its signup gate.

**Acceptance criteria:**
- Neither page names or implies an appointed EU or UK representative
- The signup route has no representative-dependent gate
- Every collected field, its purpose, its lawful basis and its retention period appears in the policy — **reconciled against `docs/data/model.md` by a test**
- **The policy states the ADR-027 split plainly:** joining and entering run on contract, marketing runs on separate optional consent, and withdrawing marketing never affects the waitlist place or entries. It also names the winner-only collection of country of residence, with no postal address (ADR-026)
- The cookie and storage inventory is published and lists **exactly two** entries: the first-party theme preference and Cloudflare Turnstile's form-security value (founder-authorised 2026-10-10)
- Pages are at their permanent URLs

**Tests:** The no-representative-claim assertion · the signup route's independence from representative fields · the data-model reconciliation · the inventory count.
**Docs:** `docs/legal/compliance.md` · `docs/architecture/adr/019-article-27-representatives.md` · `docs/architecture/adr/029-no-article-27-representatives.md`

### E9-04 — The cookie and storage inventory
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** A published inventory page listing every cookie and storage value — **exactly two: the first-party theme preference and Cloudflare Turnstile's `cf.turnstile.u` on protected forms** — with the reasoning for why no banner is required, and the CI gates that keep it true (founder-authorised 2026-10-10). Valstara's source code still makes exactly one permitted storage write, the theme preference; Cloudflare's script makes the second.

**Acceptance criteria:**
- **The inventory lists exactly two entries**, and a test reconciles the first-party entry against the unchanged source-code storage-gate allowlist and the Cloudflare entry against the rendered-page probe
- The no-banner reasoning is stated plainly and is checkable
- **Adding a second storage write fails both the gate and this reconciliation** — a fixture proves it
- Linked from the privacy policy

**Tests:** The two-entry reconciliation; the planted second source-write fixture.
**Docs:** `docs/legal/compliance.md#3-eprivacy--why-there-is-no-banner`

### E9-05 — Data-subject rights
**Model:** GPT-6 Astra — Medium · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this model:** erasure that corrupts referral edges, or export that returns someone else's data, are both serious and both easy to get wrong.

**Build:** `POST /api/dsr/export` and `POST /api/dsr/delete`, each gated by a signed link sent to the address, each audited. **Erasure anonymises referral edges rather than dropping them.**

**Acceptance criteria:**
- Both require a signed link sent to the address; **an unknown address gets the same response as a known one**
- **Export returns the subject's complete data** — reconciled against `docs/data/model.md` by test, so a new column cannot be silently omitted
- **Erasure leaves no personal data outside the documented award-record retention.** Referral counts remain intact — asserted on both halves
- **Erasure mid-campaign voids the subject's entries.** Before snapshot commitment, the snapshot excludes them; after commitment, an immutable appended void record records the erasure without changing the draw, snapshot rows or selection
- Both are audited, request and fulfilment

**Tests:** Export completeness against the model · erasure leaving counts correct and data absent outside the documented award-record retention · an erased winner retains an intact award record with no email or other personal field outside that exception · erasure before snapshot commitment · erasure after commitment and before publication with exact draw reproduction and successful publication · erasure of the current provisional winner claims the next unclaimed reserve · erased reserves are skipped · confirmed and delivered awards are not reassigned · append-only void-record database permissions and constraints · the known/unknown equivalence.
**Docs:** `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing` · `docs/features/legal-and-dsr.md`

**Erasure retention decision (founder-authorised 2026-10-01):** Erasure removes the email address and every other personal field for everyone, including winners, outside this sole exception: `giveaway_award` and `giveaway_award_candidate` records for anyone who reached the award stage are retained unchanged for six years, including country of residence, age confirmation, check outcomes, substitution, values and timestamps. They reference only the opaque subscriber ID, never an email. `giveaway_draw_snapshot_row` and `giveaway_draw_selection` likewise retain only the opaque subscriber ID as the subject reference; nothing may link that ID back to a person after erasure. The award-record exception relies on GDPR Art. 17(3)(b) for sanctions checks and Art. 17(3)(e) for legal claims and is disclosed in `/privacy` and `docs/legal/compliance.md` §2. The provisional-winner replacement below remains required; retained records are not scrubbed by erasure.

**Draw integrity decision (founder-authorised 2026-10-01):** Before snapshot commitment, erasure sets `giveaway_entry.voided_at`, excluding the subject's entries from the snapshot. After commitment, erasure never modifies `giveaway_draw`, snapshot rows or selection; it appends an immutable, append-only void record containing `draw_id`, opaque subscriber ID, reason `erasure`, `voided_at` and actor. The table's permissions and constraints ship in E9-05 under standing rule 19. Add `erasure` to the award-candidate reason check. Replace an erased current provisional winner with the next unclaimed reserve and skip erased reserves when reached. Confirmed or delivered awards are never reassigned; their retained award data remains intact and the email is erased. Exact reproduction and publication must still pass after erasure. No rules revision is required: Section 9 already advances to the next reserve when a winner cannot receive the prize.

**Backup and processor decisions (founder-authorised 2026-10-02):** Stop processing immediately and erase live data after Brevo confirmation, including the subject's suppression row; re-signup requires double opt-in again. Existing pgBackRest backups are not modified: they remain encrypted and beyond use (never read for ordinary processing) until normal rotation expires them, with weekly full backups and `retention-full=2`. Disclose the window as **up to 30 days**. E9-05 creates an append-only erasure ledger containing only opaque subscriber ID and `erased_at`, with its permissions and constraints, and an idempotent, batch-capped re-apply command for every ledger ID. A restored database must not serve traffic until erasures have been re-applied from the newest available ledger; test against a database where the subject still exists. E12-04 owns the off-host ledger copy and schedule; do not build them here.

Brevo erasure **DELETEs the contact by `ext_id`**, rather than unlinking list membership, as part of the erasure job. Erasure is complete only after Brevo confirms deletion; 404 counts as completion. Retries use bounded backoff for up to seven days, then raise a P1 operator task with only the opaque subscriber ID; the final pending-erasure decision below defines recovery and the deadline. No Resend deletion call or widening of the sending-only key is permitted (ADR-009). Resend and Brevo delivery logs expire under their processor retention. `/privacy` discloses the limited delivery-log retention and the 30-day backup window. These are the only additions to the 2026-10-01 retention exception. Tests additionally cover Brevo success, retry and 404, suppression removal, absence of personal data, the Brevo call and restore re-application idempotency. Update `docs/ops/runbook.md` with the restore gate in this ticket.

**Pending-erasure decision (founder-authorised 2026-10-02, superseding immediate local erasure and the earlier P2 fallback):** Local erasure waits for Brevo confirmation. The signed confirmation transaction audits the request and moves the subject to constrained `erasure_pending` with a `dsr_erasure` retry row; no second copy of the email or encrypted `ext_id` is stored. From that commit, queueing and dispatch stop, Brevo sync cannot upsert, leaderboard and entry/draw/award eligibility exclude the subject, and `/me` refuses access. The worker reads `subscriber.email_normalised`, DELETEs Brevo by `ext_id`, treats success/404 as done, then atomically erases personal fields, deletes suppression, appends `erasure_ledger` and audits fulfilment. Restart resumes the pending row. Retry with bounded backoff for seven days, then raise a P1 operator task containing only the opaque subscriber ID. A CLI taking `--subscriber-id` and `--actor` completes after manual dashboard deletion and audits the actor. The hard deadline is 30 days from confirmation; re-alert P1 before it, using an injected clock. `/privacy` says erasure normally completes immediately and always within one month, with processing stopped at once. Tests cover every pending exclusion, Brevo success/404/retry, restart, seven-day P1, CLI completion and absence of an extra email copy. All 2026-10-01 draw/award decisions and the 2026-10-02 backup/processor-log exceptions remain in force.

**E9-05 delivery contract:** `/dsr` hosts a Turnstile-protected email request form and an inert emailed-link confirmation form; `/me` links to it. The two POST routes distinguish requesting a link from consuming a purpose-bound link. DSR tokens last 24 hours; expiry requires a fresh request, GET never consumes, and replay never repeats fulfilment. Export streams subject-scoped NDJSON in 100-row pages, with other people's identities redacted. Recovery commands are `scripts/complete-erasure.ts` and `scripts/reapply-erasures.ts`. No feature flag gates rights. The leaderboard remains snapshot-only, but its public response uses `no-store` and pending confirmation redacts existing snapshots and the web cache; a database trigger also filters stale refreshes. The top-20 review uses committed snapshot evidence for erased subjects after commitment, so erasure cannot invalidate an otherwise reproducible publication.

### E9-06 — SEO foundations
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** Per-page title, description and canonical, **enforced at build time.** Sitemap **generated from the route set.** `robots.txt` allowing the trust and legal pages and excluding `/me`, `/verify`, `/api` and the admin routes. Organisation structured data. The current `/giveaway/rules` page and every `/giveaway/rules/<rules_version>` revision also emit schema.org WebPage JSON-LD with `name`, their own permanent `url`, `publisher` pointing to the Organisation entity, `version` from `rules_version`, and `datePublished` from validated revision frontmatter. Generate this in the layout without editing published rules content files. Do not emit Event, Offer, Product, prize, odds or date claims in structured data. The current page and each versioned URL are self-canonical, as distinct permanent records (founder-authorised 2026-10-03).

**Acceptance criteria:**
- **A page without a unique title or description fails the build**
- **The sitemap is generated from the route set** — a new route cannot be omitted by forgetting
- `robots.txt` excludes exactly the routes named above
- Structured data validates
- Canonicals point at the permanent URLs

**Tests:** The missing-metadata build fixture · sitemap/route-set reconciliation · structured-data validation covering the Organisation, current rules page and every published revision · every revision's recorded SHA-256 still matches the served article.
**Docs:** `docs/features/seo.md`

**E11-04 archive treatment (founder-authorised 2026-10-09):** Superseded rules revisions remain self-canonical and reachable, but carry a visible archived notice outside the hashed article, `noindex`, and no sitemap entry. Only the current revision's permanent URL appears in the sitemap.

### E9-07 — OG images and social cards
**Model:** GPT-6 Luna — High · **Priority:** Medium · **Flag:** — · **Area:** frontend
**Why this model:** cosmetic, build-time output with a typed fallback. There is no terminal work, no audit and no new factual claim, so GPT-6 Luna's weaknesses are not exercised (§3).

**Build:** An OG image per page type, generated at build from tokens and the page's own title, with a typed fallback per page kind.

**Acceptance criteria:**
- Every page type has an image; **a missing image falls back rather than breaking the card**
- Images use tokens, so a brand change propagates
- Correct at the crops the major platforms use — evidenced
- Generated at build, not requested at runtime from a third party

**Tests:** Per-page-type presence; the fallback path.
**Docs:** `docs/features/seo.md`

### E9-08 — `llms.txt` and the Trustpilot link
**Model:** GPT-6 Luna — High · **Priority:** Low · **Flag:** — · **Area:** frontend
**Why this model:** `llms.txt` summarises existing content, and the Trustpilot profile link is ordinary static markup.

**Build:** Ship `llms.txt`. Link the claimed Trustpilot profile on `/legit`. Show the approved "not yet" Reviews paragraph on every response. No Trustpilot widget or rating is served during pre-launch.

**Founder-authorised 2026-10-10 (superseding the widget decision of 2026-10-05):** Remove the TrustBox markup, loader, widget-on copy, four Trustpilot settings, flag-on refusal and `trustpilot.widget` registry entry. Keep a plain link to `https://www.trustpilot.com/review/valstara.com` with `rel="noopener"`, without prefetch or preconnect; its sentence is "You can read and leave reviews on our Trustpilot page." with "our Trustpilot page" linked. The "not yet" Reviews paragraph and "We will never buy reviews" remain visible on every `/legit` response. The widget may return with the storefront's consent management platform, outside this repository.

**Acceptance criteria:**
- `llms.txt` ships. **Expect nothing from it** — the largest study found no correlation with citation frequency and Google says it does not use it. One hour of cheap insurance, not a channel
- **No Trustpilot host is requested on any rendered route** — asserted by the third-party request gate and browser crawl
- **No rating or review count renders pre-launch** — "3 reviews" is worse than none
- The plain profile link is present and the "not yet" Reviews paragraph always renders on `/legit`

**Tests:** No Trustpilot host request on any rendered route · the plain profile link on `/legit` · the "not yet" Reviews paragraph on every `/legit` response · the retired host fails the third-party request gate's planted fixture.
**Docs:** `docs/features/seo.md` · `docs/architecture/adr/007-cookieless-analytics.md`

---

## Epic E10 — Analytics and admin

**Goal:** the numbers the campaign is optimising, and the five screens an operator actually needs. *5 tickets.*

**Exit criteria:** submit → verify → refer is computable from server events alone; the view step uses the client `page_view` and any view-based rate is labelled an estimate (founder-authorised 2026-10-06). No event carries personal data, and the admin health view answers "is the campaign silently broken".

### E10-01 — Umami deployment and the cookieless proof
**Model:** GPT-6 Astra — Medium · **Priority:** High · **Flag:** — · **Area:** infra
**Why this model:** most of the work is compose and proxy configuration in the terminal, where GPT-6 Astra leads every Sol level, and the cookieless proof must inspect the actual rendered page and collector contract rather than trust a vendor claim (§3).

**Build:** Umami in Compose with its own database, behind the proxy, on a first-party path. Wire the first-party page-view emitter (founder-authorised 2026-10-05): one static same-origin script loaded with `defer`, sending one pageview per page load to Umami's `/api/send` through the first-party proxy. Its payload contains only website ID, hostname, URL path without query or fragment, referrer origin, page title and language. It never runs on `/me`, `/verify`, `/unsubscribe` or admin routes; it accesses no browser storage, cookie or IndexedDB, and failure is silent. Do not serve Umami's tracker, patched or stock, through the proxy. **Deploying it to the VPS is E12-07**; everything this ticket asserts — the cookieless proof — is verifiable locally and is the part that matters.

**Acceptance criteria:**
- Umami runs with **its own database**, never `valstara_waitlist`
- **No cookie or browser storage is accessed by the page-view emitter** — asserted by the rendered-page check
- **The script is served first-party**, so no third-party request occurs
- Its unavailability affects no response
- Its own database is included in the backup arrangement or explicitly excluded with a reason

**Tests:** The rendered-page cookie, storage and third-party assertions with the emitter live · payload fields and query/fragment exclusion including `?ref=` and token URLs · no emission on excluded routes · a collector-down scenario · a recorded-pageview contract test against the pinned Umami container.
**Docs:** `docs/features/analytics.md` · `docs/architecture/adr/007-cookieless-analytics.md` · `docs/legal/compliance.md#3-eprivacy--why-there-is-no-banner`

### E10-02 — The event schema and registry
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** backend
**Why this model:** the personal-data assertion over the registry is a privacy control, and it is the kind that decays silently as events are added.

**Founder-authorised clarification, 2026-10-06:** One registry covers every event and tags each `source: 'client' | 'server'`. `page_view` is client-sourced and has exactly the six E10-01 emitter fields. There is no server view event: edge caching (`s-maxage=300`) means it would undercount, and caching is retained. Server `track()` rejects a client-sourced event in the same way as an unregistered event. A test compares the E10-01 emitter's payload keys with the registered `page_view` fields.

**Build:** `src/server/analytics` with the registered event set from `docs/features/analytics.md#the-event-schema`. **An unregistered event throws in development and is dropped in production.**

**Acceptance criteria:**
- **No event property can carry an email address, referral code, IP address or any single-person identifier** — asserted **over the whole registry, including `page_view`**, so a newly added event is covered automatically
- Unregistered events and client-sourced calls to server `track()` throw in development, drop in production
- **`track()` never blocks a response and is never retried into a failing collector**
- UTM capture is server-side, consistent with referral capture

**Tests:** The registry-wide personal-data assertion (including `page_view`) · both unregistered-event behaviours · the client-event rejection behaviours · the non-blocking assertion · the E10-01 emitter payload-key match.
**Docs:** `docs/modules/analytics.md`

### E10-03 — Server-side funnel events
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** backend

**Founder-authorised clarification, 2026-10-06:** There is no server view event. The landing page remains edge-cached (`s-maxage=300`). A view-based rate uses the client `page_view` event and is labelled as an estimate because ad-blocker loss inflates it.

**Build:** Emit the server-side events at their state transitions: `signup_submitted`, `signup_rejected`, `verified`, `referral_confirmed`, `survey_completed`, `giveaway_entered`, `unsubscribed`.

**Acceptance criteria:**
- **Submit → verify → refer is computable from server events alone. The view step uses the client `page_view` event, and any view-based rate is documented and labelled as an estimate (ad-blocker loss inflates it).**
- Each event fires exactly once per transition
- Rejection events carry the reason code, so the rejection mix is analysable
- No event fires for an unverified row where the feature spec says nothing counts it

**Tests:** Funnel reconstruction (submit → verify → refer) from server events only.
**Docs:** `docs/features/analytics.md`

### E10-04 — The CSV export
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** admin
**Why this model:** it is the one route that emits the entire list, on a box with hard memory limits and no swap.

**Build:** `GET /api/admin/export.csv` — **streamed, batch-capped**, audited with a row count. The export set is exactly *verified, unsuppressed, not disqualified*, and every row carries its marketing-consent state (ADR-027).

**Acceptance criteria:**
- **Streamed and batch-capped** — asserted with a large seeded dataset, with memory observed
- **The export set matches the handoff contract exactly** — asserted against `docs/data/model.md#the-launch-day-handoff-contract`. The set is *verified, unsuppressed, not disqualified*, so a **pending or `expired` row is absent** — this is E3-08's deferred export-exclusion assertion, owned here (standing rule 20)
- Every run is audited with actor and row count
- **The export contains no raw IP address and no token**
- Admin authentication required

**Tests:** Large-dataset streaming with a memory assertion · the export-set reconciliation · the audit record · the forbidden-column assertion.
**Docs:** `docs/features/admin.md` · `docs/data/model.md`

### E10-05 — The health view
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** security

**Founder-authorised clarification, 2026-10-06:** Any view-based rate shown in the admin view is labelled "estimate".

**Build:** `GET /api/admin/health`, consuming E5-03a's authentication boundary: verification rate against baseline (from E3-10's verification-rate health result), referral-attribution health, snapshot age, email queue depth, domain authentication status (E8-02), seed-test results (E8-04), quota consumption and projection (E8-09), purge-job status, open flag count. E10-05 owns `ReferralService.attributionHealth()` in `src/server/referral`, with aggregate-only SQL in `server/db`: attributed share is new signups with a referral edge divided by all new signups. Compare the preceding 24 hours with the preceding seven days. Configurable defaults: evaluate only after at least 50 current-cohort signups and a baseline share above zero; a relative drop of at least 50% raises P1 through the existing alert path. Run hourly with an injected clock. While `referral.enabled` is off, do not evaluate or alert; report `disabled`. The health view shows attribution beside verification. Authentication split founder-authorised 2026-09-16; referral guard founder-authorised 2026-10-06.

**Purge-status decision (founder-authorised 2026-10-06):** Add `purge_job_run`, one row per existing purge job, with a constrained finite `job_key`, `last_started_at`, `last_finished_at`, `last_succeeded_at`, `last_outcome` (`succeeded` or `failed`), nonnegative `rows_purged`, and a sanitized nullable `last_error_code`; no personal data. The application role may SELECT, INSERT and UPDATE, but not DELETE. The existing purge jobs for IP prefix hashes (fraud retention), rate-limit buckets, verification/status tokens and leaderboard snapshots each upsert start and finish. Recording failure never fails the purge; existing failure alerts stay unchanged. Health shows each job's last success, outcome and rows purged. Never-run jobs are stale; a last success older than twice the job's schedule is stale (48 hours for daily jobs), using an injected clock. Do not count overdue rows.

**Acceptance criteria:**
- **The health view answers "is the campaign silently broken"** in one screen — it carries both silent-failure guards
- The route is registered with and protected by E5-03a's existing admin authentication boundary
- **No health response contains a raw IP address or a token**

**Tests:** Attribution drop at threshold alerts P1; just above threshold does not; below minimum sample and zero baseline do not; `referral.enabled` off does not alert and reports `disabled` · purge success and failure update the record; stale just under and over twice the schedule; never-run stale; record-write failure does not fail a purge · health-view completeness against the named metrics, including attribution, domain authentication status, seed-test results, quota consumption and projection, and purge status · response contains no IDs or referral codes. If no existing CI test proves that `?ref=` produces a signed field and an edge row, add one here. E5-03a's generated registry test automatically covers this route's authentication.
**Founder decisions (2026-11-13):**
1. **The maintenance worker writes a database heartbeat, and the app raises one deduplicated P1 when it goes stale.** Built on the QA gate 7 fix branch (finding G7-1-I2). A new migration adds `maintenance_heartbeat`: one row per worker loop, with a constrained finite `loop_key` covering at least the scheduler cycle and the email dispatch pass, `last_beat_at`, and a nullable `stale_alerted_at`; no personal data. The application role may SELECT, INSERT and UPDATE, but not DELETE. The worker upserts its row after each completed pass; a failed heartbeat write is logged as a sanitized code and never fails the pass. The app process runs the watchdog on an interval with an injected clock: a loop is stale when its last beat is older than twice its configured interval, or when it has never beaten by twice that interval after app start. On the first stale reading the app sets `stale_alerted_at` and sends one P1 through the existing alert webhook carrying only the loop key and age in seconds, and sends no other until a fresh beat clears it. The production maintenance health check reads the age of a heartbeat file the worker touches each pass, replacing `process.kill(1, 0)`; because Compose does not restart an unhealthy container, the P1 is the recovery signal. The health view shows each loop's last beat, age and stale state. `docs/architecture/fallbacks.md` gains drill 11 — pause the maintenance container and confirm exactly one P1, then unpause and confirm it clears — run locally on the fix branch and re-run on the host by E12-06 with drills 1–6 and 8. Tests: stale just under and just over twice the interval; never-beaten after the grace; one P1 per stale episode across repeated watchdog runs, and a later stall alerts again; a failed heartbeat write does not fail the pass; the app role cannot DELETE; the health view carries the heartbeat; the health check fails on a stale file. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Docs:** `docs/features/admin.md` · `docs/security/threat-model.md#t7--admin-compromise`

**Health-result integration (founder-authorised 2026-09-28):** Consume E8-02's domain-authentication health result, E8-04's seed-test health result, and E8-09's quota-consumption-and-projection health result; their owning tickets export the results, not this route.

---

## Epic E11 — Hardening and campaign launch

**Goal:** prove the system does what these documents claim, then open. *8 tickets.*

**Exit criteria:** every drill passed, every claim on the site true, the handoff rehearsed twice, and the launch gate verified line by line.

### E11-01 — Load test at 10× expected peak
**Model:** GPT-6 Astra — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Build:** Load-test the **signup endpoint at 10× expected peak** against the local production-Compose stack, plus the leaderboard route at spike volume. Confirm every sweep and export is batch-capped and that no query holds a result set in memory.

**This is the correctness run, not the capacity run.** It proves no duplicate rows, no dropped emails, no unbounded query and no cache bypass under load. **Capacity against the real box is E12-06** — a laptop's numbers say nothing about a €15 VPS.

**Load profile (founder-authorised 2026-10-07):** Expected peak is 20% of a 30,000-signup day in one hour (about 1.7 signups/s); the 10× target is rounded to 20 signups/s. Run 20 signups/s for 10 minutes (about 12,000 requests), followed by a one-minute burst at 50/s. About 90% use unique addresses spread across many simulated client IP prefixes through the local trusted-proxy header; about 10% repeat earlier addresses. Add one hostile prefix above its limit. Use Cloudflare's always-pass Turnstile test keys and a fake/sink email provider; no live sending. Require subscriber rows to equal unique normalised addresses with zero duplicates, exactly one `email_send` row per verification business key, and a fully drained queue after the run. The hostile prefix must receive 429 responses with honest wait times without affecting other traffic. Record any 5xx against a stated tolerance (target zero), p95 latency (informational), and container memory throughout. Run the leaderboard at 200 requests/s for two minutes; prove zero `subscriber` queries during that run using `pg_stat_statements` or the query log, and confirm every response comes from the snapshot cache. Enumerate every sweep, export and bulk query with its batch cap. Run a deliberately large export during signup load and show memory stays within limits. The script's rates are configurable inputs, not literals. Record the script, parameters and results in the PR.

**Acceptance criteria:**
- **The signup endpoint holds at 10× expected peak** with correct behaviour, not just non-zero throughput — no duplicate rows, no dropped emails
- **The leaderboard route serves from cache under spike load and never touches `subscriber`** — asserted under load, not just in unit tests
- **No unbounded query or sweep exists** — enumerated and verified
- Memory headroom is monitored; **a deliberate large export does not take down the box**
- Rate limits behave correctly under load rather than collapsing

**Tests:** The load exercise is the test; results recorded in the PR.
**Founder decisions (2026-11-14):**
1. **The origin serves referral-link landings and the `/leaderboard` page from an in-process render cache, so a referral spike costs the box a lookup and an HMAC, not a page render.** Built on the QA gate 7 fix branch (finding G7-1-I4), in a server module under `src/server/cache/`. The landing body is rendered once per flag generation, with and without the signed referral field, and the `/leaderboard` page once per flag generation; each request is served the cached body with its own freshly signed referral field substituted. Responses and headers are otherwise unchanged: `?ref=` and non-default flag states stay `private, no-store`, E12-05's landing-cache contract is unchanged, and the `leaderboard.public` kill switch still takes effect within ADR-023's five seconds because a flag change changes the generation. The cache holds no visitor data and is bounded; it never grows with distinct referral codes. Acceptance: the full authorised profile in `scripts/load/e11-01-profile.json` passes locally — every combined-phase page and signup request HTTP 200, with the row, business-key and drained-queue invariants — and the original leaderboard-API phase runs again. Tests: a cached and an uncached render are identical apart from the signed field; requests with different codes each get their own valid field; a flag change re-renders; the cache does not grow with referral codes. Threat-model T8, the load report and `docs/architecture/overview.md` record that the landing is uncached in any non-default flag state, including once `giveaway.open` or `email.broadcast` is on, and that this render cache carries that case. E12-06 still measures the same phases on the host.
**Docs:** `docs/architecture/adr/003-self-hosted-vps.md` · `docs/security/threat-model.md#t8--the-box-goes-down-under-a-viral-spike`

### E11-02 — Chaos drills
**Model:** GPT-6 Astra — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Drill-3 clarification (founder-authorised 2026-10-08):** Invalid and replayed Turnstile tokens fail closed. A broken secret instead keeps the accepted `unavailable` contract: strict rate limits and a `challenge_timeout` flag on each accepted row, with a deduplicated P1 for the sanitized configuration fault. Timeout, network and internal errors remain P2. Restore the secret and verify normal operation.

**Build:** Execute and record drills 1–6 and 8 from `docs/architecture/fallbacks.md#chaos-drills` against the local production-Compose stack. Drills 7, 9 and 10 are E12-06's.

**Acceptance criteria:**
- **Drills 1–6 and 8 executed against the local production-Compose stack and recorded in the repository.** Drills 7, 9 and 10 need real infrastructure and are **E12-06**, named there rather than quietly skipped
- **Any drill that does not behave as the matrix claims is a blocking finding** — fix the system or fix the matrix, never neither
- **The `leaderboard.public` kill-switch drill is timed**, because its value is how fast it works

**Tests:** The drills are the tests.
**Docs:** `docs/architecture/fallbacks.md`

### E11-03 — Accessibility audit
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** A manual audit beyond the automated gate: keyboard-only traversal of the full signup and verification journey, screen-reader passes on the form and its error states, contrast verified in both themes at real sizes, reduced-motion respected.

**Acceptance criteria:**
- **The whole signup-to-verified journey is completable by keyboard alone**
- Form errors are announced, associated and understandable without colour
- **Contrast verified at real rendered sizes**, not just from the token matrix
- Reduced motion is respected everywhere
- Findings are fixed, not filed

**Tests:** The audit is the test; evidence recorded.
**Docs:** `docs/testing/strategy.md` · `docs/legal/compliance.md#6-accessibility`

### E11-04 — Claims and copy audit
**Model:** GPT-6 Astra — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** an unverifiable claim on a trust brand is disproportionately expensive, and this is the last check before anyone sees it.

**Build:** Audit every customer-visible claim: **every giveaway claim matches the current global rules page** (ADR-026) · every number shown is the real number · no countdown, no scarcity, no inflated position, no pre-checked box · the guarantee and sourcing statements match the source documents exactly · the data claims describe what actually happens.

**Founder-authorised 2026-10-09:** Publish `VAL-GW-LAUNCH-20261009-r1` by copying the 2026-10-01 revision, deleting only its Article 27 representative sentence, updating `publishedOn` and `rulesVersion`, and recomputing the rendered-article SHA-256. Do not edit either earlier revision. Every superseded revision page shows the approved archived notice outside its hashed article, links to `/giveaway/rules`, is self-canonical, has `noindex`, and is excluded from the sitemap. The “every claim is true” acceptance criterion applies to current pages; a superseded revision passes with the notice and a valid unchanged hash.

**Acceptance criteria:**
- **Every claim on the site is true and checkable** — enumerated, with its source named
- **Every giveaway claim reconciles with the current global rules page** — prize and value within the ADR-026 limits, "no purchase necessary", 18+, one prize per person, the odds wording
- The forbidden-copy scan is clean across pages, copy layer and email templates
- **No dark pattern is present anywhere** — enumerated against `docs/brand/copy-rules.md#never-build`
- No placeholder text remains anywhere

**Tests:** A full-site copy scan; the claim-to-rules reconciliation; a placeholder scan.
**Additional founder-authorised tests (2026-10-09):** The new revision's hash matches its served article; both older revisions remain unchanged and hash-valid; the notice is present on every superseded revision and absent from the current one; only superseded revisions have `noindex` and sitemap exclusion; the current revision has no representative claim.
**Docs:** `docs/brand/copy-rules.md` · `docs/architecture/adr/024-no-dark-patterns.md`

### E11-05 — Privacy audit
**Model:** GPT-6 Astra — **Extra High** · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this model:** the no-banner position rests on a property that must hold across every page and every dependency, and a single violation invalidates it retroactively — after data has already been collected.

**Founder-authorised clarification, 2026-10-09; amended 2026-10-10:** The off-origin criterion now recognises only Cloudflare Turnstile on protected forms. Executing the formerly approved Trustpilot loader revealed an unapproved follow-on host, so the founder removed the pre-launch widget and its exception. The audit asserts that the allowlist has exactly one host and checks every rendered route. The Umami page-view emitter is same-origin; `static.cloudflareinsights.com` is not an exception and its presence is a blocking finding.

**Build:** Exhaustively verify, across **every rendered page** including email-linked pages and error pages: **no non-essential cookie, no storage identifier beyond the two inventory entries, no off-origin request beyond the one approved host below, no fingerprinting API, no personal data in any analytics event, no full IP anywhere, and no public response carrying another person's data.** Enumerate every registered route and assert its response shape. On pages without a protected form, the rendered probe permits only the documented theme-preference access. On protected forms, it additionally permits only Cloudflare's `cf.turnstile.u` and requires a completed Turnstile token before submission; no page may set or access cookies (founder-authorised 2026-10-10).

**Acceptance criteria:**
- **Every rendered page checked** — the inventory is complete, not sampled
- **No rendered page makes an off-origin request except Cloudflare Turnstile (`challenges.cloudflare.com`) on Turnstile-protected forms (ADR-006).** No Trustpilot host is requested on any route
- **Every registered route's response shape enumerated and asserted free of another person's data**, with `/me`, the DSR export confirmation and the provisional-winner award form as own-bearer exceptions; each returns only its authenticated requester's data (founder-authorised wording correction, 2026-10-18)
- **The storage inventory holds exactly two entries** and reconciles with the unchanged first-party source-code gate and the protected-form rendered probe
- **No full IP address appears in any table, log line, alert or response** — verified by inspection, not by assertion
- Every dependency reaching the browser is enumerated with what it loads
- **The ADR-027 consent split holds end to end:** signup and entry succeed with the marketing box unticked, no broadcast reaches a subscriber without current consent, withdrawal leaves waitlist status and entries intact, and the launch-access notification's classification as a requested service message is confirmed and recorded
- **No country or location is collected anywhere except from a provisional winner at award time** (ADR-026)
- **Any violation found is a blocking finding**

**Tests:** A generated test over every registered route asserting response-shape safety; the full page inventory check.
**Docs:** `docs/security/threat-model.md#t4--a-privacy-failure-forces-a-consent-banner` · `docs/legal/compliance.md#3-eprivacy--why-there-is-no-banner`

### E11-06 — The handoff export and two rehearsed imports
**Model:** GPT-6 Astra — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** this is the campaign's entire output. A non-idempotent import discovered on launch day means duplicate customers in the production commerce database.

**Build:** `scripts/export-handoff.ts` producing the export set and payload per `docs/data/model.md#the-launch-day-handoff-contract`, and `scripts/import-rehearsal.ts` performing the idempotent import keyed on `email_normalised` against a scratch database. **Rehearse twice.**

**Reward-gating boundary (founder-authorised 2026-09-13; amended 2026-10-11):** Campaign close for held discounts is the handoff. The pre-launch repository carries every held discount whose owner is in the export set to the storefront with owner `email_normalised`, state `held`, and `qualification_deadline = store launch + 90 days`; store launch is a handoff parameter. It exports confirmed referral links as `(referrer email_normalised, referred email_normalised)` pairs only when both people are in that set. Medusa settles a held discount when any one of the owner's confirmed referred people places a first order before the deadline and voids it after the deadline otherwise. Before export, a disqualified owner's held discount is voided with audited reason `owner_disqualified`; a suppressed or departed owner's is voided with audited reason `owner_not_in_handoff`. Marketing withdrawal alone does not remove an otherwise eligible owner. Erasure leaves no discount to export (E9-05). Each carried reward has an audited `carried_to_storefront` outcome with its deadline. The pre-launch repository never reads or writes Medusa and the waitlist database becomes read-only after handoff. Legacy bonus-entry milestone awards are unqualifiable under the published rules and are voided in bounded batches with an audited reason, never deleted.

**E11-07 cutover extension (founder-authorised 2026-10-12):** The handoff NDJSON also exports every unexpired, unconsumed unsubscribe token with its SHA-256 hash, owner `email_normalised`, origin kind (`marketing` or `transactional`) and expiry. The storefront imports these records idempotently and honours the existing one-click POST semantics until each token expires. The export command refuses unless the giveaway draw is published and every award is terminal (`confirmed`, `delivered` or `exhausted`). E11-07 extends the scratch import and tests; this is a founder-authorised addition to the E11-06 handoff contract.

**Acceptance criteria:**
- The export set is exactly *verified, unsuppressed, not disqualified* — asserted, so a **pending or `expired` row is absent** (E3-08's deferred handoff-exclusion assertion, owned here — standing rule 20)
- **Every field in the handoff contract is present and correctly typed**, including the marketing-consent state the storefront must honour (ADR-027); no `country` field exists (ADR-026)
- **Running the import twice produces zero additional customers** — the invariant, asserted, and a failure here is blocking
- **Customer groups `wave-1`…`wave-4` and `subslush-legacy` are assigned**, and their values match what the storefront expects
- **Both rehearsals are executed against a scratch database and recorded in the repository**
- Every eligible owner's held discount is exported with its owner key, 90-day-after-launch deadline and audited `carried_to_storefront` outcome; ineligible owner outcomes are voided and audited, and no discount for an owner outside the export set is exported
- Confirmed referral links include only pairs whose referrer and referred person are in the customer export set; the scratch import of those pairs is idempotent
- No bonus-entry reward exists in configuration or export; any legacy bonus-entry award is voided with an audited reason
- The export is streamed and batch-capped

**Tests:** Double-import idempotency including `qualification_deadline`, owner key and confirmed referral links · field completeness against the contract · group assignment · every eligible held discount and its deadline · one test per owner outcome (disqualified, suppressed, departed, erased, marketing-withdrawn) and no out-of-set discount export · no configured or exported bonus-entry reward · the audited legacy bonus-entry void pass.
**Docs:** `docs/data/model.md#the-launch-day-handoff-contract` · `docs/ops/launch-cutover.md`

### E11-07 — Cutover rehearsal and the port checklist
**Model:** GPT-6 Astra — Medium · **Priority:** High · **Flag:** — · **Area:** docs

**Founder-authorised cutover sequence, 2026-10-12:** Close signups with `signup.enabled` off and audit the change; send the final reminder to every unverified row; keep `/verify` live for a configurable 72-hour verification window (inside the seven-day verify-token expiry); then stop all remaining waitlist writes and audit the full freeze. Snapshot, export, import and DNS/proxy cutover follow in their existing order. The rehearsal times every step, including the verification window as an explicit parameter.

**Founder-authorised execution and route decisions, 2026-10-12:** E11-07 builds a batch-capped, idempotent final-reminder command for pending, unsuppressed subscribers, issuing fresh verification tokens. At full freeze, block public writes and pause maintenance; audited handoff operations remain permitted until the database is set read-only after cutover. `/unsubscribe` and `/api/unsubscribe` move to the storefront, preserving one-click POST from exported unexpired tokens; after token expiry they redirect to storefront email preferences. `/dsr` redirects to storefront privacy rights; named-operator erasure against the waitlist database is the documented exception during its 90-day read-only retention. `/giveaway/award` becomes `410` only after the draw is published and all awards are terminal. E11-07 verifies the source-to-target mapping in both directions, builds `scripts/cutover-check.ts`, and tests retained `200`, redirect-to-`200`, `410`, and one-click unsubscribe behaviour against a local fixture server. The live storefront run is a cutover-day go/no-go gate.

**Build:** Complete and verify the port checklist: the token file, every content file with its storefront target, and the font layer. Rehearse the cutover sequence in `docs/ops/launch-cutover.md` end to end, without executing the DNS change.

**Acceptance criteria:**
- **Every content file has a verified storefront target**, and the mapping is complete in both directions
- **`tokens.css` is confirmed copyable verbatim** — no framework syntax, no import
- The cutover sequence is rehearsed and timed
- **The retained-versus-redirected disposition of every route is recorded**, including the giveaway rules pages
- **The final-reminder-before-freeze step is in the sequence** — otherwise a live verification token stops working at cutover
- The port checklist asserts that the runbook's named current rules revision equals `currentRules()`; `VAL-GW-LAUNCH-20261009-r1` is current, and the 2026-09-25 and 2026-10-01 revisions remain directly served, archived and hash-preserved

**Tests:** The port-checklist reconciliation; the rehearsal is the test.
**Docs:** `docs/ops/launch-cutover.md` · `docs/brand/tokens.md#port-checklist`

### E11-08 — Campaign launch readiness gate
**Model:** GPT-6 Astra — High · **Priority:** Highest · **Flag:** — · **Area:** docs

**Build:** A single verified checklist, **every item evidenced rather than asserted**:

- All flags at their intended state — **`giveaway.open` off unless P4 and P5 are complete**
- **The founder's decision not to appoint Article 27 representatives is recorded** (ADR-029); no representative assertion remains
- **SPF, DKIM and DMARC verified on both sending domains** (`send.valstara.com`, `mail.valstara.com`), and the seed harness scheduled with its spam alert drilled. The first live inbox landing at all four providers is E12-07's, because live keys stay off local machines until then (founder-authorised 2026-09-29)
- **Both ESP tiers upgraded past the free caps**
- The global giveaway rules page published, its current `rules_version` and SHA-256 recorded, and the prize pool within the ADR-026 limits
- MFA active on the admin account
- Backups running and **a restore drilled with its timing recorded**
- **No live provider key is present anywhere in the repository or local environment** — verified. **Installing live keys on the host is E12-07**, and the campaign does not open until that ticket's gate passes
- The privacy audit (E11-05) with no open technical finding; the Turnstile `cf.turnstile.u` basis, Cloudflare processor wording and draft `/privacy` and `/terms` have either a recorded legal review outcome (reviewed wording, reviewer, date) or a founder risk acceptance in a new ADR. Record the latter as **waived**, never as a clean legal review (founder decision, 2026-10-18)
- The verification-rate alert **drilled**, not just configured
- The IP purge job running, with its retention verified
- **The plan itself reconciled** — every ticket done, or explicitly deferred with founder authorisation

**Acceptance criteria:**
- **Every item verified with evidence recorded per line**
- Any open blocker from any QA gate is closed
- **Any `Proposed` ADR is either resolved or its feature is flag-off**
- The founder prerequisites P1–P5 are complete or expressly waived, including P2 under ADR-029

**Tests:** The checklist is the gate.
**Founder decisions (2026-11-13):**
1. **E11-08 stands as done as the local launch-readiness inventory; its P1–P5 criterion is carried by E12-07, not met here.** At E11-08, the criterion "The founder prerequisites P1–P5 are complete or expressly waived" requires each prerequisite's state to be recorded with evidence; a prerequisite still open is recorded RED, and its closure belongs to E12-07, whose checklist already requires "Every founder prerequisite P1, P2, P3b, P4, P5 complete or expressly waived" and "The E11-08 campaign launch gate re-verified on the real host". P5 is that open item (Brevo Starter not purchased, 2026-10-18). When it is bought, its plan and limit are still recorded in the P5 line of `docs/ops/e11-08-launch-readiness.md` before P5 is marked complete (founder decision 2026-10-18, `docs/engineering/ci-cd.md#campaign-open-sequencing`). That record states that the local inventory is complete and that the campaign-open gate is E12-07; it never reads as a pass. `giveaway.open` stays off until P5 completes. No other E11-08 criterion changes. (GATE-7 finding G7-1-P1.) *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Docs:** This plan · `docs/architecture/adr/README.md` · `docs/engineering/ci-cd.md#campaign-open-sequencing`

---

## Epic E11.5 — Frontend design

**Founder-authorised 2026-10-19.** Added after E11 and before E12. Branches follow the usual pattern, e.g. `feat/E11.5-05-landing-page`; commits carry `[E11.5-05]`.

Founder-authorised 2026-10-20: E11.5-04 and E11.5-05 wait for P8; E11.5-06 to E11.5-11 run first; E11.5-12 stays last.

Founder-authorised 2026-10-26: the eight wireframe tickets E11.5-11a to E11.5-11h run after E11.5-11, in order, and before E11.5-12, which stays last.

Founder-authorised 2026-10-30: the twelve final-design tickets E11.5-11i to E11.5-11t run after E11.5-11h, in order, and before E11.5-12, which stays last.

**Goal:** every page a visitor can reach looks finished, reads in seconds and works as well on a phone as on a desktop — without changing what the system does, what it collects or what it claims. *32 tickets* (12, plus the 8 wireframe tickets added 2026-10-26 and the 12 final-design tickets added 2026-10-30).

**Why this epic exists.** E2 built a correct, accessible and portable design system, and E3–E9 built every page on it, but no ticket owned the visual design. The site passes its gates and still reads as a wireframe, which `docs/brand/identity-guidelines.md` §7.3 names as an anti-pattern. A visitor sees the design, not the backend. For a brand whose whole proposition is trust, a page that looks unfinished is the conversion failure.

**Exit criteria:** every public page and state passes the layout checks at every test width in both themes; the landing page answers "is this legit, what is it, what do I get" within the scan budget; the site follows the final design with the motion system of design rule 12, all of it stopping under reduced motion; the mobile sticky signup bar works through the one signup island; the emails share the new layout; the accessibility, claims and privacy audits re-pass on the new surfaces; and the founder has signed off the visual contact sheet.

**Founder decisions recorded with this epic (2026-10-19):** brand rules in §4–§7 apply to the waitlist, which may deviate where the storefront elements do not exist yet · **text wordmark only** — no mark, no vector assets · the mobile sticky signup bar carries an email field and the submit button only, with no marketing checkbox · the landing page shows **real provider logos** in composed banners (P8) · the survey taxonomy changes to digital-goods categories · the emails are restyled in this epic.

**Requires P8 for E11.5-04 only.** Every other ticket proceeds without it.

### Design rules for every E11.5 ticket

Not restated per ticket. **Violating one fails review.**

1. **Behaviour is frozen.** E11.5 changes presentation, composition and customer-visible copy. It changes no route contract, response shape, flag default, collected field, token purpose or analytics event, except where a ticket's Build names the change (E11.5-02 survey taxonomy, E11.5-06 resend in the success state, E11.5-10 the 404 and 500 routes). Existing tests stay green unchanged unless the ticket names the test it rewrites and why. **Never weaken an assertion.**
2. **The scan budget.** Every page is designed for three reads: about **3 seconds** (is this legit: the wordmark, one plain statement of what Valstara is, the guarantee in view), about **20 seconds** (what is it and what do I get: understandable from headings, visuals and button labels alone), and **a minute or two** (details: FAQ, trust pages, rules).
3. **The copy budget.** On marketing surfaces (landing, signup states, verification success, `/me`, leaderboard, header and footer): a heading is at most 7 words, a supporting line at most 20, a card, step or badge text at most 15, an FAQ answer at most 45. A test over those copy-layer entries enforces it. Legal, rules and trust content files are exempt: their wording is founder-approved, hashed or ported, and **E11.5 does not edit it.**
4. **Visual over verbal.** Where a sentence would explain a mechanic — how referral works, what the guarantee covers, which wave you are in — use a step diagram, an icon row, a progress meter or a badge, with the exact figure from its source computation.
5. **The brand guidelines bind.** §4–§7 apply. The §5 palette and §6.1 type scale stay LOCKED: **no new colour and no new type size.** Recorded waitlist deviations from §7.1: no search, category navigation, currency, account, cart, prices, discount figures, reviews or Trustpilot rating, because none exists pre-launch and a placeholder of any of them is a false claim. **Every §7.3 anti-pattern binds without exception**, including centred hero text and centred section headings.
6. **Text wordmark only.** "Valstara" per §4.5: sentence case, primary face, semibold, near-black on light and near-white on dark, never coloured. No mark, no star logo and no favicon artwork until the §12 vector redraw exists.
7. **Breakpoints and test widths.** Mobile-first. Small is below 40rem, medium 40rem to below 64rem, large 64rem and up, wide 80rem and up. Layout checks run at 320, 360, 390, 768, 1024, 1280, 1440 and 1920 px, in both themes.
8. **The layout checks.** Playwright assertions in the rendered-page suite, run in CI, built by E11.5-01: no horizontal overflow; no clipped or overflowing text; interactive targets at least 44 × 44 CSS px at small widths; no focused element obscured by sticky content (WCAG 2.2 SC 2.4.11); every image with intrinsic dimensions, so layout shift stays zero; content aligned to the container grid. **A page joins the enforced set in the ticket that redesigns it**; E11.5-12 asserts the enforced set equals every rendered page.
9. **Evidence in every PR.** A PR that renders a page attaches the contact sheet (E11.5-01's script) for the pages it touched at small, medium and large widths in both themes.
10. **Tokens only, everywhere.** After E11.5-01 the literal-value scan covers every `.astro` file under `src/`, and the email layout's colours and fonts trace to `tokens.css`.
11. **No new island, no new third-party request, no new storage.** ADR-001's three islands stand. The sticky signup bar is part of the `SignupForm` island. Provider logos and illustrations are same-origin files. Every PR that reaches the browser states what it loads (AGENTS.md rule 1).
12. **Motion (amended 2026-10-30, founder-authorised; the rule was "150–200 ms ease-out on state changes only").** Motion makes the site feel alive. It never carries meaning on its own, never delays an action, and never moves text while someone is reading it. Motion is CSS only and built from E11.5-11i's tokens and utilities. It comes in four kinds, and **nothing else moves**:
    - **State transitions:** hover, press, focus, expand, select and the sticky bar's reveal. 150–200 ms ease-out, as before.
    - **First-paint entrances:** once per page load, at most 600 ms including the stagger. The H1 and every form control are at full opacity and usable from first paint; they may only translate.
    - **Scroll reveals:** below-the-fold content rises and fades in as it enters the viewport, using CSS scroll-driven animations inside `@supports`. A browser without support shows the content at rest. **Nothing is ever hidden unless the animation that reveals it is running.** Revealed content is at rest well before the middle of the viewport, and focused content is always at rest.
    - **Page transitions:** a short cross-fade between same-origin pages through cross-document view transitions, and the theme toggle's cross-fade.
    - **Never:** parallax; bounce or overshoot; looping or ambient animation (the in-flight spinner excepted); auto-advancing carousels or marquees; animated counters or figures; typewriter text; cursor-following effects; scroll-jacking; or a script or library for motion. Motion animates `opacity`, `transform` and the stroke drawing of decorative SVG. It never animates a property that moves layout, except a disclosure the visitor opens.
    - **Under `prefers-reduced-motion: reduce`, all of it stops:** content renders at rest, nothing enters, pages swap instantly and anchors jump. Layout checks and geometry tests measure at rest.

### E11.5-01 — Design foundations: tokens, breakpoints, icons, layout checks and the extended literal-value scan
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** `tokens.css` is the file the storefront inherits verbatim (ADR-015), and every later E11.5 ticket builds on what this one adds.

**Build:** Add these tokens to `src/styles/tokens.css`. **The values are founder-authorised 2026-10-19**, because §7 is DIRECTIONAL and gives none:

- **Elevation** (shadow colour derived from `ink`): `--shadow-1: 0 1px 2px rgb(16 16 20 / 0.06), 0 2px 6px rgb(16 16 20 / 0.06)` for cards at rest · `--shadow-2: 0 2px 4px rgb(16 16 20 / 0.06), 0 8px 24px rgb(16 16 20 / 0.10)` for raised elements (hero visual, hovered interactive card, sticky bar) · `--shadow-3: 0 4px 8px rgb(16 16 20 / 0.08), 0 16px 40px rgb(16 16 20 / 0.14)` for overlays. In **both** dark blocks: `--shadow-1: 0 1px 2px rgb(0 0 0 / 0.30), 0 2px 6px rgb(0 0 0 / 0.30)` · `--shadow-2: 0 2px 4px rgb(0 0 0 / 0.30), 0 8px 24px rgb(0 0 0 / 0.40)` · `--shadow-3: 0 4px 8px rgb(0 0 0 / 0.40), 0 16px 40px rgb(0 0 0 / 0.50)`.
- **Layout:** `--container-max: 75rem` · `--gutter: var(--space-2)` · `--gutter-wide: var(--space-4)` · `--section-gap: var(--space-8)` · `--section-gap-wide: var(--space-10)` (§7: 64–80px) · `--measure: 68ch`.
- **Type:** `--weight-regular: 400` · `--weight-medium: 500` · `--weight-semibold: 600` · `--weight-bold: 700` · `--tracking-tight: -0.01em` (§6.1 "tight headline tracking") · `--tracking-normal: 0`.
- **Sizing and layering:** `--tap-min: 2.75rem` · `--icon-sm: 1rem` · `--icon-md: 1.5rem` · `--icon-lg: 2.5rem` · `--layer-dock: 20` · `--layer-skip: 30`.

Record the closed breakpoint set (`40rem`, `64rem`, `80rem`) in `docs/brand/tokens.md`. Custom properties cannot be used in media-query conditions, so these are the only literal lengths permitted inside an `@media` condition.

**Extend the literal-value scan** from components and the layout to every `.astro` file under `src/` — pages, layouts, islands and components. Widen it to `box-shadow`, `z-index`, `font-weight`, `letter-spacing`, width and height lengths (keywords, percentages and `0` remain allowed), and media-query conditions outside the closed set. Fix every existing violation it finds in this PR; that is what makes the gate true on `main`.

**Icons:** `src/components/icon.astro`, inline SVG from a closed registry, `currentColor`, sized by the icon tokens, hidden from assistive technology unless labelled from the copy layer. Hand-authored, or vendored from a permissively licensed set with its licence file committed beside it. No icon font, no runtime dependency, no request. Include a **four-point star glyph drawn to the §4.2 star geometry** (concave sides, sharp tips, vertical arms 1.4–1.6× the horizontal), used only as a decorative accent — never as a rating and never three in a level row (§4.10).

**Layout checks and contact sheet:** build the rule-8 Playwright harness and an enforced-pages list (empty at this ticket; later tickets add their pages), and `scripts/design/contact-sheet.mjs`, which screenshots a given set of routes and states at the test widths in both themes into a git-ignored directory. Run both over the current site and attach the result to the PR as the "before" baseline.

**Write `docs/brand/page-design.md`:** the E11.5 design rules as engineering reference — grid, section rhythm, elevation use, breakpoints, copy budget, the waitlist deviations from §7. Link it from `docs/brand/tokens.md` and `docs/README.md`. Update the port checklist for the new tokens.

**Acceptance criteria:**
- Every token above is present on bare `:root` with its stated value, and **both dark blocks declare the identical name set**, including the dark shadow values — the E2-01 tests extended
- **No new colour or type-size token exists** — asserted against identity-guidelines §5 and §6.1
- `tokens.css` still has no framework syntax and no import; the E11-07 port-checklist test passes
- **A planted literal in a page, in an island, and a media condition outside the closed set each fail the scan** — fixtures; `main` passes
- Every icon renders in `currentColor` at a token size; decorative icons are hidden from assistive technology; the star is four-pointed and symmetric about its vertical axis — asserted from its path geometry
- The contrast test covers the new surfaces: `--on-midnight` on `midnight` (light `paper` in the light theme, dark `ink` in the dark theme) for body text, and `coral` on `midnight` for large text and accents only, in both themes
- The layout-check harness passes on a fixture page and fails on a planted overflow, a planted 30px target and a planted obscured focus — fixtures

**Tests:** Token presence, values and dark-set identity · the no-new-colour-or-size assertion · the three planted-literal fixtures · icon rendering and assistive-technology hiding · star geometry · the extended contrast matrix · the layout-check harness and its planted fixtures · the port-checklist reconciliation.
**Docs:** `docs/brand/tokens.md` · `docs/brand/identity-guidelines.md` §4–§7 · `docs/architecture/adr/015-portable-design-tokens.md` · `docs/brand/page-design.md` (created here)

### E11.5-02 — Survey v2: the digital-goods taxonomy
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `survey.enabled` · **Area:** backend
**Why this model:** `category_preference` is a handoff field — the storefront creates its categories from these tokens (ADR-025) — so changing it is a contract change, not a copy edit.

**Build:** Founder decision 2026-10-19: the v1 taxonomy (`apparel`, `footwear`, `accessories`, `home`, `beauty`) does not describe a digital-goods store. Add survey version `"2026-10-19"` to `src/server/survey/questions.ts`:

- **Q1 `category_preference`** (multi-select, the handoff field): `ai`, `subscriptions`, `software`, `gift_cards`, `game_keys`, `game_top_ups`, `in_game_currency` — the storefront navigation categories of identity-guidelines §7.1. Copy-layer labels: AI tools · Streaming and subscriptions · Software · Gift cards · Game keys · Game top-ups · In-game currency.
- **Q2 `shopping_frequency`:** "How often do you buy digital goods?" with the four existing answers unchanged.

New renders on `/verify` and `/me` use v2. **v1 stays in the versioned set**: stored v1 responses are never rewritten, and a v1 submission from a page rendered before the deploy is accepted and stored as v1. No campaign data exists yet, so no backfill is needed. No migration: `subscriber.category_preference` is `text[]` with no value constraint (verified 2026-10-19). Write **ADR-031** (amends ADR-025's survey section; the index shows ADR-025 as "Accepted — survey amended by 031") and update `docs/features/survey.md`, `docs/data/model.md` and the handoff contract: exported `category_preference` values are the union of the v1 and v2 tokens, and each response carries its version. Update the analytics registry only if a registered event carries category values.

**Acceptance criteria:**
- `/verify` and `/me` render the v2 questions with labels from the copy layer; **no v1 label renders anywhere on the site**
- A v2 answer validates and stores version `"2026-10-19"`; a v1 submission stores v1; **no stored response is rewritten**
- `category_preference` denormalises v2 tokens onto the subscriber
- The handoff export carries v2 tokens with the response version, and **the E11-06 double-import rehearsal test passes with v1 and v2 fixtures**
- With `survey.enabled` off, the questions are still skipped

**Tests:** v2 validation · v1 acceptance from a pre-deploy page · no rewrite across the version change · denormalisation · handoff export and double import with v1 and v2 fixtures · flag-off.
**Docs:** `docs/architecture/adr/025-campaign-configuration.md` · `docs/features/survey.md` · `docs/data/model.md#the-launch-day-handoff-contract`

### E11.5-03 — The site shell and the primitives
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** Restyle `BaseLayout` and the E2-04 primitives on the E11.5-01 foundations.

- **Header** (not sticky): the text wordmark on the left. From medium width up, anchor links to the landing sections — How it works · What you get · Guarantee · FAQ — and a primary "Join the waitlist" button; on other pages they point at `/#…`. **At small widths: wordmark, theme toggle and the Join button only** — no hamburger, no menu script.
- **Footer:** a full-width `midnight` band (§5.2) with the wordmark, two link columns — Company (About, Legit, Guarantee) and Legal (Terms, Privacy, Storage inventory, Giveaway rules) — `support@valstara.com`, and the §3.4 legal line "Valstara is a trading brand of 3NITY Digital Limited, registered in Hong Kong." Rewrite the E2-05 footer assertion to the new link set, keeping the five permanent URLs.
- **Layout primitives:** zero-JS `Container` (max `--container-max`, responsive gutters) and `Section` (section rhythm, optional `midnight` variant, left-aligned heading slot).
- **Primitives:** Button (primary coral, secondary, on-midnight; hover, active, focus-visible and disabled states; at least `--tap-min`) · Input, Select and Field (focus ring; error state using `--error` plus an icon, never colour alone) · Card (`--shadow-1` at rest, `--shadow-2` on hover only when interactive) · Pill and Badge (`coral-tint` and `coral`; mono tabular figures) · Accordion (native disclosure, chevron icon).
- **Theme toggle:** restyled as an icon button. Behaviour, storage key and no-flash are unchanged.

**Acceptance criteria:**
- Header and footer render as specified at every test width in both themes; one `<main>`, and the skip link is still the first focusable element
- **The small-width header adds no script and no menu**
- Every primitive state renders and passes the existing E2-04 keyboard and focus tests; error states are distinguishable without colour
- The theme toggle's existing E2-03 suite passes unchanged
- **Every existing page still passes the axe gate in both themes** after the restyle; the shell joins the enforced layout-check set

**Tests:** Header per breakpoint, including the no-script assertion · the rewritten footer link-set and legal-line assertion · primitive states · the E2-03, E2-04 and E2-05 suites · layout checks on the shell · axe · the rewritten E2-07 reading-order test with its planted column fixtures · the additive E2-04 icon and file-list extension.
**Docs:** `docs/brand/page-design.md` · `docs/brand/identity-guidelines.md` §4.5, §5.2, §7 · `docs/architecture/modules.md`

**Review decisions (founder-authorised 2026-10-20):** (1) The E2-07 “tab order follows the visual reading order” test reads the links in one list top to bottom as a single block. Planted reversed-column and swapped-column fixtures must still fail it. (2) The E2-04 primitives test expects seven icons and the extended file list, additively. (3) /legit, /guarantee and /about render the shell without the theme toggle, keeping E9-02’s zero-JavaScript criterion. They follow the system theme, and their small-width header is the wordmark and the Join button. (4) The header’s landing anchors resolve from E11.5-05, which owns that criterion. (5) “The shell joins the enforced layout-check set” means assertShellLayout checks the header and footer on every rendered page, at all 8 widths in both themes. enforcedPages gains pages only in the ticket that redesigns them.

### E11.5-04 — The provider showcase
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**P8 supplied 2026-10-25** (`docs/prerequisites/p8-provider-list.md`). Build every provider that record lists. A showcase with placeholder logos or invented providers is not a deliverable.

**Build:** `src/content/provider-showcase.json`, schema-validated at build. Each entry has the provider's display name, its category (a v2 token from E11.5-02), a same-origin SVG logo path with an optional dark-theme variant, the provider's brand colour (as data, never a component literal), the founder's catalogue confirmation (name and date) and the logo's source: its URL, or `founder-supplied` with the supply date where the founder has no URL (founder-authorised 2026-10-25). Logos live in `public/images/providers/`: SVG, optimised, at most 12 KB each, with intrinsic dimensions. **One exception (founder-authorised 2026-10-25): AION2's logo is a WebP raster, because no SVG exists.** It meets the same 12 KB, same-origin and intrinsic-dimension rules. The build accepts a raster logo for that entry only.

- **`ProviderBanner`** — a composed promotional banner per §7: a layered background in the provider's brand colour (the base colour plus a tonal layer derived from it in CSS), the logo on a raised surface, the category label and soft elevation. **Never a logo centred on a flat colour block (§7.3).** No price, discount figure, availability date or stock claim.
- **`ProviderRail`** — banners grouped by category in v2 order. At small widths a CSS scroll-snap rail with the next banner peeking, scrollable by touch and keyboard, with no script and no auto-advance; at large widths a grid of four to five across (§7).
- **Trademark line** in the footer on every page, from the copy layer: "Product names and logos are trademarks of their respective owners. Valstara is an independent seller, not affiliated with or endorsed by them."

Record the decision to show third-party marks, the asset source rule and the no-figures rule in **ADR-032**.

**Acceptance criteria:**
- **The build fails** on a missing field, a missing or oversized logo, a category outside v2, or an entry without a founder confirmation — fixtures
- **Every logo is same-origin** — the third-party request gate and the rendered probe pass, and no provider host is requested
- Banners are composed (layered background, raised logo) and legible in both themes
- **No price, discount, count or date appears in any banner** — asserted
- The rail scrolls by keyboard and touch with no script and never auto-advances
- Each logo's alt text is the provider name from the data file; decorative layers are hidden from assistive technology
- The trademark line renders on every page

**Tests:** Schema-failure fixtures · same-origin assertion · no-figure assertion · keyboard scroll and no-script · alt text · trademark line on every page · layout checks on a fixture page carrying the rail.
**Docs:** `docs/brand/identity-guidelines.md` §5.3, §7 · `docs/brand/copy-rules.md#claims-that-must-stay-true` · `docs/prerequisites/founder-prerequisites.md#p8` · `docs/prerequisites/p8-provider-list.md`

### E11.5-05 — The landing page
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · `referral.enabled` · `giveaway.open` · `leaderboard.public` (read only) · **Area:** frontend
**Why this model:** the page that converts. It reads four flags, the referral ladder and the current rules, and every figure it shows is a claim.

**Build:** Rebuild `src/pages/index.astro` on the shell, in this order:

1. **Hero (`#join`).** Left: the §1.4 positioning as the eyebrow, the H1, one supporting line, the signup form (E11.5-06 owns its states) and, under the form, a row of three short icon facts drawn only from approved claims (for example free to join, one-click unsubscribe, your data is never sold). Right, from medium width: a composed hero visual — a layered stack of provider banners from E11.5-04 with elevation (§7: hero above background). Small widths: the visual becomes a compact logo strip below the form. Left-aligned, never centred.
2. **What you'll find (`#catalogue`).** The provider rail by category.
3. **How it works (`#how`).** Three numbered visual steps, one line each: join with your email → confirm the link we send → share your link (optional).
4. **What you get (`#rewards`).** Visual cards:
   - **Early access:** earlier sign-ups get earlier access, shown as a four-wave visual. No band thresholds are shown.
   - **Referral reward**, only with `referral.enabled`: for each configured tier, "N confirmed referrals → move up an access wave and X% off at launch", plus one plain line for the held condition (the discount unlocks when someone you referred places a first order within 90 days of launch). **N and X are read from the ladder configuration (ADR-025), never written into copy.**
   - **Giveaway**, only with `giveaway.open`: prize count and value from `currentRules()`, "No purchase necessary", 18+ and a link to `/giveaway/rules`.
   - **Leaderboard link**, only with `leaderboard.public`: to `/leaderboard`. No leaderboard island on this page.
   - One line that counts are real: only confirmed, verified referrals count.
5. **Guarantee band (`#guarantee`).** Full-width `midnight`, three columns, Roman numerals in coral (§2.4, §7.1 item 9), each promise title with one line from the approved guarantee source and a link to `/guarantee`. This is the page's principal contrast.
6. **Trust row.** Three link cards: is Valstara legit (`/legit`), who we are (`/about`), contact (`support@valstara.com`).
7. **FAQ (`#faq`).** The existing accordion, restyled, with answers within the copy budget.
8. **Final call to action.** A short heading and a button that links to `#join`. The island moves focus to the email field when present; without JavaScript the anchor scroll alone.

Rewrite `src/copy/landing.ts` within the copy budget. Keep the landing cache headers, the fail-safe flag defaults and the two-island rule.

**Acceptance criteria:**
- **At 390 × 844 and 1440 × 900 the positioning line, the H1, the email field and the submit button are visible without scrolling**
- Section order and anchors match the list above, and the header anchors resolve
- The copy-budget test passes for the landing copy
- **Every figure shown — tier threshold, discount, prize count and value — comes from its source**: a test changes the configuration or rules fixture and the page changes; no figure is literal in the copy layer
- **Flag matrix**: signup off → the paused panel replaces the form and no sticky bar renders; referral off → no referral card; giveaway off → no giveaway card and no disclosure; leaderboard off → no leaderboard link
- The page still ships exactly the theme toggle and signup form islands, and its cache headers are unchanged — existing tests
- **The E11-04 claim-to-rules reconciliation covers the new giveaway card**
- No countdown, scarcity claim, position display or exit-intent behaviour — copy scan and review
- The landing page joins the enforced layout-check set and passes axe in both themes

**Tests:** Above-the-fold at both viewports · copy budget · configuration-derived figures · the four-flag matrix · island count · cache headers · claims reconciliation · layout checks · axe.
**Docs:** `docs/features/signup.md` · `docs/features/referral.md` · `docs/features/giveaway.md` · `docs/architecture/adr/024-no-dark-patterns.md` · `docs/architecture/adr/025-campaign-configuration.md` · `docs/brand/copy-rules.md` · `docs/brand/page-design.md`

### E11.5-06 — Signup form states and the mobile sticky signup bar
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend
**Why this model:** this is the only public write path. The bar adds a second entry point without a second island, a second challenge or a membership oracle.

**Build:** In the `SignupForm` island:

- **States:** idle, focused, inline error, in flight (disabled button with its label changed), form error, rate limited (honest wait time) and paused — each designed on the primitives.
- **Success ("check your inbox"):** replaces the form with a mail icon, a heading, the address the visitor typed (their own input, echoed client-side, never returned by the server), and one plain next step: open the email from Valstara and click the link; nothing counts until you do. A "use a different address" control restores the form. After 60 seconds (an injected timer in tests) a "send the link again" control posts to the existing `POST /api/resend-verification` through the same Turnstile flow with a fresh token. **The copy is identical for unknown, pending and verified addresses and never says a mail was sent**; the resend result renders the route's identical acknowledgement (E3-09).
- **Mobile sticky signup bar**, small widths only. An email input and the submit button docked at the bottom of the viewport, plus one microline carrying the 18+ statement and, when `giveaway.open` is on, "No purchase necessary" with the rules link. Its markup lives inside `<valstara-signup-form>` and it submits through the island's single path: the same form submission, Turnstile widget and token, signed ref field and error mapping. **Only the hero input carries `name="email"`**; the bar's input mirrors it both ways. **No marketing checkbox in the bar** (founder decision 2026-10-19): a bar submission carries the hero checkbox's state, unticked unless the visitor ticked it there.
  - It appears once the hero form has scrolled out of view. It hides while the hero form or the footer is in view, after a successful signup, and when `signup.enabled` is off. It is server-rendered hidden, so without JavaScript it never appears.
  - The page reserves bottom space and sets `scroll-padding-bottom` to the bar's height, so it never covers content or a focused element (WCAG 2.2 SC 2.4.11). It respects `env(safe-area-inset-bottom)`.
  - Errors render in the bar with their field association. Success collapses the bar into a one-line confirmation with a close control. The reveal motion stops under reduced motion.

**Acceptance criteria:**
- **One island, one Turnstile widget, one submission path** — asserted from the build output and the DOM
- **A bar submission sends the identical body a hero submission sends**, including the signed ref and the checkbox state — asserted
- The bar follows its visibility rules at small widths, never renders at medium width and up, and is absent without JavaScript or with signup off
- **No focused element is obscured by the bar** at any small test width — asserted by tabbing through the whole page
- The success state is identical for unknown, pending and verified addresses, echoes only client input, and shows no position or count
- Resend appears only after the delay, uses a fresh Turnstile token, and renders the identical acknowledgement for any address
- **No cookie and no Valstara storage write; no host beyond the existing Turnstile entry** — the privacy gates pass
- The 18+ statement, and the disclosure when the giveaway is open, sit next to both submit buttons
- A double submission across both entry points produces one request
- The bar is a labelled region and its errors are announced

**Tests:** Island and widget count · hero-versus-bar body parity · the visibility matrix (scroll positions, success, flag off, no JavaScript) · the focus-not-obscured walk · success-state equivalence · resend delay with an injected timer and fresh-token use · privacy gates · statement presence · cross-entry double submit · axe with the bar visible.
**Docs:** `docs/features/signup.md` · `docs/architecture/adr/001-astro-node-adapter.md` · `docs/architecture/adr/006-turnstile.md` · `docs/architecture/adr/027-entry-separate-from-marketing-consent.md` · E3-05 · E3-09 · S-01

### E11.5-07 — Verification and the success page
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `survey.enabled` · `referral.enabled` · **Area:** frontend

**Build:** Redesign `/verify`. Behaviour is unchanged; a replay still renders the same success page.

- **Confirmation (GET):** one card, one primary button, and one line on what happens next. GET stays inert.
- **Success**, the funnel's highest-attention moment: a confirmed heading with a success icon; the access-wave badge; the referral card — the link in a mono field, the existing copy control, and a native share button only where `navigator.share` exists (an inline handler, no island, no third-party request); a progress meter such as "0 of 3 to Tier 1", with exact figures from `ReferralService.status` and the ladder; the rewards that tier unlocks, with the held condition in one line; survey v2 as selectable chips (multi-select) and segmented options (single-select), with skip as an equal-weight action; and the status link as a secondary button.
- **Invalid or expired:** one card, a plain message, and the restyled request-new-link control.

**Acceptance criteria:**
- Every state renders at every test width in both themes; `/verify` joins the enforced layout-check set and passes axe
- **Every figure comes from `ReferralService.status` or the ladder configuration** — exact, asserted
- The share button renders only where supported and requests nothing off-origin
- The survey is answerable without a page load and **skip is not visually demoted** — asserted from computed styles
- Referral off → no referral card or meter; survey off → no survey
- The existing E3-07, E6-03 and S-01 suites pass unchanged

**Tests:** State rendering · figure derivation · share feature detection · the flag-off matrix · skip parity · existing suites · layout checks · axe.
**Docs:** `docs/features/double-opt-in.md` · `docs/features/survey.md` · `docs/features/member-status.md` · `docs/architecture/adr/012-reward-gating.md`

### E11.5-08 — The member page and the leaderboard page
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `member.dashboard` · `leaderboard.public` · **Area:** frontend

**Build:**
- **`/me`** as a dashboard of cards, in this order: status, access-wave badge and own rank → the referral card (link, copy, share, progress to the next tier) → rewards, with settled and held as two clearly labelled states, each with an icon and the plain held explanation → giveaway entries when any exist, in mono tabular figures → preferences (survey v2 re-answer in a disclosure; the marketing on/off control styled as a switch but still the Turnstile form posting the existing route) → data rights (the `/dsr` links) → leave the waitlist, plain and visually separated, one action, no retention plea. The recovery, left and disabled states are restyled.
- **`/leaderboard`:** the top 10 as a clean ranked list — rank, display handle and exact count in mono tabular figures, the snapshot age, two lines on what counts (only referrals who verified), and a call to action to join or to open `/me`. A short board renders short. Flag-off behaviour is unchanged (E6-02).

**Acceptance criteria:**
- **`/me` renders only the bearer's data**, every field from the shared status computation — the existing suites unchanged
- The marketing control remains a Turnstile-protected form on the existing route; leaving remains one action
- **Held and settled are distinguishable without colour**
- The leaderboard is never padded, shows exact counts and its age, is still the third island, and its flag drill is unchanged
- No never-build pattern (`docs/brand/copy-rules.md#never-build`) on leave or marketing — asserted over the copy
- Both pages join the enforced layout-check set and pass axe in both themes

**Tests:** The existing E6, S-01 and E9-05 suites · state rendering · colour independence of reward states · the short board and age · layout checks · axe.
**Docs:** `docs/features/member-status.md` · `docs/features/leaderboard.md` · `docs/architecture/adr/024-no-dark-patterns.md` · `docs/architecture/adr/027-entry-separate-from-marketing-consent.md`

### E11.5-09 — Trust, legal and giveaway rules pages
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** Restyle the trust-page and giveaway-rules layouts and `/terms`, `/privacy` and `/privacy/storage`.

- A page header band: an eyebrow label from the copy layer, the content's own H1 styled as the band title, and the summary from the content's description.
- From large width, two columns, so there is no narrow column with wide empty margins (§7.3): the prose at `--measure` and a sticky side card. On trust pages the card is a guarantee summary with a Join button to `/#join`; on legal and rules pages it is a contents list linking to heading anchors **already present** in the rendered content (none renders where there are none).
- Small widths: a single column. On `/legit`, `/guarantee` and `/about` only, a zero-JS sticky "Join the waitlist" link bar to `/#join` — a link, not a form. No sticky bar on legal or rules pages.
- Prose styles for headings, lists, links, blockquotes and tables, with tables in a horizontally scrollable wrapper at small widths.
- **Content files are not edited, and the hashed rules article markup stays byte-identical.** Every addition renders outside the hashed article and styling is CSS only. Superseded revisions keep their archived notice.

**Acceptance criteria:**
- **No content file changes, and every recorded rules SHA-256 still matches the served article** — the existing E7-02 and E11-04 suites
- These pages ship no client JavaScript beyond the existing page-view emitter and theme toggle; the sticky join bar is a link
- No table causes page-level horizontal overflow
- Every page joins the enforced layout-check set and passes axe in both themes; the E9-02, E9-03, E9-04 and E9-06 suites pass unchanged

**Tests:** Content-unchanged assertion · the rules hash suite · zero-JS · contents anchors · table overflow · layout checks · axe.
**Docs:** `docs/features/trust-pages.md` · `docs/features/legal-and-dsr.md` · `docs/architecture/adr/017-content-files.md` · E7-02 · E11-04

**Founder decisions (2026-10-23):** the content's existing leading H1 stays visible and is the page's only H1, styled with CSS as the band headline; it is never hidden and no byte changes. The band markup, outside the content and the hashed article, holds only an eyebrow label from the copy layer ("Trust", "Legal" or "Giveaway rules"), rendered immediately before the article, and the summary line, rendered after the title band area. No `display: none` on any part of the content or the rules article. The summary is read from each content file's frontmatter `description` (the revision's `description` for the rules pages); the legal pages keep their existing `src/copy/legal.ts` entries. `src/content/` is the copy layer for prose under the copy rules: no new summary text is written and no description is duplicated into `src/copy/`. Tests: exactly one H1 per page, no content element hidden, and the rules hash suites unchanged. **Confirmed by the founder 2026-10-24**, who also accepted the content article's `display: contents` band layout as built, including in older engines that drop its landmark semantics.

### E11.5-10 — Task pages, and branded 404 and 500 pages
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** — · **Area:** frontend

**Build:** Move `/unsubscribe`, `/dsr` (request and confirmation) and `/giveaway/award` (every state) onto one task-card pattern: a left-aligned card in the container, one primary action, and plain outcome states with icons. Their behaviour is unchanged: token consumption, Turnstile and identical responses stay as built. Add `src/pages/404.astro` and `src/pages/500.astro` on the shell — a plain heading, one line, links home and to `/legit` — with `noindex`, excluded from the sitemap and served with the correct status.

**Acceptance criteria:**
- Every task-page state is restyled and the existing suites pass unchanged
- **An unknown route returns 404 with the branded page; an induced render error returns 500 with the branded page and leaks no stack trace or internal detail**
- Both are `noindex` and absent from the sitemap (the E9-06 reconciliation updated), and both are in the E11-05 page inventory and rendered privacy probe
- Every page joins the enforced layout-check set and passes axe in both themes

**Tests:** State rendering · 404 and 500 status and content · the no-leak assertion · sitemap and robots reconciliation · page inventory · layout checks · axe.
**Docs:** `docs/features/legal-and-dsr.md` · `docs/features/giveaway.md` · `docs/features/seo.md` · E6-06 · E11-05

### E11.5-11 — The email layout
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** frontend
**Why this model:** email clients are the least forgiving renderer in this project, and a broken message is a sending-reputation and trust event at once.

**Build:** Redesign the shared layout in `src/server/email/template-layout.ts` and `weekly-template.ts`, used by the seven transactional templates and the weekly update. A 600px table-based layout with inline styles: the text wordmark header; one bulletproof coral primary button per message for its main action; secondary links as text; facts as a compact list with mono figures; a footer with the §3.4 legal line, `support@valstara.com` and the unsubscribe link; and a hidden preheader per template from the copy layer. Light by default, with a `prefers-color-scheme: dark` block where supported. **Colours and fonts are resolved from `tokens.css` at render time and inlined**: Gmail and Outlook ignore CSS custom properties, so the output contains no `var(`, and the tokens remain the single source. No image, remote resource, tracking pixel or link rewriting. Copy is unchanged apart from the new preheaders, and the verification mail still says what it is in its first line.

**Acceptance criteria:**
- **Every template's HTML contains no `var(`, no `<img>` and no remote URL beyond its own first-party links** — asserted
- **Every inlined colour and font traces to `tokens.css`** — a test changes a token fixture and the output changes
- Plain-text parity, required elements, unsubscribe binding and the first-line rule hold — the existing E8-03 and E8-07 suites pass unchanged
- The layout is at most 600px wide and buttons are at least 44px tall
- Rendered previews of every template in light and dark are attached to the PR; **the live five-client check stays E12-07's**

**Tests:** The no-`var(`, no-image and no-remote assertion · the token-trace test · preheader presence · the existing template suites.
**Docs:** `docs/features/email-campaign.md` · `docs/modules/email.md` · `docs/brand/copy-rules.md#email-copy` · `docs/architecture/adr/015-portable-design-tokens.md`

### The wireframe tickets (E11.5-11a to E11.5-11h)

**Founder-authorised 2026-10-26.** The founder supplied mid-fidelity wireframes for the landing page, its signup form and the mobile sticky bar. These eight tickets build the landing page's exact layout and structure from them. They run after E11.5-11 and before E11.5-12, in order a → h. **Where a wireframe and an earlier E11.5 ticket's layout differ, the wireframe wins; the behaviour those tickets built is unchanged.**

**The source.** The canvas "Valstara waitlist wireframes" at `https://claude.ai/artifact/UpBYawiwLUpinVSYfBQneJ`, **pinned to version `1792974724-d356`**. Read its artboard files under `project/` with the Artifact tool's `read` action. Each ticket names the artboards it implements. The artboards and what they bind:

| Artboard file | Title on the canvas | Binds |
|---|---|---|
| `Main.dc.html` | 1 · Desktop 1440 · light · annotated | Large-width layout of every landing section, the header and the footer |
| `Phone.dc.html` | 2 · Phone 390 · light · annotated | Small-width layout, including the sticky bar's position |
| `Tablet.dc.html` | 3 · Tablet 768 · light | Medium-width layout |
| `DarkDesktop.dc.html`, `DarkPhone.dc.html` | Dark theme sheet | Dark-theme values; same layout as the light frames |
| `Fold.dc.html` | 4 · Above-the-fold crops | What must be visible without scrolling at 1440 × 900, 390 × 844 and 320 |
| `Components.dc.html` | Component sheet | Every primitive and its states |
| `StatesDesktop.dc.html`, `StatesPhone.dc.html` | 5a and 5b · Signup form states | The 17 signup form states |
| `Sticky.dc.html` | 6 · Mobile sticky bar · 7 frames | The sticky bar's states and visibility |
| `Switches.dc.html` | 7 · Feature-switch variants | What changes when a flag is off |
| `Proposals.dc.html` | Proposals | **P2 (hero trio) is adopted** and already appears in the main frames. **P1 (seven-across catalogue) is not adopted** |
| `canvas.json` notes | "Decisions where the brief is silent", legend, scan map | Binding, except where the rules below override them |

### Wireframe rules for every E11.5-11a to E11.5-11h ticket

Not restated per ticket. They add to the E11.5 design rules above; **violating one fails review.**

1. **The blue annotation layer is never built.** The blue (`#1F5EDB`) pills, numbered circles, dashed boxes, grid overlay and fold lines document the design; they are not part of it. Each artboard's `annotations` tweak switches them off.
2. **The wireframe's CSS values are the specification.** Sizes, spacing, radii, weights, colours, shadows and breakpoints are implemented exactly. Every value goes through `tokens.css` (E11.5-11a), never as a literal in a component.
3. **Copy is verbatim.** Every customer-visible string in the binding frames goes into the copy layer exactly as written, including punctuation. Values the wireframes mark `{dyn}` (tier thresholds and discounts, prize count and value, the rate-limit wait) come from their source computation, never from copy.
4. **Placeholders are replaced, never built.**
   - The dashed 16px logo square becomes the provider's real logo from `src/content/provider-showcase.json`.
   - The provider list, order, categories and brand colours come from that file, not from the wireframe's hard-coded list.
   - The grey "Cloudflare security check" box is where the real Turnstile widget renders.
   - Placeholder links point at the real permanent routes: `#` for the giveaway rules → `/giveaway/rules`; `/storage` → `/privacy/storage`; `/giveaway-rules` → `/giveaway/rules`.
5. **Fonts stay self-hosted.** The wireframes load Google Fonts only to render the canvas. The site keeps its self-hosted Instrument Sans and JetBrains Mono (ADR-016).
6. **Breakpoint mapping.** The 390 frame is the small layout, below 48rem. The 768 frame is the medium layout, 48rem to below 64rem. The 1440 frame is the large layout, 64rem and up. Each layout is fluid between its breakpoints, and the content container caps at 1200px (1264px including its 32px gutters). E11.5-11a amends design rule 7 to match.
7. **Geometry is asserted.** Each ticket's rendered-page tests measure the stated dimensions at 1440, 768 and 390 px, and at 320 px where the wireframes show it, with a 1px tolerance, in both themes. A visual difference that the stated numbers don't catch is a review finding against the frame, not a matter of taste.
8. **Standing rules still win.** If a wireframe detail would add a request, a storage write, an island, a collected field or a claim the rules page doesn't support, the agent stops with `BLOCKED:` rather than building it. The known resolutions are recorded in each ticket.

**Artboard precedence (2026-10-29).** Where artboards disagree on a primitive's size or style, Components.dc.html wins; page and state artboards govern placement and layout (founder-authorised 2026-10-29).

### E11.5-11a — Wireframe foundations: tokens, breakpoints, icons and primitives
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** `tokens.css` is inherited verbatim by the storefront (ADR-015), and every later wireframe ticket builds on these primitives.

**Build:** Implement the wireframes' token set and the component sheet (`Components.dc.html`; values also in the `<style>` block of `Main.dc.html`).

1. **Tokens.** The wireframe values below are founder-authorised 2026-10-26. They replace the E11.5-01 values where they differ. Alpha variants of LOCKED palette colours, and black-based shadows, are permitted; **no new hue is added.**
   - Elevation, light: `--shadow-1: 0 1px 2px rgba(16,16,20,.05), 0 6px 16px rgba(16,16,20,.06)` · `--shadow-2: 0 2px 6px rgba(16,16,20,.07), 0 18px 44px rgba(16,16,20,.14)` · `--shadow-3: 0 10px 28px rgba(16,16,20,.16), 0 36px 80px rgba(16,16,20,.22)`. Dark, in both dark blocks: `--shadow-1: 0 1px 2px rgba(0,0,0,.4), 0 8px 20px rgba(0,0,0,.35)` · `--shadow-2: 0 2px 6px rgba(0,0,0,.45), 0 20px 48px rgba(0,0,0,.55)`. New `--edge`: `0 0 0 0 transparent` in light and `0 0 0 1px rgba(240,240,238,.1)` in dark, added to every elevated surface's shadow.
   - Dark-theme redefinitions, in both dark blocks: `--line: rgba(240,240,238,.14)` · `--coral-tint: rgba(255,138,102,.16)`. The dark `--ink-300` stays `#A0A0A8`.
   - Roles: `--field` (input and checkbox border) = `ink-600`, so light `#55555E` and dark `#A0A0A8` · `--on-coral: #101014` in both themes (primary button label, 5.8:1) · `--error-text`, light `#C0392B` and dark `#F0F0EE` (dark error text uses ink, because `#C0392B` on `#171733` is 3.2:1) · `--radius-check: 4px`.
   - Component values: the primary button rest shadow `0 1px 2px rgba(16,16,20,.14)`; button hover and active overlays `inset 0 0 0 100px rgba(16,16,20,.08)` and `.16`; on-midnight button border `rgba(250,250,250,.45)`, hover fill `.08`, active fill `.14`, disabled text `.45` and border `.2`; the logo-chip shadow `0 1px 2px rgba(0,0,0,.2), 0 6px 14px rgba(0,0,0,.16)`; banner tonal layers white at 13% and 16% and ink at 10%; the dark banner edge `inset 0 0 0 1px rgba(240,240,238,.1)` (`.12` on hero banners, `.14` on hover); the sticky-bar shadow `0 -2px 6px rgba(16,16,20,.06), 0 -16px 40px rgba(16,16,20,.14)`; the dark guarantee-band shadow `0 0 0 1px rgba(240,240,238,.1), 0 24px 64px rgba(0,0,0,.6)`.
   - Layout: section gap 80px at large widths and 64px at medium and small; gutters 32px at medium and large, 16px at small; the 12-column grid with 24px column gaps at medium and large and a 4-column grid with 16px gaps at small; header height 80px at medium and large, 72px at small.
2. **Breakpoints.** Amend E11.5 design rule 7 to: small below 48rem, medium 48rem to below 64rem, large 64rem and up, wide 80rem and up, plus a `22.5rem` step used only by the header's Join button. Move every existing small-layout query from 40rem to 48rem. Update the literal-value scan's closed set to `22.5rem`, `48rem`, `64rem` and `80rem`, plus `40rem` only if something still uses it. The 360px test width is added to the header check.
3. **Icons.** Add every icon the wireframes draw to the E11.5-01 registry, as 24-unit stroke icons (stroke 1.75, round caps and joins): check, link, shield, shield-check, mail, check-circle, upload-share, building, office, people, person, gift, clock, arrow-right, arrow-up, chevron-down, search-check, moon, sun, info, alert-circle, refresh and pause. Sizes are 16, 20 and 24px. The four-point star renders at 12 × 18px in coral and 16 × 24px in `coral-lift`.
4. **Primitives**, matching the component sheet in all five states (default, hover, focus, disabled, active) and both themes:
   - **Primary button:** coral background with an `--on-coral` label, 600 weight 16/24, radius 8. Sizes: 48px tall with 0 24px padding; `h44` at 44px with 0 20px padding; `xs` at 44px with 0 12px padding and 14/20 text. Full-width variant. Disabled: `coral-tint` background, `ink-600` label, no shadow. Focus: a 2px coral outline offset 2px. **On the landing page, primary is reserved for "Join the waitlist"** (founder-authorised 2026-10-26); other pages keep their single primary action from E11.5-07 and E11.5-10 and take the new primary styling.
   - **Secondary button:** surface, inset 1px `line` plus `--shadow-1`; hover inset 1px `ink-300` plus `--shadow-2`; active inset `ink-300` with no shadow; disabled `ink-300` text. 48px tall with 0 20px padding, or 44px with 0 16px and 14/20 text at small widths.
   - **On-midnight button:** transparent with an `--on-midnight` label and the alpha border above; its focus outline is `coral-lift`.
   - **Text link:** `ink` text at 500 weight with a 2px coral underline, offset 3px. On midnight: `--on-midnight` text with a `coral-lift` underline. At small widths links get a 44px hit area through 12px vertical padding.
   - **Input with label, hint and error:** visible 14/20 600 label; the hint between label and field (14/20 `ink-600`, 4px above); field 48px tall, radius 8, 1px `--field` border, 0 16px padding, `ink-600` placeholder (founder-authorised 2026-10-26: the drawn `ink-300` is 2.60:1 on surface in light and fails WCAG 1.4.3; dark `ink-600` is `#A0A0A8`, as drawn). Focus: coral border plus a `0 0 0 2px surface, 0 0 0 4px coral` ring, with `outline: 2px solid transparent` so focus stays visible in forced-colours mode. Error: 2px `--error` border with 15px padding, then an alert-circle icon (in `--error`) and the message (14/20 600 `--error-text`) 8px below, linked by `aria-describedby`.
   - **Checkbox:** 20 × 20, `--radius-check`, 1.5px `--field` border. Ticked: `ink` fill with a `paper` check. Never pre-ticked. Its label row is 14/20 `ink-600` with a 12px gap, preceded by an **"Optional"** pill: 0 8px padding, radius 999, inset 1px `line`, 13/18 600 `ink-600`, 6px right margin.
   - **Pills and badge:** the reward pill (4px 12px padding, radius 999, `coral-tint` background, 13/18 600 `ink`, optional 16px icon) and the coral pill (coral background, `--on-coral` text, figures in mono). The step badge is a 24px `ink` circle with 13/18 600 mono `paper` text.
   - **Cards:** surface, radius 12, 24px padding, `--shadow-1` plus `--edge`; interactive cards take `--shadow-2` on hover. Icon tile: 40 × 40, radius 8, `paper` background.
   - **FAQ item:** native `details`; summary at least 64px tall with 20px vertical padding, 16/24 600, a 20px `ink-600` chevron that rotates 180° when open (no motion under reduced motion); answer 16/24 `ink-600`, at most 68ch, 24px bottom padding; items divided by 1px `line`.
   - **Theme toggle:** 44 × 44, radius 8, 1px `line` border, surface background. Moon icon with "Use dark theme" in light; sun icon with "Use light theme" in dark, both labels from the copy layer.
5. Update `docs/brand/tokens.md`, `docs/brand/page-design.md` (breakpoints, the wireframe source and these rules) and the port checklist.

**Acceptance criteria:**
- Every token above has its stated value, and **both dark blocks declare the identical name set** — the E2-01 and E11.5-01 token tests extended
- **No new hue**: every colour token is a LOCKED palette value, an alpha variant of one, or black-based shadow — asserted
- The literal-value scan accepts exactly the new closed breakpoint set; a planted `40rem` small-layout query fails it unless `40rem` is retained
- Every primitive renders all five states in both themes and matches the component sheet's stated dimensions — geometry tests
- The primary label is `#101014` on coral in both themes, and every text pairing on the sheet clears its WCAG threshold — the contrast matrix extended
- `tokens.css` is still copyable verbatim — the port-checklist test passes

**Tests:** Token presence, values and dark-set identity · the no-new-hue assertion · the breakpoint-set scan with its planted fixture · primitive state rendering and geometry · the extended contrast matrix · the port-checklist reconciliation.
**Named test rewrites (founder-authorised 2026-10-26):** each asserts the new exact value; none is removed or loosened, and each is listed in the PR. `test/interface-primitives.test.mjs`: primary rest shadow, hover (coral plus overlay) and disabled (`coral-tint`) backgrounds; button label `--on-coral` and pill label `ink`; dark pill background (dark `coral-tint`); the FAQ item unboxed with dividers; the icon size list (20px alert-circle and chevron, 12 × 18 star); the star path (the wireframe's 16 × 24 path); card shadow `--shadow-1` plus `--edge`; on-midnight hover contrast computed on the fill composited over `midnight`; input focus measured as the ring's colour and contrast. `test/document-pages-rendered.test.mjs` "the join bar shows below 40rem only": 767/768px. `test/layout-rendered-page.test.mjs`: `width >= 768`.
**Docs:** `Components.dc.html` · `docs/brand/tokens.md` · `docs/brand/page-design.md` · `docs/architecture/adr/015-portable-design-tokens.md`

### E11.5-11b — Wireframe shell: header and footer
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:** The header and footer from `Main.dc.html`, `Tablet.dc.html` and `Phone.dc.html`, on every page that uses the shell.

- **Skip link** "Skip to content", visually hidden and the first focusable element, targeting `#main`.
- **Header, large** (not sticky): 80px tall, items centred, 40px gaps. The wordmark is 20/28 600 with −0.01em tracking. The section nav has 4px gaps between links, each 14/20 500 `ink-600` with 12px padding: How it works (`#how`), What you get (`#rewards`), Guarantee (`#guarantee`), FAQ (`#faq`). On the right, with 12px gaps: the theme toggle, then the `h44` primary "Join the waitlist" linking to `#join`.
- **Header, medium:** the same, with 24px gaps and nav links padded 12px 10px.
- **Header, small:** 72px tall with 8px gaps; the wordmark, then the toggle and the `h44` Join button. No nav links and no menu. **Below 22.5rem the Join button uses the `xs` size** so the wordmark, toggle and button fit at 320px.
- On pages other than the landing page, the anchors point at `/#…`. The E11.5-03 trust-page exception (no theme toggle on `/legit`, `/guarantee` and `/about`) stands.
- **Footer:** a full-width `midnight` band with `--on-midnight` text, 64px top and 48px bottom padding, and the section gap above it.
  - Large: on the 12-column grid with 32px row gaps — the wordmark in columns 1–4; a Company list in 5–6 (About, Legit, Guarantee); a Legal list in 7–8 (Terms, Privacy, Storage inventory, Giveaway rules); a Contact column in 9–12 with `support@valstara.com` as a `mailto:` link. Column headings are 14/20 600 with 8px below; links are 14/20 `--on-midnight` with 6px vertical padding.
  - Medium: the wordmark on its own row, then three equal columns (span 4) 32px below with 24px row gaps; links padded 12px.
  - Small: the wordmark, then a 4-column grid 32px below — Company span 2, Legal span 2, Contact span 4; links padded 12px for a 44px target.
  - Below the columns, 48px down (40px medium, 32px small): the trademark line and the §3.4 legal line, 14/20, 8px apart, maximum width 760px, at 85% opacity.
- **No payment logos, social links or cookie banner** in the footer.
- Footer links use the permanent routes: `/about`, `/legit`, `/guarantee`, `/terms`, `/privacy`, `/privacy/storage`, `/giveaway/rules`.

**Acceptance criteria:**
- Header and footer geometry matches the frames at 1440, 768, 390, 360 and 320 px, in both themes
- At 320 px the header fits with no horizontal overflow and the Join button is `xs`; at 360 px and up it is `h44`
- **The skip link is the first focusable element**, and every header and footer link reaches a real route
- Footer link targets are at least 44px tall at small widths
- The shell check (`assertShellLayout`) passes on every rendered page

**Tests:** Header geometry per breakpoint, including the 22.5rem step · footer grid per breakpoint · link-target and route resolution · skip-link order · the shell check · axe in both themes.
**Named test rewrites (founder-authorised 2026-10-26):** test/layout-rendered-page.test.mjs — the skip link and main landmark use `#main`; the header’s right-hand order is theme toggle, then Join. test/layout.test.mjs — a layout value passes if it is a `var()` or a `calc()` built only from `var()` tokens, unitless numbers and operators, matching the E11.5-01 scan; a planted `calc()` containing a literal length still fails.
**Docs:** `Main.dc.html` · `Tablet.dc.html` · `Phone.dc.html` · `DarkDesktop.dc.html` · `DarkPhone.dc.html` · E11.5-03

### E11.5-11c — Wireframe hero and above-the-fold
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** `signup.enabled` · `giveaway.open` (read only) · **Area:** frontend

**Build:** The `#join` hero from `Main.dc.html`, `Tablet.dc.html`, `Phone.dc.html` and `Fold.dc.html`. Form states and the sticky bar are E11.5-11g and E11.5-11h.

- **Copy, verbatim:** the positioning line "Digital goods you know are real." with the coral star before it; the H1 "Premium digital goods, for less."; the supporting line "Join the waitlist for earlier access to Valstara, a direct seller of digital goods backed by the Triple Guarantee."; the label "Email address"; the hint "We'll email you a link to confirm your address."; the placeholder "you@example.com"; the button "Join the waitlist"; the microline "Open to people aged 18 and over. No purchase necessary. See the giveaway rules." (the last sentence is a link to `/giveaway/rules`); the trust facts "Free to join" (check icon), "One-click unsubscribe" (link icon) and "Your data is never sold" (shield icon); and the marketing checkbox with its Optional pill and the existing versioned wording.
- **Large:** 48px top padding. On the 12-column grid, rows centred: the text column spans 1–7. The positioning line is 16/24 500 `ink-600` with an 8px gap to the star. The H1 sits 12px below it, and the supporting line 16px below that at 16/24 `ink-600`, maximum 600px wide. The form starts 32px below, at most 560px wide. Inside the form: the label, the hint 4px below it, then 8px below that a row with an 8px gap holding the field (flexible) and the 48px button. Then the microline 12px below (14/20 `ink-600`), the trust facts 20px below that (wrapping row with 8px by 24px gaps, 14/20 500, 20px `ink-600` icons with 8px gaps), and the checkbox row 24px below.
- **The banner stack** sits in columns 8–12, 400px tall, `aria-hidden`. Three hero banners, each 184px tall with 24px padding and `--shadow-2`, a 48px logo chip (0 16px padding, 16/24) and the category label:
  - ChatGPT at top 0, right 0 (tonal shape t3)
  - Microsoft 365 at top 104px, right 73px (shape t1)
  - Netflix at top 208px, right 146px (shape t2), drawn on top
  - At 1440 each banner is 340px wide. Width and right offsets scale with the column (70%, 15% and 30% of its width), so **the stack never crosses into column 7** at any large width.
  - The three providers and their order come from a validated list in `src/content/landing-hero.json`; the build fails if a name isn't in the showcase.
- **Medium:** 40px top padding; the same 7/5 split. The positioning line is 14/20; the button has 0 20px padding; the trust facts have 8px by 20px gaps. The stack is 290px tall with 136px banners (16px padding, 40px chip with 0 14px padding), 236px wide at 768 (85% of the column), at offsets top 0 / 76px / 152px and right 0 / 8% / 16%.
- **Small:** 24px top padding, a single column. The positioning line is 14/20; the supporting line sits 12px below the H1. The form starts 24px below and stacks the field and a **full-width** button with a 12px gap. The trust facts sit 16px below the microline with 8px by 20px gaps; the checkbox row 20px below. Then, 24px below the form, the **logo strip**: three 56px banners (8px padding, 8px gaps, `aria-hidden`) in the order ChatGPT, Netflix, Microsoft 365, with flex ratios 1 : 1 : 1.35, each showing a 32px name chip (0 8px padding, 13/18) and no category label.
- **The Turnstile widget** renders directly under the microline, 12px below it, and opens only when Cloudflare needs interaction (about 300 × 65).
- **Giveaway off:** the microline is only "Open to people aged 18 and over." (`Switches.dc.html` variant B).
- **Signups off:** the paused panel replaces the form (E11.5-11g styles it). The header Join and the final call to action scroll to it (variant G).

**Acceptance criteria:**
- **Above the fold, per `Fold.dc.html`:**
  - At 1440 × 900 the positioning line, H1, field, button, microline, trust facts and checkbox are all above 900px, and the "What you'll find" heading starts above 900px.
  - At 390 × 844 the field and button end above 500px, and the microline, trust facts, checkbox and logo strip all fit above 844px.
  - At 320 px there is no horizontal overflow.
- Hero geometry matches the stated values at 1440, 768 and 390 px; **the banner stack stays inside columns 8–12** at every large and medium width
- The hero banners and strip are `aria-hidden` and use the real logos (logos in the stack; names only in the strip)
- The giveaway-off and signups-off variants render as specified
- The landing page still ships exactly the theme toggle and signup form islands, and its cache headers are unchanged — existing tests

**Tests:** Fold assertions at the three viewports · hero geometry per breakpoint · stack containment at 1024, 1280 and 1440 px · the microline flag variants · the paused variant · island count and cache headers · axe in both themes.
**Founder decisions (2026-10-27):** (1) Two constant tokens, `--banner-white: #ffffff` and `--banner-ink: #101014`, go on bare `:root` with no dark redefinition, for the banner chip and the text on a brand colour. They are LOCKED palette values, so no hue is added. `test/tokens.test.mjs` adds both names to its authorised set, additively; nothing is removed or loosened. (2) The hero's logo strip uses the `22.5rem` step for the 320 frame's tighter padding (banners 4px, chips 6px), alongside the header's Join button.
**Named test rewrites (founder-authorised 2026-10-27):** each is additive; none is removed or loosened. `test/interface-primitives.test.mjs`: the zero-JS component registry adds `hero-banner.astro`. `test/e11-07-port-checklist.test.ts`: the non-Markdown content set adds `src/content/landing-hero.json` and `src/content/landing-hero.ts`, which have no storefront port target. `test/tokens.test.mjs`: the authorised set adds `--space-1-75: 0.875rem` and the six tonal-shape offsets `--banner-shape-t1-top: -80%`, `--banner-shape-t1-right: -12%`, `--banner-shape-t2-right: -20%`, `--banner-shape-t2-bottom: -75%`, `--banner-shape-t3-top: -140%` and `--banner-shape-t3-left: -34%` (one per side, because the no-new-hue parser fails closed on `auto`), so `hero-banner.astro` passes the component literal scan.
**Docs:** `Main.dc.html` · `Tablet.dc.html` · `Phone.dc.html` · `Fold.dc.html` · `Proposals.dc.html` (P2) · `Switches.dc.html` (B, G) · E11.5-05

### E11.5-11d — Wireframe catalogue and "How it works"
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** The `#catalogue` and `#how` sections from `Main.dc.html`, `Tablet.dc.html`, `Phone.dc.html` and the provider banner on `Components.dc.html`.

- **Section frame** (every landing section): the section gap above it; a header block holding the H2 (24/32 600, −0.01em tracking) and an optional supporting line 8px below it (16/24 `ink-600`), with 32px below the block (24px at small widths).
- **Catalogue copy:** the H2 "What you'll find"; the supporting line "AI tools, subscriptions, software and in-game currency from confirmed launch providers."
- **Groups:** one per v2 category that has providers, in v2 order. Each has a group label of the category name (14/20 600 `ink-600`) with 12px below it at large widths and 8px at medium and small. Groups are 32px apart at large widths, 24px at medium and 20px at small.
- **Large:** a grid of five equal columns with 16px gaps; banners 96px tall (227px wide at 1440).
- **Medium and small:** one scroll-snap rail per group, with 12px gaps and banners at a fixed 224px basis snapping to their start. The rail bleeds to the right viewport edge (negative right margin equal to the gutter), the next banner peeks, the scrollbar is hidden, and the rail is keyboard-focusable (`tabindex="0"`, labelled with the category name). No auto-advance and no script.
- **Provider banner anatomy:**
  - Radius 12, 16px padding, `--shadow-1` at rest and `--shadow-2` on hover; in dark, plus the 1px light edge. Full-bleed brand colour.
  - One tonal layer, `aria-hidden`, whose shape cycles t1 to t6 across the whole catalogue in order. Its colour is white at 13% when the brand colour's relative luminance is below 0.03, otherwise white at 16% where white text has the higher contrast, else ink at 10%.
  - The logo chip: `#FFFFFF`, radius 8, 36px tall, 0 12px padding, 14/20 600 `#101014` name, the 16px logo with an 8px gap, and the chip shadow. **The chip stays light in dark mode.** A provider whose logo is white-only gets the dark chip (`#101014` with white text), marked by a new `chipTone: "dark"` field in the showcase file; CyberGhost is the current case.
  - The category label is 13/18 500 at the bottom, coloured ink or white by higher contrast with the brand colour (computed at build).
  - Shape geometry is copied from the wireframe's `.t1` to `.t6` classes.
  - At large widths below 1440, a long name may wrap to two lines inside the chip (13/18, 6px 10px padding, minimum 32px tall). It never overflows or truncates.
  - **No price, discount, count or date.**
- **"How it works"** (`#how`): the H2 "How it works"; an ordered list of three steps.
  - Large and medium: three equal columns, 24px gaps. Each step is a column with 16px gaps: a 56 × 56 icon tile (radius 12, surface, `--shadow-1` plus edge, 24px icon), the step badge at −10px top and left, and the title at 20/28 600.
  - A 2px `ink-300` connector runs from 72px right of the tile's left edge to 8px short of the next column, at 27px from the top, ending in an arrowhead. The connector from step 2 to step 3 is dashed.
  - Steps: 1 "Join with your email" (mail icon); 2 "Confirm the link we send" (check-circle icon); 3 "Share your link, if you like" (upload-share icon). Step 3 is drawn as optional: `paper` tile, 1.5px dashed `ink-300` border, no shadow, `ink-600` icon and badge, `ink-600` title.
  - Small: one column with 28px gaps. Each step is a row with the tile on the left and the title (16/24) centred beside it. The connector is vertical, 2px by 24px, at 27px from the left and 60px from the top, with no arrowhead; dashed for 2 → 3.

**Acceptance criteria:**
- Catalogue and step geometry matches the frames at 1440, 768 and 390 px, in both themes
- **Every banner uses its real logo, its data-file brand colour and its computed label colour**; the dark chip renders only for `chipTone: "dark"`
- Tonal shapes cycle in catalogue order and are hidden from assistive technology
- **No chip text overflows or truncates** at any test width
- Rails scroll by keyboard and touch with no script, and each is labelled
- Step 3 renders in the optional style, and the connectors match the frame per breakpoint

**Founder decisions (2026-10-28):**
- **Consolidation (decided 2026-10-27).** The catalogue banner is rebuilt to the wireframe anatomy as one component, `src/components/provider-banner.astro`, with a `size` prop: `catalogue` (96px, 16px padding, 36px chip with logo and category label), `stack` (184px large, 136px medium, the hero chip with logo and category) and `strip` (56px, 32px name-only chip, no category). The tone, shape and foreground computation that was in `src/content/landing-hero.ts` becomes one shared function used by the catalogue and the hero. The hero stack and strip use the new component, and `hero-banner.astro` is deleted, which also takes its entry out of the zero-JS component registry in `test/interface-primitives.test.mjs`. `provider.name === 'CyberGhost'` is replaced by the `chipTone: "dark"` data field. The E11.5-11c hero geometry tests pass unchanged after the swap.
- (1) Digits in names: the no-digit banner check removes each banner's own `provider.name` from its text and then asserts that no digit remains. A planted fixture banner containing "€300" must still fail. Nothing else in the no-price, no-discount, no-count and no-date check changes.
- (2) The tonal layer: the `linear-gradient` assertion is replaced. Each banner's tone background must equal the token its brand colour selects (white 13%, white 16% or ink 10%), checked over all 34 entries.
- (3) Tokens: `--shadow-chip-dark` is added, with the `--shadow-chip` value in light and `0 0 0 1px rgba(240,240,238,.18), 0 6px 14px rgba(0,0,0,.3)` in both dark blocks. Six shape-offset tokens are added under the E11.5-11c naming: t4 (`right: 16%`, `top: -90%`), t5 (`right: 6%`, `top: -64%`) and t6 (`left: 52%`, `top: 38%`).
- (4) Unused tokens: `--provider-banner-tone`, `--provider-depth-brightness`, `--provider-rail-peek` and `--provider-layer-decor` are removed from `tokens.css` and the authorised set once nothing references them. The port checklist is updated to match.
- Catalogue group labels are `<h3>`.
- (5) Fonts: the landing page may load JetBrains Mono for the step badges, and later for the E11.5-11e figures. It is never preloaded, and its arrival causes no layout shift.
- Accepted interpretations: in the catalogue, the logo's alt text is the provider name and the visible chip name is `aria-hidden`. The chip always draws the light logo. Between 64rem and 80rem every catalogue chip uses the compact wrapping style. The canvas pin stays `1792974724-d356`; the live version `1793149610-46d4` has byte-identical frames.

**Tests:** Banner anatomy and computed colours over the full data file · `chipTone` schema validation · grid and rail geometry per breakpoint · chip-overflow check at every test width · rail keyboard scrolling and labelling · step layout per breakpoint · axe in both themes.
**Named test rewrites (founder-authorised 2026-10-28):** test/provider-showcase-rendered.test.mjs — the no-digit check excludes each banner’s own name, with a planted ‘€300’ fixture; the tone assertion checks the selected token over all 34 banners; group labels are `<h3>`. test/tokens.test.mjs — the authorised set gains `--shadow-chip-dark` and the t4–t6 shape-offset tokens, and loses the four unused E11.5-04 tokens. test/landing-themes.test.mjs (2026-10-28) — the font-swap test no longer asserts that JetBrains Mono is never requested. It asserts that JetBrains Mono is requested only as the self-hosted `/fonts/jetbrains-mono-latin-wght-normal.woff2`, is never preloaded, and arrives with zero layout shift; a planted fixture without the metric-matched fallback must fail the zero-shift check. The preload list stays exactly Instrument Sans, and `cls === 0` stays under the 350ms font delay.
**Docs:** `Main.dc.html` · `Tablet.dc.html` · `Phone.dc.html` · `Components.dc.html` · E11.5-04

### E11.5-11e — Wireframe "What you get" and its feature-switch variants
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `referral.enabled` · `giveaway.open` · `leaderboard.public` (read only) · **Area:** frontend
**Why this model:** every figure on these cards is a claim read from configuration or the published rules, across a seven-variant flag matrix.

**Build:** The `#rewards` section from `Main.dc.html`, `Tablet.dc.html`, `Phone.dc.html` and `Switches.dc.html`.

- **The H2** "What you get". Large: three equal columns with 24px gaps, stretched to equal height. Small: one column with 16px gaps.
- **Card anatomy:** a card with the icon tile, the H3 (20/28 600) 12px below, and a visual block 8px below that: 20px top padding over a 1px `line` divider, a column with 16px gaps.
- **Earlier access** (building icon): the body line "Earlier confirmed signups get earlier access." (16/24 `ink-600`). Then the wave track: four rows 10px apart, each a 56px mono 13/18 label ("Wave 1" to "Wave 4") and an 8px `line` track (radius 999) whose `ink` fill runs to the right end from 0%, 25%, 50% and 75%. Then the axis labels "earlier" and "later" (13/18 `ink-600`, `aria-hidden`), indented 68px.
- **Referral rewards** (people icon), only with `referral.enabled`. One row per configured tier, read from the ladder (ADR-025):
  - A visually hidden sentence: "N confirmed referrals → move up an access wave and X% off at launch".
  - An `aria-hidden` equation with 16px gaps: on the left, N in mono 32/40 600, N person icons (16px, `ink-600`) and "confirmed referrals" (13/18 `ink-600`); a 24px `ink-600` arrow; on the right, a column with 6px gaps holding the reward pill "Up one access wave" (arrow-up icon), a "+" (13/18 `ink-600`, 12px left padding) and the coral pill "X% off at launch".
  - A second tier row adds 4px top margin, 16px top padding and a 1px `line` divider.
  - After the tiers, the held note: clock icon, then "Discount unlocks when a referred person places a first order within 90 days after launch." (14/20 `ink-600`).
- **The giveaway** (gift icon), only with `giveaway.open`: the prize line, baseline-aligned and wrapping — the prize count in mono 32/40 600, "prizes, approximately" (16/24 500), the value in mono 32/40 600, "each" (16/24 500). The count and value come from `currentRules()`. Then "No purchase necessary · 18 and over" (14/20 `ink-600`) and the link "Read the giveaway rules" (14/20) to `/giveaway/rules`.
- **The footer row**, 24px below the cards, wrapping with 12px by 32px gaps: a shield-check icon with "Only confirmed, verified referrals count." (14/20 500), shown when `referral.enabled` or `leaderboard.public` is on; and the link "See the leaderboard" to `/leaderboard`, shown when `leaderboard.public` is on. With neither, the row is absent.
- **Medium:** a 2-column grid. Earlier access spans both columns as an inner two-column card (text left, track right, 32px column gap); the remaining cards share the next row — two side by side, or one at full width.
- **The variants, exactly as `Switches.dc.html`:**
  - A: everything on — three cards.
  - B: giveaway off — two equal cards (access, referral).
  - C: referral off — two equal halves (access, giveaway), with the footer row still shown.
  - D: leaderboard off — only the leaderboard link disappears.
  - E: referral, giveaway and leaderboard off — one full-width card with a two-column composition (40px padding, 64px column gap, the visual block without its divider), and no footer row.
  - F: second tier configured — the referral card adds the second row and the grid row grows.
  - **No variant leaves an empty grid cell.**

**Acceptance criteria:**
- Card geometry matches the frames at 1440, 768 and 390 px, in both themes
- **Every figure comes from its source:** a test changes the ladder or rules fixture and the rendered N, X, person-icon count, prize count and value all change; none is literal in copy
- Each of variants A to F renders exactly as specified at 1440 and 390 px, with no grid holes
- The hidden tier sentence is read by assistive technology and the equation is hidden from it
- The E11-04 claim-to-rules reconciliation covers the giveaway card

**Tests:** Card anatomy and geometry per breakpoint · configuration- and rules-derived figures · the six-variant flag matrix at two widths · grid-hole check · assistive-technology tree for the tier row · claims reconciliation · axe in both themes.
**Docs:** `Main.dc.html` · `Tablet.dc.html` · `Phone.dc.html` · `Switches.dc.html` · `docs/architecture/adr/025-campaign-configuration.md` · `docs/features/giveaway.md`

### E11.5-11f — Wireframe guarantee band, trust cards, FAQ and final call to action
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:** The last four landing sections from `Main.dc.html`, `Tablet.dc.html` and `Phone.dc.html`.

- **Guarantee band (`#guarantee`):**
  - Full-bleed `midnight` with `--on-midnight` text, padded 80px at large widths and 64px at medium and small. In dark, it takes the dark band shadow.
  - The H2 "The Triple Guarantee" and the line "Every order at launch is covered by three promises." (16/24).
  - An ordered list in three equal columns with 24px gaps (one column with 40px gaps at small widths). Each column, with 12px gaps: a Roman numeral ring (64 × 64, radius 999, inset 1.5px coral, coral numeral at 32/40 700, 8px below, `aria-hidden`); the H3 with a visually hidden "I. ", "II. " or "III. " prefix; and the body (16/24, maximum 340px).
  - Copy, verbatim: "Delivered within 24 hours." / "Every order is fulfilled by hand, Monday to Friday, within 24 hours of purchase." · "Protected, start to finish." / "256-bit encryption throughout. PCI-compliant payment handling. Your data is never sold." · "Resolved, replaced, or refunded." / "If it cannot be resolved, we replace it. If it cannot be replaced, we refund you."
  - Then the on-midnight text link "Read the guarantee" with a 16px arrow, to `/guarantee`: 40px below at large widths, 32px with 12px vertical padding at medium and small.
  - At large widths only, a decorative `coral-lift` star (16 × 24, `aria-hidden`) at 160px from the right and 80px from the top.
- **"Get to know Valstara":**
  - The H2, then three link cards in equal columns with 24px gaps (one column with 16px gaps at small widths).
  - **The whole card is the link**: `--shadow-1` at rest, `--shadow-2` on hover, the 2px coral focus outline. Each holds the icon tile, an H3 with a trailing 16px `ink-600` arrow (large and small widths only; medium has no arrow), and a 16/24 `ink-600` line.
  - "Is Valstara legit?" / "See the evidence before you join." (search-check icon, `/legit`) · "Who we are" / "Meet the company behind the store." (office icon, `/about`) · "Contact us" / "Email support@valstara.com." (mail icon, `mailto:support@valstara.com`).
- **FAQ (`#faq`):**
  - Large: on the 12-column grid, the H2 "Common questions" in columns 1–4 and the FAQ card in columns 5–12. Medium and small: the H2 above the card.
  - The card has 0 24px padding (0 20px at small widths) and holds the four FAQ items in order, the first open by default. Copy, verbatim:
    - "What happens when I sign up?" / "We send one verification link. Click it to confirm your place. Nothing counts until you verify."
    - "What do you do with my email?" / "We store it to run your waitlist place and send your verification link and launch updates. Our email providers process it to deliver those messages. Our privacy notice explains how we use and keep it."
    - "When does Valstara launch?" / "We're in pre-launch. Join the waitlist and we'll email you when it's ready — we won't promise a date we can't hold."
    - "Can I leave the waitlist?" / "Yes. Every email we send carries a one-click unsubscribe."
- **Final call to action:**
  - A surface card (`--shadow-1`, on the light page, not `midnight`) across all 12 columns. Large: a row with space-between and 24px gaps, 40px padding (32px at medium), holding the H2 "Ready when you are" and the primary "Join the waitlist" linking to `#join`. Small: a column with stretched items, 24px padding and a full-width button.
  - The button scrolls to `#join` and moves focus to the email field (the island handles focus; without JavaScript the anchor scroll alone). With signups off it scrolls to the paused panel.

- **Founder decisions (2026-10-29).** (1) The numeral ring is the new token `--ring-numeral: inset 0 0 0 1.5px var(--coral)` on bare `:root`, with no dark override because dark redefines `--coral`. A 1.5px `border` built from `--border-check` was rejected: Chromium snaps it to 1px at 1×. The rendered test asserts the computed ring is 1.5px coral at 1440, 768 and 390 in both themes. (2) The first FAQ item is open on load, which reverses the E11.5-05 assertion that it starts closed; the native-disclosure check moves to the second item.

**Acceptance criteria:**
- Geometry of all four sections matches the frames at 1440, 768 and 390 px, in both themes
- The numerals are hidden from assistive technology, and each H3 is announced with its "I.", "II." or "III." prefix
- Each trust card is a single link with a visible focus state; the contact card opens `mailto:support@valstara.com`
- The first FAQ item is open on load; each answer is at most 68ch wide
- **Primary coral appears exactly four times on the landing page at small widths** (header, hero, final call to action, sticky bar) and three times at medium and large widths
- All copy matches the frames verbatim — the copy-layer test

**Tests:** Section geometry per breakpoint · numeral and prefix accessibility · trust-card link and focus · FAQ default state and measure · the primary-button count per breakpoint · copy match · axe in both themes.
**Named test rewrites (founder-authorised 2026-10-29):** test/tokens.test.mjs — the authorised set gains `--ring-numeral`. test/landing-themes.test.mjs — the first FAQ item is open on load and the second opens on click.
**Docs:** `Main.dc.html` · `Tablet.dc.html` · `Phone.dc.html` · `Components.dc.html` · `docs/brand/identity-guidelines.md` §2

### E11.5-11g — Wireframe signup form states
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend
**Why this model:** this restyles every state of the only public write path, where the membership-oracle and privacy properties live.

**Build:** The 17 states of `StatesDesktop.dc.html` (on the large hero) and `StatesPhone.dc.html` (on the small hero), styled exactly as drawn. Behaviour, the error mapping and the response copy rules from E3-05, E11.5-06 and S-01 are unchanged. **Server-supplied messages render the copy-layer strings below;** if a string differs, update the copy-layer entry to the wireframe text, keeping it identical for every address.

| # | State | What renders |
|---|---|---|
| 01 | Idle | The default form |
| 02 | Focused | Coral focus ring on the field |
| 03 | Inline error · empty | Error field and message "Enter your email address."; focus returns to the field |
| 04 | Inline error · invalid | "Enter a valid email address." |
| 05 | Blocked domain | "Use a permanent email address to join the waitlist." |
| 06 | Security check in progress | Disabled button with a 16px spinner and the label "Completing the security check…" |
| 07 | Submitting | Disabled button with the spinner and "Adding you to the waitlist…" |
| 08 | Security check visible | Disabled button labelled "Completing the security check…"; the Turnstile widget open under the microline |
| 09 | Check failed | Form notice "We couldn't confirm that request. Please try again."; focus moves to the notice |
| 10 | Network error | "We couldn't reach the waitlist just now — check your connection and try again." |
| 11 | Unavailable | "We can't take signups right now — try again in a few minutes." |
| 12 | Rate limited | "Too many attempts — try again in N minutes.", with N from the server |
| 13 | Success · first 60 seconds | The success panel, with no resend control |
| 14 | Success · after 60 seconds | Adds the secondary "Send the link again" (refresh icon) |
| 15 | Success · re-sent | Adds the check-icon line "If there's a pending signup for that email, we'll send a new confirmation link shortly." |
| 16 | JavaScript disabled | Neutral notice "JavaScript is required to complete the security check and join the waitlist." above the form, which stays visible 16px below it |
| 17 | Signups paused | The paused panel replaces the form |

- **Field error** (03–05): the input error style; the message sits under the field row (desktop) or under the field (phone), linked by `aria-describedby`.
- **Form notice** (09–12): inside the form above the label, 20px above it (16px on phone), `role="alert"`; 16px padding, radius 8, surface, inset 2px `--error` border, 12px gap, the alert-circle icon in `--error`, 14/20 `ink` text.
- **Neutral notice** (16): the same shape with an inset 1px `line` border and an info icon.
- **Spinner:** 16px, a 2px `ink-300` ring with an `ink` top segment. It spins only without reduced motion; the label explains the wait either way.
- **Success panel** (13–15): replaces the form, `role="status"`, at most 560px wide. Large: 32px padding, 32px top margin, 12px gaps. Small: 24px padding, 24px top margin.
  - Contents: a 48 × 48 `coral-tint` tile (radius 8) with a 24px mail icon; the H2 "Check your inbox"; the echoed address (mono 14/20, 8px 12px padding, radius 8, `paper` background, inset 1px `line`, wrapping anywhere at small widths); and the body "If an email from Valstara arrives, open it and click the link to confirm your address. Nothing counts until you do." (16/24 `ink-600`).
  - Actions: large, a wrapping row with 12px gaps, 8px below; small, a stretched column with 8px gaps, 4px below. They hold the secondary "Use a different address" and, after 60 seconds, "Send the link again".
  - **It never says an email was sent and never shows a position or count.** The echoed address is the visitor's own input.
- **Paused panel** (17): the same panel with a pause icon, the H2 "Signups are paused" and the body "We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon."
- **Copy-budget exception (founder-authorised 2026-10-26):** the success-panel body is 21 words. The copy-budget test lists it by key as a named exception; no other limit changes.

**Acceptance criteria:**
- **All 17 states render as drawn** at 1440 × 900 and 390 × 844, in both themes — one rendered-page test per state with its geometry and copy asserted
- Every message string matches the table verbatim and comes from the copy layer
- Focus moves to the field (03–05) and to the notice (09–12) as stated
- **The success panel is identical for unknown, pending and verified addresses**, echoes only client input, and shows no position or count — existing E11.5-06 tests extended
- The spinner does not animate under reduced motion
- The copy-budget exception is narrow: removing the key from the exception list fails the test

**Founder decision (2026-10-29):** the success-panel buttons ("Use a different address", "Send the link again") use the E11.5-11a secondary primitive as the component sheet draws it: 48px with 0 20px padding and 16/24 text at medium and large widths, and 44px with 0 16px padding and 14/20 text at small widths. The states artboards set the panel's layout (padding, gaps, the row on desktop and the stretched column on phones), not the button's size.
**Tests:** One state test per row at two viewports · copy match · focus targets · success-state equivalence · reduced-motion spinner · the named copy-budget exception · axe on states 03, 09, 13 and 16 in both themes.
**Docs:** `StatesDesktop.dc.html` · `StatesPhone.dc.html` · `docs/features/signup.md` · E3-05 · E3-09 · E11.5-06

### E11.5-11h — Wireframe mobile sticky signup bar
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend
**Why this model:** the bar is the second entry to the public write path; it must change appearance only, never the single-island submission contract.

**Build:** The bar from `Sticky.dc.html` (seven frames) and its placement in `Phone.dc.html`. The E11.5-06 contract is unchanged: part of the `SignupForm` island, one Turnstile widget, one submission path, only the hero input named `email`, and no marketing checkbox.

- **Small layout only** (below 48rem). Never on medium or large widths, never a modal, never over the hero.
- **The bar:** docked at the bottom on surface with the sticky-bar shadow (plus edge in dark), a labelled region "Join the waitlist", padded 12px 16px and, at the bottom, `max(12px, env(safe-area-inset-bottom))` — 34px on a phone with a home indicator, as drawn. Contents:
  - the label "Email address" (13/18 600, visible)
  - 4px below, a row with an 8px gap holding the field (flexible, 48px) and the primary "Join the waitlist" (48px, 0 16px padding)
  - 6px below, the microline (13/18 `ink-600`): "Open to people aged 18 and over. No purchase necessary. See the giveaway rules.", or only the first sentence with the giveaway off
- **The seven frames:**
  1. **Hero in view:** the bar is hidden while the hero form is on screen.
  2. **Scrolled past the hero:** the bar slides in (150–200ms, none under reduced motion). The page gains bottom padding equal to the bar's height.
  3. **Focus while tabbing:** `scroll-padding-bottom` equals the bar's height plus 16px, so a focused element always lands at least 16px clear of the bar.
  4. **Inline error:** the bar grows upward to show the field error ("Enter a valid email address.", in the input error style) under the row, linked by `aria-describedby`.
  5. **Submitting:** the button is disabled with the spinner and "Adding you to the waitlist…"; the field stays readable.
  6. **Success:** the bar collapses to one row (`role="status"`) with space-between and 12px gaps — a check icon and "Check your inbox." (16/24 600) on the left, the secondary "Close" on the right. No position, count or rank.
  7. **Footer in view:** the bar hides so the footer links and legal lines are never covered.
- **Signups paused:** no bar on the page.

**Acceptance criteria:**
- **Each of the seven frames is reproduced** at 390 × 844 in both themes — one rendered-page test per frame, asserting geometry, copy and visibility
- The bar never renders at 48rem or wider, over the hero form, while the footer is in view, or with signups paused
- **No focused element is obscured by the bar, and each focused element sits at least 16px above it** — asserted by tabbing through the whole page
- With a simulated 34px safe-area inset the bottom padding is 34px; without one it is 12px
- One island, one Turnstile widget, one submission path, and a bar submission body identical to a hero submission — the existing E11.5-06 tests pass unchanged
- The slide does not animate under reduced motion

**Founder decision (2026-10-29):** the success row's icon is the mail icon `Sticky.dc.html` frame 6 draws, not the check icon the Build text above names.
**Founder confirmation (2026-10-30):** the canvas pin stays `1792974724-d356`; the live version `1793339448-d948`, against which this ticket's frame boxes were verified, has unchanged `Sticky.dc.html` and `Phone.dc.html` frames.
**Tests:** One test per frame · the visibility matrix (widths, hero, footer, paused) · the focus walk with the 16px clearance · the safe-area padding · the existing E11.5-06 contract suite · reduced motion · axe with the bar visible in both themes.
**Docs:** `Sticky.dc.html` · `Phone.dc.html` · E11.5-06 · `docs/architecture/adr/001-astro-node-adapter.md`

### The final-design tickets (E11.5-11i to E11.5-11t)

**Founder-authorised 2026-10-30.** The founder had the whole site designed at high fidelity from the wireframes: every page, section, component and state, at phone, tablet and desktop widths, in both themes. These twelve tickets build that design. They run after E11.5-11h and before E11.5-12, in order i → t. **Where the final design and the built wireframe layout differ, the final design wins. The behaviour those tickets built is unchanged.**

**The source.** The canvas "Valstara website: final UI design" at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, **pinned to version `1793367843-fe69`** (recorded 2026-10-30).
- **A local snapshot of that version is committed at `docs/design/final-ui/`.** It holds the 48 board files and the building blocks they import under `project/`, the shared `valstara.css`, `icons.svg`, the logos, and `canvas.json` with the canvas notes. `renders/` holds a 1× PNG of every board in its default state (light theme, annotations off). `SHA256SUMS` lists every file's hash. Agents read the boards' HTML and CSS for values and look at `renders/` for composition. They open the canvas link for the dark theme and the annotation layer of boards other than 3, 10 and 11.
- Each ticket's Source line names its board files. Every ticket also reads `ChangeLog.dc.html`, which holds the change log against the wireframes, the token delta and the copy proposals, together with the `readme` and `decisions` notes in `canvas.json`.
- Its PR lists every board file it read.
- If the live canvas has moved past the pin, the snapshot still governs. A later version binds only once the founder re-pins it here.

**The canvas sets the direction. It is not the finished design.** It is static, and the founder has not decided every detail in it. The founder's direction (2026-10-30) is that the site must read as a modern, finished product that feels alive. It must stay clean and simple to use, never busy. It must not look like a static page assembled over a weekend. So each ticket builds what the canvas draws for its surfaces, **plus** the "Motion and finish" in its Build, which a static canvas cannot show. Both are required.

### Final-design rules for every E11.5-11i to E11.5-11t ticket

These are not restated per ticket. They add to the E11.5 design rules above, and **violating one fails review.**

1. **Read the canvas first.** Before writing code, the agent reads every artboard its ticket names, in both themes. It also reads the change-log rows and token-delta entries for its surfaces. The PR opens with a short analysis that goes row by row: what the canvas changes compared with what is built, and what this ticket adds on top. Code written before that analysis is a review finding.
2. **Precedence.** From highest to lowest:
   - (a) the standing rules, the E11.5 design rules as amended, and the LOCKED brand values;
   - (b) the ticket's Build, including its "Motion and finish" and its exclusions;
   - (c) the canvas, for composition, visual treatment, geometry and states;
   - (d) E11.5-11a to E11.5-11h and the earlier E11.5 tickets, for behaviour and for anything the canvas does not draw.
3. **Not built from the canvas:**
   - the blue annotation layer;
   - anything on the Proposals board, because each item needs a founder decision first: P1 (a 48/56 display size for the hero H1), P2 (a midnight hero panel) and P3 (a sticky header on long documents);
   - the copy-proposals table in `ChangeLog.dc.html`;
   - every numbered image placeholder, and any slot, box or reserved space for one. Today that is `IMG-01`, the founder photo on `/about`; without it, the band text spans the full width, as the image manifest specifies. The `--placeholder-block` and `--placeholder-text` tokens are not built either. Images are founder assets, and later tickets authorised separately will add them;
   - the hero's right-hand visual (rule 4), including the change-log rows "Hero · banner stack size", "Hero · banner finish" and "Hero · phone strip".
4. **The hero visual is out of scope (founder decision 2026-10-30).** The founder will supply a designed image for the hero's right-hand side. No ticket here builds the composition the canvas draws there. None restyles, animates or replaces the E11.5-11c banner stack or its small-width logo strip, and none adds an image slot. The stack and strip stay exactly as built, and their tests stay unchanged.
5. **Copy does not change.** The copy layer is the source. A canvas string that differs from the copy layer is not adopted, and the PR lists it. Values marked `{dyn}` come from their source computation.
6. **Tokens only.** Every value the canvas introduces goes through `tokens.css`, never into a component as a literal. E11.5-11j lands the canvas's token delta. A later ticket adds only the tokens its own surfaces need, names each one in its PR, and extends the authorised set in `test/tokens.test.mjs` additively. **There is no new hue and no new type size.** A delta entry that would add either is not built, and the PR lists it.
7. **Geometry is asserted.** Measurements are taken at 1440, 1024, 768, 390 and 320 px wherever the canvas draws that width. They use a 1px tolerance, cover both themes, and are taken at rest (design rule 12, E11.5-11i). **Named test rewrites (founder-authorised 2026-10-30):**
   - an exact geometry, colour or shadow assertion written by E11.5-11a to E11.5-11h may be rewritten to the canvas's exact value for the same element;
   - each rewrite is listed in the PR as old value → new value, with the artboard the new value comes from;
   - none is removed, loosened, or widened in tolerance;
   - any other test rewrite must still be named in its own ticket.
8. **Standing rules still win.** If a frame would add a request, a storage write, an island, a script, a collected field, a figure or a claim the rules page does not support, the agent stops with `BLOCKED:` and does not build it. Fonts stay self-hosted. Logos come from `src/content/provider-showcase.json`.
9. **The canvas's motion table is a floor, not a ceiling.** The "Motion · state changes only" table on `Tokens.dc.html` binds every state transition it lists: the property, duration and easing for buttons, links, cards, banners, arrows, inputs, chips, segments, the switch, the FAQ chevron, the sticky bars and the spinner. Its "no entrance, scroll-triggered … motion" line is superseded by design rule 12 as amended on 2026-10-30, so the entrances and reveals in each ticket are built as well.
10. **Motion is specified, not improvised.** Each ticket builds exactly the motion its "Motion and finish" lists, using the E11.5-11i system, and nothing else moves. An effect the ticket does not name is a review finding, however tasteful. The aim is a page that feels responsive and alive, not one that performs.
11. **Evidence.** Design rule 9's contact sheet is still captured at rest. A PR that adds motion also attaches two short screen recordings of the surfaces it touched: one at 390 px and one at 1440 px, both with motion on. They are made with Playwright's local video capture, are not committed, and load nothing.

### E11.5-11i — The motion system: tokens, utilities, guards and at-rest measurement
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** the ticket amends a binding design rule into code, owns the accessibility property that every later ticket relies on (all motion stops under reduced motion, and nothing is ever hidden without its reveal), and changes the harness that every geometry test runs through.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Tokens.dc.html`, `Components.dc.html` and `ComponentsDark.dc.html`, plus every `transition` in `valstara.css`. Also read `ChangeLog.dc.html`. Read the token sheet's motion entries and every transition the component library specifies before starting (final-design rule 1). The canvas is static and allows only state transitions, so the motion system below is built **on top of** it, by founder direction.

**Build:**
1. **Motion tokens**, on bare `:root` only, because motion does not change with the theme. Keep `--duration-fast` (150ms), `--duration-base` (200ms) and `--ease-out`. Add the following. They are starting values, which the founder reviews in motion at E11.5-12; a change is a token edit. If a guard in item 4 fails with these values, this ticket or the one that finds the failure tunes the token, keeps the guard as written, and records the change in its PR.
   - `--duration-enter: 400ms`: one element's entrance or reveal.
   - `--stagger: 60ms`: the step between items that enter together.
   - `--duration-page: 200ms`: the page and theme cross-fade.
   - `--ease-enter: cubic-bezier(0.22, 1, 0.36, 1)`: no overshoot, so neither control point's y-value is above 1.
   - `--reveal-distance: 1.5rem`, `--enter-distance: 0.75rem`, `--lift: -0.125rem` (the canvas's 2px card lift) and `--press-shift: 0.0625rem` (the canvas's 1px button press).
   - `--reveal-range: entry 0% cover 20%` and `--reveal-step: 4%`.
2. **Utilities** go in a new global stylesheet, `src/styles/motion.css`, loaded by `BaseLayout`.
   - **`data-reveal`:** a scroll-driven entrance (`animation-timeline: view()`, over `--reveal-range`). The element rises by `--reveal-distance` and fades in. Siblings that carry `style="--reveal-index: n"` start `n × --reveal-step` later in the range, so a row reveals in reading order.
   - **`data-enter`:** a time-based first-paint entrance over `--duration-enter`, delayed by `--enter-index × --stagger`, with at most four indices. That keeps an entrance at or under 600ms (400ms plus three 60ms steps = 580ms). `data-enter="shift"` translates only and never changes opacity. It is for elements that must be usable and visible from first paint.
   - Both utilities are declared only inside `@media (prefers-reduced-motion: no-preference)`, and `data-reveal` also only inside `@supports (animation-timeline: view())`. **Each start state exists only as the first keyframe**, and each end keyframe is the element's resting style (opacity 1, no transform). So a browser without support, or with reduced motion requested, shows the content at rest. Nothing is ever hidden without the animation that reveals it.
   - `:focus-within` on a revealed element puts it at rest at once. *(Amended by E11.5-11p, founder decision 2026-11-10: only visible focus — keyboard focus, or focus moved by script — puts a reveal at rest, so a mouse press no longer moves the target out from under the pointer and loses the click.)*
   - **Page transitions:** `@view-transition { navigation: auto; }`, with a root cross-fade over `--duration-page`, under `no-preference` only.
   - **Smooth anchor scrolling:** `scroll-behavior: smooth` on the root, under `no-preference` only. The header Join link and the final call to action must still end on the form, with focus in the email field, exactly as the E11.5-11f focus test asserts. If the island's existing focus move fights the smooth scroll, the island focuses with `preventScroll` once the scroll ends. That is its only change, and the E11.5-11f test's assertions do not change (named rewrites, 2026-10-31, below).
   - **Theme cross-fade:** `ThemeToggle` wraps its existing theme switch in `document.startViewTransition()` wherever that API exists and reduced motion is not requested. The storage key, the no-flash script and the labels do not change. With motion allowed, `data-theme` is set in the view transition's update. With reduced motion requested, or without the API, it is set synchronously, in the same task as the click (founder-authorised 2026-10-31). The E2-03 suite's assertions do not change (named rewrites, 2026-10-31, below).
3. **The utilities are proven on a test fixture page** (as E11.5-01 proved its layout harness). No production page applies `data-reveal` or `data-enter` until the ticket that redesigns it does. Page transitions, smooth scrolling and the theme cross-fade apply site-wide from this ticket.
4. **Guards** ship with the system (standing rule 19):
   - **Literal-value scan.** Extend `scripts/ci/literal-values.mjs` to cover:
     - the `transition` and `animation` shorthands;
     - `*-delay`, `*-timing-function` and `animation-range*`;
     - the `translate`, `scale` and `rotate` properties, and lengths inside `transform`;
     - every declaration inside an `@keyframes` block.

     It covers every `.astro` file under `src/` and every stylesheet under `src/styles/` except `tokens.css`, which defines the values. Planted fixtures must each fail: `transition: opacity 300ms`, a literal `cubic-bezier(` in a component, and `translateY(20px)` inside a keyframe. `main` must pass.
   - **Motion-property scan.** A keyframe in `src/` may animate only `opacity`, `transform`, `translate`, `scale`, `rotate` and `stroke-dashoffset`. A `transition-property` that names a layout property (`width`, `height`, `inset`, `top`, `right`, `bottom`, `left`, `margin*`, `padding*`) fails, except on `::details-content`. Planted keyframe and transition fixtures must each fail.
   - **Reduced motion, extended** (additive, in `test/accessibility.test.mjs`). The existing assertion stays exactly as it is. Under reduced motion, three things must also hold on every rendered route:
     - no element carries a scroll-driven animation (`animation-timeline` other than `auto`);
     - `document.getAnimations()` is empty once the page has loaded;
     - a same-origin navigation starts no view transition.

     A planted fixture with an unguarded scroll-driven animation must fail. (The existing assertion cannot catch one: a scroll-driven animation's duration computes to `auto`, which it reads as zero.)
   - **No support, no hiding.** On the fixture page, with animations disabled by an injected `animation: none !important` style, every `data-reveal` and `data-enter` element computes opacity 1 and no transform.
   - **At rest in view.** At every test width, every `data-reveal` element is at rest once scrolled so that its top sits at 70% of the viewport height, and every one is at rest when the page is scrolled to its end.
   - **Focus is never mid-motion.** The E11.5-11h focus walk is extended additively: every element that receives focus has computed opacity 1 and no transform. **Two limited exemptions (founder-authorised 2026-10-31):**
     - **A focus transition.** Only a transition may be in progress on the focused element or an ancestor, and it must end within `--duration-base`. The check waits for it, bounded by that duration plus the two frames that deliver its end, and then applies the opacity and transform assertion. Any entrance, reveal or other animation in effect on the element or an ancestor fails.
     - **A native checkbox or radio.** Its input is exempt from the opacity check only. The box it draws, its next sibling, must be at opacity 1 with no transform and must show a visible focus ring.

     Planted fixtures prove the limits: focus inside a still-revealing or still-entering element fails; a focus transition of `--duration-base` passes and one three times as long fails; a checkbox passes with an opaque, ringed box and fails with a half-transparent box or no focus ring.
5. **At-rest measurement** (a named harness change, founder-authorised 2026-10-30). `scripts/design/layout-checks.mjs` and `scripts/design/contact-sheet.mjs` take their measurements and screenshots in a `reducedMotion: 'reduce'` context. By rule 12 that context is the at-rest layout. A new test proves it: with motion on, each revealed element on the fixture page, once at rest, has the same box as it does under reduced motion, within 1px. Existing geometry tests are unchanged. New geometry tests in E11.5-11j to E11.5-11t measure at rest the same way.
6. **Docs:**
   - `docs/brand/page-design.md` gets a Motion section: the kinds of motion, the tokens, the utilities, the guards, at-rest measurement and the recording rule. It also records the waitlist's deviation from identity-guidelines §7 "Motion", which is DIRECTIONAL: the waitlist adds the hero entrance, scroll reveals and page transitions, and keeps no bounce, no parallax and no auto-advancing carousel.
   - `docs/brand/tokens.md` lists the motion tokens.
   - `docs/architecture/modules.md` adds `motion.css` to the layout.
   - The port checklist records that the motion tokens port with `tokens.css`, and that `motion.css` is waitlist presentation, which the storefront adopts or drops at port time.

**Acceptance criteria:**
- Every motion token has its stated value on bare `:root`. **No new hue and no new type size** — the token tests extended
- **With reduced motion requested, nothing moves on any rendered route:** no transition, keyframe animation, scroll-driven animation or view transition — the extended test, with its planted fixture
- **No support means no hiding:** with animations disabled, every reveal and entrance element is fully visible at rest
- Every revealed element is at rest by 70% of the viewport height and at the page end, at every test width
- No focused element is ever mid-motion
- The literal-value and motion-property scans each fail on their planted fixtures and pass on `main`
- The layout checks and contact sheet measure at rest, and the box-equality test passes
- Page transitions and the theme cross-fade run only where supported and allowed. The E2-03 and E11.5-11f suites pass, changed only by the named rewrites of 2026-10-31, with no assertion value changed
- **No script, no dependency and no request is added for motion.** The privacy gates pass. The PR states what it loads

**Tests:** Motion-token presence and values · the extended reduced-motion assertion and its planted fixture · the no-support visibility test · the at-rest-in-view test at every width · the extended focus walk · the literal-value and motion-property scan fixtures · the at-rest box-equality test · view-transition and theme cross-fade gating · the E2-03 and E11.5-11f suites · privacy gates.
**Named test rewrites (founder-authorised 2026-10-30):** `test/accessibility.test.mjs` and the E11.5-11h focus walk in `test/signup-sticky-bar-rendered.test.mjs` are extended additively, with no existing assertion changed. `test/layout-checks.test.mjs`: the harness runs in the reduced-motion context. Every planted fixture (overflow, 30px target, obscured focus, clipped text, missing image dimensions, misaligned grid item and visibly overflowing text) must still fail, and the existing at-rest and no-infinite-wait tests still pass. A test that reads a scroll position after an anchor jump waits for `scrollend` first.
**Named test rewrites (founder-authorised 2026-10-31):** no assertion value changes in any of these.
- `test/theme-toggle-rendered-page.test.mjs` (E2-03), "the first toggle overrides a dark system preference with light": waits, bounded at 2s, for `data-theme` to become `light`. A new test asserts the timing in the Build's theme cross-fade item.
- `test/signup-sticky-bar-rendered.test.mjs`, frame 3: the setup `scrollIntoView` uses `behavior: 'instant'`, and the read after each Tab waits for the scroll to end, bounded at 10s.
- `test/signup-sticky-bar-rendered.test.mjs`, the visibility matrix: the setup `scrollTo` sweep uses `behavior: 'instant'`.
- `test/signup-sticky-bar-rendered.test.mjs`, the focus walk: the read after each Tab waits for the scroll to end, bounded at 10s.
- `test/signup-form-rendered-page.test.mjs`, "bar reports a field error and cross-entry double submit sends one request": the setup `scrollTo` uses `behavior: 'instant'`.
- `test/landing-closing-rendered.test.mjs` (E11.5-11f), the no-JavaScript branch: after the anchor jump, the read polls the scroll position from outside the page, bounded at 10s, because a page with JavaScript disabled cannot hear `scrollend`.
**Named test rewrite (founder-authorised 2026-11-02):** no assertion value changes.
- `test/signup-form-rendered-page.test.mjs`, "visible dock does not cover focus while tabbing at small widths and passes axe": the read after each Tab waits for the scroll to end, bounded at 10s.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: token sheet, component library) · `docs/brand/page-design.md` · `docs/brand/tokens.md` · `docs/brand/identity-guidelines.md` §7 · `docs/architecture/adr/001-astro-node-adapter.md` · `docs/architecture/adr/015-portable-design-tokens.md` · E11.5-01 · E11.5-11h

### E11.5-11j — Final-design foundations: the token delta, icons and primitives
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** `tokens.css` is inherited verbatim by the storefront (ADR-015), and every later final-design ticket builds on these primitives.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Tokens.dc.html`, `Components.dc.html`, `ComponentsDark.dc.html`, `Icons.dc.html`, and the token delta in `ChangeLog.dc.html`. On the canvas, that covers the token sheet, the component library in light and dark, the icon sheet and the token delta. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws within the rules above, **plus** the motion and finish below, which it does not show.

**Build:**
1. **The token delta.** Add or change every entry in the token delta in `ChangeLog.dc.html`, under its proposed name, on bare `:root` and in both dark blocks with an identical name set. Three entries are not built: an entry that adds a hue or a type size (rule 6); `--placeholder-block` and `--placeholder-text` (rule 3); and the frames-only 6px radius. `--ease-out` already holds the canvas's curve. A delta entry that an existing token already covers under another name (for example `--shadow-chip`, `--shadow-button` and the overlays) reuses that token and is listed in the PR. Record each token in `docs/brand/tokens.md` with its use.
2. **Icons.** Add every icon the canvas's icon sheet adds to the existing registry, in its style (24-unit stroke, 1.75 stroke width, round caps and joins), at 16, 20 and 24px.
3. **Primitives.** Restyle every existing primitive to the component library, in every state it draws and in both themes:
   - buttons: primary, secondary and on-midnight; the 48, 44 and `xs` sizes; full width; default, hover, focus-visible, active, disabled and loading;
   - text links, on light and on midnight, with and without an arrow;
   - the input with its label, hint and error, and the checkbox with its Optional pill;
   - pills and badges;
   - cards: static, interactive, reward, side, success panel and paused panel;
   - notices: error, neutral, info and success;
   - the FAQ item, the theme toggle and the spinner.

   **Controls that exist inside only one page are restyled by that page's ticket, not here:** the survey chips and segmented options, the referral link field and copy control (E11.5-11q), the marketing switch (E11.5-11r), the task card (E11.5-11t) and the archived-revision notice (E11.5-11s). This ticket builds no component that no page uses yet.
4. **Motion and finish**, on the E11.5-11i tokens. These are state transitions only:
   - **The canvas's motion table, exactly** (final-design rule 9): buttons transition `box-shadow`, `background-color` and `color`, and move down by `--press-shift` when pressed, over `--duration-fast`. Interactive cards and banners rise by `--lift` and move from `--shadow-1` to `--shadow-2` over `--duration-base`. Arrows move 2–3px over `--duration-fast`. Inputs, checkboxes, chips and segments transition their border, ring and fill over `--duration-fast`. The switch moves its knob and fills its track over `--duration-base`. The FAQ and disclosure chevron turns 180° over `--duration-base`.
   - **On top of the table:** a field error fades in and rises from 4px below (a token) over `--duration-fast` when it appears. Where `interpolate-size` and `::details-content` are supported, the FAQ answer opens and closes smoothly over `--duration-base`. Elsewhere it opens instantly, and either way it stays a native `<details>`.
   - Nothing else moves. No primitive draws a glyph in, and no icon spins or bounces. The three page moments that draw a line are named in their own tickets: the "How it works" connectors (E11.5-11n), the guarantee numeral rings (E11.5-11p) and the `/verify` success check (E11.5-11q).
5. Update `docs/brand/page-design.md` (the final-design source, these rules and the primitive table) and the port checklist.

**Acceptance criteria:**
- Every token-delta entry that is built has its stated light and dark values, and both dark blocks declare identical name sets. **No new hue and no new type size.** The PR lists every delta entry that was not built, with its reason
- Every primitive matches the component library's stated dimensions, colours and shadows in every drawn state, in both themes — geometry and computed-style tests at rest
- Every text pairing on the component library clears its WCAG threshold — the contrast matrix extended
- Each primitive moves exactly as specified, animates no layout property except the opened FAQ answer, and stops under reduced motion
- The E2-03, E2-04 and E11.5-11a primitive suites pass, with only rule-7 rewrites
- `tokens.css` can still be copied verbatim — the port-checklist test passes

**Tests:** Token presence, values and dark-set identity · the no-new-hue and no-new-size assertions · icon registry, rendering and accessibility hiding · primitive state geometry and computed styles in both themes · the extended contrast matrix · primitive motion and its reduced-motion stop · the E2-03, E2-04 and E11.5-11a suites · the port-checklist reconciliation · axe in both themes.
**Named test rewrites (founder-authorised 2026-11-04):**
- `test/member-leaderboard-redesign.test.mjs`, "the member page and the leaderboard render every state from their sources, accessibly": after the survey summary is clicked, the layout check waits for the disclosure's animations to end, bounded at 2s, because the answer now opens smoothly. No assertion value changes.
- `test/signup-states-rendered.test.mjs`, "the spinner turns only without reduced motion, and the label explains the wait either way": the expected animation name changes from `signup-spin` to `button-spin`, because the spinner is now the Button's. The rest of the assertion is unchanged.
**Named test rewrites (founder-authorised 2026-11-05):** no assertion value or timeout changes.
- `test/signup-form-rendered-page.test.mjs`, "submission waits for delayed Turnstile resolution and posts the resolved token": the test resolves Turnstile itself instead of racing a 250ms delay, and waits, bounded, for the pending label.
- `test/security-gates.test.mjs`, `createFixtureRepository`: the checkout copy also excludes the git-ignored `.design-contact-sheets/`, because the gate reads only `git ls-files` and each fixture was copying the evidence.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: token sheet, component library light and dark, icon sheet, token delta) · `docs/brand/tokens.md` · `docs/brand/page-design.md` · `docs/brand/identity-guidelines.md` §4–§7 · `docs/architecture/adr/015-portable-design-tokens.md` · E11.5-11a

### E11.5-11k — Final-design shell: header and footer
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Header.dc.html` and `Footer.dc.html`, as placed on `Main.dc.html`, `Landing1024.dc.html`, `Landing768.dc.html`, `Landing390.dc.html`, `Landing320.dc.html`, `LandingDark1440.dc.html` and `LandingDark390.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers the header and footer as drawn on the landing frames at 1440, 1024, 768, 390 and 320, the dark landing frames, and every other page's frames. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Rebuild the header and footer from the canvas on every page that uses the shell. The E11.5-11b structure and behaviour stand:
- the skip link is first;
- the header is not sticky, and has no menu and no script;
- the section anchors (`/#…` on other pages);
- the theme toggle and then the Join button;
- the `xs` Join button below 22.5rem;
- no theme toggle on `/legit`, `/guarantee` and `/about`;
- the footer's link set, permanent routes, `mailto:` contact, trademark line and §3.4 legal line;
- no payment logos, social links or cookie notice.

Adopt every change-log row for the header and footer that these rules allow.

**Motion and finish:**
- **Section links:** the canvas's capsule states (`--wash` on hover, `--wash-strong` when pressed). The fill and the text colour transition over `--duration-fast`. No underline is added.
- **Footer links:** the canvas's colour change from `--on-midnight-600` to `--on-midnight`, over `--duration-fast`.
- **The theme toggle and the secondary Join button** use the E11.5-11j button transitions. Off the landing page the header Join is secondary, per the change log.
- The header and footer take **no** entrance or scroll reveal. The footer stays static, so the sticky bar's footer detection is unaffected.

**Acceptance criteria:**
- Header and footer geometry matches the canvas at 1440, 1024, 768, 390, 360 and 320 px in both themes, at rest
- At 320 px the header fits with no horizontal overflow
- **The skip link is the first focusable element.** Every header and footer link reaches a real route. Footer link targets are at least 44px tall at small widths
- The small-width header adds no script and no menu
- The link transitions run as specified and stop under reduced motion
- The shell check (`assertShellLayout`) passes on every rendered page. The E11.5-11b and E11.5-11h suites pass, with only rule-7 rewrites

**Tests:** Header and footer geometry per breakpoint, including the 22.5rem step · link targets and route resolution · skip-link order · the no-script assertion · link transitions and their reduced-motion stop · the shell check · the E11.5-11h footer-hide test · axe in both themes.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: landing frames, dark frames, component library) · E11.5-03 · E11.5-11b · `docs/brand/identity-guidelines.md` §4.5, §5.2

### E11.5-11l — Final-design hero: the text column, the entrance and the fold
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · `giveaway.open` (read only) · **Area:** frontend
**Why this model:** the hero is the page that converts. Its entrance must not cost the fold, the largest contentful paint or the form's readiness.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Hero.dc.html` as placed on the landing boards (`Main.dc.html`, `Landing1024.dc.html`, `Landing768.dc.html`, `Landing390.dc.html`, `Landing320.dc.html`, `LandingDark1440.dc.html` and `LandingDark390.dc.html`), plus `Fold.dc.html` and `Switches.dc.html` (giveaway off; G). Also read `ChangeLog.dc.html`. On the canvas, that covers the hero on the landing frames at 1440, 1024, 768, 390 and 320 in both themes, the above-the-fold crops, and the feature-switch variants for the hero (giveaway off; G, signups off). Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws for the hero's text column, **plus** the motion and finish below.

**Build:**
- **The text column and the hero section's own surface:** the star and positioning line, the H1, the supporting line, the form as a composed object (the form's states are E11.5-11m), the microline, the Turnstile slot, the trust facts and the checkbox row. Also the hero section's background treatment, where the canvas draws one. Build its composition, spacing and finish from the canvas, and adopt every change-log row for the text column. The copy is unchanged.
- **Out of scope (final-design rule 4):** the right-hand visual and the small-width logo strip stay exactly as E11.5-11c built them. This ticket does not move, restyle or animate them, and it adds no image slot. The change-log rows "Hero · banner stack size", "Hero · banner finish" and "Hero · phone strip" are not adopted. The text column keeps its column span, so the right-hand area is left as it is.
- **Adopted from the change log:** the hero's top padding (48 / 40 / 16), the form card (surface, E1, radius 12, 24px padding, 20px on phone, at most 600px wide), and the positioning line at 14/20 below 1024px.
- The giveaway-off microline and the signups-off paused panel follow the canvas's variants. The paused panel's own styling is E11.5-11m's.

**Motion and finish:**
- **The first-paint entrance**, once per page load, on `data-enter`:
  - index 0: the star, which also turns from −45° to 0° and scales from 0.6 to 1 (both tokens);
  - index 1: the positioning line;
  - index 2: the H1 and the supporting line;
  - index 3: the form, then the microline, the trust facts and the checkbox row.
- **The H1 and the form, with its email field and submit button, use `data-enter="shift"`.** They are at full opacity and accept input from first paint. They only rise into place by `--enter-distance`. The star, the positioning line, the supporting line, the microline, the trust facts and the checkbox row fade in as they rise.
- The hero takes no scroll reveal. Nothing in it loops.

**Acceptance criteria:**
- Hero geometry matches the canvas at 1440, 1024, 768, 390 and 320 px in both themes, at rest
- **Above the fold, per the canvas's crops and at least the E11.5-11c thresholds:** at 1440 × 900, everything from the positioning line to the checkbox, plus the top of the "What you'll find" heading; at 390 × 844, the field and button end above 500px and the rest of the form fits above 844px; at 320 px there is no horizontal overflow
- **The entrance finishes within 600ms. The H1, field and button have computed opacity 1 at first paint. Typing into the field during the entrance works.** Layout shift stays 0 (the landing-themes CLS test)
- With reduced motion the hero renders at rest with no entrance
- **The E11.5-11c stack and strip are unchanged** — their existing tests pass unchanged
- The giveaway-off and signups-off variants render as drawn
- The landing page still ships exactly the theme toggle and signup form islands, and its cache headers are unchanged — existing tests

**Tests:** Hero text-column geometry per breakpoint · the fold assertions at the three viewports · entrance timing, first-paint opacity and typing during the entrance · CLS 0 · the reduced-motion render · the E11.5-11c stack and strip suites unchanged · the microline and paused variants · island count and cache headers · axe in both themes.
**Founder decisions (2026-11-07):**
1. **Three state details move here from E11.5-11m**, built at their canvas values, because the form card moves every box of the E11.5-11g states and rule 7 allows only canvas values: the 16px gap between a form notice and the label at every width (`.signup__notice { margin-bottom: var(--space-2) }`); the field error inside `.signup__field`, under the field only, so at medium and large widths it no longer spans the button's column; and the no-JavaScript notice above the form card, not inside it. Nothing else about the states changes here. States 13–15 (the success panel) stay exactly as built until E11.5-11m, including their 560px width.
2. **The nested entrance.** The form card carries `data-enter="shift"` at index 3. The microline, the trust facts and the checkbox row inside it fade only (opacity, at index 3), so they rise exactly the card's distance and no further. The entrance test asserts that their total travel equals the H1's, and that the hero entrance ends by 580ms. Under reduced motion nothing moves.

**Named test rewrites (founder-authorised 2026-11-07):** no tolerance changes and no assertion is removed.
- `test/signup-states-rendered.test.mjs`: the frame boxes of states 01–12, 16 and 17 are rewritten to the canvas's exact boxes with the card in place — the card's padding offset, the 552px content width at 1440, the divider above the trust facts, the 16px checkbox gap, the three moved details above, and the paused panel at 600px. States 13–15 are unchanged.
- The entrance assertion: the hero entrance ends by 580ms, the H1, field and button are at full opacity from first paint, and the microline, trust facts and checkbox row travel exactly as far as the H1.
- Two state values in `test/signup-states-rendered.test.mjs` keep E11.5-11g's styling until E11.5-11m restyles them: at 1440, state 08's field and button are read without the spinner, which E11.5-11g hides while the widget is open (the field is 24px wider than the canvas draws); and state 17's paused panel is 600px wide with its tile above its heading as built.
- Setup changes, so geometry and axe are read at rest; no assertion value changes. A shared helper, `entranceEnded` in `test/helpers/motion.mjs`, waits, bounded at 2s, for the hero entrance to end. It runs in `openPage` in `test/signup-states-rendered.test.mjs`, in `openHero` in `test/landing-hero-rendered.test.mjs`, before axe in `test/landing-themes.test.mjs` ("the landing joins layout enforcement and passes WCAG axe in both themes"), and before the sweep in the visibility matrix in `test/signup-sticky-bar-rendered.test.mjs`. In `test/signup-form-rendered-page.test.mjs`, the three setup scrolls past the hero move from `scrollTo(0, 700)` to `scrollTo(0, 800)`, because the form card now ends at about 701px at 390 × 600.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: landing frames, above-the-fold crops, feature-switch variants) · E11.5-05 · E11.5-11c · `docs/brand/page-design.md`

### E11.5-11m — Final-design signup form states and the mobile sticky bar
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` · **Area:** frontend
**Why this model:** this restyles every state of the only public write path, where the membership-oracle and privacy properties live, and its second entry point.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `StatesDesktop.dc.html`, `StatesPhone.dc.html`, `Sticky.dc.html`, the state tweak in `Hero.dc.html`, and `Switches.dc.html` (G). Also read `ChangeLog.dc.html`. On the canvas, that covers the signup form states on desktop and phone (all 17), the sticky bar's seven frames, and the signups-off variant. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle the 17 states of E11.5-11g and the seven sticky-bar frames of E11.5-11h to the canvas, in the `SignupForm` island. **The behaviour does not change:**
- the error mapping, the copy, and the focus targets;
- the 60-second resend delay;
- the success panel, identical for every address, echoing only the visitor's own input, and never showing a position or count;
- one island, one Turnstile widget and one submission path;
- only the hero input carries `name="email"`;
- no checkbox in the bar;
- the bar's visibility rules, the safe-area padding and the 16px focus clearance.

**Moved to E11.5-11l (founder-authorised 2026-11-07):** three state details are already built at their canvas values by E11.5-11l and are not part of this restyle: the 16px gap between a form notice and the label, the field error under the field only, and the no-JavaScript notice above the form card. This ticket keeps them as built.

**Form notices clear on resubmit (founder-authorised 2026-11-07):** the one behaviour change in this ticket. Since E3-05 a form-level notice stayed visible once shown, through a retry in flight and onto the form "Use a different address" restores. Every new submission, from the hero or the bar, now hides the notice first, as it already hid the field and bar errors. Tested by `test/signup-form-rendered-page.test.mjs`, "a form notice clears when the visitor submits again".

**Motion and finish:**
- **Form to success:** the form fades out over `--duration-fast`. The success panel then enters over `--duration-base`: it fades in, rises by `--enter-distance`, and its mail tile scales from 0.9 to 1 (a token). "Use a different address" reverses the sequence. Focus behaviour is unchanged.
- **The resend control,** when its delay ends, fades in over `--duration-base`. The re-sent line enters the same way.
- **Notices and field errors** enter as the E11.5-11j field error does. Nothing shakes.
- **The in-flight button** cross-fades its label as it changes. The spinner is unchanged.
- **The sticky bar** slides in over `--duration-base` (`translateY(100%)` to 0, the canvas's 200ms, replacing E11.5-11h's 150ms under rule 7). Its growth for an error and its collapse to the success row run over `--duration-base` without animating a layout property: the bar's content cross-fades, and its height snaps.

**Acceptance criteria:**
- **All 17 states and all seven bar frames render as drawn** at 1440 × 900 and 390 × 844 in both themes, at rest — one test per state and per frame
- Every message string comes from the copy layer, unchanged
- **The success panel is identical for unknown, pending and verified addresses**, echoes only client input, and shows no position or count — the existing tests
- One island, one Turnstile widget, one submission path, and a bar body identical to a hero body — the E11.5-06 and E11.5-11h contract suites pass unchanged, apart from the named test rewrites below and the rule-7 geometry rewrites
- Each transition runs as specified, announces nothing extra, and stops under reduced motion. Focus lands where E11.5-11g says, after the transition as well as before it
- No focused element is obscured by the bar, and each sits at least 16px above it — the extended focus walk

**Tests:** One test per state and per frame at two viewports · copy match · focus targets after each transition · success-state equivalence · the E11.5-06, E11.5-11g and E11.5-11h contract suites · transition timing and the reduced-motion stop · the focus walk · axe on states 03, 09, 13 and 16 and with the bar visible, in both themes.
**Named test rewrites (founder-authorised 2026-11-07):** no tolerance changes and no assertion is removed. The state motion this ticket builds means the form is not visible the moment "Use a different address" is clicked, and the success panel's boxes move until its entrance ends, so these reads wait or follow the canvas.
- `test/signup-form-rendered-page.test.mjs`, "a pending response hides the form and shows the same privacy-safe success…": after "Use a different address", the test waits, bounded at 2s, for the form to be visible before reading it. No assertion value changes.
- `test/signup-form-rendered-page.test.mjs`, "success is identical for unknown, pending and verified responses…": each run reads the panel's boxes once its transitions have ended, bounded at 2s. No assertion value changes.
- `test/signup-states-rendered.test.mjs`, `settle()`: the wait for running transitions repeats in rounds, bounded at ten, and tolerates a cancelled transition (`Promise.allSettled`). A transition the pointer cancels is replaced by a new one, because state 15's re-sent line moves the actions out from under it, as the canvas draws. No assertion value changes.
- `test/signup-states-rendered.test.mjs`, state 15: the re-sent line's icon is the canvas's check-circle in `--success-icon` (`Hero.dc.html`), not check.
- `test/signup-sticky-bar-rendered.test.mjs`, frame 6: the success row's icon is the canvas's check-circle in `--success-icon` (`Sticky.dc.html` frame 6), replacing the wireframe's mail icon (founder decision 2026-10-29).
- `test/signup-form-rendered-page.test.mjs`, "bar reports a field error and cross-entry double submit sends one request" (founder-authorised 2026-11-08): once the bar shows, the test waits, bounded at 2s, for its slide-in to end before it clicks at measured coordinates. Then it asserts that the bar field holds the typed address. Before this, on a fast runner, a click mid-slide missed the field and the client check stopped every submission, so the test timed out waiting for the success panel. No assertion is removed or loosened.
- `test/accessibility.test.mjs`, `axeViolations()` (founder-authorised 2026-11-08): before every axe read, the helper waits for the hero entrance to end, through E11.5-11l's `entranceEnded`, bounded at 2s. E11.5-11l added that wait to the other suites that read the landing page with motion on, but not to this one. On a fast runner, axe read `color-contrast` while the 18+ line and the checkbox row were still fading in. Where no entrance runs, the wait returns at once. No assertion changes.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: signup form states desktop and phone, sticky bar, feature-switch G) · `docs/features/signup.md` · E3-05 · E3-09 · E11.5-06 · E11.5-11g · E11.5-11h · `docs/architecture/adr/001-astro-node-adapter.md`

### E11.5-11n — Final-design catalogue and "How it works"
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `#catalogue` and `#how` on `Main.dc.html`, `Landing1024.dc.html`, `Landing768.dc.html`, `Landing390.dc.html`, `Landing320.dc.html`, `LandingDark1440.dc.html` and `LandingDark390.dc.html`, plus the provider banner on `Components.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers `#catalogue` and `#how` on the landing frames at every width in both themes, and the provider banner in all its cases on the component library. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:**
- **The section frame** for every landing section (heading block, rhythm and the section gap), the catalogue groups, the large-width grid and the medium- and small-width rails, from the canvas.
- **The catalogue banner** (`provider-banner.astro`, `size="catalogue"`) restyled to the canvas's tonal system, so that the nine black and near-black brands each read as distinct. Its data rules stand:
  - logos, brand colours, `chipTone` and order come from the showcase file;
  - label colours are computed at build time;
  - there is no price, discount, count or date;
  - the chip never truncates.
- **The hero sizes `stack` and `strip` are not changed (final-design rule 4).** A change to shared banner code must leave them pixel-identical, which the E11.5-11c suites prove.
- **"How it works"** as the canvas draws it, including step 3's optional style and its connectors per breakpoint.

**Motion and finish:**
- **Catalogue:**
  - each group's label and its banners reveal on scroll (`data-reveal`), with the banners of a large-width row indexed left to right;
  - rails do not reveal per banner, only as a whole;
  - a banner rises by `--lift` and moves from `--shadow-1` to `--shadow-2` on hover and on focus-visible, and its tonal layer shifts by 4% of its size (a token) over `--duration-base`;
  - rails keep native scroll-snap with no script, and their scrolling is never animated.
- **"How it works":**
  - the three steps reveal in order (`--reveal-index` 0 to 2);
  - each connector draws from its start to its arrowhead (`stroke-dashoffset`, on the same view timeline, after its step), and the dashed 2 → 3 connector draws dash by dash;
  - at small widths the vertical connectors draw downward.

**Acceptance criteria:**
- Catalogue and step geometry matches the canvas at 1440, 1024, 768, 390 and 320 px in both themes, at rest
- Every banner uses its real logo, its data-file colour and its computed label colour. **No chip text overflows or truncates** at any test width. **No price, discount, count or date** — the existing assertions
- **The hero stack and strip are pixel-identical** — the E11.5-11c suites unchanged
- Rails scroll by keyboard and touch with no script, and each is labelled
- Reveals, the banner lift and the connector drawing run as specified, are at rest by 70% of the viewport height, and stop under reduced motion
- The section reaches the at-rest layout with animations unsupported

**Tests:** Banner anatomy and computed colours over the full data file · grid and rail geometry per breakpoint · chip overflow at every width · rail keyboard scrolling and labels · step layout and connectors per breakpoint · the E11.5-11c stack and strip suites · reveal order, lift and connector drawing · the reduced-motion and no-support renders · axe in both themes.
**Founder decisions (2026-11-08):**
1. **Wordmark heights come from the data file.** `src/content/provider-showcase.json` gains an optional `wordmarkHeight` (a positive whole number of pixels) on exactly 18 entries, at the canvas's values from `Main.dc.html` `providers()`: Perplexity 22, Cursor 18, Bolt.new 18, Lovable 16, n8n 30, Spotify 34, YouTube Premium 18, Prime Video 24, Netflix 18, Apple TV 20, LinkedIn 18, MyFitnessPal 15, Canva 24, Dropbox 17, NordVPN 22, Norton 20, Kaspersky 17 and CyberGhost 20. The schema validates it. Its presence means the logo is a wordmark shown alone at that height, with `alt` set to the provider's name and no visible name. An entry without it shows its icon mark at 24px (20px in the catalogue) beside the name. The height reaches the banner as a data-driven custom property, never a component literal. ADR-032 and the P8 record are amended.
2. **Banners stay out of the tab order.** The rise on hover and on `:focus-visible` is declared on the catalogue banner, but no banner is focusable; the rails stay the keyboard stop. A test makes one banner focusable in a fixture to prove the rule, and the landing page's tab sequence is asserted unchanged.
3. **The shapes keep the canvas's six-composition cycle**, as drawn, with no per-brand override.
4. **Below 48rem a connector draws on the view timeline of the step it leads into.** The steps stack there, and each connector is drawn inside the step it leads into, so on the leaving step's timeline it drew while that step's reveal still hid it. Below 48rem it draws on the timeline of the step it sits in, over `--draw-range`, from the end of that step's reveal. From 48rem, where the steps share a row, it keeps the timeline of the step it leaves. The suite reads what each connector paints on screen through its mask, not only the mask's stroke.

**Named test rewrites (founder-authorised 2026-11-08):** no tolerance changes and no assertion is removed.
- `test/landing-catalogue-rendered.test.mjs` (the E11.5-11d suite) is rewritten to the final design. Geometry is compared box by box with the canvas at 1440, 1024, 768, 390 and 320 in both themes, at rest (a reduced-motion context), from `test/fixtures/final-ui/catalogue-geometry.json`, which `test/fixtures/final-ui/measure-catalogue-geometry.mjs` measures from the pinned snapshot. Rule-7 values: the banner 96 → 104px tall, padding 16 → 14px, the chip 36 → 40px with a 6px gap (compact padding 6px 10px → 6px 8px), the icon logo 16 → 20px, the rail's bottom padding 12 → 16px; the steps inside the surface panel, the tile surface with `--shadow-1` → `--well` with `--inset-line`, the optional tile `paper` → no fill, the step column gap 16 → 20px, the small step gap 28 → 32px, the small connector 2 × 24 → 2 × 28px, the medium and large connector ending 8px short of the column → 8px past it, and the small title's tracking −0.16px → normal. Structural, by the founder decisions above: a wordmark shows alone with no visible name; the ring layer is asserted beside the shape; the tab sequence holds no banner.
- `test/tokens.test.mjs`: the authorised set gains the twelve `--banner-ring-t*` offsets, `--ring-badge`, `--connector-dash`, `--tone-shift` and `--draw-range`, additively.
- `test/provider-showcase.test.ts` and `test/provider-banner.test.ts` gain the `wordmarkHeight` schema and pass-through tests, additively.
- `test/tokens.test.mjs`, the no-new-hue parser: `cover`, the range keyword in `--draw-range`, joins the allowed words beside `entry`, additively. A hue named beside it still fails.
- `test/landing-hero-rendered.test.mjs` (E11.5-11l's entrance frames, not the E11.5-11c stack and strip suites, which are unchanged): the frame hold pauses only time-based animations (`DocumentTimeline`). The catalogue's scroll-driven reveals take no time value, and setting one threw. No assertion value changes.
- `test/signup-sticky-bar-rendered.test.mjs`, `settle()`: it waits for, and then holds, only time-based animations (`DocumentTimeline`). A scroll-driven reveal never finishes, so the wait hung, and it takes no time value. No assertion value changes.
- `test/signup-states-rendered.test.mjs`, `settle()`: it holds only time-based CSS animations at their start, for the same reason: a scroll-driven reveal takes no time value. No assertion value changes.
- `test/signup-form-rendered-page.test.mjs`, "visible dock does not cover focus while tabbing at small widths and passes axe": axe reads the page at rest (`atRest`, design rule 12), because the catalogue's reveals are in view part-way through their fade where the dock first shows. The focus walk and every assertion are unchanged.
- `test/landing-catalogue-rendered.test.mjs`: each group is compared with the canvas except its width, because the build bleeds the whole catalogue into the right gutter and the canvas bleeds each rail; the rail, the box that bleeds, is compared whole. A group label spans its group, so it is compared the same way. A connector is drawn inside the step it leads into, to that step's left (or above it below 48rem), so it never overflows the step it leaves (design rule 8); the suite reads it as the leaving step's, as the canvas draws it.
**Named test rewrite (founder-authorised 2026-11-09):** no assertion is removed or changed.
- `test/signup-form-rendered-page.test.mjs`, "resend waits sixty seconds, uses a fresh token, and shows the route acknowledgement": the init script holds the island's 60-second resend callback instead of running it after 100ms, and the test fires it once it has read the resend control as hidden. The 100ms timer raced the read, which landed 30 to 106ms after the success panel appeared, so the control was sometimes already shown.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: landing frames, component library provider banner) · E11.5-04 · E11.5-11d · `docs/architecture/adr/032-provider-marks-in-the-prelaunch-showcase.md`

### E11.5-11o — Final-design "What you get" and its feature-switch variants
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `referral.enabled` · `giveaway.open` · `leaderboard.public` (read only) · **Area:** frontend
**Why this model:** every figure on these cards is a claim read from configuration or the published rules, across a seven-variant flag matrix, and motion must never show a figure that is not the real one.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Rewards.dc.html` as placed on the landing boards, plus `Switches.dc.html` (A–F). Also read `ChangeLog.dc.html`. On the canvas, that covers `#rewards` on the landing frames at every width in both themes, and feature-switch variants A to F. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle the access, referral and giveaway cards and the footer row as the canvas's data graphics: the wave track, the referral equation and the prize line. The E11.5-11e behaviour stands:
- N, X, the person-icon count, the prize count and the prize value come from the ladder and `currentRules()`;
- the hidden tier sentence and the hidden-from-assistive-technology equation;
- "approximately";
- variants A to F, with no empty grid cell.

**Motion and finish:**
- **The cards reveal** in reading order.
- **The wave track:** each wave's fill grows from its start point to the right end (`transform: scaleX` with its origin at the start point) on the card's view timeline, with the waves indexed 1 to 4. The resting fill positions are exactly the E11.5-11e values.
- **The referral equation:** the person icons appear one after another, then the arrow draws, then the two reward pills rise in. The figures N and X are **never animated**. They render as their final values from the first frame: no counting up, no typing, no scramble.
- **The prize line** reveals as one unit. Its figures are static values, as above.
- The footer row reveals after the cards.

**Acceptance criteria:**
- Card geometry matches the canvas at 1440, 1024, 768, 390 and 320 px in both themes, at rest
- **Every figure comes from its source:** a test changes the ladder or rules fixture, and the rendered N, X, person-icon count, prize count and prize value all change. None is literal in copy
- **No figure is ever shown at a value other than its real one.** Each figure's text equals its source in every captured frame of the reveal — sampled at the start, middle and end
- Each of variants A to F renders as drawn at 1440 and 390, with no grid holes, at rest and after the reveals
- The hidden tier sentence is read by assistive technology, and the equation is hidden from it
- The E11-04 claim-to-rules reconciliation covers the giveaway card
- The motion runs as specified, is at rest by 70% of the viewport height, and stops under reduced motion

**Tests:** Card anatomy and geometry per breakpoint · configuration- and rules-derived figures · figure constancy across reveal frames · the six-variant flag matrix at two widths · the grid-hole check · the assistive-technology tree for the tier row · claims reconciliation · wave, equation and reveal motion · the reduced-motion and no-support renders · axe in both themes.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: landing frames, feature-switch variants A–F) · E11.5-11e · `docs/architecture/adr/024-no-dark-patterns.md` · `docs/architecture/adr/025-campaign-configuration.md` · `docs/features/giveaway.md`

### E11.5-11p — Final-design guarantee band, trust cards, FAQ and final call to action
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `#guarantee`, the trust row, `#faq` and the final call to action on `Main.dc.html`, `Landing1024.dc.html`, `Landing768.dc.html`, `Landing390.dc.html`, `Landing320.dc.html`, `LandingDark1440.dc.html` and `LandingDark390.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers `#guarantee`, "Get to know Valstara", `#faq` and the final call to action on the landing frames at every width in both themes. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle the four closing sections to the canvas, including the guarantee band's depth in dark mode, the promise panels, the 768 row layouts, and the final call to action's three logo-only banners. Those banners use `provider-banner.astro` with providers from the showcase file, in columns 8–12, 22rem wide at 768, and hidden on phone. They are not the hero visual, so rule 4 does not exclude them. The E11.5-11f behaviour stands:
- the verbatim guarantee text, with numerals hidden from assistive technology and the visually hidden "I. ", "II. " and "III. " prefixes;
- each trust card is a single link, and the contact card uses `mailto:`;
- the first FAQ item is open on load;
- the final call to action focuses the email field, or scrolls to the paused panel with signups off;
- primary coral appears four times at small widths and three at medium and large.

**Motion and finish:**
- **The guarantee band** is the page's moment of weight:
  - the band's content reveals as the band enters;
  - each numeral ring draws its circle (`stroke-dashoffset`, from the top, clockwise), then its numeral fades in, in order I, II, III, with the column titles and lines following their ring;
  - the decorative star at large widths turns from −45° to 0° once, on the band's view timeline;
  - the band itself does not move, and no ring or star loops.
- **Trust cards** reveal in order. They use the E11.5-11j interactive-card lift (2px) and the arrow's 3px move, which the change log specifies.
- **FAQ:** the heading and card reveal. Items open with the E11.5-11j smooth disclosure.
- **Final call to action:** the card reveals, and its three banners rise in order after the text. The banners take the catalogue hover lift. The button has the primary press state. There is no ambient motion.

**Acceptance criteria:**
- Geometry of all four sections matches the canvas at 1440, 1024, 768, 390 and 320 px in both themes, at rest
- The numerals stay hidden from assistive technology, and each H3 is announced with its prefix. The rings' drawing elements are hidden from assistive technology
- **The rings at rest match the E11.5-11f ring exactly (1.5px coral)**, so the drawn stroke ends in the resting ring
- Each trust card is a single link with a visible focus state. The first FAQ item is open on load. Each answer is at most 68ch
- Primary coral counts per breakpoint are unchanged
- The motion runs as specified, is at rest by 70% of the viewport height and at the page end, and stops under reduced motion. The sticky bar's footer detection is unaffected

**Tests:** Section geometry per breakpoint · numeral and prefix accessibility · the ring at rest · trust-card link and focus · FAQ default state and measure · the primary-button count per breakpoint · copy match · ring, star and reveal motion · page-end at-rest · the reduced-motion and no-support renders · axe in both themes.
**Named test rewrite (founder-authorised 2026-11-09):** `test/e11-07-port-checklist.test.ts` — the expected non-Markdown content files gain `src/content/landing-final.json` and `src/content/landing-final.ts` (the final call to action’s banner list; no prose, no storefront port target), additively, as E11.5-11c did for `landing-hero`.
**Motion-system change (founder decision 2026-11-10):** the reveal's focus rule in `src/styles/motion.css` changes from `[data-reveal]:focus-within` to `[data-reveal]:is(:focus-visible, :has(:focus-visible))`. With the final card revealing, a mouse press on its button snapped the card to rest, so the button moved out from under the pointer before the release and the click was lost (`test/landing-themes.test.mjs`, the final call to action's focus test). Keyboard focus and focus moved by script still put a reveal at rest at once. A new test in `test/motion-system.test.mjs` proves a mouse press mid-reveal leaves the reveal still and the click lands. No existing assertion changes.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: landing frames) · E11.5-11f · `docs/brand/identity-guidelines.md` §2, §5.2

### E11.5-11q — Final-design verification and the success page
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `survey.enabled` · `referral.enabled` · **Area:** frontend
**Why this model:** this is the funnel's highest-attention moment, and every figure on it is the visitor's own status.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Verify.dc.html`, `Verify1440.dc.html`, `Verify768.dc.html` and `Verify390.dc.html`, plus `Components.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers `/verify` in every state at 390, 768 and 1440 in both themes, and the component library's referral link field, copy control, progress meter, chips and segmented options. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle `/verify` to the canvas: the confirm card, the success page (the confirmed heading, the access-wave badge, the referral card, the progress meter, what the tier unlocks with the held line, the survey, and the status link) and the invalid-or-expired card. Restyle the page-local controls here: the wrapping read-only link field, Copy link and its copied and failed states, Share link, the survey chips and segmented options, and the survey results. **The canvas draws Share link only below 1024px, but the E11.5-07 rule stands:** Share link renders wherever `navigator.share` exists, at any width. The E11.5-07 behaviour stands:
- GET is inert, and a replay renders the same success page;
- every figure comes from `ReferralService.status` and the ladder;
- the share button appears only where `navigator.share` exists;
- the survey is answerable without a page load, and skip is not demoted;
- the flag-off matrix.

**Motion and finish:**
- **The success entrance** (`data-enter`):
  - index 0: the success icon, whose check draws in;
  - index 1: the heading and its line;
  - index 2: the wave badge;
  - index 3: the referral card.

  The survey and status link below take scroll reveals.
- **The progress meter** fills from 0 to its exact value on the entrance. Its text always shows the exact figure, from the first frame.
- **Copy link** cross-fades its label to "Link copied." over `--duration-fast`, and back after the existing delay.
- **Chips and segmented options** use the canvas's state transitions from E11.5-11j.
- **Saving or skipping the survey** cross-fades the survey card into its result.

**Acceptance criteria:**
- Every state renders as drawn at 390, 768 and 1440 in both themes, at rest. `/verify` stays in the enforced layout-check set and passes axe
- **Every figure comes from `ReferralService.status` or the ladder**, and the meter's text is exact in every captured frame
- The share button renders only where supported, and nothing is requested off-origin
- **Skip is not visually demoted**, at rest and during its transitions — computed styles
- Referral off means no referral card or meter. Survey off means no survey
- The E3-07, E6-03, S-01 and E11.5-07 suites pass, with only rule-7 rewrites
- The motion runs as specified and stops under reduced motion. Focus is never mid-motion

**Tests:** State rendering per width · figure derivation and meter-text constancy · share feature detection · the flag-off matrix · skip parity · chip and segmented states · the existing suites · entrance and reveal motion · the reduced-motion and no-support renders · layout checks · axe in both themes.
**Founder decisions (2026-11-10):**
1. **The survey result replaces the form for good.** Saving or skipping cross-fades the survey card into its result, as the Build and `Verify1440.dc.html` frames 06 and 07 draw. The form does not come back on that page.
2. **The invalid card's request is answered in the card** (`Verify.dc.html` frames 10 and 11). An inline enhancement on the existing page script submits the request-new-link form with `fetch` to the unchanged `POST /api/resend-verification`, with the same body and the same Turnstile token field. It renders the route's own message: the acknowledgement as the canvas's success notice, and an error as an error notice. The response is identical for known and unknown addresses, as before. The submit button is server-rendered disabled and enabled by the script, so without JavaScript it stays disabled beside the existing no-JavaScript notice. No island, no new route and no new request host. The form keeps its `action` and `method`.
3. **Copy link's confirmation hold is 2s**, the canvas's value (frame 06), held as the token `--copy-confirm-hold: 2s` and read by the page script. The button label cross-fades to "Link copied." over `--duration-fast` and back after the hold. The `[data-copy-status]` live region still announces the result. It is shown visibly only for the copy-failed message, so "Link copied." never appears twice. E11.5-11r inherits this through "Copy link behaves as on `/verify`".
4. **The invalid card's Turnstile slot takes no space while empty** (founder decision 2026-11-11). The widget renders only when the check needs interaction (`data-appearance="interaction-only"`, as on the signup form), and the card collapses the 150 × 140 slot that `Verify.dc.html` frame 09 reserves, with its 24px gap, so the card is 164px shorter than drawn. When the check needs interaction, the card grows to hold it. This is an accepted deviation from "renders as drawn".
**Named test rewrite (founder-authorised 2026-11-10):** `test/verification-redesign.test.mjs` (the E11.5-07 suite) saves the survey on the fixture's first subscriber and skips it on a third pending subscriber that the fixture adds, each on its own success page (the second subscriber keeps its unanswered survey for the flag-off matrix), instead of skipping and then saving on one page, which decision 1 makes impossible. Every assertion stays: the "Skipped" and "saved" lines, the unchanged URL, same-origin requests only, and the stored answers.
**Named test rewrite (founder-authorised 2026-11-10):** `test/accessibility.test.mjs`, "signup and verification text clears AA contrast at rendered font sizes in both themes": the background read composites translucent backgrounds over the next opaque one behind them, as a browser paints them, instead of taking the first non-transparent background as if it were opaque. The invalid card now opens with the canvas's info notice on `--wash` (ink at 5%), which the old read measured as ink on ink (1.00:1). No threshold, selector, state or theme changes.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: `/verify`, component library) · E11.5-07 · `docs/features/double-opt-in.md` · `docs/features/survey.md` · `docs/architecture/adr/012-reward-gating.md`

### E11.5-11r — Final-design member page and leaderboard
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `member.dashboard` · `leaderboard.public` · **Area:** frontend
**Why this model:** `/me` renders only the bearer's data across many states, and the leaderboard is the third island.

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Me.dc.html`, `Me1440.dc.html`, `Me768.dc.html`, `Me390.dc.html`, `Leaderboard.dc.html`, `Leaderboard1440.dc.html` and `Leaderboard390.dc.html`, plus `Components.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers
- `/me` in every state (dashboard, zero state, recovery, left and unavailable) at 390, 768 and 1440 in both themes;
- `/leaderboard` in every state (full, short, empty, loading, paused and unavailable) at 390 and 1440;
- the component library's switch and the Held and Settled badges.

Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle both pages and every state to the canvas, including the page-local marketing switch, which is still the Turnstile form posting the existing route. The E11.5-08 behaviour stands:
- only the bearer's data;
- held and settled are distinguishable without colour;
- leaving is one action with no plea;
- the leaderboard is never padded, shows exact counts and its age, is still the third island, and its flag drill is unchanged.

**Motion and finish:**
- **`/me`:** the status card enters (`data-enter`, indices 0 to 2: heading, facts, wave badge). The cards below reveal in order. The progress meter fills as on `/verify`, with exact text. The switch's knob slides and its "On" or "Off" label cross-fades over `--duration-fast` while the form submits as before. Copy link behaves as on `/verify`. "Leave the waitlist" gets no motion beyond the button states.
- **`/leaderboard`:** rows enter in rank order, each offset by `--stagger`, the first time the island renders a snapshot. Every count is shown at its exact value from the first frame. A snapshot refresh does not animate the rows. The loading state is the canvas's static skeleton (`--wash-strong` bars), with no shimmer or pulse.

**Acceptance criteria:**
- Every state of both pages renders as drawn in both themes, at rest. Both stay in the enforced layout-check set and pass axe
- **`/me` renders only the bearer's data**, every field from the shared status computation — the existing suites unchanged
- **Held and settled are distinguishable without colour**
- The marketing switch is still a Turnstile-protected form on the existing route, and leaving is still one action
- **The leaderboard is never padded, shows exact counts in every frame, and is still the third island.** Its flag drill is unchanged
- The motion runs as specified and stops under reduced motion. Focus is never mid-motion

**Tests:** The existing E6, S-01, E9-05 and E11.5-08 suites, with only rule-7 rewrites · state rendering per width · colour independence of reward states · the switch's form contract · leaderboard island count and count constancy across the entrance · entrance, reveal and switch motion · the reduced-motion and no-support renders · layout checks · axe in both themes.
**Founder decisions (2026-11-11):**
1. **Giveaway entries sit in the status card's facts grid, not on a separate card** (`Me.dc.html`, `dl.facts.facts--6`). The fact renders only when entries ≥ 1, as today and as the canvas annotates. The six facts keep today's field order: subscriberStatus, accessWindow, ownRank, confirmedReferrals, tier, giveawayEntries.
2. **The `/me` referral link is the wrapping read-only box used on `/verify`**, a `<p>` with `data-referral-link` and `data-referral-url` whose text is the whole link, never truncated. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **With `leaderboard.public` off, `/leaderboard` server-renders the heading, the intro and the paused card only** (Leaderboard frame 05: the `pause` icon and `leaderboardCopy.paused`), outside `[data-leaderboard-section]`, with no ranked list and neither side panel. When a poll gets the paused 503, the island replaces the whole section with the same card. The kill-switch drill is unchanged. `docs/features/leaderboard.md` is updated to match.
4. **The marketing switch keeps its reload and shows frame 03's notice after it.** On submit, the knob slides and the "On"/"Off" word cross-fades over `--duration-fast`. On success, the script sets the URL fragment `#marketing-saved` and reloads. On load, it shows the route's saved message in the notice slot, moves focus to the notice and removes the fragment with `history.replaceState`. On an error, the knob and word return, there is no reload, and the error notice shows. The route, its fields, Turnstile and the request are unchanged. No query parameter and no storage. Only the current state's label is ever in the page.
5. **Leaderboard rows enter with a new step token, `--stagger-row: 20ms`**, each row delayed by its zero-based rank index × `--stagger-row` over `--duration-enter`, so ten rows end by 580 ms, within design rule 12. The token is a starting value reviewed with the other motion tokens at E11.5-12.
6. **The marketing, leave and recovery Turnstile widgets on `/me` render only when the check needs interaction** (`data-appearance="interaction-only"`, as on the signup form and in E11.5-11q decision 4). Their slot takes no space while empty, and the card grows if the check needs interaction. This is an accepted deviation from "renders as drawn". *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Named test rewrite (founder-authorised 2026-11-11):** `test/member-leaderboard-redesign.test.mjs` (the E11.5-08 suite): the expected `[data-member-card]` order drops `'entries'` (decision 1), and the fresh-member check `doesNotMatch(freshHtml, /data-member-card="entries"/u)` becomes `doesNotMatch(freshHtml, /data-member-field="giveawayEntries"/u)`, so the zero-entries rule stays tested. The link check reads `[data-referral-link]`'s `data-referral-url` instead of `inputValue()` and also asserts that the box's trimmed text equals it, both compared with `memberStatus.referralLink` (decision 2). Every other assertion stays.
**Named test rewrite (founder-authorised 2026-11-11):** `test/accessibility.test.mjs`, the `/me` copy-link test: the link is read from `[data-referral-link]`'s `data-referral-url` instead of `inputValue()` (decision 2). The clipboard comparison and the "Referral link copied." status assertion stay.
**Named test rewrite (founder-authorised 2026-11-11):** `test/member-leaderboard-redesign.test.mjs` (the E11.5-08 suite), `axeViolations()`: before every axe read, the helper waits, bounded at 2s, until no animation whose target matches `[data-enter]` (E11.5-11l's `entranceEnded`) or `[data-row-enter]` (the leaderboard rows' first entrance, decision 5) is running; the spinner's looping animation is not waited on. The suite read `/leaderboard` within about 100ms of load, while the rows were still fading in, and axe flagged `color-contrast` at 390px in light. Where no entrance runs, the wait returns at once. No assertion changes. Precedent: E11.5-11m's `axeViolations()` rewrite in `test/accessibility.test.mjs` (2026-11-08). *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: `/me`, `/leaderboard`, component library) · E11.5-08 · `docs/features/member-status.md` · `docs/features/leaderboard.md` · `docs/architecture/adr/024-no-dark-patterns.md` · `docs/architecture/adr/027-entry-separate-from-marketing-consent.md`

### E11.5-11s — Final-design trust, legal and giveaway rules pages
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Doc.dc.html`, `TrustLegit.dc.html`, `TrustGuarantee.dc.html`, `TrustAbout.dc.html`, `LegalPrivacy.dc.html`, `LegalTermsStorage.dc.html`, `Rules.dc.html`, `RulesArchived.dc.html` and `Manifest.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers `/legit`, `/guarantee` and `/about` at 390, 768 and 1440 (with the 390 join bar); `/privacy`, `/terms` and `/privacy/storage` at 390 and 1440; and `/giveaway/rules` current and archived at 390 and 1440, in both themes. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle the document layout to the canvas: the header band, the side card and contents list, the prose styles (including the wrapped tables at small widths), the small-width join bar on the trust pages and the archived-revision notice. The E11.5-09 behaviour and its founder decisions (2026-10-23 and 2026-10-24) stand:
- **no content file changes, and every recorded rules SHA-256 still matches the served article**;
- one H1, and nothing in the content is hidden;
- these pages ship no client JavaScript beyond the page-view emitter and the theme toggle;
- the join bar is a link;
- no table causes page-level horizontal overflow.

**`IMG-01`, the founder photo the canvas draws in the `/about` band, is not built** (final-design rule 3). The band follows the image manifest's fallback: its text spans the full width. `/guarantee` keeps the canvas's single midnight document band. Tables of three or more columns restack per row on phone, CSS only.

**Motion and finish:**
- The header band and the side card enter at first paint (`data-enter`, indices 0 to 2: eyebrow, title, summary; then the side card).
- **The article itself never animates**, so reading is never disturbed. Motion applies only from outside it, by CSS, so the hashed markup stays byte-identical.
- Contents-list links take the E11.5-11k underline motion. Heading anchors scroll smoothly (the E11.5-11i rule).
- The trust pages' join bar slides in on load as the sticky bar does, at rest under reduced motion.

**Acceptance criteria:**
- **No content file changes, and every rules SHA-256 matches** — the E7-02 and E11-04 suites
- Every page renders as drawn at its stated widths in both themes, at rest, and stays in the enforced layout-check set and passes axe
- Zero client JavaScript beyond the existing emitter and toggle. The join bar is a link
- No table overflows the page at 320 px
- No element inside the article carries an animation or transition at any time
- The E9-02, E9-03, E9-04, E9-06 and E11.5-09 suites pass, with only rule-7 rewrites. The motion stops under reduced motion

**Tests:** Content-unchanged assertion · the rules hash suite · zero-JS · the no-motion-inside-the-article assertion · contents anchors · table overflow at 320 · entrance motion and the reduced-motion render · layout checks · axe in both themes.
**Founder decisions (2026-11-12):**
1. **The content's H1 does not enter, and the band's entrance only rises.** The H1 is the first child of the content article (`document__prose`), so the Build's "indices 0 to 2: eyebrow, title, summary" yields to "the article itself never animates" and its acceptance criterion: the H1 is still at every moment. The eyebrow (index 0) and the summary (index 2) rise `--enter-distance` over `--duration-enter` on the motion system's `motion-enter-shift` keyframes. That motion is applied by the layout's CSS, not by `data-enter` attributes, so the E11.5-09 suite's markup pattern for those two `<p>` tags is unchanged. The side card follows with `data-enter="shift"` at index 3. Nothing in the band or side card fades: every word, the Join button and the contents links are at full opacity from first paint, as on `/verify` and `/me` (E11.5-11q, E11.5-11r). The entrance ends by 580ms and stops under reduced motion. No existing test is rewritten; the E11.5-09 axe test stays as it is. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: trust, legal and rules pages) · E11.5-09 · `docs/features/trust-pages.md` · `docs/features/legal-and-dsr.md` · `docs/architecture/adr/017-content-files.md` · E7-02 · E11-04

### E11.5-11t — Final-design task pages, and the 404 and 500 pages
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** — · **Area:** frontend

**Source:** the canvas at `https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, version `1793367843-fe69`, read from the snapshot in `docs/design/final-ui/project/`. Board files: `Task.dc.html`, `TaskUnsubDsr1440.dc.html`, `TaskUnsubDsr390.dc.html`, `Award1440.dc.html`, `Award390.dc.html` and `Errors.dc.html`. Also read `ChangeLog.dc.html`. On the canvas, that covers `/unsubscribe` and `/dsr` in every state, `/giveaway/award` in every state, and 404 and 500, at 390 and 1440 in both themes, together with the component library's task card. Read and analyse them before starting (final-design rule 1). The canvas is the direction, not the finished design. Build what it draws, **plus** the motion and finish below.

**Build:** Restyle the task-card pattern (`src/layouts/task-card.astro`) and every state on it to the canvas, including the award page's eligibility form and substitution list. Restyle the 404 and 500 pages to the canvas. The E11.5-10 behaviour stands:
- token consumption, Turnstile and identical responses are unchanged;
- the award page remains the only place a country is collected;
- 404 and 500 keep their status codes, `noindex`, sitemap exclusion and no-leak property.

**Motion and finish:**
- The task card enters at first paint (`data-enter`, indices 0 to 2: state icon and H1, line, then the form or actions).
- An outcome replacing a form cross-fades over `--duration-base`.
- 404 and 500 use the same entrance and nothing else. There are no illustrations and no playful motion.

**Acceptance criteria:**
- Every state renders as drawn at 390 and 1440 in both themes, at rest. The existing suites pass, with only rule-7 rewrites
- **An unknown route returns 404 with the branded page. An induced render error returns 500 with the branded page and leaks no stack trace or internal detail**
- Both stay `noindex`, outside the sitemap, and in the E11-05 page inventory and rendered privacy probe
- The motion runs as specified and stops under reduced motion. Focus is never mid-motion
- Every page stays in the enforced layout-check set and passes axe in both themes

**Tests:** State rendering per width · the existing unsubscribe, DSR, giveaway-award and E11.5-10 suites · 404 and 500 status, content and no-leak · entrance and outcome motion · the reduced-motion render · layout checks · axe in both themes.
**Founder decisions (2026-11-12):**
1. **`/dsr` handles its own POST on the server and shows every outcome in the task card, as the canvas draws (frames 07 and 10 to 15).** The page follows the `/unsubscribe` and `/giveaway/award` pattern: no client JavaScript is added. The form's `action` moves from `/api/dsr/{export,delete}` to `/dsr`, keeping `operation=export|delete`. On POST the page calls the same DSR server logic as the API routes. That logic is factored in `src/server/dsr/` to yield a typed outcome, so Turnstile verification, token consumption, both rate limits, the identical acknowledgement for known and unknown addresses (and its 500ms bounded delay), the audit and the alerts are unchanged. The two `/api/dsr/*` routes stay, and their responses stay byte-identical: the same statuses, JSON bodies and headers. The DSR suite (`test/dsr.test.ts`) is unchanged. The page renders each outcome in the card's notice from the existing `dsrCopy` strings, with the outcome's HTTP status: accepted (`dsrCopy.accepted`), erasure pending (`pending`), already used (`exportUsed`), invalid (`invalid`, 400), unavailable (`unavailable`, 503), rate limited (`rateLimited`, 429) and check failed (`challengeFailed`, 400). Where the canvas keeps the form open (unavailable, rate limited, check failed), the request form renders again, but the typed address is **not** echoed back into the field: no response value carries an email address (standing rule 11, the E11-05 response-shape guard). A confirmed export from `/dsr` returns the same NDJSON stream with the same `Content-Disposition: attachment` header, so the browser downloads the file and the page stays where it is. Canvas strings with no copy-layer entry are not built. `docs/features/legal-and-dsr.md` replaces "outcomes are still the `/api/dsr/*` responses" with this behaviour. *(Founder decision.)*
2. **The award page keeps the two-letter country text input, restyled to the canvas field.** The canvas draws a `<select>` with a chevron (Award frames, `select-wrap`, option "SE"). That is not built: the collected field, its `pattern="[A-Za-z]{2}"` and the server's `/^[A-Z]{2}$/` check are unchanged, and no country list is added (design rule 1, final-design rules 5 and 8; the award page remains the only place a country is collected). *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **The award checks step's `invalid_input` renders as a field error under the country field, not under the skill field.** Award frame 02 draws "Please check your response and try again." under the skill-testing answer, with a retry. The system does not work that way: a wrong skill answer replaces the winner (E7-06, `docs/features/giveaway.md`), and `invalid_input` on the checks step comes from a malformed or missing country (or a tampered form). So on the checks step `giveawayAwardCopy.invalidInput` renders through the `Field` error slot under the country input. The input carries `aria-invalid="true"` and `aria-describedby` pointing at the error, and the bearer's own submitted values are kept in the re-rendered form. The substitution step's `invalid_input` stays a card-level error notice. Nothing is drawn or said under the skill field. *(Founder decision.)*
4. **The outcome cross-fade is the outcome fading in on the page the server renders after a POST.** On `/unsubscribe`, `/giveaway/award` and `/dsr` (decision 1), no form is replaced inside a page, so "an outcome replacing a form cross-fades over `--duration-base`" means this: the outcome notice or outcome line fades in, opacity only, over `--duration-base`, applied by CSS with no script. The state icon, the H1 and the form controls are never faded. Under reduced motion nothing moves, and the notice is at full opacity from first paint. The fade runs only on a page rendered after a POST, never on a first GET. The site-wide cross-document view transition is unchanged. *(Founder decision.)*
5. **On the checks-step re-render after `invalid_input`, the optional publicity-permission box is kept as the winner submitted it, as built.** Decision 3's "the bearer's own submitted values" covers it: the tick is the person's own echo of their own unsaved submission, not a pre-tick, and they can untick it before sending again. On a first render the box is unticked, and nothing is recorded on an `invalid_input` submission. *(Founder decision.)*

**Named test rewrite (founder-authorised 2026-11-12):** `test/task-pages-redesign.test.mjs`, "task pages, 404 and 500 render every state on the task card, with honest statuses, layout checks and axe": in the `/dsr` request loop, `action="/api/dsr/${operation}"` becomes the `/dsr` action carrying `operation=${operation}` (decision 1). The email field, compact Turnstile, single primary button, privacy link and confirm-state assertions stay.
**Named test rewrite (founder-authorised 2026-11-12):** `test/e11-05-route-shapes.test.mjs`, "E11-05 generates the registered API inventory and rejects personal fields in public response shapes": the expected list of `.astro` pages that handle POST gains `'dsr.astro'` (decision 1), in sorted order. The personal-value and taint checks on rendered expressions stay as they are, and `dsr.astro` must pass them. The only exception stays `dsrCopy.email`, the field label.
**Docs:** the canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`: task pages, award page, 404 and 500, component library) · E11.5-10 · `docs/features/legal-and-dsr.md` · `docs/features/giveaway.md` · E11-05

### E11.5-12 — Design QA, the re-audits and founder sign-off
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** a reasoning-led audit across every page (§3), and E11's audits ran against the old surfaces.

**Build:**
1. **The full contact sheet:** every public page and state — the landing page per flag state, every signup state with and without the sticky bar, every `/verify` and `/me` state, the leaderboard, trust and legal pages, current and archived rules, the task pages, 404 and 500 — at every test width in both themes, plus every email preview. Generated by E11.5-01's script, at rest (E11.5-11i), not committed; its index is recorded in `docs/testing/e11-5-design-qa.md`.
2. **Re-run E11's audits on the new surfaces:** the E11-03 accessibility scope (keyboard-only journey including the sticky bar, a screen-reader pass, the reduced-motion journey, contrast at real sizes on `midnight` bands and banners); the E11-04 claims audit over all new copy, every showcase entry against its P8 confirmation, and every reward and prize figure; the E11-05 page inventory and rendered privacy probe, including 404, 500 and the logos; and the E11-07 port checklist for `tokens.css`.
3. **Performance** on the landing page at 390px with 4× CPU throttling in the local harness: layout shift 0, largest contentful paint at most 2.5 s, first-party JavaScript recorded before and after E11.5, and total logo bytes recorded.
4. **Founder visual review** of the contact sheet: every page side by side with its frames in the final-design canvas (`https://claude.ai/artifact/VsdApoe6yfcRRQCpCRmQcD#page-dcb81aee8d83`, at the version pinned for E11.5-11i to E11.5-11t), and the landing page also beside its wireframe artboards (pinned version `1792974724-d356`). The review also covers a **motion review**: local screen recordings of every page at 390 and 1440 px, with motion on and with reduced motion. The founder tunes the E11.5-11i starting values by token edits only. Every finding is fixed in this ticket or recorded as a founder-accepted deviation; the sign-off is recorded with its date.
5. Update the rows of `docs/ops/e11-08-launch-readiness.md` that the re-audits touch.

**Acceptance criteria:**
- **The contact sheet is complete** — every page, state, width and theme, none sampled
- **The enforced layout-check set equals every rendered page** — asserted against the E11-05 page inventory
- Every re-audit passes, and findings are fixed, not filed
- The performance figures are recorded and within budget
- **The founder's sign-off is recorded**

**Tests:** The audits and the layout-check suite are the tests; evidence recorded.
**Founder decisions (2026-11-13):**
1. **The mobile sticky bar is reachable by keyboard (finding A1).** The bar shows only while the hero form is off screen, and moving focus back towards the hero scrolls the hero into view and hides the bar, so its field and Join were never focusable. The bar stays in the tab order where it sits, right after the hero form, at small widths while signup is open: a keyboard stop after the bar, inside the `SignupForm` island, opens the bar when focus reaches it and moves focus into the bar, to its field going forward and to Join going backward. While focus is inside the bar, the bar stays open even if the hero form is in view, and the stop leaves the tab order so Tab and Shift+Tab move on past the bar. When focus leaves the bar, the usual visibility rules apply again. The stop is never focusable at 48rem and up, without JavaScript, with signups paused, or after a hero signup. Everything else about the bar is unchanged: its visibility rules for pointer and scroll, its states, copy, motion and submission path. No new island. *(Founder decision.)*
2. **Email text links are 44px tap targets (finding E1).** In `src/server/email/template-layout.ts` each secondary link and the footer's unsubscribe link is a block whose height is at least `--tap-min` (44px), its one line padded like the button's anchor, at every width, since mail clients do not reliably honour media queries. The links stay text links, as E11.5-11 specified, with the same colour, size and wording, and the emails' copy, plain-text parts and links are unchanged. Every email preview on the contact sheet then passes the 44px target check. *(Founder decision.)*
3. **The founder's visual review, motion review and sign-off are done (2026-11-13).** The founder reviewed the contact sheet against the final-design canvas frames and the landing wireframes, and the motion recordings, and signed off. No motion token was changed. *(Founder decision.)*

**Docs:** `docs/testing/strategy.md` · `docs/brand/page-design.md` · E11-03 · E11-04 · E11-05 · E11-07

---

## Epic E11.6 — Price index and price pages

**Founder-authorised 2026-11-17**, and amended by the founder's answers the same day. Added after E11.5 and before E12. Branches follow the usual pattern, e.g. `feat/E11.6-06-merge-and-publish-gate`; commits carry `[E11.6-06]`. **The brief and the founder's amendments are recorded in `docs/features/price-index.md`, which every ticket here reads first.** Where the amendments and the original brief conflict, the amendments win.

**Goal:** a monthly index of the official list prices of the subscriptions Valstara tracks, in every market it serves. It is collected by a separate, polite tool that the founder runs by hand and that exits when done, every gap and doubtful value is flagged for the founder, and it is published as permanent, data-rich price pages in local currency that bring in waitlist signups and survive into the storefront. *17 tickets*, one of them (E11.6-11a) test and CI tooling.

**Why this epic exists.** The price pages rank for long-tail searches before launch, which no other page on the site can do. The change log gives the founder a monthly story for outreach. The same data later feeds the storefront's "official price vs Valstara price" comparison. For a brand whose whole proposition is trust, **a wrong price on our own page is worse than no page**, so most of this epic is the machinery that keeps unverified numbers off the site.

**Exit criteria:**

- The tool runs only on the founder's command, exits when done, and cannot affect the running site.
- A real monthly run has completed, with its coverage report, and the founder has resolved its flags.
- Only `ok` and approved `manual_override` records reach any page.
- The price pages, hubs and monthly report are live behind `prices.pages`, at their permanent URLs, in local currency only, with no JavaScript beyond the existing islands and no third-party request.
- The privacy, accessibility and copy gates pass on every price route.
- The founder has signed off the price-page contact sheet.

**Order.** The tickets run in register order, and each builds only on the ones before it:

- E11.6-01 to E11.6-09 build the tool;
- E11.6-10 to E11.6-14 build the pages, with E11.6-11a, the faster local checks, eight CI shards and the known test flakes, between E11.6-11 and E11.6-12 (founder-authorised 2026-11-19);
- E11.6-15 is the founder's first real run and the monthly runbook;
- E11.6-16 audits the pages against that real data.

**E11.6-01 is a discovery spike whose findings may change E11.6-04 to E11.6-07.** Any such change is a founder decision, recorded on the affected ticket by the decision procedure before that ticket starts.

**Founder inputs.** The brief's open questions, and D1–D6 raised while planning, were all answered on 2026-11-17. Each answer is recorded on its ticket (§2, P9).

### Rules for every E11.6 ticket

1. **The tool is a separate process that runs to completion (founder requirement, 2026-11-17).** It runs only when the founder types `npm run price-index -- <command>`. It writes its files, then exits. **It has no daemon, timer, watcher, server, cron, scheduled workflow or automatic notification.** Nothing in `npm run dev`, `npm start`, `npm run build`, either Compose file, the Dockerfile or a CI workflow starts it, imports it or copies it. **The site reads only the committed `data/price-index/` files, and only at build time**, so nothing the tool does, fails at or leaves half-written can reach a running site. `src/` may import only `packages/price-index/src/publish` and `packages/price-index/src/schema`, and a scan enforces it.
2. **No AI agent session requests the source site.** Its `robots.txt` disallows named AI agents, including Anthropic's, outright (checked 2026-11-17). Agents work on the founder-captured fixtures. Tests never touch the network: transports are injected, and HTTP behaviour is tested against a local fake server. **The tool follows its politeness rules without exception**: one page at a time, jitter, `Crawl-delay`, backoff, a clean stop, the source host only, and the `*` group of `robots.txt`. **The source answers scripted requests with a Vercel bot checkpoint (found 2026-11-17), so the tool fetches through a headless browser that presents itself as an ordinary browser, with fingerprint evasion as needed (founder decision, 2026-11-17, recorded on E11.6-04).** It never solves a CAPTCHA and never rotates proxies or IP addresses. A page that still refuses after backoff stops the run for the founder.
3. **Money is exact, and never converted (founder, 2026-11-17).** A price is stored exactly as the source shows it: a decimal string at the currency's exponent, computed in integer minor units, with the source's text kept beside it. A float never holds a price. **There is no FX provider and no conversion anywhere.** `price_usd_source` is used only internally to rank markets, and it never appears on a page.
4. **There is one publish gate, and everything published goes through it.** Only `ok` records and approved `manual_override` records reach a page, hub, sitemap, FAQ, ranking or published report figure.
5. **A catalogue change is data, not code.** Every ticket that consumes `config/catalogue.json` or `config/markets.json` tests an added and a removed service, plan and market against its own layer.
6. **Humans decide.** `needs_review`, `conflict` and `not_offered` are settled only by a founder action recorded with an actor. Nothing auto-accepts an alias, an approval, a value or a `not_offered`.
7. **History is never rewritten.** Snapshots are immutable. `changes.json`, `approvals.json` and `published-urls.json` are append-only, enforced in CI against the merge base.
8. **Data files are deterministic.** They are written with stable key and record order, two-space indentation and a trailing newline, so a diff shows only real changes, and they pass `npm run format`.
9. **Time and randomness are injected.** Clock, jitter and sampling take an injected clock and a seeded source. There is no `Date.now()` and no unseeded randomness in a test path. The security gates scan the whole tracked tree, so the tool uses no timing-entropy API and no dynamic `import()`, and passes every gate unchanged. **No gate is weakened or excepted for it.**
10. **Copy lives in the copy layer.** Page sentences are templates in `src/copy/prices.ts` and content files. The report's sentences are templates in `packages/price-index/copy/`, which the forbidden-copy scan covers from E11.6-09. Every rule of `docs/brand/copy-rules.md` applies. **No page credits the data source (founder, 2026-11-17).**

### E11.6-01 — Discovery spike: the source site's structure, terms and fixtures
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** docs
**Why this model:** analysis of saved pages against a short checklist, with no code beyond the fixture manifest test. **Mode is `auto` (founder-authorised 2026-11-17).** Only the founder may run the capture (rule 2), and the founder ran it on 2026-11-17: the fixtures are in `packages/price-index/test/fixtures/youfundceo/` in the working tree, not yet committed. The session commits them unmodified on the ticket branch, adds the manifest test and writes the findings from the saved files. It never runs the capture again and never requests the source site.

**Build:** The founder captures the pages by following `docs/prerequisites/p9-source-capture.md`. They are saved unmodified into `packages/price-index/test/fixtures/youfundceo/`:
- `/robots.txt`, `/sitemap.xml`, `/countries`, `/services`, the "Price moves" page and the terms of use;
- **one country page for each of these 38 countries** (founder, 2026-11-17), covering every currency and number format the parser must handle: Sweden, Germany, United Kingdom, Poland, Romania, Norway, Denmark, Switzerland, Canada, Australia, Austria, Belgium, Bosnia and Herzegovina, Croatia, Cyprus, Czech Republic, Estonia, Finland, France, Greece, Hungary, Iceland, Ireland, Italy, Latvia, Liechtenstein, Lithuania, Luxembourg, Malta, Netherlands, New Zealand, North Macedonia, Portugal, Serbia, Slovakia, Slovenia, Spain and the United States. **The countries outside the 20 markets of `docs/features/price-index.md#markets-configmarketsjson` are parser fixtures, not markets**;
- the service pages for Netflix and Spotify;
- **a sample of country × service pages**: the tracked services that have a per-service sitemap on the source (Adobe, Apple Music, ChatGPT, Netflix, Spotify, YouTube Premium), in Sweden and the United States;
- full-page screenshots of each page type, and a sanitised HAR export of one country page and one country × service page, which also carry the response headers.

**The pages are captured by a headless browser that the founder starts with one command** (founder decision 2026-11-17, recorded on E11.6-04), because the source serves plain scripted requests a Vercel bot checkpoint (`x-vercel-mitigated: challenge`, HTTP 429). The founder's first, plain capture of 2026-11-17 got `robots.txt` and `sitemap.xml` and three checkpoint responses, which stay in the fixtures as evidence. The capture saves each page both as the browser rendered it and as the server sent it, so the findings can tell server-rendered content from content built in the browser.

The agent then writes `docs/features/price-index-source-findings.md` from the saved files only, covering:
- the structure and slug scheme of each page type, confirming or correcting the founder's known structure;
- whether the content is server-rendered or rendered by JavaScript;
- **the extraction source for each page type, in order of preference:** embedded framework data (e.g. Next.js page data), then JSON-LD, then HTML. **Nothing under `/api/` or `/go/` is a candidate**, because `robots.txt` disallows both for every agent;
- **which page type carries each fact we need:**
  - plan-level prices;
  - the local price and its currency;
  - the approximate USD figure;
  - the "last checked" date;
  - the "No price shown for <country>" list;
  - whether a plan is absent in a country;
  - which section is "What you get in <country>", which is not read;
- **the minimum set of requests a monthly run needs** for the 20 markets, with an estimated count and duration;
- how the "Price moves" page lists changes, and over what period;
- local number and currency formats, one row per captured country;
- whether `ETag` and `Last-Modified` support conditional requests, and **what the bot checkpoint does**: which requests it challenges, what a challenged response looks like, and what a headless browser must do to load a page normally;
- **every name mapping between the source and the catalogue**, marked confirmed or uncertain. The uncertain ones (e.g. Adobe Creative Cloud's individual plan, Lovable's paid plan, Netflix's tiers) go to the founder to confirm, together with every tracked product the source does not list;
- the terms-of-use clauses on automated access and reuse, quoted with the capture date;
- the parser dependency the extraction needs, if any, with name, licence and why. It is a dev dependency only, because the tool never ships in the image.

It ends with a list of proposed changes to E11.6-04 to E11.6-07. These go to the founder as decisions; the agent does not edit the plan.

**Acceptance criteria:**
- **No agent session requests the source site.** Every fixture is a founder capture, unmodified, listed in `fixtures/youfundceo/manifest.tsv` with its URL, HTTP status, capture time and SHA-256
- All 38 country pages are present. A country the source does not list is recorded as such, not substituted. Every saved page shows real content, not the checkpoint
- The findings name one extraction source per page type and say why it is the most stable
- **Every uncertain name mapping and every tracked product missing from the source is listed for the founder**, and none is guessed
- The terms-of-use clauses on automated access and reuse are quoted in the findings. **Under D3 (founder, 2026-11-17, recorded on E11.6-05) the founder has accepted the legal risk, so they inform the founder and do not block the later tickets**
- `robots.txt` is recorded verbatim with its capture date, and the findings state which group applies to the tool's own user-agent token
- The HAR files hold no cookie or authorisation header, checked before they are committed
- Every proposed change to a later ticket is listed for a founder decision, and none is applied

**Tests:** The fixture manifest test: every listed file exists, its SHA-256 matches, and all 38 countries are accounted for.
**Founder decisions (2026-11-17):**
1. **The verbatim fixtures pass the gates by a narrow, open exception at their own path (D-019 Q1, option A).** Once tracked, the captured pages fail the `[fingerprinting]` scan (React's inline call to the browser's high-resolution timer) and Prettier, and reformatting them would break their SHA-256s. So the fingerprinting scan in `scripts/ci/security-gates.mjs` skips `packages/price-index/test/fixtures/` only, beside its existing `test/` exemption, and `.prettierignore` lists that same directory. Every other scan still reads the fixtures, and `packages/price-index/src/` and the rest of the package's `test/` stay scanned. A red-path fixture proves a planted high-resolution timer call elsewhere in `packages/price-index/` still fails the scan. `docs/engineering/ci-cd.md` states the exception and why. This is the only exception: epic rule 9 still binds the tool's own code, which passes every gate unchanged. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The five `raw/*.headers` files of the first, plain capture get manifest rows (D-019 Q2, option A).** They are appended to `manifest.tsv` in a separate commit, each with its body file's URL, the capture time from its own `date` header (equal to the body row's), the HTTP status from its status line and its own SHA-256. The fixture manifest test also asserts that every file in `fixtures/youfundceo/` except `manifest.tsv` is listed, so no fixture can go unlisted. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Docs:** `docs/features/price-index.md` · `docs/prerequisites/p9-source-capture.md` · `AGENTS.md#stop-and-ask`

### E11.6-02 — Markets, the catalogue and their schemas
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend

**Build:**
- Create `packages/price-index/` (the layout in `docs/features/price-index.md#repository-layout`), with `src/schema/` holding Zod schemas for `config/markets.json`, `config/catalogue.json` and `config/valstara-prices.json` only.
- Seed `config/markets.json` with the 20 markets, all enabled (founder, 2026-11-17).
- Seed `config/catalogue.json` with exactly the products and plans of `docs/features/price-index.md#catalogue-configcataloguejson`. Its `source_aliases` come from the founder-confirmed mappings in E11.6-01's findings. A mapping still unconfirmed blocks only the plan it concerns, which is left without aliases and therefore `missing`.
- Seed `config/valstara-prices.json` empty.
- Add `price-index validate` for these three files and the `price-index` npm script (`tsx packages/price-index/src/cli/main.ts`), and add `validate` to `npm run check`.
- Add `zod` as a direct dependency at the version already installed through Astro (4.6.7), so no new code is added to the tree and none reaches the browser.
- Write ADR-033, "The price index is a separate offline tool with JSON data in the repository", recording rule 1 of this epic, the one-way import boundary and the storage and source interfaces as the extension points.
- Create `docs/modules/price-index.md`.

**Acceptance criteria:**
- `validate` rejects, each with a planted fixture:
  - a duplicate `service_id`, `plan_id` within a service, market code or slug;
  - an unknown category, status or billing period;
  - a currency not in the ISO 4217 table;
  - a slug that is not lower-case kebab-case;
  - **an alias that maps to two different plans**;
  - a Valstara price for an unknown service, plan or market, or in a currency other than the market's
- **`npm run check` fails on an invalid config file**, proven by a planted fixture
- **Adding or removing a service, a plan or a market in the config files passes `validate` with no code change**, proven by fixtures
- **The isolation scan:**
  - no file under `src/` imports anything in `packages/price-index` except `src/publish` and `src/schema`;
  - nothing in the package imports from `src/`;
  - the Dockerfile, both Compose files, every CI workflow, and the `dev`, `start`, `build` and `preview` scripts neither reference nor copy the tool
- The scan's red path is a planted fixture

**Tests:** Schema accept and reject cases for every field rule · the alias-collision case · add and remove fixtures · the isolation scan and its red path · `npm run check` failing on a planted invalid file.
**Founder decisions (2026-11-17):**
1. **The founder confirms four of the five uncertain name mappings in E11.6-01's findings, and Adobe stays unmapped (D-019 Q4, option B).** `source_aliases` are seeded from these, and from the five mappings the findings already mark confirmed, and from nothing else (`docs/features/price-index-source-findings.md#name-mappings-between-the-source-and-the-catalogue`):
   - **Netflix — Basic** maps to the source's Netflix plan "Basic" (`basic`) only. "Standard with ads" (`standard-ads`) is never an alias for Basic. Where the source lists no Basic, as in the United States, the plan stays `missing` until the founder records a `not_offered` entry.
   - **Netflix — Premium (4K)** maps to the source's Netflix plan "Premium" (`premium`).
   - **Apple TV — Individual** maps to the source's Apple TV (`apple-tv-plus`) plan "Apple TV".
   - **Amazon Prime / Prime Video — Prime** maps to the source's Amazon Prime (`amazon-prime`) plan "Prime" only. Prime Video (`prime-video`) is not an alias.
   - **Adobe Creative Cloud — the individual plan** gets no alias and stays `missing` until the founder decides, because the source's "Creative Cloud Pro" carries Adobe's annual-commitment price.
   *(Founder decision.)*

**Founder decisions (2026-11-18):**
1. **The derived catalogue values stand as seeded, and Lovable's tracked plan is the one the founder names (D-021 Q1, option B).** `config/catalogue.json` keeps, unchanged, the categories (`ai`: ChatGPT, Perplexity, Bolt.new, Lovable, n8n; `streaming`: Netflix, Amazon Prime, Apple TV, YouTube Premium, Crunchyroll; `music`: Spotify, Apple Music; `productivity`: Adobe, Canva, Figma, Notion, LinkedIn Premium; `learning`: Duolingo; `fitness`: MyFitnessPal), status `launch` for all 19 products, each provider's public home or product page as its official website URL, and the seeded `service_id`s. Lovable's seeded plan `paid` / "Paid plan" is a stand-in. It is replaced, as a config-only change on this branch, by the plan id and display name the founder supplies. No session invents them, and the ticket is not done until the founder supplies them. Lovable is not on the source, so its plan gets no `source_aliases` (`docs/features/price-index-source-findings.md`). *(Founder decision.)*
2. **The ≥80% changed-code coverage gate measures `packages/price-index/src/` from this ticket on (D-021 Q2, option A, accepted under the founder's standing rule for high-confidence recommendations).** Add `packages/price-index/src/` to `includedRoots` in `coverage.config.json` and `packages/price-index/src/**/*.ts` to the `include` list in `scripts/ci/c8.config.json`. Add one assertion to `test/ci-pipeline.test.mjs` showing that a changed, uncovered line under `packages/price-index/src/` fails the changed-coverage gate. Update `docs/engineering/ci-cd.md#coverage` to name both measured roots. Change no threshold, no critical-module list and no other gate.
3. **Lovable's tracked plan is Lovable Pro (completes D-021 Q1).** The founder names it: "The name for Lovables tracked plan is: Lovable Pro." In `config/catalogue.json`, Lovable's stand-in plan `paid` / "Paid plan" becomes `plan_id` `pro`, `name` "Pro". As with every other plan in the catalogue (Bolt.new "Pro", Perplexity "Pro"), the service name "Lovable" is carried by the service and is not repeated in the plan name. Its other fields are unchanged: monthly, not student, not family, no `source_aliases`. `test/price-index/config-seed.test.ts` expects `['Lovable', ['Pro']]`. This supplies the founder input that decision 1 waits on. *(Founder decision.)*

**Docs:** `docs/features/price-index.md` · `docs/features/price-index-source-findings.md` · `docs/architecture/modules.md` · `docs/architecture/adr/000-template.md`

### E11.6-03 — Exact money, the price record and JSON storage
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** every published number passes through this code. A rounding or locale-parsing slip here makes every page quietly wrong.

**Build:**
- **`src/money/`** parses local formats into exact decimals and formats them back. It covers every format E11.6-01 recorded across the 38 captured countries, e.g. `149 kr`, `kr 149`, `11,99 €`, `€11.99`, `CHF 14.39`, `£10.99`, `23,99 zł`, `25,99 lei`, `C$12.99`, `A$16.99`, `$11.99`, and thousands separators written as `.`, `,`, space, no-break space, narrow no-break space or apostrophe. It does arithmetic in integer minor units.
- **`src/schema/`** gains:
  - the price record (`docs/features/price-index.md#the-price-record`), with `price_source_text`, the `not_offered` status and `missing_reason`. **There is no `fx` field**;
  - the `latest.json` schema;
  - the snapshot schema.
- **`src/storage/`** defines the `PriceStore` interface and a JSON-file implementation:
  - `readLatest`, `writeLatest`, `writeSnapshot` and `listSnapshots`;
  - writes are atomic (a temporary file in the same directory, flush, rename);
  - output is deterministic (rule 8);
  - snapshots are immutable, so a same-date second build gets a numeric suffix and an existing file is never replaced.

**Acceptance criteria:**
- **Every currency in `config/markets.json`, and every currency with a captured fixture, has parse tests** covering its own formats and every thousands separator it can carry, and an ambiguous string (`1.299` with no currency context) is rejected rather than guessed
- `price_source_text` round-trips the source's text unchanged
- **No float holds a price.** The money module rejects a `number` input, and a scan of `packages/price-index/src` finds no `parseFloat` and no `Number(` applied to a price
- **The record schema rejects an `fx` field or any converted-price field**
- A failure injected between the temporary write and the rename leaves the previous `latest.json` byte-identical
- An attempt to overwrite an existing snapshot fails
- Serialising the same data twice yields byte-identical files that pass `npm run format`

**Tests:** Per-currency parse tables · ambiguity rejection · round-trip formatting and source text · the float scan · the no-conversion schema case · the injected-crash write · snapshot immutability · byte-stable serialisation.
**Docs:** `docs/features/price-index.md#the-price-record` · `docs/modules/price-index.md`

### E11.6-04 — The browser fetcher: one page at a time, backoff and checkpoints
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** the source sits behind a bot checkpoint, and a fetcher that misbehaves once can lose the source for good.

**Build:** `src/http/`, with an injected browser driver, clock and seeded randomness:
- **A headless browser.** Pages load through headless Chromium driven by Playwright, already a dev dependency, presenting itself as an ordinary browser, with the fingerprint evasion the source's checkpoint needs (founder decision below). Any extra dependency is recorded with its name, licence and why. It is a dev dependency only, because the tool never ships in the image. The runbook covers the one-time Chromium install.
- **Robots.** Fetch and parse `robots.txt` and apply its `*` group.
- **Crawl delay.** Honour `Crawl-delay` when it is longer than the jitter.
- **One page at a time, by construction**, in one browser context per run.
- **Jitter.** A randomised delay of 8–20 s by default, set in `config/price-index.json` (created here with only the fetcher's keys).
- **Backoff.** Exponential backoff when a page answers 429, 403 or 5xx, or **still shows the checkpoint after it has had time to complete**, honouring `Retry-After`. **After three consecutive failures (configurable), stop the run cleanly** with a non-zero exit and a report.
- **Timeouts** on every page.
- **Host allowlist.** `www.youfundceo.com` only. Anything else, and any path `robots.txt` disallows, is refused before a page is opened.
- **Raw store.** `data/raw/<run_id>/` holds each page's rendered HTML. It is gitignored and rotated to the last six runs (configurable).
- **Checkpoints.** A checkpoint after each market lets an interrupted run resume where it stopped.

**Acceptance criteria:**
- **At most one page is ever loading**, asserted against the fake server under a queue of 50
- A path disallowed for the `*` group is never opened, and nothing under `/api/` or `/go/` is ever opened
- The delay between pages is always at least the larger of the jitter floor and `Crawl-delay`, asserted with the injected clock
- The backoff sequence and the `Retry-After` handling match the configuration. **A page that still shows the checkpoint counts as a failure.** The run stops after the configured number of consecutive failures, **leaving the checkpoint for a resume**
- A resumed run fetches only what is not yet checkpointed
- Rotation keeps exactly the configured number of runs
- **A scan finds no CAPTCHA-solving code or service, and no proxy or IP rotation**, in the package
- **The tool passes every security gate unchanged** (epic rule 9). If an evasion measure needs code a gate rejects, the ticket reports `BLOCKED:` instead of weakening the gate

**Tests:** All of the above against a local fake server, which also serves a fake checkpoint page that clears and one that never clears, with an injected clock and a seeded source · the no-CAPTCHA and no-proxy scan and its red path. No test reaches the real source.
**Founder decisions (2026-11-17):**
1. **D6: the tool uses a neutral bot name, `PriceIndexBot/1.0`, with no URL.** *(Superseded for the fetcher by decision 2.)* "Neutral bot name." The `User-Agent` is exactly `PriceIndexBot/1.0`, set in `config/price-index.json`. It is truthful about being a bot without naming the operator. It never names Valstara or SubSlush, never imitates a browser or another known crawler, and the tool obeys the `robots.txt` group for `PriceIndexBot`, otherwise `*`. *(Founder decision.)*

2. **The fetcher is a headless browser with fingerprint evasion, and no CAPTCHA solving.** In the founder's words: "You're saying that the crawler would need like a disguised headless browser, but that my brief forbids both. I'm giving a founder decision here that it shouldn't forbid either of them. However, I don't think that CAPTCHA solving is required. Only, you know, running a sort of fingerprint evasion or headless browser is enough. So this is the most simple way to get this done, and that's what we will do." The founder's scripted capture of 2026-11-17 met a Vercel bot checkpoint (`x-vercel-mitigated: challenge`, HTTP 429) on every page, while `robots.txt` and `sitemap.xml` loaded. The fetcher therefore loads pages in headless Chromium presenting as an ordinary browser, with the fingerprint evasion the checkpoint needs. Everything else in the politeness rules stands: one page at a time, the 8–20 s jitter, `Crawl-delay`, backoff, a clean stop after three failures, the `*` group of `robots.txt`, the source host only. **No CAPTCHA is solved and no proxy or IP rotation is used.** If the checkpoint ever demands either, the run stops for the founder. The founder runs the tool; no AI agent session runs it (epic rule 2). *(Founder decision.)*

3. **The founder has read the source's terms on automated access and accepts their risk; decision 2 stands unchanged (D-019 Q3, option A).** The terms captured on 2026-11-17 ban collection by "headless browsers" and getting "around rate limits, blocks or other measures that protect the site", and say "We may block anyone who breaks these rules, without notice." (quoted in `docs/features/price-index-source-findings.md#terms-of-use`). D3's acceptance of the legal risk covers these clauses too. The fetcher is built as decision 2 says, and a block stops the run for the founder like any other refusal. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-18):**
1. **The fetcher blocks the browser's own extra requests, so one page at a time holds for every request the browser makes, not only for the pages the tool opens (D-025 Q1, option A; E11.6-01 findings, proposed change 1).** One captured page load makes 35 requests, 13 of them Next.js link prefetches of other source pages (`?_rsc=…` with `rsc: 1` and `next-router-prefetch: 1`), in parallel (`docs/features/price-index-source-findings.md#the-minimum-request-set-for-a-monthly-run`). The browser context therefore routes every request through one rule, which refuses by default before the request leaves the browser:
   - **Allowed:** the main-frame navigation to the URL the tool asked for, and its reload or same-host redirect while the checkpoint completes; same-host `script` and `stylesheet` requests; same-host `fetch` and `xhr` requests that carry no `_rsc` query parameter and no `rsc` or `next-router-prefetch` header.
   - **Refused:** any request carrying `_rsc`, `rsc` or `next-router-prefetch`; every `image`, `font` and `media` request and every resource type not allowed above; every request to a host other than `www.youfundceo.com`; and every request of any type to a path the `robots.txt` `*` group disallows (`/api/`, `/go/`).
   Acceptance criterion 1 becomes: **at most one page-level request is ever in flight, counted by the fake server over every request the browser makes, under a queue of 50.** A page-level request is a document request or any request carrying `_rsc`, `rsc` or `next-router-prefetch`. The fake server's pages set off prefetches, images, fonts, a request under `/api/` and a request to a second local host, and the tests assert that none of them reaches either server. The fake checkpoint that clears does so through a same-host script and fetch, so the tests also prove the rule lets a checkpoint complete. The Tests line gains the refused-request cases. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The fetcher makes no conditional requests (D-025 Q2; E11.6-01 findings, proposed change 2).** It sends no `If-None-Match` or `If-Modified-Since` and keeps no `ETag` or `Last-Modified` state: the source's pages change at least weekly and a fresh browser context per run has nothing to revalidate. E11.6-07's run log carries no "not modified" count (its founder decision of 2026-11-18). *(Founder decision.)*
3. **A `Retry-After` longer than `backoff.retry_after_max_seconds` (default 3600 s, in `config/price-index.json`) stops the run instead of waiting (D-026 Q1, option A).** The Build honours `Retry-After` but set no ceiling. A wait up to the ceiling is honoured: the retry waits the longer of the configured backoff and `Retry-After` (seconds or an HTTP date). A longer one stops the run at once, before the consecutive-failure limit, as `stopped_by_source` with reason `retry_after_too_long` and exit code 2, leaving the checkpoint for a resume. Stopping never requests the page early, so it honours the source's wait; the report records the wait asked for, and the founder resumes no sooner. The key is a whole number of seconds in the strict settings schema, and `test/price-index/fetcher.test.ts` asserts the stop. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Docs:** `docs/features/price-index.md#the-source-youfundceocom` · `docs/features/price-index-source-findings.md`

### E11.6-05 — The source-adapter interface and the youfundceo adapter
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** the parser decides what counts as a price. A structural change on the source must fail loudly, never parse to a plausible wrong number.

**Build:**
- **`src/sources/`** defines the `SourceAdapter` interface:
  - an `id`;
  - which requests a run needs for the enabled markets and the catalogue;
  - `parse(raw)`, returning observations, source-declared gaps and untracked entries;
  - designed so a later `direct:<provider>` adapter plugs in with no pipeline change.
- **The youfundceo adapter** uses the minimum request set and the extraction sources E11.6-01 chose. With the founder's known structure, that means:
  - resolve slugs from `/countries` and `/services`;
  - read each enabled market's country page for its service list and its "No price shown for <country>" section, ignoring "What you get in <country>";
  - **request a country × service page only for a tracked service the source lists in that country**;
  - read the "Price moves" page once per run.
- From those pages it records:
  - the local price;
  - the currency;
  - the source text;
  - `price_usd_source`;
  - **the "last checked" date as `source_verified_at`**.
- A tracked service the source does not list, globally or in that country, yields `missing` with `not_on_source`. A service in "No price shown" yields `source_no_price` for each of its tracked plans. Both are expected, never errors.
- Names are matched through `source_aliases` after normalising case, whitespace, punctuation and diacritics. Unmatched entries are listed as "untracked on source", each with a fuzzy alias *suggestion* that is never applied.
- The "Price moves" entries are kept as a separate list for E11.6-09's cross-check, and never merged into prices.

**Acceptance criteria:**
- Every fixture parses to the exact expected observations, written by hand in the test, not generated from the parser's own output
- **No country × service page is requested for a service the source does not list in that country**, and no disabled market is requested
- **A tracked product absent from the source appears as `missing` with `not_on_source` in every enabled market**, and a "No price shown" service yields `source_no_price`
- **A planted fixture with the price section missing or restructured fails that page as `parse_failed`, never zero records**, and other pages still parse
- **A new alias added to the catalogue matches with no code change**, and a removed service's entries become untracked
- No suggestion is ever written to the catalogue
- Price-moves entries never alter an observation

**Tests:** The per-fixture expectation tables · the request plan over a fixture catalogue · `not_on_source` and `source_no_price` · the restructured-page fixture · alias add and remove · the suggestion-never-applied assertion · price moves kept separate.
**Founder decisions (2026-11-17):**
1. **D3: the founder accepts the legal risk of republishing the source's data.** In the founder's words: "that site republishes the same data from the services own site data (e.g. from Spotify, netflix etc.), so they're already republishing someone elses data. Us doing it doesn't matter. It's publicly available data from the original brand themselve. I accept any risk that comes with it." The adapter is built without a further legal gate. The politeness rules and `robots.txt` still apply in full. Pages republish prices as facts in Valstara's own templates and never copy the source's prose. *(Founder decision.)*

**Founder decisions (2026-11-18):**
1. **A USD figure that is not an exact two-decimal number fails its page as `parse_failed`; nothing is rounded and no field is dropped (D-027).** The adapter reads `usd` as the number's text and accepts it only in `price_usd_source`'s two-decimal form. A float artefact such as `107.39999999999999` (seen in the captured home page's catalogue data, on no plan row) fails the country × service page, or the price-moves page, like any other structural surprise. The run report names it, and E11.6-06 keeps that market's previous values. A record never silently loses its `price_usd_source`. If the source starts sending such figures on plan rows, the founder decides their handling then. `test/price-index/source-youfundceo-pages.test.ts` ("the USD figure is a float artefact") is the red path. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Docs:** `docs/features/price-index-source-findings.md` · `docs/modules/price-index.md`

### E11.6-06 — Merge, validation and the publish gate
**Model:** Opus 5.5 — Extra High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** this is the trust boundary. A subtle error here publishes a wrong price across hundreds of pages, which is exactly the failure the brand cannot afford.

**Build:** `src/pipeline/` as a pure function of:
- the previous `latest.json`;
- the run's observations and source gaps;
- `manual-overrides.json`;
- `approvals.json`;
- the catalogue, the markets, the settings;
- an injected clock.

It returns the new `latest.json`. The status rules are those of `docs/features/price-index.md#validation-merge-and-the-publish-gate`:
- override precedence and retirable-override detection;
- **`not_offered` only from a founder-confirmed manual entry, and a scraped price against a `not_offered` entry → `conflict`**;
- `conflict` showing both values;
- the market-currency, price > 0 and billing-period checks;
- the ±40% threshold, configurable;
- **staleness at 45 days for scraped records and 90 days for manual entries, including `not_offered`** (founder, 2026-11-17; configurable);
- **disappearance → `needs_review`, never deletion**;
- a failed market keeping its previous values.

Also in this ticket:
- **`src/publish/` exports `isPublishable()`, `publishedView(latest)` and `rankMarkets()`.** `rankMarkets()` ranks by `price_usd_source`, among publishable records that have one. **They are the only gate (rule 4).**
- Create `data/price-index/manual-overrides.json` and `data/price-index/approvals.json` with their schemas. An override needs a local price and currency, while `price_usd_source` is optional; a `not_offered` entry needs the official URL that shows it.
- **The approvals append-only CI check.**
- `price-index review approve|reject --market --service --plan --actor`. An approval binds to the exact value and source it approves.

**Acceptance criteria:**
- Every row of the status rules in the feature spec is a named test case with explicit inputs
- **A seeded property test over generated merges asserts that no record whose status is not `ok` or approved `manual_override` ever passes `isPublishable()`, appears in `publishedView()` or is ranked by `rankMarkets()`**
- A record without `price_usd_source` is publishable but never ranked, and M counts only ranked markets
- A `not_offered` entry is never published as a price, and a scraped price against it yields `conflict`
- An approval of one value does not approve a later, different value
- An approval or rejection without `--actor` is refused before anything is written
- **Disagreement between an override and the scraper never resolves without an approval**, and both values remain visible in `latest.json`
- **Removing a service from the catalogue removes its records from `latest.json` and from `publishedView()` without touching any snapshot**. Adding one yields `missing` records
- **Editing or deleting an existing `approvals.json` entry fails CI**, proven by a planted fixture

**Tests:** The status-rule cases · the seeded property test over the publish gate and ranking · the unranked-without-USD case · the `not_offered` cases · approval binding · the actor requirement · catalogue add and remove · the append-only check and its red path.
**Founder decisions (2026-11-18):**
1. **`review approve` and `review reject` are a yes or no on the one value the record shows; the command keeps exactly the flags above (D-028 Q1).** Each decision binds to market, service, plan, billing period, `price_local`, currency and source. The last decision for that exact value counts, and any other value needs a new decision.
   - **Conflict:** the record shows the scraper's value, with the manual entry in `notes`. `approve` publishes the scraper's value as `ok`. `reject` refuses it, so the manual entry stands: an override publishes as `manual_override` (passing the ±40% check of item 2 like any override), and a `not_offered` entry stays `not_offered`.
   - **A ±40% `needs_review`:** the record shows the new value. `approve` publishes it. `reject` keeps it unpublished, and the old value is not put back.
   - **A disappearance:** the record shows no price, with the last value in `notes`. It is resolved by a manual entry or by the plan coming back, and `approve` turns it into `missing`.
   *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The ±40% rule compares only with a previously published value, and it covers the founder's overrides (D-028 Q2).** A new value is compared with the previous record's value only when that record was `ok`, `manual_override` or `stale`. After a `needs_review` or `conflict` record, every new scraped value stays `needs_review` until approved, so a flagged rise can never publish itself a month later. An override within 40% of the last published value, or with nothing to compare with, publishes as `manual_override` with no `approvals.json` entry: its `verified_by` is the founder's approval, and this is what "approved `manual_override`" means in rule 4 and in this ticket's acceptance criteria. An override more than 40% away is `needs_review` and needs `review approve`. The record keeps E11.6-03's 15 fields; no field is added. *(Founder decision.)*
3. **Four merge rules (D-028 Q3).**
   - (a) An observation that breaks the market-currency or price > 0 check becomes `needs_review`, with the broken rule in `notes`. No approval can publish it, and an override fills the gap as usual.
   - (b) Only `ok`, `manual_override` and `not_offered` go `stale`: scraped values 45 days after `observed_at`, manual entries 90 days after `verified_at`. A stale record keeps its value, which stays the ±40% baseline. `needs_review`, `conflict` and `missing` keep their status, so an open flag stays visible.
   - (c) A failed page keeps the previous scraped value with its old `observed_at`, and any open flag, so a conflict stays a conflict and an override never wins because a market failed. A retired override's value is not kept.
   - (d) `latest.json` holds exactly one record per enabled market × catalogue plan. A disabled market's records leave it, the same as a removed market's.
   *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
4. **In this ticket, `review` reads the flagged record from `latest.json`; E11.6-07 switches it to the preview merge of the latest run's observations (D-028 Q4).** The founder's monthly routine in `docs/features/price-index.md` stays as written: review before `build-data`. Decisions bind by value (item 1), so `approvals.json` and its schema do not change when E11.6-07 makes the switch, and E11.6-07 builds that switch as part of its preview merge. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
5. **After a `needs_review` or `conflict` record that shows a value, every new value waits for `review approve`, the founder's override included (D-029).** Item 2's "nothing to compare with" never covers such a record: the last published value is no longer in it, and no field is added to keep it. So a scraped value, an override, and a scraped value agreeing with an override are each `needs_review` until their exact value is approved, and a flagged override never publishes itself on a later build. A conflict already in `latest.json` and then rejected takes two decisions: `reject` of the scraped value, then `approve` of the override. A conflict whose scraped value disappears leaves the override `needs_review` until approved. After a disappearance, which shows no value, a manual entry still fills the gap as `manual_override` (item 1). The named cases are in `test/price-index/merge-status-rules.test.ts`. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Docs:** `docs/features/price-index.md#validation-merge-and-the-publish-gate` · `docs/architecture/adr/033-price-index-offline-tool.md`

### E11.6-07 — The scrape run: commands, run log, dry run and isolation from the site
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** this is where the founder's isolation requirement is proven, and where a partial run must leave everything already published untouched.

**Build:**
- **`price-index scrape [--market SE] [--dry-run] [--resume <run_id>]`:** fetch, store raw, parse, then write the run's normalised observations to `data/raw/<run_id>/observations.json`. It also writes a **preview** merge as a coverage report, so the founder can read it before building. **It never writes `latest.json`.**
- **`price-index build-data`:** merge the latest observations, overrides and approvals. On full validation, write `latest.json`, a snapshot and `reports/runs/<run_id>.json` (counts for fetched, not modified, matched, unmatched, flagged by status, failed markets, and changed). The changed count is zero until E11.6-09 adds detection.
- **`price-index validate`** extends to every data file.
- **`--dry-run`** makes no network request, replaying the latest raw run or `--from-fixtures`, writes nothing under `data/price-index/`, and prints what would change.
- Every command exits when its work is done.
- Exit codes are documented: 0 done, 2 stopped by the source, 3 validation failure, 4 interrupted.

**Acceptance criteria:**
- **A dry run with a transport that throws on any request, and a read-only `data/price-index/`, completes and changes nothing**
- **`scrape` never modifies `latest.json`.** A run stopped by the source, a run killed mid-market, and a build that fails validation each leave `latest.json` and every snapshot byte-identical
- A partial run builds with failed markets keeping their previous values, and the run log names them
- **The process exits after every command**: no open handle remains, asserted by running the CLI as a child process against the fake server and requiring a normal exit
- **The isolation proof:**
  - the site builds and serves with the tool absent;
  - the tool's failure modes alter no file the site reads;
  - the built site contains no code from `src/http`, `src/sources`, `src/cli` or `src/reports`, checked against the build output
- The console summary prints coverage %, the counts and the path of each report

**Tests:** The dry-run no-network and no-write test · `scrape` leaving `latest.json` untouched · the three byte-identical failure cases · the partial-run case · the child-process exit test · the isolation proof against the build output.
**Founder decisions (2026-11-18):**
1. **The run log carries no "not modified" count (D-025 Q2, option B).** E11.6-04 makes no conditional requests (its founder decision 2 of 2026-11-18), so no page can answer "not modified". `reports/runs/<run_id>.json` and the console summary count fetched, matched, unmatched, flagged by status, failed markets and changed, and the "not modified" count in the Build above is dropped. This ticket updates the run-log list in `docs/features/price-index.md#telemetry` to match. *(Founder decision.)*
2. **With no run in the raw store at all, `review` reads the flagged record from `latest.json`, as E11.6-06 built it (D-030).** This covers a fresh clone or an emptied raw store; `build-data` still refuses without a run, so nothing is built from it. A newest run without observations is refused until it is resumed, and with no `latest.json` either there is nothing to review. The command's output names which of the two it read. A decision binds by value (E11.6-06 item 1), so one recorded against `latest.json`'s value applies only where a later merge shows that exact value, and otherwise changes nothing. The flags and `approvals.json` do not change. `test/price-index/review-cli.test.ts` covers the fallback and `test/price-index/scrape-run.test.ts` covers the preview. *(Founder decision.)*

**Docs:** `docs/features/price-index.md#two-separate-things-a-tool-and-some-pages` · `docs/architecture/adr/033-price-index-offline-tool.md`

### E11.6-08 — The coverage report, spot checks and the override commands
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** backend

**Build:**
- **`price-index report`**, also run by `scrape` (preview) and `build-data` (final), writes `reports/coverage-YYYY-MM-DD.md` and `.json`:
  - the full matrix of enabled markets × catalogue plans, with each cell's status and, for `missing`, its reason;
  - coverage % overall, per market and per service;
  - **the missing combinations grouped by service**, with `not_on_source` grouped first, ready for manual entry;
  - every `needs_review`, `conflict` and `stale` record, with both values for conflicts;
  - retirable overrides;
  - publishable records without a USD figure, which are therefore unranked;
  - the "untracked on source" list with suggestions;
  - **a spot-check list of N `ok` records (default 5)**, sampled by a source seeded from the run id so the list is reproducible, each with the service's official URL.
- **`price-index override add`** prompts for market, service, plan, billing period, local price, currency, optional USD figure, `source_url`, `verified_at`, `verified_by` and note. It validates against the schemas and writes atomically.
- **`price-index override not-offered`** records a confirmed `not_offered` with its official URL and `verified_by`.
- **`price-index override retire`** removes an override.

**Acceptance criteria:**
- The matrix has exactly one cell for every enabled market × plan, and none for disabled markets or removed plans
- The JSON and the Markdown report the same figures, asserted
- The same run id always yields the same spot-check sample
- **`override add` and `override not-offered` refuse:**
  - a currency other than the market's;
  - a `source_url` whose host is not the service's official host from the catalogue;
  - a price that does not parse exactly;
  - an empty `verified_by`
- A catalogue addition appears as missing cells, and a removal leaves no cells

**Tests:** Matrix completeness over a fixture catalogue · JSON–Markdown parity · sample reproducibility · each refusal · scripted `override add`, `not-offered` and `retire` · catalogue add and remove.
**Founder decisions (2026-11-18):**
1. **A service may list further official hosts, and an override's `source_url` must be on its `website_url` host or one of them, compared exactly (D-031 Q1, option B, accepted under the founder's standing rule for high-confidence recommendations).** `config/catalogue.json` gains an optional per-service `official_hosts`: an array of bare lower-case hostnames (no scheme, path or port), with no duplicates and none equal to the `website_url` host; `price-index validate` enforces these with accept and reject cases. `override add` and `override not-offered` accept a `source_url` whose host equals the `website_url` host or a listed host, exactly; every other host, a look-alike or another subdomain is still refused. The reports' official URL stays `website_url`. Seed: `amazon-prime`: `www.amazon.co.uk`, `www.amazon.de`, `www.amazon.es`, `www.amazon.fr`, `www.amazon.it`, `www.amazon.pl`, `www.amazon.se`, `www.amazon.nl`, `www.amazon.ca`, `www.amazon.com.au`; `apple-tv`: `www.apple.com`; `chatgpt`: `openai.com`; `netflix`: `help.netflix.com`; `linkedin-premium`: `www.linkedin.com`. Adding a host later is a config-only change. Built on this branch. *(Founder decision.)*
2. **`override add` refuses a price whose only separator is a `.` or `,` followed by exactly three digits (D-031 Q2, option B, accepted under the founder's standing rule for high-confidence recommendations).** The refusal asks for the price without a thousands separator (`1299` or `1 299`). Space, no-break space, apostrophe and two-separator forms (`1.299,00`) still parse under E11.6-03's rules, and `src/money/` is unchanged: the check is in the override command. A hand-entered price with nothing to compare with publishes without approval (D-028 Q2), so a typo must not parse. *(Founder decision.)*

**Docs:** `docs/features/price-index.md` · `docs/modules/price-index.md`

### E11.6-09 — The change log and the monthly report
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** backend

**Build:**
- `build-data` compares published values with the previous `latest.json` and appends **real changes** (`docs/features/price-index.md#change-log-and-monthly-report`) to `data/price-index/changes.json`. Each entry has market, service, plan, old and new local price, currency, % change, detected date and source. Add **the append-only CI check**.
- **`price-index monthly-report --month YYYY-MM`** writes `reports/monthly/YYYY-MM.md` and `data/price-index/monthly/YYYY-MM.json`:
  - every change that month, largest % first, in local currency;
  - the most and least expensive market for each plan, ranked with `rankMarkets()` and shown in local prices;
  - each plan's spread across markets, as a ratio;
  - counts such as "Spotify Premium — Individual rose in 4 of 20 markets";
  - **a founder-only cross-check against the source's "Price moves"** (moves we did not detect, and changes the source does not list). It is written to the Markdown report only, never to the page feed, and it never changes a value.
- The sentences are templates in `packages/price-index/copy/`, and this ticket adds that directory to the forbidden-copy scan.
- **Only published values are counted.**

**Acceptance criteria:**
- A first observation, a status change and a formatting-only difference produce no entry
- An approved `needs_review` change is logged once, dated by its observation
- **Editing or removing an existing entry fails CI**, proven by a planted fixture
- The report's counts, extremes and ratios match hand-computed expectations over a fixture month
- **No USD figure and no converted price appears in the report or the feed**
- **A record excluded by the publish gate contributes to no figure**
- The cross-check lists both kinds of disagreement over a fixture month, and is absent from `monthly/YYYY-MM.json`
- A planted forbidden string in a report template fails the scan
- A month with no changes produces an honest "no changes" report

**Tests:** The change-detection cases · the append-only check and its red path · the fixture-month expectations · the no-USD assertion · publish-gate exclusion · the cross-check cases · the forbidden-copy red path · the empty month.
**Docs:** `docs/features/price-index.md#change-log-and-monthly-report` · `docs/brand/copy-rules.md`

### E11.6-10 — The service × market page: route, flag, published-URL ledger and sitemap index
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `prices.pages` · **Area:** frontend
**Why this model:** the first public surface built from the index. It carries the signup island and the signed `?ref=` capture, and it sets the cache contract and URL permanence every later price page inherits.

**Build:**
- **The route.** `/prices/[service]/[country]`, server-rendered on request from `publishedView()` of the `latest.json` bundled at build (D1). The view model lives in `src/server/prices/`, so the page only renders.
- **The page:**
  - H1 and title with the month and year of the last verification;
  - **the plan table in local currency only**, set in the monospace token, with "last verified";
  - the "Prices verified on …" line;
  - the not-affiliated statement;
  - the waitlist call to action through the existing `SignupForm` island, with the server-rendered signed referral field exactly as on `/` (E4-02);
  - **no source credit, and no USD or converted figure.**
- **The flag.** Register `prices.pages` (default on). Off returns 503 with `Retry-After` and `noindex` from every price route.
- **The ledger.** Create the append-only `data/price-index/published-urls.json` ledger, written by `build-data` for every page that passes the generation rule, with its CI check:
  - a ledger URL with no publishable data renders "temporarily unavailable" with no price and `noindex`;
  - **a ledger URL never returns 404**;
  - any other unknown pair returns 404.
- **Caching.** The ref-less, default-flag render is cacheable through the origin render cache, keyed by flag generation. `?ref=` and non-default flag states are `private, no-store`, as for `/`.
- **The sitemap.** Turn `/sitemap.xml` into a sitemap index over `/sitemaps/pages.xml` (the existing routes, unchanged) and `/sitemaps/prices-service-market.xml`, whose `lastmod` is each page's verification date, not the build date. It lists indexable pages only.
- **Metadata.** Unique title, description and self-canonical, BreadcrumbList JSON-LD, and the typed `prices` OG fallback, all through the existing E9-06 and E9-07 checks.

**Acceptance criteria:**
- **A page is generated only when at least one of its plans passes the publish gate**. A pair with none is absent from the sitemap and returns 404 unless it is in the ledger
- **A ledger URL whose data is lost renders the unavailable state, `noindex`, with no price**, and leaves the sitemap
- **Every number on the page equals the published record it came from, and no USD figure appears**, asserted by a render test over a fixture dataset
- `prices.pages` off returns 503 with `Retry-After` and `noindex` on every price route, and on is the code default
- **A `?ref=` visit renders the signed field, is `private, no-store`, and attributes a signup exactly as on `/`**
- The route loads no JavaScript beyond `SignupForm` and `ThemeToggle`, and makes no third-party request beyond the sanctioned Turnstile widget, under the existing gates
- The sitemap index lists both child sitemaps, and `/sitemaps/pages.xml` holds exactly the previous `/sitemap.xml` entries
- The copy is from `src/copy/prices.ts` only. The inline-prose and forbidden-copy scans pass, and no copy names the data source

**Tests:** Generation rule over a fixture dataset (generated, skipped and ledger-unavailable cases) · the number-trace and no-USD render test · flag-off on every route · the `?ref=` attribution path · zero extra JS · the third-party gate crawl · sitemap index and `lastmod` from data · the ledger append-only check and its red path · catalogue add and remove at the page layer.
**Founder decisions (2026-11-17):**
1. **D1: price pages are server-rendered on request from build-bundled data.** "This is ok." The route renders from the `latest.json` bundled at build, through the existing origin render cache, with the landing page's cache contract: a ref-less, default-flag render is cacheable, and `?ref=` and non-default flag states are `private, no-store`. This keeps the server-side signed referral capture of E4-02 on every price page. *(Founder decision.)*

**Founder decisions (2026-11-19):**
1. **A market whose name takes an article in a sentence carries an optional `name_in_sentence` in `config/markets.json` (D-032 Q1, option A).** It is the name as it reads inside a sentence ("the United States"), it must contain the market's `name`, and it is set for the United Kingdom, the Netherlands and the United States only. Every price-page template that places a market name in a sentence uses `name_in_sentence` where present, else `name`, so a market that needs an article is a config change, not a code change (epic rule 5). A template that begins a sentence with it capitalises its first letter ("The United States is…", E11.6-11); no further field is added. The ledger's `market_name` keeps the in-sentence form. `docs/features/price-index.md#markets-configmarketsjson` records the field. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-29):**
1. **A flag lookup failure pauses the price pages, and the landing keeps its documented cache contract for that state (D-092 Q1, option B, G8-1-I3).** When the campaign flag store cannot be read, every flag takes its code default except `prices.pages`, which reads as off, so a price pause set during an incident survives a database outage (`src/server/flags/service.ts`, `readValues`). This is the one named exception to ADR-023's "a lookup failure returns the code default". Every price route then answers the documented paused response: 503, `Retry-After: 3600`, `noindex` and `private, no-store` (`docs/features/price-index.md#pages`). The landing's contract is unchanged: any non-default flag state is `private, no-store`, so during a flag-lookup outage the ref-less landing is not edge-cacheable. No fallback marker is added, and `hasNonDefaultFlagState` and the flag generation are unchanged. The header and footer keep their `/prices` link. Record the exception in `docs/architecture/adr/023-campaign-flags.md`, `docs/modules/flags.md` and the `prices.pages` row of `docs/features/README.md#flag-registry`. *(Accepted under the founder's standing rule of 2026-11-11.)*

**Named test rewrite (founder-authorised 2026-11-29):** `test/flags.test.ts`, "a database lookup failure returns every code-declared default": assert the registry defaults with `prices.pages` false and every other flag at its code default, and rename the test to state the price-pause exception. Keep the failing repository and the assertion that the lookup failure does not throw.
**Named test rewrite (founder-authorised 2026-11-29):** `test/landing-themes.test.mjs`, "the ref-less landing response varies only by flag generation while ref bypasses": in this suite's flag-lookup outage, expect the ref-less response to be `private, no-store`. Keep the `Vary: X-Valstara-Flag-Generation` and 16-hex generation assertions and the `?ref=` bypass. The default-state `public, max-age=0, s-maxage=300` contract stays asserted where flags read from a database, in `test/landing-rendered-page.test.mjs`.
**Named test rewrite (founder-authorised 2026-11-29):** `test/layout-rendered-page.test.mjs`, "every header and footer link reaches a real route, and footer targets are 44px at small widths": under the flag-lookup fallback, expect `/prices` to answer the documented paused response (503 with `Retry-After` and `noindex`). Keep 200 for every other shell link, the section-anchor, mailto, skip-link and 44px target assertions.

**Docs:** `docs/features/price-index.md#pages` · `docs/features/seo.md` · `docs/architecture/adr/008-server-side-referral-attribution.md` · `docs/architecture/adr/001-astro-node-adapter.md`

### E11.6-11 — Service × market page content: history, comparison, related services, FAQ and the Valstara price
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `prices.valstara_comparison` · **Area:** frontend
**Why this model:** each block is a published factual claim (a rank, a history, a percentage below list), and each must be derivable from the data alone.

**Build:**
- **Price history** from `changes.json` ("Raised from 129 SEK to 149 SEK in October 2026"), hidden when there is none.
- **The cross-market comparison:**
  - "Sweden is the Nth most expensive of our M markets for <plan>", from `rankMarkets()`, where M is the number of ranked markets;
  - a mini-table of the cheapest and most expensive markets, **each in its own local currency**;
  - hidden when this market is unranked.
- **Related services**: same category, same market, published pages only.
- **An FAQ generated only from data**, with FAQPage JSON-LD only when it renders.
- **The Valstara comparison block.** Register `prices.valstara_comparison`, default off. With it on and an entry in `config/valstara-prices.json`, the block shows the official price, the Valstara price and the % below list, in local currency, compared like for like (`docs/features/price-index.md#valstara-prices-configvalstara-pricesjson`). Otherwise the waitlist call to action stays.

**Acceptance criteria:**
- Every sentence is a filled template, and **every number in it traces to a published record or a `changes.json` entry**, asserted by the render test
- The rank and M count only markets `rankMarkets()` ranks. **No USD figure is displayed** anywhere on the page
- History lists only real changes and never a pre-gate value
- **No Valstara price renders with the flag off, or with no entry, or with an entry for another term without the stated basis**
- The FAQ answers only questions whose answer is in the data, and FAQPage JSON-LD validates and appears only with a visible FAQ
- Related links point only at generated pages
- The copy rules hold: "below list price", provider names unaltered, no converted price

**Tests:** The number-trace render test extended to every block · the rank with excluded and unranked markets · the no-USD assertion · history absent and present · the flag-off, no-entry and term-basis cases · FAQ and JSON-LD presence and validation · related links resolving to generated pages only.
**Founder decisions (2026-11-19):**
1. **The Valstara comparison sits beside the waitlist call to action and never replaces it (D-033 Q1, option A).** With `prices.valstara_comparison` on and an entry in `config/valstara-prices.json`, the comparison block renders as its own section, and the `SignupForm` call to action with the server-signed referral field (E4-02) still renders on the same page. "Otherwise the waitlist call to action stays" means the call to action is on every price page whether or not the comparison shows, as D1 on E11.6-10 requires ("keeps the server-side signed referral capture of E4-02 on every price page"). `docs/features/price-index.md#pages` says so. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **A Valstara price that is not below the list price it is compared with is not shown (D-033 Q2, option A).** Such an entry renders no row, and with no row left the comparison block does not render; the page never shows a zero or negative "below list price" figure and never shows a Valstara price without one. It is not a validation or build error, because a provider's price cut can cause it. `docs/brand/copy-rules.md#claims-that-must-stay-true` records the rule. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
3. **Every `config/valstara-prices.json` entry's `price_local` must be at its currency's minor-unit exponent, checked by the cross-file config rules (D-034 Q2, option C).** `configIssues` in `packages/price-index/src/schema/config.ts` adds the rule with `isDecimalAtExponent`, beside the market-currency check, so `price-index validate`, CI and `createPriceSite` (which already runs those rules) all reject such an entry whether or not its plan publishes today. `docs/features/price-index.md#pages` and `docs/modules/price-index.md` say so. *(Founder decision.)*

**Docs:** `docs/features/price-index.md#pages` · `docs/brand/copy-rules.md#claims-that-must-stay-true`

### E11.6-11a — Faster local checks, eight CI shards and the known test flakes
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** ci
**Why this model:** it changes the gate every later ticket passes through. A selection rule that drops a test silently, or a flake "fixed" by hiding it, would cost every ticket after it.
**Founder-authorised 2026-11-19.** This ticket is test and CI tooling, not price-index work. It sits in Epic E11.6 only so that it runs straight after E11.6-11, and the epic's rules for the tool and the pages do not apply to it. AGENTS.md's rules all still apply, including: never skip, delete or weaken a test or gate to get green; inject the clock; seed anything generated.

**Why this ticket exists.** E11.6-10 took about 5.6 hours from start to merge, with little agent work in it. Most of that time was spent waiting on local test runs. `npm run test:changed` selected **135 of 237 test files (1,262 tests)**, because the ticket touched `src/server/flags/registry.ts` and `src/server/cache/render.ts`, which almost every test imports. `npm test` runs one file at a time (`--test-concurrency=1`), so each local check took 35–45 minutes. The implement, review, fix and pre-push stages each ran one. Separately, CI's `test (3/4)` shard took 19.9 minutes against 8.9 for `test (1/4)`. The reason is that `scripts/ci/shard-timings.json` was last refreshed on 2026-10-23 with 138 files, and the suite now has 237. The measured times are in the `shard-timings` artifact of PR-checks run 44521703536. The serial total is 3,094s, and the 18 files over 60s account for 71% of it.

**Founder authorisation for documents.** This ticket updates `AGENTS.md`, `docs/engineering/ci-cd.md`, `README.md`, `docs/engineering/git-workflow.md`, `docs/testing/strategy.md` and the prompts `docs/engineering/prompts/01-implement-ticket.md`, `02-pre-pr-review.md`, `04-fix-and-verify.md`, `05-ci-triage.md` and `07-pre-push-checks.md`, so that each says exactly what the new local gate and the eight shards do. The founder authorised these edits on 2026-11-19. Plan §1 already states the new rule. The ticket does not edit the plan.

**Build:**

1. **The local gate runs the ticket's own tests (change 1).**
   - `npm run test:changed` runs, by default, exactly:
     - the files named on its command line, which are the ticket's Tests-line files plus any test a finding names;
     - the test files the branch adds or changes since the merge base with `origin/main` (committed, uncommitted or untracked).
   - Nothing else runs by default:
     - no import-graph reach;
     - no `new URL(…, import.meta.url)` or string-literal file reads;
     - no lockfile-dependency reach;
     - no automatic `test:privacy` or `test:a11y`.
   - Those wider rules move behind an explicit opt-in flag (`--wide`). It keeps today's selection, with each file's reason, and every existing selection test, for a session that wants to see what CI will cover. It is not part of any gate.
   - `--dry-run` keeps printing the selection and the reason for each file, and works with or without `--wide`.
   - The full suite in CI is the safety net for everything the narrower gate no longer runs. No CI job changes for this item.
   - A browser-reaching change still says in its PR what it loads (AGENTS.md rule 1). CI's privacy and accessibility gates still enforce it.
   - **Documents.** Update `AGENTS.md#before-you-commit` and `docs/engineering/ci-cd.md#local-checks`:
     - the selection rule, and that it applies to dependency upgrades too;
     - when to use `--wide`;
     - the trade-off: a test outside the Tests line that breaks is caught in CI, not locally, and goes to CI triage (prompt 05) like any CI failure.
   - Update the listed prompts and docs wherever they say `test:changed` "also picks every test your change affects" or adds the browser suites.
2. **Refresh the shard plan, and keep it from going stale (change 2).**
   - Replace `scripts/ci/shard-timings.json` with the merged `shard-timings` artifact of the latest green PR-checks run on `main`'s newest merged pull request (`gh run download` is read-only and allowed).
   - The `coverage` job adds a **non-blocking** warning annotation, alongside the table it already prints, when either:
     - more than 10% of the discovered test files have no recorded time; or
     - the slowest shard's measured time is more than 25% above the mean shard time.
   - The warning names the refresh procedure in `docs/engineering/ci-cd.md`. It never fails a run, because balance never affects correctness.
3. **Eight CI shards instead of four (change 3).**
   - `.github/workflows/pr.yml` runs `test (n/8)` with `shard: [1..8]`.
   - Every place that assumes four follows the matrix or reads the shard total from its input, never a hard-coded 4. That includes `scripts/ci/shard-plan.mjs` and `scripts/ci/merge-coverage.mjs`, which today fails "unless all four are present".
   - The merge still proves that every discovered file ran exactly once.
   - The repository is public, so GitHub-hosted runner minutes are free. **No paid service is added.**
   - Update the docs that say four:
     - `docs/engineering/ci-cd.md#how-the-suite-runs` and its pipeline list;
     - `docs/engineering/git-workflow.md`'s check table;
     - `README.md`;
     - prompt 05's pipeline line.
4. **Fix the known test flakes at their cause (change 6).** Each fix must be stable and production-ready:
   - **Root cause first.** Find the cause with evidence: a reproduction, a log or an injected fault. Then change the code at that cause.
   - **Never mask a flake.** None of these counts as a fix:
     - a retry;
     - a longer timeout;
     - a sleep or fixed wait;
     - a skip;
     - `--test-force-exit`-style masking;
     - a weakened assertion;
     - an exception in a gate.
   - **Prove each fix.** Where the cause can be reproduced, add a test that fails before the fix and passes after it.
   - **Unproven causes go to the founder.** A flake whose cause cannot be shown with evidence gets no change. It is recorded, with what was tried, for a founder decision (AGENTS.md#stop-and-ask).
   - The known flakes:
     - **a. "refused 300 connection attempts".** Every test in a Playwright-backed file fails because its container's published port is refused.
       - Seen in `test/member-leaderboard-final-design-rendered.test.mjs` in E11.6-10's pre-push run, 2026-11-19. It passed 15/15 alone.
       - Seen in `test/landing-rewards-rendered.test.mjs` and `test:a11y` on 2026-11-07, while an orphaned `valstara-*-playwright-*` container from a stopped run was still up.
       - Stopping a run skips each suite's `after()` cleanup. Find why the port is refused, and make a suite immune to containers left behind by a dead run. For example, label containers with their owning process and remove only those whose owner is gone.
     - **b. "Unable to capture screenshot".** A Chromium `Protocol error (Page.captureScreenshot)` in `test/member-leaderboard-redesign.test.mjs`, seen in CI `test (2/4)` of run 44509384078 on 2026-11-19. The file passed when re-run.
     - **c. The browser container cannot reach the app.** The container got `ERR_CONNECTION_REFUSED` to `host.docker.internal:<appPort>` for 30s while the app had logged that it was listening.
       - Seen in `test/signup-states-rendered.test.mjs` on 2026-10-29.
       - Related symptoms, likely in the same family:
         - 30s `page.goto` timeouts in `test/verification-redesign.test.mjs`, including when it ran alone;
         - `Cannot read properties of null (reading 'clientWidth')` in `checkLayout` (`scripts/design/layout-checks.mjs`), which means the document was not loaded when it was read;
         - the six `page.goto` failures recorded in `docs/testing/e11-5-design-qa.md` on 2026-11-13.
     - **d. Older flakes to confirm fixed.**
       - The `test/e1-11-rendered-page.test.mjs` cancellation in CI (2026-09-06).
       - `EADDRINUSE` on 127.0.0.1:62001 in `test/landing-hero-rendered.test.mjs` (2026-11-02).
       - Confirm from the current code, and from `test/helpers/listen-port.mjs`, that each one's cause is gone. Record the evidence. Change nothing that is already fixed.
   - **Out of scope here.** Interference from another project's test run on the same Docker host (skinwhale-prelaunch's Playwright containers, the 2026-11-12 Docker daemon wedge) belongs to the local-concurrency question, which the founder has deferred. Record it as a known environmental cause and build nothing for it.
   - Each flake's cause, its fix and its evidence go in a "Known flakes" section of `docs/testing/strategy.md`.

**Out of scope (founder, 2026-11-19):**
- running local tests in parallel, or detecting other projects' runs (change 5);
- narrowing which shared modules widen the selection (change 1b);
- slimming the slow browser tests (change 4).

None of these is built or scaffolded.

**Acceptance criteria:**
- `npm run test:changed -- <files>` runs exactly the named files plus the branch's added and changed test files, and prints a reason for each. On a branch that changes only `src/server/flags/registry.ts` and names one test, it runs that one test
- `--wide` reproduces today's selection exactly, file for file and reason for reason, on the existing selection fixtures
- `AGENTS.md`, `docs/engineering/ci-cd.md`, `README.md`, `docs/engineering/git-workflow.md`, `docs/testing/strategy.md` and the five prompts describe the new gate and eight shards consistently, and none still says the local run adds affected tests or the browser suites by default
- CI runs eight `test (n/8)` shards. `coverage` merges eight reports, fails if any is missing, and proves every discovered file ran exactly once
- `scripts/ci/shard-timings.json` covers every discovered test file. The drift warning fires on a planted stale plan and stays silent on a balanced one, and it never fails the job
- Each flake in Build item 4 has either a root-cause fix with its evidence and, where reproducible, a test that failed before the fix, or a recorded "cause not proven" entry for the founder. No flake is handled by a retry, timeout, sleep, skip or weakened assertion
- No gate, test or assertion is removed or weakened

**Tests:** `test/changed-tests.test.mjs` (the default selection, `--wide` parity, `--dry-run`) · `test/ci-sharding.test.mjs` (eight shards, merge exactness, the missing-shard failure, the drift warning and its silent case) · `test/ci-pipeline.test.mjs` (the workflow matrix) · a regression test for each flake whose cause is reproduced, in the test file or helper that owns it (`test/listen-port.test.mjs` for a harness-level cause).

**Founder decisions (2026-11-20):**
1. **Containers left behind by a dead run are removed by owner label on this branch, as leak hygiene, not as flake a's fix (D-035 Q1).** Every per-process container a test or script starts (the 29 files naming a `valstara-…-${process.pid}` container, including those without "playwright" in the name) gets an owner label carrying the host name, the boot ID (`/proc/sys/kernel/random/boot_id`) and the owning process ID. One helper in `test/helpers/` supplies the label arguments and a removal step, which each of those files calls before its own `docker run`. The removal step force-removes only containers that carry the label, whose host name is this host's, and whose boot ID differs or whose process ID is no longer running. It never removes an unlabelled container, another host's container or a live owner's container. A real-Docker test proves all four cases: a dead owner's container is removed, and a live owner's, an unlabelled and another host's are kept. Flake a stays "cause not proven" in `docs/testing/strategy.md`, and its manual-cleanup line is corrected to match by label, not by `valstara-*-playwright-*`.
2. **A failed contact-sheet capture names what it was capturing (D-035 Q2, accepted under the founder's standing rule for high-confidence recommendations).** In `scripts/design/contact-sheet.mjs`, a `page.screenshot()` failure is thrown again with the state, width, theme, full-page flag and the page's scroll height, with the original error as `cause`. The height read is time-limited, and its own failure reads "unknown" rather than replacing the original error. No retry, no catch-and-continue, and nothing changes on success. An injected-fault test in `test/layout-checks.test.mjs` asserts that the message names all five and that `cause` is the original error. Flake b stays "cause not proven".
3. **Every port-0 server the browser container reaches moves to `reserveListenPort()` or `startAppServer()` (D-035 Q3, accepted under the founder's standing rule for high-confidence recommendations).** Those servers are `test/interface-primitives.test.mjs` and `test/provider-showcase-rendered.test.mjs` (Astro `PORT: '0'`), `scripts/design/full-contact-sheet.mjs:1761`, `test/price-index/fetcher-browser.test.ts` (the `host.docker.internal` source) and `test/price-index/cli-exit.test.ts`. Servers bound only to 127.0.0.1, which the browser container does not reach, do not change. Cause c's "Not changed" bullet for these servers in `docs/testing/strategy.md` becomes part of its fix.
4. **The three Compose-project runners are not owner-labelled; item 1 covers the containers started with `docker run` (D-036 Q1, accepted under the founder's standing rule for high-confidence recommendations).** `infra/compose/assert-production-stack.mjs`, `infra/compose/assert-maintenance-start.mjs` and `scripts/chaos/e11-02-run.mjs` start their containers through `docker compose -p valstara-…-${process.pid}`, also create networks and volumes, are not part of `npm test`, and already remove their whole project on exit (`compose down --volumes --remove-orphans`). A containers-only removal would leave a project's networks and volumes behind, so they keep their own teardown, and item 1's labels and removal step apply to every file that starts a per-process container with `docker run` (35 files, which supersedes the count of 29 in item 1). The manual-cleanup line in `docs/testing/strategy.md` adds that a killed Compose runner leaves its project behind, removed with `docker compose -p <project> down -v` or by its `com.docker.compose.project` label once its owning process is gone.

**Docs:** `docs/engineering/ci-cd.md` · `AGENTS.md#before-you-commit` · `docs/testing/strategy.md` · `docs/engineering/prompts/00-USAGE.md`

### E11.6-12 — The service hub, the market hub and `/prices`
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `prices.pages` · **Area:** frontend

**Build:**
- **`/prices/{service}`** shows every enabled market with a publishable price for each plan, ordered with `rankMarkets()`, with local prices, linked to each page. Unranked markets are listed after the ranked ones, alphabetically.
- **`/prices/countries/{country}`** shows every tracked service in that market with a published page, by category.
- **`/prices`** is the top-level index of services and markets.
- **The rest:**
  - each hub has its own child sitemap with `lastmod` from the newest verification date it shows, plus breadcrumbs;
  - the service × market page gains links to its service hub and market hub;
  - a "Price index" footer link (D5);
  - `price-index retire-url <url> --to <hub> --actor`, which records a 301 target in the ledger (D2). A retired URL answers 301 and leaves the sitemap.

**Acceptance criteria:**
- A hub lists only generated pages, and a service or market with none has no hub and no sitemap entry
- Every link on a hub resolves to a generated page
- Every service × market page links to both of its hubs
- The order on the service hub agrees with each page's own rank sentence, asserted across the fixture dataset
- No hub shows a USD or converted figure
- **A retired URL answers 301 to its recorded target**, and retirement without `--actor` is refused
- Adding a market or service produces its hub entries with no code change

**Tests:** Hub generation and omission · link resolution · rank agreement · unranked ordering · the no-USD assertion · retire-url and its refusal · the footer link · catalogue and market add and remove.
**Founder decisions (2026-11-17):**
1. **D2: a removed service's or market's URLs stay "temporarily unavailable" until retired.** "Ok." Such a URL renders the unavailable state with `noindex` until the founder runs `price-index retire-url <url> --to <hub> --actor`, which records a 301 to the nearest hub in the ledger. *(Founder decision.)*
2. **D5: a "Price index" link goes in the site footer.** "Ok, add it." It links to `/prices`, so every price page is crawlable from every page of the site. Its label lives in the copy layer. It ships in this ticket, when the hubs it points at exist, so the footer never links to a page that is not there. *(Founder decision.)*

**Founder decisions (2026-11-19):**
1. **A retirement is a second entry appended to the ledger, never an edit (D-032 Q2, option A).** `price-index retire-url <url> --to <hub> --actor` appends to the `urls` list of `data/price-index/published-urls.json` an entry `{ kind: "retired", path, to, actor, retired_on }`: `path` is a URL already published in the ledger, `to` is a hub path (`/prices/{service}` or `/prices/countries/{country}`), `actor` is required, and `retired_on` comes from the injected clock. This ticket extends the schema in `packages/price-index/src/schema/published-urls.ts`: publication entries keep their E11.6-10 shape unchanged, and a path may have one publication entry and at most one retirement entry after it. The existing append-only check covers it unchanged (epic rule 7). A path with a retirement entry answers 301 to its `to` and is in no sitemap. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-20):**
1. **`retire-url` refuses a URL that still generates a page (D-037 Q1, option A).** A retirement ends a URL's "temporarily unavailable" state (D2); it never takes down a live page. `price-index retire-url` refuses, writing nothing and exiting 1, when the path is the path of a page in `generatedPages` of the current data, and its message says the URL still publishes a page. The `--actor` check still comes before anything is read, and the other refusals stand. Because the URL being retired is never a generated page, the target-hub check reads the hubs the current data makes. `test/price-index/retire-url.test.ts` gains a case: retiring a generated page's URL is refused and leaves the ledger byte-identical. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **A retirement applies only while its URL generates no page; if its pair generates a page again, the page comes back (D-037 Q2, option B).** This refines the 2026-11-19 block's "A path with a retirement entry answers 301 to its `to`": the retirement entry stays in the ledger unchanged, and the URL answers 301 to its `to` only while its pair generates no page, in place of the unavailable state. While the pair generates a page, the URL serves that page exactly like any generated page, with its sitemap entry, hub rows, related links and "More prices" block. If it later generates none again, it answers 301 again, never the unavailable state. A second retirement of the same path stays refused. The branch's case in `test/price-index/price-hubs.test.ts` for a retired URL whose data publishes again asserts that the page, its sitemap entry and its hub row return, instead of the 301. *(Founder decision.)*

**Docs:** `docs/features/price-index.md#pages` · `docs/features/seo.md`

### E11.6-13 — `/price-index`, the methodology and the monthly report pages
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `prices.pages` · **Area:** frontend

**Build:**
- **`/price-index`** is the landing page and methodology, from `src/content/price-index-methodology.md` through the content pipeline, with its port target declared.
  - It describes the process in general terms (founder, 2026-11-17): monthly checks, and verification by hand where needed. **It does not name the data source.**
  - It carries `Dataset` JSON-LD describing the index: name, description, `temporalCoverage`, `spatialCoverage` (the enabled markets) and `dateModified` from the newest verification.
- **`/price-index/{yyyy-mm}`** renders from `data/price-index/monthly/YYYY-MM.json` and links to every page it mentions.
- Monthly pages get their own child sitemap.
- The service × market page gains its methodology link to `/price-index`.

**Acceptance criteria:**
- **Every methodology statement is literally true of the built system and traceable to code or config**: the cadence, the gate, the hand verification, the staleness limits. A changed setting with an unchanged statement fails a reconciliation test
- No statement claims the prices are read from official pages unless the data actually is
- `Dataset` JSON-LD validates and states no figure the data does not hold
- Every page a monthly report mentions is linked if it is generated, and named without a link if it is not
- A month with no report file has no page
- Zero client JavaScript beyond the shell islands

**Tests:** Methodology–config reconciliation · Dataset JSON-LD validation · monthly page links · the absent-month case.
**Founder decisions (2026-11-17):**
1. **D4: the methodology uses this wording.** "Ok." The methodology says: "We collect official list prices once a month from public price listings, and check them by hand against providers' own pricing pages where needed." It does not say that prices are taken from official pricing pages, because the data comes from a public listing, and it does not name the source. The rest of the methodology is drafted in the same general terms, and each statement must stay literally true of the built system. *(Founder decision.)*

**Docs:** `docs/features/price-index.md` · `docs/architecture/adr/017-content-files.md` · `docs/brand/copy-rules.md#claims-that-must-stay-true`

### E11.6-14 — Social cards for the price pages
**Model:** Opus 5.5 — Medium · **Priority:** Low · **Flag:** — · **Area:** frontend

**Build:** Extend E9-07's build-time generator to every price page kind. The card holds the page's own title and, for a service × market page, its headline local price set in the monospace token. Cards are cached by a content hash, so an unchanged page is not re-rendered, and the CI build stays within its budget.

**Acceptance criteria:**
- Every generated price page has its own card, and a missing card falls back to the typed `prices` card
- The price on a card equals the page's published local price
- A rebuild with unchanged data renders no card
- The CI build time stays within the E1-05 budget, with the measurement recorded
- No third-party request is made

**Tests:** Per-page presence and fallback · price equality · cache hit on unchanged data · build-time measurement.

**Founder decisions (2026-11-20):**
1. **A service × market card shows the first row of the page's own plan table, with its plan name and period (D-038 Q1).** The card holds the page's title and one line built from the first plan row the page renders (the first catalogue plan that has a publishable record in that market): the row's plan name, `priceText` and `periodText`, exactly as the plan table shows them (for example "Basic · 7.99 EUR per month"), composed by one template in `src/copy/prices.ts` and set in the `--font-mono` token. No "from", "cheapest" or other comparative wording appears on a card. A single-plan page shows its only row. The price-equality test compares the card's line with the first row of the page's served plan table. A ledger URL that publishes no page (kind `unavailable`) is not a generated page and keeps the copied `prices` fallback. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The build-time budget is: rendering every card from a cold start adds at most 60 seconds to the build (D-038 Q2).** E1-05 sets no build-time budget; this figure replaces "the E1-05 budget" in the fourth acceptance criterion, and the E1-05 per-fixture timeout is unchanged. The build-time test renders, from an empty cache, every card of a synthetic full-scale data set (every catalogue service in every configured market, plus every hub, `/prices`, `/price-index` and the monthly reports) and fails above 60 s. The measured time, the card count and the machine are recorded in `docs/features/seo.md#social-card-contract-e9-07`. *(Founder decision.)*
3. **The card cache is a git-ignored directory on the building machine, and CI does not keep it between runs (D-038 Q3).** It holds the rendered PNGs and a manifest keyed by a content hash of everything that changes a card's image: its text, the token values and font file bytes it uses, and the card template's source, so a brand change still re-renders every card (E9-07). It lives outside `public/`, so the manifest is never served, and is listed in `.dockerignore`, so the image build is always cold. `.github/workflows/pr.yml` does not change: every CI build, and the CI measurement, starts cold. A rebuild with unchanged inputs renders no card and still places every card at its `/images/og/` URL. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
4. **A price card's title drops the trailing " — Valstara" and may take a fourth line, so it always shows the service, the market and the month (D-039 Q1).** On every E11.6-14 card (service × market pages, service and market hubs, `/prices`, `/price-index` and the monthly reports), the card title is the page's SEO title without its trailing ` — Valstara`; the wordmark the card already prints carries the brand. Such a title wraps at the existing 20 characters a line into at most four lines; a four-line title starts one line higher (first baseline 170) so its last line, the price line and the wordmark keep the positions a three-line card has. The existing shortening rule, which keeps the final suffix, stays only as the fallback beyond four lines. E9-07's landing, trust, legal, campaign and rules cards and the typed fallbacks are unchanged. A unit test asserts that every card title of the full-scale synthetic set (every catalogue service in every configured market, every hub, `/prices`, `/price-index` and the reports), for each of the twelve months, shows its service name, market name and month in full with no ellipsis, and that no price card's title text contains " — Valstara". *(Founder decision.)*

**Docs:** `docs/features/seo.md#social-card-contract-e9-07`

### E11.6-15 — The first monthly run and the monthly runbook
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** docs
**Why this model:** a guided operational run against a clear runbook. Mode is `manual` because only the founder runs the tool against the source (rule 2).

**Build:**
- **`docs/price-index-runbook.md`**, a short runbook of the founder's monthly routine (founder, 2026-11-17):
  1. run `scrape`;
  2. read the coverage report;
  3. resolve `needs_review` and `conflict`, and add manual overrides and `not_offered` entries;
  4. run `build-data` and `monthly-report`;
  5. commit the data on `data/price-index-YYYY-MM` with `data(price-index): <month> run [PRICE-YYYY-MM]` and open a pull request;
  6. CI, merge, and the normal build and deploy publish the pages.

  It also says:
  - **what to do when the source blocks the tool (stop and decide; never work around)**;
  - how long a run takes;
  - how to resume one;
  - the `prices.pages` lever for a wrong price that has gone live.
- **Git workflow.** Add the data branch and commit convention to `docs/engineering/git-workflow.md`.
- **The first real run.** The founder performs it with the agent following along. Every flag in its coverage report is resolved or deliberately left out by the gate, and its data pull request merges.
- **No cron, no scheduled workflow and no notification is built or designed** (founder, 2026-11-17).

**Acceptance criteria:**
- The first real run completes, and its run log, coverage report and snapshot are committed
- **Every `needs_review` and `conflict` is approved or rejected with an actor, or left unpublished**, as listed in the report
- The founder has spot-checked the sampled records against the official pages, and any disagreement is recorded as an override or a conflict
- The runbook takes a cold reader from a clean clone to a merged data pull request
- CI on the data pull request ran `price-index validate` and the append-only checks
- No scheduled job exists for the tool in any workflow, crontab or Compose file, which the E11.6-02 isolation scan asserts

**Tests:** The run and its committed evidence are the test.
**Docs:** `docs/price-index-runbook.md` · `docs/engineering/ci-cd.md` · `docs/engineering/git-workflow.md`

### E11.6-16 — Price-page audit and founder sign-off
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** the last check before hundreds of price claims go public. It reads every route against real data, not a fixture.

**Build:** Audit every price route generated from the real `latest.json` of E11.6-15, and record the evidence in `docs/testing/e11-6-price-pages-audit.md`. The audit covers:
- **the internal-link graph:**
  - service hub ↔ service × market pages;
  - category neighbours;
  - market hub;
  - monthly reports → the pages they mention;
  - no link to an ungenerated page;
- **structured data** (BreadcrumbList, FAQPage, Dataset), validated on every route;
- **the privacy gates over a crawl of every price route**: no cookie, no storage identifier, no third-party request beyond Turnstile;
- **the accessibility gate** at every test width in both themes;
- **the performance targets** in the existing lab harness: LCP < 2.5 s, CLS < 0.1 and INP < 200 ms on a representative page of each kind;
- **the copy and claims rules** over every rendered page, including the absence of any source credit and any USD or converted figure;
- **a number-trace sweep** asserting that every price on every route equals its published record;
- a contact sheet of each page kind, in both themes, for the founder's sign-off.

**Acceptance criteria:**
- **Every finding is fixed in this ticket or recorded as a founder decision**, and none is waived silently
- The privacy, accessibility and forbidden-copy gates pass over every price route
- The performance targets hold on each page kind, with the figures recorded
- **The number-trace sweep finds no unpublished, mismatched or converted figure**
- The founder signs off the contact sheet, recorded in the audit file

**Tests:** The link-graph test · structured-data validation on every route · the price-route privacy crawl · accessibility · the lab performance run · the number-trace sweep.
**Founder decisions (2026-11-20):** *(D-040. Items 1, 3 and 5 were accepted under the founder's standing rule for high-confidence recommendations; items 2 and 4 are the founder's own decisions. Finding IDs refer to `docs/testing/e11-6-price-pages-audit.md` §9.)*
1. **The founder signs off the contact sheet only after items 2–5 are built and the sheet is regenerated.** Build items 2, 3 and 5, then re-run `scripts/design/price-contact-sheet.mjs` and record the new capture and layout-issue counts in the audit file (§8, §10). §11 stays **Pending** and the ticket reports BLOCKED on the sign-off alone. The founder then reviews `.design-contact-sheets/e11-6-16/` and either signs off or names changes, and the sign-off is recorded in §11. A sheet generated before items 2, 3 and 5 are built is never signed off.
2. **The monthly report page no longer shows the spread ratio (finding P1).** Every price page then meets "no USD or converted figure" literally. On `/price-index/{yyyy-mm}`, each extremes sentence ends at the least expensive market's price. `src/server/prices/site.ts` (about line 1617) stops appending `copy.spread(…)`, and the page-only `spread` template in `src/copy/prices.ts` (about line 382) is removed. Keep `spread_ratio` in `data/price-index/monthly/*.json` and the founder's Markdown report (`packages/price-index/src/reports/monthly.ts`, its own copy in `packages/price-index/copy/`) exactly as E11.6-09 built them. The committed November data does not change. In `test/e11-6-16-price-routes.test.mjs`, drop the spread from the numbers a report page may show, and assert that no report page contains "times the cheapest". Update the `/price-index/{yyyy-mm}` description in `docs/features/price-index.md` (line 303, "with the spread") and its monthly-report bullets (lines 217 and 225) to say the ratio is in the feed and the Markdown report only.
   **Named test rewrite (founder-authorised 2026-11-20):** `test/price-index/price-index-pages.test.ts`, "every page a monthly report mentions is linked if it is generated, and named without a link if it is not": the two expected `october.extremes` texts (ChatGPT — Plus and Spotify Premium — Individual) lose their trailing " The most expensive market costs 1.3 times the cheapest." The page no longer shows the ratio (P1). Their links, the direction and changes assertions, and the unranked count stay as they are. `test/price-index/monthly-report.test.ts` and `test/price-index/monthly-report-cli.test.ts` keep their spread assertions unchanged.
3. **Every price-page link takes the site's text-link style (finding L2).** The style is the one in `src/components/text-link.astro` and this plan's text-link spec (E11.5, "Text link"): `ink` at 500 weight with the 2px coral underline offset 3px, and below 48rem a hit area of at least `--tap-min` (44px) through vertical padding. A link inside a table cell fills its cell, so the cell is the target. It covers the breadcrumb, the methodology link, the related and "More prices" links, the hub table and list links, the report links and `/price-index`'s report list, on price pages, hubs, `/prices`, `/price-index` and the monthly reports, in both themes. Values come from `src/styles/tokens.css` only (AGENTS.md rule 5). Add a browser test to `test/e11-6-16-price-browser.test.mjs`. On every price page kind, below 48rem and in both themes, it asserts that each of these links is at least 44px tall and has the text-link colour and underline. It must fail against the current styling. The axe and layout checks still pass at every width and theme.
4. **The consent checkbox's 44px hit area reaching 12px below a one-line label in the price CTA at 1024px and up is accepted as the component's intended hit area (finding L3).** No layout change and no change to the checkbox component. First confirm, at 1024px and every wider test width in both themes, that the overhang overlaps no other control or link and is not clipped. Then record L3 in the audit file (§9 and §8) as a known false positive of the layout checks ("overflowing text: div / label"), with the widths and that confirmation. No check, gate or allowlist is changed to suppress it. If the overhang does overlap a control, stop and report it.
5. **Narrow price tables keep a price whole and break names only between words (finding V2).** In the price tables of `src/pages/prices/[service]/[country].astro`, `src/layouts/price-hub.astro` and `src/layouts/price-index-page.astro`, replace `overflow-wrap: anywhere` so that a price and its currency code never split across lines, and a market, service or plan name wraps only at a space. Multi-word names may still wrap between words. Every table must still fit at 320px with no horizontal page scroll and no clipping. If any table cannot, stop and report it. Do not add a scroll container (an axe scrollable-region conflict) and do not shrink the type. Add a browser test at 320px and 390px. It asserts that no price cell's price and currency fall on different lines, that no word in a name cell is broken, and that no table overflows. It must fail against the current CSS.
**Founder decisions (2026-11-21):** *(D-041, accepted under the founder's standing rule for high-confidence recommendations.)*
1. **Below 48rem, price tables use narrower cell padding so every table fits at 320px with prices whole (finding V2, completing D-040 item 5).** In the price tables of `src/pages/prices/[service]/[country].astro`, `src/layouts/price-hub.astro` and `src/layouts/price-index-page.astro`, below 48rem each cell's inline padding is `--space-0-5`, and the first and last cell of each row have no inline padding at the table's outer edge. Block padding, type size and every other value stay as built. Tokens only (AGENTS.md rule 5). No scroll container, no smaller type, and no change to the page gutter or `Container`. The one exception is the Valstara comparison table (`[data-valstara-comparison]`, behind `prices.valstara_comparison`, default off). Its five columns cannot fit at any padding, so it keeps `overflow-wrap: anywhere` and its amounts wrap as they did before D-040. **It has no narrow-screen layout, and `prices.valstara_comparison` must not be turned on until a narrow-screen layout for it is designed and built in its own ticket.** Record that precondition in `docs/features/price-index.md` (the flag row and the Valstara comparison bullet) and in the audit file's V2 entry. The V2 browser test keeps its whole-price and unbroken-word assertions for every other table and still asserts that the Valstara table fits at 320 and 390px. It must still fail against the pre-D-040 CSS.
**Docs:** `docs/testing/strategy.md` · `docs/features/price-index.md` · E11-03 · E11-04 · E11-05

---

## Epic E11.7 — Pre-launch partner programme

**Founder-authorised 2026-11-17.** Added after E11.6 and before E12. Branches follow the usual pattern, e.g. `feat/E11.7-03-coupon-ladder-and-wave-one`; commits carry `[E11.7-03]`. **The brief and the founder's answers are recorded in `docs/features/partner-programme.md`, which every ticket here reads first.** Where an answer and the brief conflict, the answer wins.

**Goal:** a lightweight, temporary partner layer on the existing waitlist and referral system, plus the campaign's new reward rules for every member. It covers:
- **for partners:** apply, founder review, a contract signed outside the system, activation, a permanent `/r/{CODE}` link, a private dashboard and a monthly digest;
- **for every member:** wave 1 and the coupon ladder replace the 3-referral milestone, and `/me` says plainly whether they get early access;
- **for the main platform:** an attribution export it can import at launch.

It ends at early access, when the main platform's affiliate system takes over. *16 tickets.*

**Why this epic exists.** Partners reach audiences the waitlist cannot reach alone. Commission is the main platform's job, so this repository only records who referred whom, cleanly enough to import. The founder also replaced the campaign's reward rules (2026-11-17). Rather than a single 3-referral milestone, members now get wave 1 at 3 referrals and a ladder of up to three coupons. It is built here because the referral engine is here.

**This epic changes behaviour that earlier tickets built** (founder-authorised 2026-11-17):
- E4-05's milestone ladder;
- E4-06's reward classifications;
- E4-07's wave assignment;
- E4-08's and E6-05's status presentation;
- E11.5's landing and verification copy;
- E9-03's privacy policy.

Those tickets' entries stay as history. **The reward-gating invariant does not change:** coupons are `held` here and never `settled` (ADR-012, `AGENTS.md` rule 3).

**Exit criteria:**

- A partner can go from application to activation entirely through the public form and the founder's commands, with every command audited.
- `/r/{CODE}` works and is documented as a hand-over contract.
- The ladder, wave 1 and the welcome discount behave as specified and recalculate on voids, with no coupon ever `settled`.
- The partner dashboard works through a private link that a new link cancels.
- `export:attribution` matches its documented schema.
- No cookie, session, password or new interactive component was added.
- The privacy, accessibility and copy gates pass on every new route.
- The founder has signed off the contact sheet.

**Order.** The tickets run in register order, and each builds only on the ones before it:

- E11.7-01 to E11.7-04 give every member the shared code registry, voiding, and the new rewards;
- E11.7-05 to E11.7-08 cover the partner application, its review and activation, and the signup changes;
- E11.7-09 to E11.7-13 build the partner's own surfaces and emails;
- E11.7-14 builds the export and hand-over;
- E11.7-15 is the audit;
- E11.7-16 adds partner announcements, after the audit (founder, 2026-11-25); GATE-8 audits it.

**Founder decisions (2026-11-22): dates, partner terms and the positioning line.** These amend the brief, the founder's 2026-11-17 answers and `docs/prerequisites/valstara-prelaunch-growth-decisions.md` wherever they differ, and every ticket in this epic builds to them. The founder's words are recorded verbatim in `docs/features/partner-programme.md#founder-amendments-22-november-2026-verbatim`.
1. **Dates.** "The most updated early access date will be 1st September 2027 and the public launch will be on 1st October 2027." Wave 1's early-access month is therefore September 2027 (`waveOneEarlyAccessMonth = '2027-09'`), and the configured public-launch date defaults to 2027-10-01, so coupons and welcome discounts expire on 2032-10-01. The founder still sets the real launch date in configuration at handoff.
2. **Partner commission.** 10% of order value, on all products, applies only to partners accepted during the pre-launch campaign, and only to the customers they referred during it. It counts every order those customers place from early access (1 September 2027) until one year after public launch (1 October 2028). After that, the customer is no longer attributed to the partner under these terms. **The founding rate lock lasts that one year; there is no lifetime lock.** Customers a partner refers after public launch fall under the post-launch rates, which are agreed separately. This replaces "12 months from each customer's first order" and "the founding rate lock for the life of the programme". This repository still calculates no commission; it shows the terms in copy and carries them in the hand-over document.
3. **The positioning line.** Replacing the brief's "about double what the large marketplaces pay", partner-facing copy leads with "more than triple GameSeal's commission rate on subscriptions" (amended by the founder on 2026-11-26: "we state more than triple game seal's commission rate for subscription products, because we know they have a 3% on subscriptions"), followed by "double the rate of G2A and Eneba". Copy compares with each programme's standard rate, and the claim is used only for the pre-launch terms.

**Founder inputs.** P10 (the asset kit files) no longer gates E11.7-11: the founder adds them later as a content change (2026-11-24). D1 was answered on 2026-11-17 and is recorded on E11.7-03. **The founder's growth decisions record is `docs/prerequisites/valstara-prelaunch-growth-decisions.md`.** Where it and the answers recorded in `docs/features/partner-programme.md` disagree, the later answers recorded there win.

### Rules for every E11.7 ticket

1. **Keep it simple and temporary.** Server-rendered pages, plain forms and SQL. **Nothing in the brief's "never build" list is scaffolded**: no commission, earnings, payouts, orders, multi-level structures, deep links, click analytics, public API, webhooks or contract signing.
2. **No cookie, session, password or new interactive component.** Partner access is a signed link, as `/me` works. Admin is the existing E5-03a API, used through founder commands. **The cookie inventory stays at two entries, and the islands stay at three.**
3. **Nothing counts an unconfirmed signup, and nothing counts a voided one.** That covers dashboards, the leaderboard, the ladder, wave 1, the digest and the export's active set.
4. **Attribution stays server-side, one referrer per signup, write-once** (ADR-008, as amended by E11.7-08). A typed code is read on the server from the submitted form. No cookie and no client-side path.
5. **No coupon is ever `settled` in this repository.** Coupons and welcome discounts are entitlements: coupons are `held` until the main platform sees a referred friend's first order (ADR-012).
6. **Founders decide, and every decision is audited.** Every founder command writes the audit log with the actor and the before and after values. Fraud signals still only flag.
7. **Personal data stays covered.** Every new table or column holding personal data is added, in the same ticket, to `docs/data/model.md` and the privacy policy, and to the E9-05 export and erasure, which reconcile against the model by test. Partners never see who they referred.
8. **Every sweep is batch-capped and every waiting state has an expiry or a stated fallback** (standing rules 12 and 13).
9. **Copy lives in the copy layer**, and partner-facing copy follows the brief's rules: sentence case, no exclamation marks, and never "passive income", "unlimited", "financial freedom", "team" or "downline". Those words are added to the forbidden-copy scan by E11.7-05.
10. **No literal design values.** New pages use the existing tokens and primitives. Codes and numbers are set in the monospace token.

### E11.7-01 — The shared code registry and the partner code rules
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** member and partner codes must share one namespace, so a uniqueness gap here breaks attribution for both.

**Build:**
- Create `referral_code` as the one namespace for every code: `code` (upper case, primary key), `owner_kind` (`member` | `partner`), owner id, `active`, `created_at`.
  - Backfill every existing member code.
  - Make member code generation (E4-01) insert into it in the same transaction.
  - Add the permissions, checks and indexes (standing rule 19).
- Add `src/server/referral/partner-code.ts`:
  - format: 4–16 of A–Z and 0–9, case-insensitive, stored upper case;
  - the blocklist in `config/partner-code-blocklist.json` (brand and provider names, including every provider in `src/content/provider-showcase.json`; reserved words; a profanity list);
  - availability against the registry;
  - up to three alternatives for a taken or refused code.
- Lookup by code, case-insensitive, returns the owner.

**Acceptance criteria:**
- **Two codes differing only in case can never both exist**, enforced by the database and asserted under genuine concurrency
- **A partner code can never equal a member code, or the reverse**, including a member code generated after the partner code
- Every existing member code is in the registry, and its referral links resolve exactly as before
- Format, blocklist and availability each refuse with a distinct reason, and alternatives are available codes that pass every rule
- A blocklist entry matches regardless of case

**Tests:** Format cases · blocklist cases with case variants · concurrent duplicate insert · member-after-partner collision · backfill and unchanged member-link resolution · alternatives always valid.

**Founder decisions (2026-11-21):**
1. **Each blocklist term refuses either any code that contains it or only the whole code, as its entry in `config/partner-code-blocklist.json` says.** Each category (`brand`, `reserved`, `profanity`) holds `contains` terms, which refuse any code that includes them (`NETFLIXDEALS` is refused), and `exact` terms, which refuse only that whole code, for words that occur inside ordinary names (`NOTION` in `PROMOTION`, `FREE` in `FREEDOM`, `ADMIN` in `BADMINTON`, `RAPE` in `GRAPE`). Brand names and most profanity are `contains`; reserved words, and the brand and profanity terms that occur inside ordinary words, are `exact`. Moving a term between the lists is a config edit, not a code change. A code that passes only because its term is `exact` (for example `ADMIN1`, `APPLE1`, `NOTIONPRO`) is left to the founder's review at approval (E11.7-06, `approve <id> [--code]`), which every partner code passes before it goes live. As built in b40dae9; described in `docs/features/partner-programme.md#links-and-codes` and `docs/modules/referral.md`. (Accepted under the founder's standing rule for high-confidence recommendations, D-043.)
2. **A partner code always enters the registry inactive; only partner activation (E11.7-07) makes it live.** A `BEFORE INSERT` trigger on `referral_code` sets `active` to false for every `owner_kind = 'partner'` row, whoever inserts it; member rows are unchanged and still insert active. The application role keeps `INSERT (code, owner_kind, owner_id)` and still has no `UPDATE`, so nothing in the application can make a partner code live until E11.7-07 adds the activation path and the narrow permission it needs. This keeps D-043's premise true: every partner code passes the founder's review at approval before it goes live. Whether E11.7-05 reserves a code at application stays with E11.7-05/07. Tested in `test/referral-code-registry.test.ts`: a partner row inserted as the application role is stored inactive and `ReferralCodeRegistry.lookup()` reports `active: false`, and the test fails without the trigger. Described in `docs/data/model.md#referral_code`. (Review finding R1-N2, accepted D-044 under the founder's standing rule for high-confidence recommendations.)

**Docs:** `docs/features/partner-programme.md#links-and-codes` · `docs/modules/referral.md` · `docs/data/model.md`

### E11.7-02 — Voiding a referral, and the founder command line
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** a void changes counts, rank and giveaway entries at once, and an un-void must restore them exactly.

**Build:**
- **Voids on the edge.** Add `voided_at`, `void_reason` and `voided_by` to `referral_edge`, with the checks that a void has a reason and an actor.
- **Admin routes.** `POST /api/admin/referrals/void` and `/unvoid`, registered in the E5-03a route registry. Each requires a reason and is audited with before and after values.
- **The founder command line.** `src/server/admin/cli.ts` (`npm run admin -- <command>`) calls the admin API with the secret key and an authenticator code prompt, starting with `referrals void <subscriber-id> --reason` and `unvoid`. Later tickets add their commands to it. It never connects to the database directly.
- **What a void removes.** A voided edge leaves the referrer's confirmed count, the public leaderboard snapshot and the export's active set.
- **Giveaway entries.** Before the draw snapshot is committed, a void also voids that edge's giveaway referral entry through the existing entry-void path, and an un-void restores it. After commitment, the draw is never touched (E9-05's precedent).

**Acceptance criteria:**
- **A voided referral counts nowhere**, asserted over every consumer of the confirmed count (counter repair included). It is kept with its reason, actor and time
- An un-void restores every count exactly, and a void or un-void with no reason is refused
- **Every void and un-void writes the audit log with before and after values**
- The command line refuses to run without the authenticator code, and holds no credential on disk
- After snapshot commitment, a void changes nothing in the draw and still reproduces it

**Tests:** Void and un-void round-trip across every count · reason and actor enforcement · audit records · the giveaway entry before and after commitment · the admin route registry reconciliation · the command line against a test server.

**Founder decisions (2026-11-21):**
1. **A void or un-void is refused while the referrer is disqualified, being erased or erased; the founder reverses a disqualification before voiding or un-voiding one of its referrals.** E5-05's disqualification and reversal code is unchanged: a disqualification voids only entries not already voided and its reversal restores only the entries it voided, so a void made before a disqualification survives its reversal, and refusing voids during one keeps the reversal exact. A void of a rejected edge is also refused, since it already counts nowhere. Add one integration test to `test/referral-void.test.ts`: void a referral, disqualify the referrer, reverse the disqualification — the edge stays voided, its giveaway entry stays voided, and `confirmed_referrals` equals the non-voided confirmed edges; then un-void, and the entry and count are restored. As built in 694245a (`src/server/referral/void.ts`); described in `docs/features/admin.md`, `docs/modules/referral.md` and `docs/ops/runbook.md`. (Accepted under the founder's standing rule for high-confidence recommendations, D-045.)

**Docs:** `docs/features/admin.md` · `docs/modules/referral.md` · `docs/features/giveaway.md`

### E11.7-03 — The coupon ladder and wave 1 replace the milestone tiers
**Model:** Opus 5.5 — Extra High · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** backend
**Why this model:** this rewrites the campaign's reward rules under its central anti-fraud invariant. A path that settles a coupon, or a recalculation that drifts from the edges, undoes the campaign's economics.

**Build:**
- **The ladder replaces the tiers.** Replace ADR-025's milestone tiers with the coupon ladder of `docs/features/partner-programme.md#the-referrer-coupon-ladder-members-and-partners`, as configuration:
  - coupons unlock at 3, 21 and 39;
  - each coupon steps by 5% every 3 referrals, up to 30%;
  - there are three coupons;
  - the expiry is five years after the configured public-launch date, which defaults to 2027-09-01 (2027-10-01 since the founder's 2026-11-22 decision, Epic E11.7 decision 1).
- **The coupon table.** Create `referral_coupon` (owner, coupon number, percent, state, expiry basis) as **derived state**. It is recomputed from non-voided confirmed edges inside the same transaction as every confirmation, void and un-void, and by the daily repair job. **Its only states here are `held` and `void`.**
- **Retire the old reward.** Retire the tier-1 15% discount and the wave upgrade. Existing `milestone_award` rows are voided with the reason `ladder_replaced` and are never deleted.
- **Wave 1.** A member with 3 or more confirmed, non-voided referrals is in wave 1, recalculated on every change up to handoff. Partner-based wave 1 is added by E11.7-07.
- **Amend ADR-012 and ADR-025.**
  - ADR-012: coupons are held until any one of the holder's confirmed referred friends places a first order, and the five-year expiry replaces the 90-day deadline.
  - ADR-025: the ladder replaces the tiers.

**Acceptance criteria:**
- **No code path moves a coupon to `settled`**, asserted by enumerating every transition, as E4-06's test does
- **A seeded property test over generated sequences of confirmations, voids and un-voids** asserts that the coupon state always equals the ladder computed from the current non-voided count
- The table cases match the founder's figures exactly: 3 = 5%, 18 = 30%, 21 = coupon 2 at 5%, 36 = 30%, 39 = coupon 3 at 5%, 54 = 30%, and 60 changes nothing
- **Dropping below a threshold through voids lowers the coupon or voids it, and drops wave 1 below 3**. Un-voiding restores both
- No `milestone_award` row is deleted, and the retired ones carry `ladder_replaced`
- Changing a threshold or the step in configuration needs no migration
- The handoff export (E11-06) carries every coupon as `held`, with its percent and computed expiry

**Tests:** The transition enumeration · the seeded property test · the founder's table cases · void-driven decrease and restore · wave 1 at the threshold · retired awards · configuration change without migration · the export fields.
**Founder decisions (2026-11-17):**
1. **D1: the first 1,000 verified members stay in wave 1.** In the founder's words: "Yes keep this. First 1000 users gets into wave 1, with early access in July 2027 no matter if they have reached the other reward for it. All other users after 1000 needs to reach the other referral reward to get early access in July 2027." Keep ADR-025's first signup-order band (verification order 1–1,000 → wave 1) unchanged. A member is in wave 1 when any one of these holds:
   - they are among the first 1,000 by verification order, which never changes;
   - they have 3 or more confirmed, non-voided referrals;
   - they are an active partner (E11.7-07);
   - they signed up through an active partner (E11.7-07).

   Every member after the first 1,000 reaches wave 1 only through one of the other three. The first-1,000 place is recorded as its own reason, so a later void never removes it. *(Founder decision.)*

**Founder decisions (2026-11-21):**
1. **D-047 Q1: the E11.5-12 claims audit is split by ownership. This ticket rewrites only its four `docs/modules/referral.md` assertions; the copy assertions stay for E11.7-04.** Those four assertions pin documentation that this ticket made untrue: "Tier 1 — 3 confirmed referrals", "= 15% launch discount", "(15% / 25%) are confirmed production values" and "qualification deadline 90 days after store launch". The rewrite makes the audit check that `docs/modules/referral.md` states the configured coupon ladder instead. The landing, verification, `/me` and email copy, and the test's assertions on that copy, are unchanged here. E11.7-04's Build replaces that copy, so E11.7-04 rewrites those assertions too. Until E11.7-04 merges, `main` still renders the old reward copy; E11.7-04 runs next. The audit is not weakened: every assertion still checks a statement against configuration. *(Accepted under the founder's standing rule for high-confidence recommendations; the founder did not review it in person.)*
2. **D-047 Q2: the handoff export recomputes every verified subscriber's coupons and wave before its snapshot.** `exportHandoff()` (`src/server/subscriber/handoff.ts`) gains a pass after its existing void passes and before `openHandoffSnapshot()`. The pass works like this:
   - It pages through every verified subscriber by ID, keyset-paged, at most 1,000 per batch, and calls `recomputeReferralRewards()` for each under the subscriber's row lock, as the daily repair does.
   - It writes an audit record, `handoff.rewards_recomputed`, with the handoff actor and the before and after coupons and access window, for each subscriber whose coupons or access window change.
   - It returns the number changed in the handoff counts.

   This guarantees that the exported coupons and wave-1 groups match the configured ladder. The first-1,000 place is never removed. The daily repair, its 1,000-per-run cap and E4-09's batch-cap test are unchanged, and the handoff rehearsal is unchanged. Update `docs/modules/referral.md`, `docs/data/model.md` and `docs/architecture/fallbacks.md`: the sentence saying the handoff exports coupons as stored now says the handoff first recomputes everyone. This adds one test to the Tests line: **the handoff recompute** changes the configured ladder after confirmations, with more verified subscribers than one batch. It then asserts that every exported coupon and wave group matches the new ladder, including a referrer beyond the first batch; that no batch exceeds 1,000; and that each changed subscriber is audited. It must fail if the pass is removed. *(Accepted under the founder's standing rule for high-confidence recommendations; the founder did not review it in person.)*

**Named test rewrite (founder-authorised 2026-11-21):** `test/e11-04-claims-audit.test.mjs`, "E11.5-12: every rendered reward figure matches the referral configuration and its documented source". The four `assert.match` calls on `docs/modules/referral.md` (Tier 1 at 3, the 15% launch discount, the 15% / 25% confirmed production values and the 90-day qualification deadline) are replaced, because E11.7-03 retired that reward. The replacements assert that `couponLadder` equals the founder's figures (unlocks 3, 21 and 39, a 5% step every 3 referrals, a 30% maximum, five years after a 2027-10-01 public launch; the date was 2027-09-01 until the founder's 2026-11-22 decision) and that `docs/modules/referral.md` states those same figures. They also assert that the referral module no longer states the 90-day qualification deadline or calls 15% / 25% confirmed production values. Every other assertion in the test stays as it is: the `milestoneTiers` check, the rendered landing tier checks, the 90-day held-window checks across the four copy files and the held sentence. E11.7-04 rewrites those when it replaces the copy (D-047).

**Docs:** `docs/features/partner-programme.md#early-access-and-rewards-founder-2026-11-17` · `docs/architecture/adr/012-reward-gating.md` · `docs/architecture/adr/025-campaign-configuration.md` · `docs/modules/referral.md`

### E11.7-04 — Showing the ladder: `/me`, verification, the landing page, emails and the privacy policy
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** `referral.enabled` · **Area:** frontend

**Build:**
- **Copy.** Replace every statement of the old reward with ladder copy filled from configuration. That covers:
  - the landing page's "What you get" referral card;
  - the verification success card;
  - `/me`'s referral status;
  - the referral status and milestone emails;
  - the weekly update;
  - the privacy policy's description of rewards.
- **Progress line.** `/me` shows progress in the founder's form: "Coupon 1: 30% · Coupon 2: 10% · 2 more confirmed referrals to 15%."
- **Honesty about held coupons.** Every surface states plainly that coupons are usable once one of the member's friends places a first order (ADR-012's messaging rule), and how long they last.
- The founder approves the wording in this ticket's pull request.

**Acceptance criteria:**
- **No surface still states "15% off at 3 referrals" or a wave upgrade**, asserted by a scan of the copy layer, the content files and the rendered pages
- Every figure in the ladder copy comes from configuration, and changing the configuration changes the copy
- **Every coupon mention carries its first-order condition**
- The E11-04 claims checks and the forbidden-copy scan pass, and the final-design layout checks still pass on the changed surfaces

**Tests:** The old-reward scan · configuration-driven copy · the held-condition assertion on every surface · layout checks on the landing, verification and `/me` pages · email rendering for the changed templates.
**Founder decisions (2026-11-17; month amended to September 2027 by the founder on 2026-11-22, epic decision 1):**
1. **Every member's `/me` page says plainly whether they get early access in September 2027, and if not, exactly what earns it.**
   - A member in wave 1 sees that they are in wave 1 with early access from September 2027, and why: one of the first 1,000, 3 confirmed referrals, a partner, or joined through a partner.
   - A member not in wave 1 sees that they do not yet have early access, and how many more confirmed referrals they need. For example: "2 more confirmed referrals and you get early access in September 2027."
   - The partner dashboard (E11.7-09) shows the same line.
   - The only scarcity wording allowed is the founder-approved line in `docs/prerequisites/valstara-prelaunch-growth-decisions.md`, and only while it stays true: "Some high-demand products have limited supply. Early access members get first pick."
   - **No stock counts, no countdowns, and no implication that the public launch will be empty** (ADR-024, `AGENTS.md`).

   The figures come from the member's own state and the configuration. *(Founder decision.)*

**Founder decisions (2026-11-22):**
1. **The weekly update needs no change: it states no reward, so there is nothing to replace.** The weekly email (`src/server/email/weekly-template.ts`, `emailCopy.weekly` in `src/copy/email.ts`) carries only the leaderboard snapshot and the `/me` link, and never stated the retired 15% discount or a wave upgrade. The Build's "replace every statement of the old reward" is therefore met for it without a change, and the old-reward scan over `src/copy/` (`test/ladder-copy-surfaces.test.mjs`) asserts it stays that way. The weekly gains no per-recipient ladder, early-access or coupon line; its payload stays the snapshot ID and a status-token ID (`docs/features/email-campaign.md`), and `/me` carries the member's own progress. (Accepted under the founder's standing rule for high-confidence recommendations, D-048.)

**Founder decision (2026-11-24): the early-access fact shows the short month.** Asked how `/me`'s "Early access" fact should fit "September 2027", which wrapped where "July 2027" fitted, the founder answered: "Show \"Sep 2027\" there", and then "You can switch to SEP 2027." The fact's value is the short month from configuration (`earlyAccessMonthShortLabel`, "Sep 2027"), set like every other fact value; the smaller type step D-049 gave the full month is removed. Every sentence keeps the full month ("early access from September 2027"), and the transactional emails print the same fact value, because they share `presentReferralStatus` with `/me`. *(Founder decision.)*

**Docs:** `docs/brand/copy-rules.md#claims-that-must-stay-true` · `docs/features/member-status.md` · `docs/features/referral.md`

### E11.7-05 — The programme page and the partner application
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `partners.enabled` · **Area:** backend
**Why this model:** a public write route that creates personal data, and possibly a member, for an unverified email address.

**Build:**
- **Register `partners.enabled`** (default on).
- **`/partners`** is the programme page, from a content file covering the brief's §3.11 points, with the commission terms and the positioning line of the founder's 2026-11-22 decisions (epic decisions 2 and 3) in place of the brief's "12 months", "founding partners keep the founding terms" and "about double what the large marketplaces pay".
- **`/partners/apply`** is the application form with exactly the brief's §3.2 fields. Its country of residence is a plain dropdown.
  - Create `partner` with the application fields and the statuses of the lifecycle, with its checks, permissions and indexes.
  - The route verifies Turnstile first and is rate-limited.
  - The code is checked on submit (E11.7-01). A refused code returns the form with the reason and alternatives.
- **Confirmation.** Submitting emails a confirmation link (token purpose `partner_application`). Confirming it is the double opt-in for someone not yet on the waitlist, and creates or links the member record for that email. **Only confirmed applications reach `applied`.**
- **Email.** The "application received" email.
- **Country.** Amend ADR-026: country of residence is collected from partner applicants only, for the partner contract.
- **Retention.** Rejected and unconfirmed applications have their personal fields purged after 90 days (configurable) by the existing purge-job pattern.
- **Docs and scans.** Disclose the fields, the purpose and the retention in the privacy policy and `docs/data/model.md`. Add `partner` to the E9-05 export and erasure. Add the brief's banned words to the forbidden-copy scan.

**Acceptance criteria:**
- **Turnstile is verified before anything else, and the route is rate-limited.** An unconfirmed application is never listed for review and never creates a confirmed member
- **Exactly the brief's fields are collected**, with no address, phone, payout or tax field, asserted against the schema
- A refused code returns the form with the entered values kept and the alternatives shown, with no JavaScript
- **A student ambassador needs a university; a business name stays optional**
- The country is stored for the partner only and appears in no analytics event
- The DSR export and erasure reconcile with the new table, and the retention purge runs batch-capped
- A planted banned word in partner copy fails the forbidden-copy scan
- Flag off shows an honest "applications are paused" message and accepts nothing

**Tests:** Turnstile-first and rate limit · the field schema · each conditional rule · the refused-code round trip without JavaScript · confirmation creating or linking a member · unconfirmed expiry · DSR reconciliation · the purge · the forbidden-copy red path · flag off.

**Founder decisions (2026-11-22):**
1. **Submitting an application finds or creates a `pending` subscriber for the normalised email, and the confirmation token and its email are bound to that subscriber.** Submit runs the same domain screen and fraud signals as signup, and treats an existing row as signup does: a `pending` or `verified` subscriber is linked, and any other status gets the same neutral response with no mail. The `partner_application` token and its email use the existing `verification_token` and `email_send` tables unchanged; both keep `subscriber_id NOT NULL`. Confirming verifies a `pending` subscriber through the existing verification completion, links a `verified` one unchanged, and moves the application to `applied`. Subscribers created by an application are left out of the waitlist verification reminder ladder, because they receive the application's link instead, and expire through the existing 30-day pending sweep. An unconfirmed application therefore never creates a confirmed member. (Accepted under the founder's standing rule for high-confidence recommendations, D-050.)
2. **A member created by an application is identical to a waitlist signup, and the application form says so.** On confirmation it gets what every verified member gets: a referral code, a verification-order wave, a giveaway base entry while `giveaway.open` is on, and the welcome email with the `/me` link. The application form states that confirming joins the waitlist and enters the giveaway, and carries the signup form's "Open to people aged 18 and over.", "No purchase necessary." and giveaway rules link, from the copy layer. This is copy only: no field is added, so "exactly the brief's fields" still holds. It keeps every giveaway claim matching the rules page (ADR-026, `docs/brand/copy-rules.md#claims-that-must-stay-true`). (Accepted under the founder's standing rule for high-confidence recommendations, D-050.)
3. **The requested code is not reserved in the `referral_code` registry at application.** Submit checks it with the E11.7-01 rules and stores it as `requested_code` on `partner`; a refused code returns the form as the Build says. No uniqueness constraint is placed on `requested_code`. E11.7-05 writes no `referral_code` row: E11.7-06's `approve <id> [--code]` inserts it, re-running the rules, so a code taken since submission is refused there and changes nothing. Erasure in this ticket clears `requested_code` with the other personal fields. The planning default "An erased partner's code is deactivated and never reissued" moves from E11.7-05 to E11.7-06, the ticket that registers partner codes, and this ticket updates the planning-defaults table in `docs/features/partner-programme.md` to say so. This settles the question D-044 left with E11.7-05/07. (D-050.)
4. **"Application received" is a second email, separate from the confirmation link.** The confirmation-link email (token purpose `partner_application`) is sent on submit. The "application received" email is sent once the application reaches `applied`, at confirmation. Each has its own business key, and both follow hard rule 5: one email per business key, with suppression re-checked at dispatch. (D-050.)
5. **A refused application returns the submitter's own typed email in its form, with one narrow exemption in the E11-05 route-shape guard.** The AC's "entered values kept" includes the email field. Every echoing outcome reads `values` from the submitted form only (`readPartnerApplicationValues`), never from stored data; the accepted answer carries no values, so it stays identical for new and known addresses; the response is `private, no-store`. This is the submitter's own input returned in the response to their own POST, not another person's data (hard rule 11; E11-05's acceptance criterion). The exemption covers only the expression `values.email` in `src/pages/partners/apply.astro` and extends to no other page or expression. (Accepted under the founder's standing rule for high-confidence recommendations, D-051.)

**Named test rewrite (founder-authorised 2026-11-22):** `test/e11-05-route-shapes.test.mjs`, test "E11-05 generates the registered API inventory and rejects personal fields in public response shapes": `astroResponseShape` exempts the expression `values.email` in `partners/apply.astro` from the `personalValue` assertion, beside the existing `dsrCopy.email` exemption on `dsr.astro`. Every other expression on that page, and every page, stays under the `personalValue` and the personal-alias assertions unchanged. (Accepted under the founder's standing rule for high-confidence recommendations, D-051.)

**Founder decisions (2026-11-28):**
6. **Acknowledge durable partner-form receipt before membership processing (D-089 Q5 A).** For both forms keep Turnstile first, the existing outage policy, flags and rate limits, and membership-independent field, domain and code refusals. Preserve the native form values and alternatives on refusal. After preflight, use the same 500 ms minimum response policy from the start of intake, independent of eligibility. Return each form's existing conditional acknowledgement after durable intake or an idempotently recognised duplicate. Use the generic unavailable response for intake failure, independent of membership. Store only validated application fields or the normalised recovery address, plus the minimum timing, deduplication and abuse-control evidence. Disclose in `/privacy`: “We temporarily keep the details you submit to request a partner application or a replacement dashboard link so we can process your request or retry it if processing is interrupted. We use these details to take steps you request before a partner contract or to provide access under your existing contract. We delete the temporary request when processing finishes, and within 24 hours of receipt.”

   Process through bounded existing maintenance with one initial attempt and at most four transient retries after 1, 5, 30 and 120 minutes, within a 24-hour lifetime. Recheck flags, freeze, erasure, suppression and eligibility before any applicable effects. Serialize against erasure, and commit membership, token, mail and completion atomically where they apply. Ineligible work completes silently. Purge payloads on completion, erasure or expiry, with a sanitised operations alert on exhausted transient retries. Include queued requests in own-data export and purge, prevent replay or concurrent workers from duplicating effects, and drain or expire intake by full freeze. Keep current token semantics, verification, rewards and dispatch suppression. Prove equivalent status, acknowledgement, headers and timing policy even with deliberately slow or failed eligible work, and prove durability, restart, concurrency, retention and flag-off paths.

**Docs:** `docs/features/partner-programme.md` · `docs/architecture/adr/006-turnstile.md` · `docs/architecture/adr/026-global-giveaway-hong-kong-law.md` · `docs/legal/compliance.md`

### E11.7-06 — Founder review, contract tracking and lifecycle commands
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** every state change here is a human decision about a person, and each must be audited and reversible where the lifecycle allows.

**Build:** Admin routes in the E5-03a registry, plus founder commands:
- `partners list [--status --type --since] [--stale]` (stale: more than 14 days in `applied`, `approved` or `contract_sent`, configurable);
- `partners show <id>`, including flagged referrals and last activity;
- `approve <id> [--code]`, `reject <id> [--template]`;
- `contract-sent <id>`;
- `contract-signed <id> --date --version [--reference]`, which moves the partner to `active`;
- `pause`, `terminate`, `reactivate`;
- `set-type`;
- `note`;
- `partners export` (CSV of partners and referrals, streamed and batch-capped, which is also the quarterly Brevo import file).

Also the "approved" and "rejected" emails, and a database check that only the documented lifecycle transitions are allowed.

**Acceptance criteria:**
- **Only the documented transitions succeed**, enforced by the database and asserted for every pair
- **Every command writes the audit log with the actor and the before and after values**
- `approve --code` re-runs the code rules, and a refused code changes nothing
- `contract-signed` records the date, version and reference, and sets `active`
- The export is streamed in pages of at most 500 rows and is audited with its row count. It contains the columns the founder imports into Brevo, and no referred person's email
- Every command refuses without the authenticator code

**Tests:** The full transition matrix · the audit records · the code re-check · contract fields · the stale filter · the export's columns, paging and audit · authentication refusal.

**Founder decisions (2026-11-22):**
1. **The database allows exactly eleven partner status transitions.** They are: `unconfirmed`→`applied` (E11.7-05's confirmation), `applied`→`approved`, `applied`→`rejected`, `approved`→`contract_sent`, `approved`→`rejected`, `contract_sent`→`active`, `contract_sent`→`rejected`, `active`→`paused`, `active`→`terminated`, `paused`→`active` (`reactivate`) and `paused`→`terminated`. Every other pair, including any move out of `rejected` or `terminated`, is refused by the database. This ticket's trigger replaces migration 0062's guard trigger, and the transition-matrix test asserts all 64 pairs of the eight statuses. An approved or contract-sent partner whose contract is never signed is closed with `reject`: it is an application that did not go ahead. It then gets the existing 90-day personal-data purge, and the person may apply again. A code registered at `approve` stays in the registry, inactive and never reissued. A paused partner is terminated directly, without being reactivated first. `docs/features/partner-programme.md#partner-lifecycle` lists the eleven transitions. (Accepted under the founder's standing rule for high-confidence recommendations, D-052.)
2. **`reject <id> --template` sends the one "rejected" email; `reject <id>` without it sends none.** No other rejection template exists and the flag takes no value. The email has its own business key and follows hard rule 5. The audit record states whether the email was queued. (Accepted under the founder's standing rule for high-confidence recommendations, D-052.)
3. **`partners export` is one CSV with one row per contracted partner, for the quarterly Brevo import.** Rows: partners in `active`, `paused` or `terminated` whose personal data is not purged, leaving out any whose address is suppressed. Columns, in this order: `EMAIL`, `EXT_ID`, `PARTNER_ID`, `FULL_NAME`, `STATUS`, `PARTNER_TYPE`, `CODE`, `CONTRACT_SIGNED_AT`, `CONTRACT_VERSION`, `CONFIRMED_REFERRALS`, `PENDING_REFERRALS`, `MARKETING_CONSENT`. `EXT_ID` is the linked subscriber's `email_normalised`, the external ID the Brevo contact sync already uses, so the existing erasure, which deletes the Brevo contact by `ext_id`, also removes an imported partner contact (`docs/modules/email.md`, `docs/legal/compliance.md`). The export holds no country, no application answers, no notes, and no referred person's email or other data. It is streamed in pages of at most 500 rows and audited with its row count. The privacy policy's partner row is amended to disclose that contracted partners' contact details and programme counts are imported into Brevo for programme updates. The founder approves that wording in this ticket's PR. E11.7-09 later filters the rows by the partner's email preference. (D-052.)
4. **The smaller command details are as follows.** (a) `--since <date>` filters on `applied_at`. (b) "Last activity" in `partners show` is the latest signup or confirmation among the partner's referrals; the partner's own status changes do not count. (c) `set-type student_ambassador` requires `--university` (1–200 characters, as the existing `partner_university` check allows) and is refused without it. Other types take no `--university` and leave the stored fields as they are. (d) `partners list` and `partners show` each write an audit record of the read, with the filters and row count or the partner's id, and no personal data. (e) `note <id>` replaces a single notes field of 1–2,000 characters. It is refused if the text holds an email address or IP address, as void reasons are. The audit record stores the length and SHA-256 of the before and after text, never the text. The notes field is personal data: it is cleared by the purge and erasure (and added to the purged-fields check), included in the data-request export, and disclosed in the privacy policy and `docs/data/model.md`. (D-052.)
5. **The partner privacy notice names performance of the partner contract for processing necessary to administer the signed agreement.** In `src/content/privacy.md`, set the partner row’s basis cell to “Steps taken at your request to review your application and prepare the contract, and processing necessary to perform your partner contract”. Mirror that distinction in `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing` and retain the D-052 Q3 Brevo disclosure. At the PR wording review, document the basis for the quarterly Brevo import and updates by purpose, including the fields needed and the reason for including any paused or terminated partners. Apply ADR-027’s current marketing-consent rule to promotional broadcasts. Any change to D-052’s export scope requires a separate founder decision. (D-053.)

**Named test rewrite (founder-authorised 2026-11-22):** `test/document-pages-rendered.test.mjs`, “no content file changed: every recorded file is byte-identical”: update only the expected SHA-256 for `src/content/privacy.md` to match the founder-approved wording. Preserve the file-existence and byte-equality assertions and every other recorded hash.

**Founder decisions (2026-11-22, continued):**
1. **Defer the quarterly partner CSV and Brevo import until the founder approves a workflow that enforces confirmed erasure.** This puts the `partners export` command, its CSV endpoint and the quarterly dashboard upload in D-052 Q3 on hold. The current export implementation and its tests stay in work in progress. Do not release the route or command, upload any previously generated partner CSV, or publish the quarterly-import disclosure as an active practice while the hold applies. E9-05's signed-confirmation commit remains the cutoff. Before release, prove that a fresh export excludes erasure-pending and erased subjects and that a file generated before confirmation cannot cause a Brevo upsert after confirmation, including an import already in progress. Preserve the existing columns, paging, audit and authentication test requirements. Keep E11.7-06 blocked until the founder approves the workflow or separately authorises a split for the lifecycle commands. This decision changes no register order or QA gate. (D-054.) *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The founder approves an automatic partner sync to Brevo that enforces confirmed erasure, built in this ticket. The manual quarterly CSV upload is retired.** This is the approved workflow item 1 waits for. It lifts D-054's hold and its instruction to keep E11.7-06 blocked. Build the whole ticket, the lifecycle commands included, with no split. It reverses the 2026-11-17 effort cut of the Brevo partner list sync (`docs/features/partner-programme.md`), and it is the separate founder decision on D-052's export scope that item 5 requires.
   (a) **The sync.** A server module adds and updates eligible partners as contacts in a dedicated Brevo partner list. It uses the existing Brevo account, key and contact API, adds no new service, and refuses to run without a configured partner list ID. Each contact is keyed by `ext_id`, the linked subscriber's `email_normalised`, so erasure's existing delete by `ext_id` removes it. It carries D-052 Q3's fields as contact attributes, with D-052 Q3's eligibility: `active`, `paused` or `terminated`, personal data not purged, address not suppressed. A partner who stops being eligible is removed from the partner list on the next run. The sync runs automatically alongside the existing Brevo contact sync, in batches of at most 500, and records only successful applications so a failure is retried. A failure alerts the same way as the existing sync. The founder command `partners sync-brevo` runs it on demand: it refuses without the authenticator code and is audited with its counts and no personal data. The sync sits behind its own registered flag, default off, and the flag-off path is tested.
   (b) **Erasure.** A subject whose erasure is pending or complete is never eligible, and E9-05's signed-confirmation commit is the cutoff. The sync holds the shared subscriber lock (`docs/modules/email.md`) through each provider upsert, and re-reads erasure-pending, erased and suppressed status inside that lock. An erasure confirmed before or during a run therefore prevents that subject's upsert. An upsert already in flight finishes before the erasure can commit, so the erasure's Brevo delete removes it. Tests under real concurrency against a real database prove that a fresh run excludes erasure-pending and erased subjects, and that an erasure confirmed while a run is in progress leaves no Brevo contact for that subject.
   (c) **The CSV.** `partners export` and `GET /api/admin/partners/export.csv` stay as a review-only file, with the same columns, eligibility, 500-row paging, audit and authentication. They also exclude erasure-pending and erased subjects. The file is never uploaded to Brevo, and the docs describe it that way.
   (d) **Docs and wording.** Replace the quarterly import with the automatic sync in `src/content/privacy.md`'s partner row, `docs/legal/compliance.md`, `docs/features/admin.md`, `docs/features/partner-programme.md`, `docs/modules/email.md` and the flag registry (`docs/features/README.md#flag-registry`). Keep D-053's lawful basis and its treatment of paused and terminated partners. The founder approves the wording in this ticket's PR, as D-052 Q3 set.
   (e) **Tests.** In addition to the Tests line: the sync's eligibility and attributes · removal of partners who stop being eligible · batching and retry · the flag-off path · `partners sync-brevo` authentication refusal and audit · the two erasure proofs in (b) · the CSV's exclusion of erasure-pending and erased subjects.

3. **Ship the founder review and lifecycle commands with the review-only CSV. Defer the dedicated Brevo partner sync.** This scope split supersedes item 2's instruction to build the whole ticket and defers items 2(a), 2(b) and the sync-specific parts of 2(d)–(e). The signed-confirmation cutoff in E9-05 still applies. R1-B1 reproduced a contact being recreated after signed confirmation and fulfilment in a real PostgreSQL test with a simulated Brevo transport that received the upsert and lost the response. Resume the dedicated sync only under a separate founder-authorised plan change that establishes a verified provider-side ordering or cancellation guarantee for that case and proves the cutoff under real concurrency against a real database. Carry forward the deferred sync's requirements and tests, including a regression for a lost response after provider receipt. (D-056, Q1/R1-B1, accepted under the founder's standing rule for high-confidence recommendations.)
   (a) **Retained scope.** Keep the founder review, lifecycle, contract tracking, transactional emails and related safeguards, including deactivating an erased partner's code without reissuing it. Keep `partners export` and `GET /api/admin/partners/export.csv` per item 2(c), with D-052's contracted-partner eligibility and columns, suppression and pending/completed erasure exclusions, authenticator refusal, streaming in pages of at most 500 rows, and the row-count audit. The CSV is for founder review only. Manual Brevo uploads remain retired, including previously generated files.
   (b) **Release boundary.** Remove the deferred sync implementation from this release, including its scheduled pass, operator command and route, flag, configuration, persistence and sync-specific audit actions. Preserve the existing Brevo marketing contact sync, signed-erasure flow and current-consent check at promotional dispatch under ADR-027. Keep every test on the original Tests line and the CSV erasure-exclusion tests from item 2(e). Sync-only tests move with the deferred work. Keep existing QA gates and ticket order.
   (c) **Docs and wording.** Describe the review-only CSV, retired uploads and the deferral in the relevant feature and operating docs. Remove current-practice claims about partner uploads, the dedicated list, sync state and retries from the partner privacy notice and processing record. Keep D-053's application and contract lawful bases and founder PR wording review. The D-053 named test rewrite still applies only to the expected `src/content/privacy.md` hash. E11.7-09 retains its partner email-preference settings. Those settings do not enable or depend on the deferred sync.

**Docs:** `docs/features/admin.md` · `docs/features/partner-programme.md#partner-lifecycle`

### E11.7-07 — Activation: `/r/{CODE}`, partner attribution and retroactive attribution
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `partners.enabled` · **Area:** backend
**Why this model:** activation changes past attribution and grants entitlements in bulk, and the URL it creates is permanent.

**Build:**
- **Activation.** On `active`, the partner code goes live in the registry, the partner's member code resolves to the same partner identity, and the welcome email is sent. The welcome email holds the dashboard link, the code, the link, the asset kit and the three-step checklist.
- **`/r/{CODE}`.** An active code redirects (302) to `/?ref={CODE}`. An inactive, unknown or flag-off code redirects to `/` with no referrer.
- **The edge.** Extend `referral_edge` with `partner_id`, `attribution_method` (`link` | `code` | `retroactive`), and the welcome discount (`welcome_discount_pct`, fixed at signup, null for non-partner edges), with their checks. A signup through an active partner's code is a partner edge.
- **The welcome discount** is 10%, 15% or 20% from the partner's confirmed count at that moment, with the 15% floor for a `student_ambassador`.
- **Wave 1** goes to the partner while active, and to every friend of a partner edge unless that edge is voided.
- **Retroactive attribution.** At activation, a batch-capped job marks every confirmed edge the member referred before approval as `retroactive`. It sets each friend's welcome discount from the partner's confirmed count at that friend's original signup, and gives those friends wave 1.
- **Paused or terminated partners.** Their partner code and `/r/` stop attributing. Their member code keeps working as a plain member referral, with no partner perks.

**Acceptance criteria:**
- **`/r/{CODE}` never records a referrer for an inactive code**, and an active one reaches the existing signed capture unchanged
- **The welcome discount is fixed at signup and never changes afterwards**, except that voiding the friend's own edge removes it. Asserted across later ladder changes
- The 10/15/20 boundaries at 20/21 and 38/39 and the ambassador floor match the founder's rules exactly
- **No non-partner edge ever carries a welcome discount**
- Retroactive attribution is idempotent and batch-capped, and reproduces each friend's discount from the historic count
- Pausing changes no past attribution and no fixed discount

**Tests:** `/r/` for active, paused, terminated, unknown and flag-off · the discount boundaries and floor · fixed-at-signup across later changes · void removal · the no-discount-for-members assertion · retroactive idempotency and history · paused member-code behaviour · the welcome email.

**Founder decisions (2026-11-23):**
1. **Move the complete partner welcome email and its test from E11.7-07 to E11.7-11.** Accepted under the founder's standing rule for high-confidence recommendations (D-057 Q1, option A). E11.7-07 activates the code and member-code attribution and runs retroactive attribution without sending an activation email. E11.7-11 sends the welcome once the E11.7-09 private dashboard and the E11.7-11 asset kit supplied under P10 are live. Include partners already active at that point through a batch-capped, idempotent catch-up, and send on subsequent activations for partners who have yet to receive the welcome. Use one business key per partner, the `partners.enabled` flag, and the existing dispatch suppression check. The email contains the working private dashboard link issued under E11.7-09's link rules, the partner's code and `/r/{CODE}` link, access to the live asset kit, and the three-step checklist from [`docs/features/partner-programme.md`](../features/partner-programme.md). The relocated test verifies the full email, no send before both destinations are live or while the flag is off, one send for an already-active partner across catch-up retries, one send on later activation, and suppression at dispatch.
2. **A surviving friend keeps their earned welcome discount and wave-1 place when the partner is erased.** Accepted under the founder's standing rule for high-confidence recommendations (D-058 Q2, option A). E11.7-07 preserves the friend's fixed discount and wave-1 eligibility as a friend-owned entitlement in the same transaction that anonymises the edge under [E9-05](#e9-05--data-subject-rights). Keep E9-05's clearing of both endpoints. The entitlement records only the friend and their two perks and contains no partner identifier, referral code or source-edge identifier. Preserve only perks already earned on an eligible, non-voided edge. The existing void rule continues to remove both edge-derived perks while the edge is linked, and independent wave-1 reasons remain in effect. Wave recomputation honours the retained entitlement. Include it in the friend's data-subject export and erase it when the friend is erased. Test partner erasure and replay against the database, asserting that the fixed discount and wave-1 place survive recomputation, an already voided edge grants nothing, both edge endpoints are cleared, the entitlement cannot identify the partner or edge, and the friend's own erasure removes it. [E11.7-14](#e117-14--the-attribution-export-and-the-hand-over-document) owns adding these entitlements as separate records to the JSON and CSV handoff for eligible verified friends, with no partner attribution, referral credit or commission. Welcome discounts on edge records remain limited to partner edges. E11.7-14 adds coverage to its schema, idempotency and hand-over reconciliation tests for the separate records and the absence of partner attribution.
3. **Record `contract-signed` and `reactivate` while `partners.enabled` is off, and defer programme activation effects until it is on.** The authenticated commands commit their existing audited transitions to `active` and `contract-signed` records the date, version and optional reference. While the flag is off, those transitions and any activation pass leave public partner-code activation, member-code partner attribution, retroactive edge changes and new partner-derived wave-1 grants deferred. `/r/{CODE}` continues to redirect to `/` without attribution, and existing attributions, fixed discounts and earned perks are preserved. Once the flag is on, resume the deferred effects automatically in batch-capped, idempotent catch-up, without rerunning either command. Recheck the flag and current partner and edge eligibility before applying deferred effects. A partner who is paused, terminated or erased cannot be made live by stale work. Apply the same confirmed, non-voided edge eligibility and original-signup discount calculation as normal activation. Test both commands with the flag off, including the contract record and lifecycle audits, the absence of deferred effects while off, and bounded catch-up after reopening that is safe to retry and respects subsequent lifecycle changes. Reconcile [the partner feature flag and lifecycle spec](../features/partner-programme.md#feature-flag) with the distinction between the recorded status and the deferred effects. D-057 continues to govern partner welcome email delivery and D-058 continues to govern earned perks on erasure. (D-059 Q1, option A.)
4. **Disclose the partner referral fields and the retained friend entitlement in the privacy notice in E11.7-07.** Under Epic E11.7 rule 7 and item 2 (D-058), update `src/content/privacy.md` and `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing` in the same PR as the schema, data-subject export and erasure changes. Describe the partner attribution fields and the friend-owned record of the fixed welcome discount and wave-1 eligibility that survives partner erasure. State what is recorded, its purpose, its lawful basis and its retention under the existing referral-processing and handoff rules, including removal on the friend's own erasure. The founder approves the public wording in the PR. Update the data model, the erasure documentation and the field inventory in `test/legal-pages.test.mjs` for the new fields and entitlement, preserving the reconciliation assertions. E11.7-14 retains ownership of the separate launch handoff records and their tests. (D-060 Q1, option A.)

**Named test rewrite (founder-authorised 2026-11-23):** `test/document-pages-rendered.test.mjs`, “no content file changed: every recorded file is byte-identical”: update only the expected SHA-256 for `src/content/privacy.md` to match the founder-approved notice. Preserve the file-existence and byte-equality assertions and every other recorded hash.

**Founder decisions (2026-12-07):**
1. **Use recorded event times for legacy welcome discounts and capture the exact confirmed count for new referred signups.** For an edge without a signup count, use the friend's original `subscriber.created_at` as the cutoff. Count the referrer's other confirmed edges with `confirmed_at` strictly before the cutoff, excluding edges voided at the cutoff. Reconstruct void intervals from `referral.voided` (`after.voided_at`), `referral.unvoided` (`audit_log.at`, paired to the same edge and `before.voided_at`), and any still-open `referral_edge.voided_at`. If a recorded un-void time precedes its paired void, treat the interval as starting and ending at the void time. A void at the cutoff excludes the edge, and an un-void at the cutoff leaves it excluded. This recorded-time convention governs legacy catch-up even when transaction visibility cannot be recovered. See [the void and un-void audit](../../src/server/referral/void.ts) and [the audit timestamp default](../../src/server/db/migrations/0001-initial-schema.sql). For each new referred signup, store only the ladder's confirmed, non-voided edge count as an immutable snapshot in the transaction that creates the edge, serialised with changes that affect that referrer's count. Capture it for eligible plain member edges that can later be attributed to a partner, including those created while `partners.enabled` is off. Use the existing ladder counting rules, including confirmed evidence retained after a referred person's erasure. Plain member edges carry no welcome discount. Use the snapshot for immediate partner attribution and later catch-up when present, including a count of zero. Keep the existing thresholds, ambassador floor, fixed-percentage and void rules. Extend the history tests to cover the recorded-time rule across a threshold, equal timestamps, a reversal timestamp earlier than its paired void, a void with no reversal, and idempotent retry. Use a real database to prove that signup and a concurrent count-changing write see the correct count on either side of their serial order, and that retroactive attribution of a new member edge uses its signup snapshot after the count changes. (D-061 Q1, option A.)

**Docs:** `docs/features/partner-programme.md` · `docs/architecture/adr/008-server-side-referral-attribution.md` · `docs/modules/referral.md`

### E11.7-08 — The typed referral code, and partner perks at signup
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `referral.enabled` · **Area:** frontend
**Why this model:** it changes the signup path, the site's most important conversion point, and amends the attribution ADR.

**Build:**
- **The toggle.** A collapsed "Have a referral code?" toggle in the hero form only, using native disclosure with no JavaScript, pre-filled from the signed `?ref=` capture. The sticky bar is unchanged.
- **Precedence.** The server reads the typed code. **A typed code beats the link's code.** An unknown typed code is ignored with a neutral note, and the signup still completes.
- **Perks shown.** The verification success page and the confirmation email state a partner-referred person's perks in the founder's form, e.g. "You joined through MAYA: early access from September 2027 and 15% off your first order."
- **Amend ADR-008.** A typed code is first-party form input read on the server. No cookie and no client-side attribution path.

**Acceptance criteria:**
- **Typed beats link, one referrer per signup, write-once**, all asserted
- An unknown or inactive typed code never costs a signup
- The toggle works with JavaScript disabled, adds no island, and passes the accessibility gate and the final-design layout checks at every width
- The perk line appears only for partner-referred signups, with the fixed discount
- The cookie and storage gate and the client-attribution scan still pass

**Tests:** Precedence cases · unknown and inactive codes · no-JavaScript submission · layout and accessibility · the perk line on the page and in the email · the attribution scans.

**Founder decisions (2026-11-23):**
1. **The no-JavaScript submission test exercises the native POST and the existing Turnstile rejection (D-062 Q1, option A).** With JavaScript disabled, open the native disclosure, type a referral code and submit the form. Assert that the POST carries the typed code and the real signup route returns HTTP 400 with `challenge_failed` for the missing Turnstile token. Keep the existing JavaScript notice and server-side challenge requirement in E3-05 and ADR-006. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **An unknown or inactive typed override completes signup without referral attribution (D-062 Q2, option A).** When the visitor replaces a signed link's prefill, the server uses the typed code in preference to the link. If that override is unknown or inactive, complete signup without a referral edge or partner perks and show the ticket's neutral note. An untouched prefill uses the E4-02 signed-link path and still requires a valid, unexpired capture. A missing, expired or tampered capture cannot turn that prefill into typed attribution. Cover both unavailable overrides and valid, expired and tampered untouched prefills in the precedence tests. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **Use the original canvas baseline with referrals off and test the enabled disclosure in both states (D-062 Q3, option A).** Keep the original canvas fixture values and run their assertions with `referral.enabled` off. With `referral.enabled` on, assert the hero's collapsed and expanded disclosure geometry at rest at 1440, 1024, 768, 390 and 320 px in light and dark, using the 1 px tolerance from the hero canvas tests. Assert the existing card width and padding, the disclosure's alignment and spacing from the form tokens, and the card height and downstream positions accounting for the disclosure's expected footprint in each state. Run the existing layout and accessibility checks at those widths, including keyboard operation, visible and unobscured focus, the labelled field, target size, and absence of clipped text or horizontal overflow. Document the enabled layout in `docs/brand/page-design.md` alongside the `Hero.dc.html` baseline.

**Named test rewrite (founder-authorised 2026-11-23):** `test/landing-hero-rendered.test.mjs`, “the text column matches Hero.dc.html at 1440, 1024, 768, 390 and 320, in both themes, at rest”: pin its canvas render to `referral.enabled` off and add separate enabled-state coverage as specified in D-062 Q3. Keep every existing box and card-finish assertion, including the card height, both themes, all widths and the 1 px tolerance.

**Docs:** `docs/architecture/adr/008-server-side-referral-attribution.md` · `docs/features/signup.md` · `docs/brand/page-design.md`

### E11.7-09 — The partner dashboard: private link, stats and settings
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `partners.enabled` · **Area:** security
**Why this model:** it renders one person's data with no session behind it, and its link must be revocable.

**Build:**
- **The page.** `/partners/dashboard?t=` with a `partner_dashboard` token that lasts 30 days.
- **One live link per partner.** **Issuing a link cancels every earlier one.**
- **"Send me a new link".** On the page, and as a public form taking an email address that verifies Turnstile first and is rate-limited. An unknown address gets the same response as a known one.
- **What it shows:**
  - link and code as large, selectable monospace text;
  - counts: confirmed, pending, voided;
  - signups per week, as a table;
  - a breakdown by survey category (survey v2);
  - the ladder and the current welcome discount in the founder's form;
  - the terms summary in the founder's 2026-11-22 terms (epic decision 2): 10% on orders from the customers they refer during the pre-launch campaign, from early access until one year after public launch; one level; the one-year founding rate lock; the contract date and version; and "Earnings start with early access in September 2027.", with no earnings figure.
- **Settings.** Display name, show-on-leaderboard (off by default) and non-essential email preferences, saved with the dashboard token under the precedent of `/me`'s actions (ADR-006).
- **Page hygiene.** `noindex` and `no-store`, no page-view emitter, excluded from the sitemap and disallowed in `robots.txt`.

**Acceptance criteria:**
- **A cancelled, tampered or expired link produces the identical response**, and a new link cancels the old one, asserted
- **No cookie, session or storage write is created**
- **The page shows only the bearer's own data, and never a referred person's email or identity**, asserted
- Counts exclude unconfirmed and voided signups, except in the labelled "pending" and "voided" figures
- The send-new-link form is Turnstile-first and rate-limited, with no enumeration oracle
- The accessibility gate passes, and the page loads no JavaScript beyond the shell islands

**Tests:** Link cancellation · tampered and expired equivalence · no cookie · own-data-only · the counts · the settings write · Turnstile, rate limit and enumeration equivalence · accessibility.

**Founder decisions (2026-11-23):**
1. **Keep the dashboard shell-only and offer replacement links from a separate form on the existing partner application route.** (D-063 Q1, option B; the founder corrected an accidental choice of option A on 2026-11-23. Nothing from option A applies: no in-page recovery on the dashboard, no Turnstile on the dashboard and no change to `scripts/ci/privacy-allowlist.json` or ADR-006. This supersedes the D-063 note that mentions a dashboard-only Turnstile allowance.) Replace the in-page one-click resend with a plain link from the dashboard and its invalid-link state to `/partners/apply?operation=dashboard-recovery`. That view takes only an email address and carries no dashboard bearer. Verify Turnstile first under [ADR-006](../architecture/adr/006-turnstile.md), rate-limit by hashed IP prefix and normalised address, and return the same acknowledgement with the same timing policy regardless of address eligibility. Load the existing Turnstile script there only while the recovery form renders, under the existing host, source-path and storage policy. The dashboard keeps its browser and page-hygiene criteria, including no page-view emitter, and sends `Referrer-Policy: no-referrer`. Save settings through a native same-origin POST on the dashboard using a separate, purpose-bound, single-use signed token issued only to an authenticated bearer and bound to that partner and their current dashboard link. It expires no later than that link. Consume it first under ADR-006, rate-limit the attempt and apply the settings write atomically with consumption. Replaying the token or replacing its parent link cannot apply a write. Reloading an eligible dashboard provides a fresh settings token. Keep the original Tests line and cover the recovery view, dashboard browser limits and settings token expiry, replay and replacement.
2. **Active and paused partners can open the private dashboard and receive replacement links, and termination ends both (D-063 Q2, option B).** Check current partner status when authorising private reads, settings writes and issuance. A terminated partner's previously issued link gets the same public response as a cancelled, tampered or expired link. A recovery request for an ineligible address gets the same public response as one for an eligible address and issues no link. Cover active and paused access and issuance, and denial of access, settings writes and issuance on termination. The existing referral and earned-discount behaviour on pause and termination stays as documented in `docs/features/partner-programme.md#partner-lifecycle`. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **Keep `Referrer-Policy: no-referrer` on the dashboard and allow a same-origin fallback only for its native settings POST (D-064 Q1, option A).** In `src/middleware.ts`, apply the D-010 exact-origin check first. If it fails, let the `POST /partners/dashboard` settings form through the guard only when the request has a valid `Host` under the D-010 check, `Origin` is the literal string `null`, and `Sec-Fetch-Site` is exactly `same-origin`. A missing `Origin` does not qualify. Requests that fail both checks receive the existing 403. The fallback grants passage through the origin guard only. The settings write still requires D-063's separate, purpose-bound, single-use signed token bound to the partner and their current dashboard link, with the existing expiry, partner-status, rate-limit and atomic-consumption requirements. Exercise this in the settings-write tests through the built server with a native form and JavaScript disabled. Cover rejection for a missing or foreign `Origin`, for a literal `null` origin with missing or different `Sec-Fetch-Site`, and for an attempted write without a valid settings token even when the fallback headers match. Keep D-010's existing cases. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
4. **Approve the exact E11.7-09 dashboard privacy disclosure before the pull request opens (D-065 Q1, option A).** The founder approves the two dashboard-related rows in `src/content/privacy.md` at commit `bed3428`. Cite this approval and the approved file SHA-256 in the E11.7-09 pull request. Any change to the approved disclosure requires fresh founder approval. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-23):** `test/e11-05-route-shapes.test.mjs`, “E11-05 generates the registered API inventory and rejects personal fields in public response shapes”: add exactly `partners/dashboard.astro` to the expected Astro POST inventory for the settings form. Keep exact inventory equality, every existing entry and every response-shape assertion.

**Named test rewrite (founder-authorised 2026-11-23, D-065):** `test/document-pages-rendered.test.mjs`, “no content file changed: every recorded file is byte-identical”: update only the expected SHA-256 for `src/content/privacy.md` to `12252e6ba7f80c6a6e4303afa69323579b58abb1a2f9002eb2c1bd92018c3fc0`. Keep the file-existence and byte-equality assertions and every other recorded hash.

**Founder decisions (2026-11-28):**
5. **Apply the shared durable intake and retry policy to dashboard-link recovery (D-089 Q5 A).** See [E11.7-05](#e117-05--the-programme-page-and-the-partner-application) for the policy approved for both forms.

**Named test rewrite (founder-authorised 2026-11-28):** `test/partner-dashboard.test.ts`, “Turnstile runs before flag, rate and normalisation; address and IP limits are independent and uniform”: replace the two exact sleep-call assertions with a common intake-floor assertion using an injected clock. Assert zero membership processing before acknowledgement and keep the link assertion after explicitly draining the worker. In existing application and recovery tests that inspect post-submit effects, drain the worker before inspecting those effects and preserve the existing outcomes. Extend the rendered recovery test and add the corresponding rendered application coverage for the slow and failed eligible cases.

**Docs:** `docs/features/member-status.md` · `docs/features/partner-programme.md#pages-and-surfaces` · `docs/architecture/adr/006-turnstile.md`

### E11.7-10 — The partner leaderboard
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `partners.enabled` · **Area:** backend

**Build:** An hourly, batch-capped snapshot of active partners ranked by confirmed, non-voided signups, using the E6-01 snapshot pattern. It is shown only inside the dashboard: the top 20 and the viewer's own rank. Every other partner appears by initials unless they opted in to their display name.

**Acceptance criteria:**
- **It is reachable only through a valid dashboard link**, with no public route
- Ranking excludes unconfirmed and voided signups
- A partner who has not opted in is never shown by name
- The snapshot is recomputed on schedule and served from cache

**Tests:** No public route · ranking with voids · the name opt-in · the snapshot schedule and cache.

**Founder decisions (2026-11-24):**
1. **Use the optional leaderboard display name as the sole source of initials (D-066 Q1, option A).** Explain in the dashboard settings before saving that other partners may see initials from the optional name even when the choice to show the full display name is off. Show a generic label if the optional name is blank or yields no usable initials. Show the full display name only with current opt-in. Keep the application name out of the leaderboard. See `docs/features/partner-programme.md#pages-and-surfaces` and `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing`. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **Serve cached ranks and counts with current eligibility and name settings checked on every authenticated render (D-066 Q2, option A).** Keep the hourly, batch-capped ranking and its timestamp in the snapshot, with internal partner references for the current checks. Read current eligibility, display name and opt-in in a bounded lookup for the cached rows being served, including the viewer's own rank. Omit ineligible rows and suppress a withdrawn full name on the first request after the change commits. A partner whose signed erasure confirmation has committed is omitted while erasure is pending and after erasure completes. Apply the same checks to the last good snapshot if refresh fails, and withhold rows whose current eligibility or name settings cannot be verified. Serve the remaining cached ranks and counts with their snapshot timestamp, without re-ranking or refilling on the request path. E11.7-13 can use the same snapshot as its source of rank. See `docs/features/leaderboard.md#edge-cases-and-error-states` and `docs/legal/compliance.md#2-lawful-basis-and-the-record-of-processing`. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **Show a generic leaderboard label for previously saved names until the partner confirms the name under the new disclosure (D-067 Q1, option A).** A name saved without the current disclosure version stays private to its owner in settings, even if full-name sharing was previously selected. For an earlier name, require a one-time, unchecked confirmation of the name under the new wording and a fresh selection to show the full display name. An email-preference save alone must not qualify a previously saved name. For a new name, saving the optional name under the disclosure qualifies it without a separate initials setting. Show this text next to the name field before save: “Saving a display name lets other partners see your initials on the leaderboard. They see your full display name only if you choose to share it. Clear the name and save to hide both.” Use “Use this name for leaderboard sharing” for the one-time confirmation. Bind the disclosure version to the signed settings token and record it with the name in the same transaction as the settings save and token consumption. A token from a form served before the disclosure change cannot apply a settings write. Use the existing expired-form response and let the partner reload through their current dashboard link. Leave earlier rows unversioned, with no backfill. Include the current disclosure version in the subject export and clear it with the name on withdrawal by clearing, purge or erasure. Apply D-066’s current eligibility and display checks to both fresh and retained snapshots. Test earlier names with both full-name settings, an email-only save, an old form submission, a qualifying save, and withdrawal against a retained snapshot, alongside the existing Tests line. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

   In `src/content/privacy.md`, replace only the partner dashboard settings row with the following founder-approved wording. Preserve the token-record row and the rest of the notice. Record the approved SHA-256 in `docs/legal/compliance.md` and cite it in the pull request.

   | Partner dashboard settings: your optional display name, the wording version saved with it, whether to show your full display name on the partner-only leaderboard, and your choice about optional partner programme emails | Other partners may see initials from a display name you save under this wording. They see your full display name only if you choose to share it. A name saved before this wording stays private until you confirm it in the dashboard. Clear your display name and save to hide both the name and initials. Optional programme emails are a separate choice. | The contract covers dashboard operation. Your consent covers sharing initials or your full display name and, separately, sending optional programme emails. | Until handoff or erasure. If you clear your display name, we remove it and its wording version. |

**Named test rewrite (founder-authorised 2026-11-24, D-067):** `test/document-pages-rendered.test.mjs`, “no content file changed: every recorded file is byte-identical”: update only the expected SHA-256 for `src/content/privacy.md` to match the approved revised file. Keep the file-existence and byte-equality assertions and every other recorded hash.

**Named test rewrite (founder-authorised 2026-11-24, D-067):** `test/legal-pages.test.mjs`, “the modelled personal-data fields reconcile to policy rows with purpose, basis and retention”: add the display-name disclosure version field to the existing `Partner dashboard settings` mapping. Keep exact schema equality, every existing mapping and all policy-row assertions.

**Docs:** `docs/features/leaderboard.md` · `docs/features/partner-programme.md`

### E11.7-11 — The asset kit: QR codes, message templates and the print flyer
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `partners.enabled` · **Area:** frontend

**Build:**
- **QR codes.** Server-generated PNG and SVG QR codes of the partner's `/r/{CODE}` link. Record the dependency (name, licence, why), which is server-side only.
- **Message templates** in content files, filled with the partner's code and link.
- **The flyer.** `/partners/dashboard/flyer?t=`, a print stylesheet for A4 and US Letter with the QR code, the code and the welcome perk.
- **Files.** The kit files under `public/partners/kit/` (P10) and the video links, both listed in one content file. It ships empty, and the downloads section stays hidden until it lists something (founder decision 2 below).

**Acceptance criteria:**
- **Every QR code decodes to exactly the partner's `/r/{CODE}` URL**, asserted by decoding in the test
- Templates contain the partner's own code and link and pass the copy rules
- The flyer prints on one page at both paper sizes, evidenced
- **No third-party request is made**, and the video links are plain links

**Tests:** QR decoding · template filling · print layout at both sizes · the third-party gate.

**Founder decisions (2026-11-24):**
1. **Run E11.7-11 after E11.7-14, unsplit, once P10 is supplied.** (D-068 Q1, option C.) The ticket keeps its full scope: the QR codes, message templates, flyer and the P10 kit files under `public/partners/kit/` with video links from a content file. It also owns the partner welcome email, its catch-up and later-activation sends and the relocated welcome-email test exactly as recorded under D-057 on [E11.7-07](#e117-07--activation-rcode-partner-attribution-and-retroactive-attribution); that test is part of this ticket's Tests line. No placeholder kit file ships. When P10 is supplied, record it in `docs/prerequisites/founder-prerequisites.md` with each file's sharing right.
2. **Build it without P10; the founder adds the files later** (founder, 2026-11-24, after D-068: "Build it, add files later"). This replaces decision 1's "once P10 is supplied"; the ticket keeps its place after E11.7-14 and is no longer blocked.
   - **The kit content file** lists each downloadable file (its path under `public/partners/kit/`, a title and the founder's recorded sharing right) and each video link (a title and a plain `https://` URL). It ships **with both lists empty**.
   - **Build-time validation:** every listed file exists, is an image or a PDF, and has a sharing right; every video link is a plain link that loads nothing on the page. A file under `public/partners/kit/` that the list does not name fails the build.
   - **An empty list renders nothing:** no heading, no empty state, no "coming soon". The QR codes, message templates and flyer are the live kit, and the partner welcome email (D-057) sends once they and the dashboard are live, without waiting for P10.
   - **Adding P10 later is a content change, not a ticket:** the founder commits the files, lists them in the content file and records each sharing right in `docs/prerequisites/founder-prerequisites.md`, through an ordinary pull request with CI.
   - **Tests added to this ticket:** the empty lists render no downloads section on the dashboard or the flyer page and no kit-files line in the welcome email; a planted listed file renders as a same-origin download; a listed file that is missing, of another type or without a sharing right, and an unlisted file in the folder, each fail the validation.
3. **The flyer prints the guaranteed minimum welcome discount as a floor, never the current value** (D-069 Q1, option C). A printed flyer outlives the ladder stage it was printed at, and the friend's discount is fixed at the friend's own signup ([the welcome discount](../features/partner-programme.md#the-friends-welcome-discount-partner-referrals-only)), so a current value can later overstate after a void or understate after growth. The flyer states "at least 10%" for a standard or creator partner and "at least 15%" for a student ambassador, from the existing discount rule at a count of zero; it shows no current count, stage or "now" figure. The dashboard keeps its current-value line, which re-renders. The flyer test asserts the floor for a partner above 21 confirmed referrals and for a student ambassador.

**Docs:** `docs/features/partner-programme.md` · `docs/brand/page-design.md`

### E11.7-12 — The auto-invite and the first-signup email
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `partners.enabled` · **Area:** backend

**Build:**
- **The auto-invite.** One email to a member when they reach 10 confirmed, non-voided referrals, **sent only to members who opted in to marketing** (ADR-027). Its link pre-fills the email on `/partners/apply`.
- **The first-signup email** to a partner on their first confirmed partner signup.
- Each email is one per business key, and suppression is re-checked at dispatch.

**Acceptance criteria:**
- **No auto-invite reaches a member without marketing consent**, and none is sent twice
- A void that drops a member below 10 neither re-sends the invite nor needs to retract it
- The first-signup email is sent once per partner
- Both render correctly in the E8-04 seed checks

**Tests:** The consent gate · once per business key · suppression at dispatch · rendering.

**Founder decisions (2026-11-24):**
1. **The auto-invite's link pre-fills the email field from its `email` query value, and D-051's exemption extends to that GET prefill only.** The invite links to `/partners/apply?email=<the member's own address>`, built when the email is rendered, so the queued payload holds no address. On a GET with no `token`, the empty application form shows the value through `values.email` only, and only when it is a well-formed address of at most 254 characters (`partnerApplyPrefillEmail`); anything else leaves the field empty. It fills no other field, looks up and stores nothing, authenticates nothing; the page stays `private, no-store` with `Referrer-Policy: no-referrer`, and the page-view beacon sends the path only. This returns the visitor's own link value to them, never stored data (hard rule 11). No other emailed link carries an address. (D-070.)
2. **The first-signup email is a transactional programme milestone, so the partner's optional-email setting does not govern it.** ADR-027 lists milestone updates as service messages; the setting governs the E11.7-13 digest and the D-052 export filter. (Accepted under the founder's standing rule for high-confidence recommendations, D-070.)
3. **The built defaults stand.** The auto-invite skips any member with a `partner` row of their own, in any status, purged included. The first-signup email counts every confirmed, non-voided edge credited to the partner, retroactive attribution included, and is queued only after the partner's welcome email is queued. (Accepted under the founder's standing rule for high-confidence recommendations, D-070.)

**Named test rewrite (founder-authorised 2026-11-24):** `test/e11-05-route-shapes.test.mjs`, test "E11-05 generates the registered API inventory and rejects personal fields in public response shapes": on `partners/apply.astro` only, the taint pass disregards the exact call `partnerApplyPrefillEmail(Astro.url.searchParams.get('email'))` when deciding whether a frontmatter initializer is personal, so it does not taint `view` or `values`. A synthetic-source assertion shows that any other email-bearing argument or initializer on that page still taints. Every other expression, every other page, the `personalValue` and personal-alias assertions, and the existing `values.email` and `dsr.astro` exemptions stay unchanged. (D-070.)

**Docs:** `docs/features/email-campaign.md` · `docs/architecture/adr/027-entry-separate-from-marketing-consent.md`

### E11.7-13 — The partner digest
**Model:** Opus 5.5 — Medium · **Priority:** Low · **Flag:** `partners.digest` · **Area:** backend

**Build:**
- **Register `partners.digest`** (default off).
- **The send.** A scheduled, batch-capped digest to active partners, monthly on the 1st, with the cadence configurable to weekly. It holds:
  - their confirmed signups this period and in total;
  - their rank;
  - their category breakdown;
  - total waitlist growth;
  - one founder note from a content file.
- It respects each partner's email preference, using the E8-07 run-integrity pattern.

**Acceptance criteria:**
- **One digest per partner per period**, even across a restart
- A partner who opted out receives none
- Flag off sends nothing, and switching to weekly is a configuration change
- No referred person's identity appears

**Tests:** Once per period across a restart · opt-out · flag off · the cadence change · rendering.

**Founder decisions (2026-11-25):**
1. **The digest is optional programme mail: a Brevo broadcast gated by the partner's own optional-email setting, and its unsubscribe turns off only that setting.** Register `partner_digest` as a `broadcast` renderer on Brevo (`mail.valstara.com`, ADR-009), registered only when the Brevo provider is configured. The maintenance worker queues it only while `partners.enabled`, `partners.digest` and `email.broadcast` are all on, in batches of at most 100, for an active, unpurged partner with a verified member record, an unsuppressed address and `nonessential_email_enabled = true`; marketing consent is neither required nor checked. Each renderer declares its own dispatch consent check: existing broadcasts keep verification plus current marketing consent unchanged, and the digest's dispatch re-checks verification, suppression, an active unpurged partner and `nonessential_email_enabled`, so a change written after queueing stops the send. An unsubscribe from a digest sets only `nonessential_email_enabled = false` and records the audited action `partner.optional_email_withdrawn` (actor `subscriber`, source template and `email_send_id`) in the same transaction as token consumption; marketing consent, the waitlist place and transactional mail are unchanged. Leaving the waitlist from the confirmation page still suppresses globally. The opt-out test covers opt-out before queueing, opt-out between queueing and dispatch, and a digest unsubscribe that leaves marketing consent and the partner's transactional mail intact. Update ADR-009, ADR-027, `docs/modules/email.md` and `docs/modules/audit.md` in this ticket. (Accepted under the founder's standing rule for high-confidence recommendations, D-071 Q1.)
2. **The digest reports the period that has just ended, on a validated schedule using the E8-07 run integrity.** Cadence (`monthly | weekly`, default `monthly`) and send time (default 09:00 UTC) are validated server configuration, never literals in code; boot rejects any other cadence. Monthly sends on the 1st and reports the previous UTC calendar month; weekly sends on Monday and reports the previous ISO-8601 UTC week. Business keys are `partner-digest:{YYYY-MM}:{partner_id}` and `partner-digest:{YYYY-Www}:{partner_id}`. An hourly maintenance run queues capped batches after the scheduled time and only within the following 24 hours; a missed window skips that period, records it and raises P2, with no late send. The payload holds references only (the period and a status-token reference). At dispatch the renderer reads, for the closed period: the partner's confirmed, non-voided partner signups in the period and in total; their rank from the E11.7-10 snapshot, shown with its timestamp and with D-066's current checks; the same survey-category counts the dashboard shows; and total waitlist growth as verified subscribers who verified in the period and the current verified total, never counting an unverified person. It names no one and issues no new dashboard link; it links the dashboard replacement request, as the first-signup email does. The founder note is read from a content file the founder edits; the ticket ships the file with no note text, and while it is empty a run skips its period, records it and raises P2. (Accepted under the founder's standing rule for high-confidence recommendations, D-071 Q2.)
3. **The digest counts a partner's signups as the dashboard does: every confirmed, non-voided referral made by the partner's member account (`referrer_id`), whether or not the edge is credited to the partner.** "Partner signups" in decision 2 means the partner's own signups, the ticket's "their confirmed signups", not only edges with `referral_edge.partner_id`. The total, the period count, the survey categories and the leaderboard rank therefore rest on the same set, and member-code referrals made while paused, between approval and contract signing, or later detached on a friend's erasure still count. "In the period" means confirmed (`confirmed_at`) within the closed period, so each confirmed signup is reported in exactly one period. Only the first-signup email counts partner-credited edges (E11.7-12). See `docs/features/partner-programme.md#the-partner-digest`. (Accepted under the founder's standing rule for high-confidence recommendations, D-072 Q1.)

**Docs:** `docs/features/email-campaign.md` · E8-07

### E11.7-14 — The attribution export and the hand-over document
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** the main platform imports this once, and anything it gets wrong is a commission or a coupon the main platform cannot reconstruct.

**Build:**
- **`npm run export:attribution`**, an idempotent export in JSON and CSV of:
  - partners, with the brief's §5 fields and `founding_partner = true`;
  - every referral edge, partner and member alike, with its attribution method, void state, wave and welcome discount;
  - every member's coupons, with percent, `held` state and computed expiry.

  It is streamed, batch-capped and audited.
- **The schema** is documented in `docs/data/attribution-export.md`, and a test validates the output against it.
- **The hand-over document** goes into `docs/ops/launch-cutover.md`. It covers:
  - the `/r/{CODE}` URL contract the main platform must serve identically;
  - the code rules;
  - the field definitions;
  - the coupon and welcome-discount rules, including ADR-012's first-order condition and the five-year expiry from the configured launch date;
  - the pre-launch commission window (epic decision 2, 2026-11-22): 10% only on orders placed by customers referred during the pre-launch campaign, from early access (1 September 2027) until one year after public launch (1 October 2028), after which those customers are no longer attributed under these terms; customers referred after public launch fall under the post-launch rates;
  - the cutover steps: freeze writes → export → import → switch `/r/` routing → keep this database read-only for 90 days (ADR-022).

**Acceptance criteria:**
- **Two exports of an unchanged database are byte-identical**
- The output validates against the documented schema, and **every field in the schema is present**
- The export holds one complete attribution graph: every partner and member edge, with voided edges flagged rather than dropped
- Coupons are exported `held` with their expiry, and welcome discounts only on partner edges
- The hand-over document is reviewed against the export by a test that every documented field exists

**Tests:** Idempotency · schema validation · graph completeness with voids · coupon and discount fields · the document–export reconciliation.
**Founder decisions (2026-11-17):**
1. **The hand-over document also states the $5 store credit, which only the main platform pays.** In the founder's words: "The $5 store credit per referrer is ONLY for referrals that completes a purchase once we have launched. The store credit should ONLY be available to normal users that refers friends, NOT to partnered users that are part of the partner programme. Parntered users does NOT receive $5 store credit for each purchase-confirmed referral, instead they receive 10% cash comission on each order placed by the referrals for the first year." This repository records no credit and calculates nothing. The export already marks each edge as a member or a partner edge, which is what the main platform needs to apply the rule. *(Founder decision.)*

**Founder decisions (2026-11-25):**
1. **The export carries confirmed edges between two people in the E11-06 export set, with voided edges flagged.** (D-073 Q1, option A.) "Every referral edge" in the Build means every edge in state `confirmed` whose referrer and referred person are both verified and unsuppressed, matching standing rule 2 and E11-06's pair rule; a voided edge stays in with its void state and reason and a null `welcome_discount_pct`. Pending and rejected edges, and edges to a departed, disqualified or erased person, are left out. The single exception is decision 3.
2. **Only contracted partners are exported, and the cutover signs or rejects every unsigned partner before the freeze.** (D-073 Q2, option A.) Partner records are exported for status `active`, `paused` and `terminated` whose personal data is not purged; `approved` and `contract_sent` partners are not exported. The cutover steps in `docs/ops/launch-cutover.md` gain a step before "freeze writes": every `approved` and `contract_sent` partner is either signed (activated) or rejected, so no unsigned partner is left at the freeze.
3. **A contracted partner whose member record is verified is exported even when their address is suppressed.** (D-073 Q3, option C, founder.) Mail suppression does not remove a contracted partner from the attribution export: the partner contract, not waitlist mail consent, is the basis for handing over the commission attribution. Export a decision-2 partner whose member subscriber is `verified`, ignoring the suppression list, together with their partner edges (`partner_id` set) to friends who are themselves in the export set, voided ones flagged. Departed, disqualified, erased and purged partners stay out, and so do the suppressed partner's member edges (decision 1). A friend whose partner edge is now exported carries the welcome discount on that edge and gets no separate record (decision 4). Change the branch's own `test/attribution-export.test.ts` fixtures to expect this: the suppressed, verified partner and their partner edge are exported, while a departed partner's edges stay out and that friend's discount still arrives as a separate record. Record the contract basis in `docs/legal/compliance.md`; `src/content/privacy.md` does not change without fresh founder approval (D-065).
4. **Every earned welcome discount of a friend in the export set reaches the main platform exactly once.** (D-073 Q4, option A.) Besides D-058's retained entitlements, a friend whose earned, non-voided partner edge is not exported (because the partner is disqualified, departed, erased or purged) gets a separate `welcome_discount` record with no partner attribution, referral credit or commission, as D-058 item 2 sets out on [E11.7-07](#e117-07--activation-rcode-partner-attribution-and-retroactive-attribution). No friend appears both on an exported edge's discount and in a separate record.

**Docs:** `docs/ops/launch-cutover.md` · `docs/architecture/adr/021-launch-cutover.md` · `docs/architecture/adr/022-waitlist-db-read-only.md` · E11-06

### E11.7-15 — Seed data, the partner-programme audit and founder sign-off
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend

**Build:**
- A seed script with sample partners of each type and status, and member and partner referrals with voids, ladder stages and welcome discounts. It is for local use only.
- An audit of every new route and changed surface, with the evidence recorded in `docs/testing/e11-7-partner-programme-audit.md`. It covers:
  - the privacy gates, including the cookie inventory still at two entries and no new island;
  - accessibility at every width in both themes;
  - the copy rules and the brief's banned words;
  - email rendering for every new and changed template;
  - the reward-gating enumeration re-run;
  - a contact sheet for the founder's sign-off.

**Acceptance criteria:**
- **Every finding is fixed in this ticket or recorded as a founder decision**, and none is waived silently
- The cookie inventory has two entries, and the islands are three
- The privacy, accessibility and forbidden-copy gates pass on every new route
- The founder signs off the contact sheet, recorded in the audit file

**Tests:** The audits are the tests; the seed script runs in CI against a scratch database.

**Founder decisions (2026-11-25):**
1. **Finding C1 is fixed in E11.7-15: the partner dashboard and the partner digest show times and counts as people read them (D-074 Q1, option A).** The dashboard leaderboard's "As of" text and the digest's rank and unranked lines show the snapshot time through the public leaderboard's existing `formatSnapshotTimestamp` (`src/islands/leaderboard.ts`), e.g. "Nov 24, 2026, 08:00 AM UTC"; the dashboard's `<time datetime>` attribute keeps the ISO-8601 value. Every count the digest prints and every count on the dashboard is grouped as `/me` groups figures (`toLocaleString('en-US')`, "1,830"), in the copy layer. Reuse the function; do not copy its options. The weekly update email (E8-07) is not changed: it is outside this audit and is raised in the PR as an observation. The contact sheet is regenerated after the change. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **The founder signs off the contact sheet (D-074 Q2, option A).** The founder reviewed the sheet generated at f408f5b and signs it off, on condition that the sheet regenerated after decision 1 differs from it only in the C1 lines and still reports 0 layout issues and 0 axe violations. The session confirms this by comparing the two sheets' `summary.json` and the affected captures, and records the sign-off, its date and this condition in `docs/testing/e11-7-partner-programme-audit.md` §11. If anything else differs, it stops for the founder.
3. **The contact-sheet sign-off stands: the regenerated sheet's differences beyond the C1 lines are accepted (D-075 Q1, option A).** The sheet regenerated at be45e09 differs from the f408f5b sheet in the C1 lines as decided (the five dashboard-with-leaderboard states' "As of" line; the digest's rank line, one line taller at 390px) and, beyond them, only in: (a) values each run draws afresh — member `?ref=` codes, signed tokens and server ports (the 16 `/me` and 2 `verify-success` states; every email's links); (b) which partner's welcome is captured (KAICAMPUS instead of LENAPLAYS: the same template, a different code, because the seed writes every welcome at one `created_at`); (c) `r-code-programme-paused` at 1024px light, whose lazily loaded provider logos were blank in the reviewed capture and now render. No source outside C1 changed between the two sheets. The founder accepts these as not being changes to what was reviewed, so decision 2's condition is met: record the sign-off in `docs/testing/e11-7-partner-programme-audit.md` §11 with its date, decision 2's condition and this decision, and mark C1 fixed in §9 and the summary table. The sheet is not regenerated and the harness is not changed in this ticket. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-25):** `test/partner-digest.test.ts`, "the rendered digest reports the closed period from confirmed people only and names no one": the rank-line assertion changes from `(as of 2028-05-01T09:00:00.000Z)` to `(as of May 1, 2028, 09:00 AM UTC)`, because C1 formats the time for people. Every other assertion in the test stays.
**Named test rewrite (founder-authorised 2026-11-25):** `test/partner-pages-rendered.test.mjs`, "dashboard recovery is Turnstile-first and returns the same rendered acknowledgement for eligible and unknown addresses": the dashboard text assertion changes `As of 2026-11-24T08:00:00.000Z` to `As of Nov 24, 2026, 08:00 AM UTC`, and gains an assertion that the `<time>` element's `datetime` is still `2026-11-24T08:00:00.000Z`. Every other assertion in the test stays.

**Docs:** `docs/testing/strategy.md` · E11-03 · E11-04 · E11-05

### E11.7-16 — Partner announcements
**Model:** Opus 5.5 — High · **Priority:** Medium · **Flag:** `partners.announcements` · **Area:** backend
**Why this model:** founder-written mail to every partner at once, on the digest's consent and dispatch rules, where a mistake reaches the whole programme.

**Founder decision (2026-11-25):** the founder needs one way to write to every partner at once, for programme news, rule reminders and the competition. There is no partner broadcast list (D-056), so this ticket adds one on the digest's send path. It runs after E11.7-15 because E11.7-15 was already running; GATE-8 audits it with the rest of E11.7.

**Build:**
- **Register `partners.announcements`** (default off). Off: nothing is queued or sent, and the command refuses.
- **Announcements as content files.** One file per announcement in `src/content/partner-announcements/` (`YYYY-MM-DD-<slug>.md`), validated at build:
  - a subject of at most 80 characters and plain prose of at most 300 words;
  - at most three links, each on the site's own origin;
  - no image, no HTML and no merge field;
  - covered by the copy rules and the forbidden-copy scan.
  A published announcement never changes: CI fails when an announcement file that is on the merge base differs on the branch.
- **The send.** The founder command `partners announce --id <file id> [--dry-run]`, through the admin API with the authenticator code:
  - `--dry-run` prints only the number of partners it would reach;
  - a run queues one email per eligible partner, in batches of at most 100, resumable, with business key `partner-announcement:{id}:{partner_id}`, so a repeat run or a restart never sends twice;
  - each run is audited with the actor, the announcement ID and the counts.
- **Who receives it:** exactly the digest's audience and dispatch re-checks (E11.7-13, founder decision 1): `partners.enabled` and `email.broadcast` on, an active, unpurged partner with a verified member record, an unsuppressed address and `nonessential_email_enabled = true`, all re-checked at dispatch. Its unsubscribe turns off only that setting, as the digest's does. Contractual notices, such as a change to a partner's terms, go through the contract route, never through an announcement.
- **Rendering:** a `partner_announcement` Brevo broadcast renderer through the shared email layout, in both parts, with the partner's dashboard-request link as the digest has. It names no one.

**Acceptance criteria:**
- **One email per partner per announcement**, across a repeat run and a restart
- The audience matches the digest's exactly, and a partner who opts out between queueing and dispatch receives nothing
- **An announcement that fails validation fails the build**, and a changed published announcement fails CI
- The command is refused without the authenticator code, `--dry-run` sends nothing, and every run is audited
- The flag-off path is tested

**Tests:** Once per partner per announcement across a restart · audience and dispatch re-checks · opt-out between queueing and dispatch · validation red paths · the append-only guard · dry run · authentication and audit · flag off · rendering in both parts.
**Docs:** `docs/features/partner-programme.md` · `docs/modules/email.md` · `docs/features/email-campaign.md`

---

## Epic E11.8 — The Trust Ledger, reporting and pre-launch revisions

**Founder-authorised 2026-11-24.** Added after E11.7 and before GATE-8 and E12. The founder decided the Trust Ledger and the per-platform report on 2026-11-22, and left their place in the plan to a high-confidence recommendation ("Just place it at the most logical place", 2026-11-24). On 2026-11-24 the founder accepted four further recommendations ("Use recommendations"), recorded below as E11.8-03 to E11.8-06. They share this epic because each must ship before the campaign opens and none belongs to the partner programme. Branches follow the usual pattern, e.g. `feat/E11.8-01-the-trust-ledger-page`; commits carry `[E11.8-01]`.

**Founder decisions (2026-11-24), accepted as recommended:**

1. **A founder note in the weekly update (E11.8-03).** Members can be sent the founder's own words only as a short note inside the weekly update, written in a content file and shipped by deploy, so consent and suppression are still re-checked at dispatch (hard rule 5). No Brevo-editor campaign is sent to members.
2. **The "a friend invited you" line (E11.8-04).** The welcome email of a member who joined through another member's link or code says so, and offers their own link. It names no one. The storefront repeats the reminder in a day-7 email after launch, which is outside this repository.
3. **New giveaway dates (E11.8-05).** Entries close at **23:59:59 UTC on 31 August 2027** and winners are drawn on **1 September 2027**, the first day of early access. This replaces the P4 dates of 1 March and 1 April 2027, set before go-live moved to December 2026 and the launch to September 2027.
4. **The waitlist opens to people aged 13 and over; the giveaway stays 18 and over (E11.8-06).** Founder decision 2026-11-24, with three accepted conditions:
   - (a) the marketing opt-in is for people aged **16 or over**, and its box says so;
   - (b) giveaway entry needs **a separate, unticked "I'm 18 or over, enter me in the giveaway" box**; without it, a member holds no entries;
   - (c) **a lawyer reviews the age change** (P12) before it is switched on. ADR-030's waiver does not cover a material change to its scope.

   **Amended 2026-11-25 (founder):** the lawyer reads the whole privacy notice and terms together with the age change, and **the review gates switching 13+ on, never development.** E11.8-06 builds the mechanics with draft wording behind `waitlist.age_13`, which stays off; **E11.8-07**, after E12, applies the reviewed wording, publishes the rules revision and the reviewed pages, and only then may the flag be switched on.

   **Added 2026-11-24 (founder: "Yes, add it"):** a member who did not tick the 18+ box at signup can enter later from `/me`.

5. **Perplexity Pro leaves the launch list (E11.8-08).** Founder, 2026-11-25: the launch list is 33 providers, and Perplexity Pro is no longer on it (recorded with P11). The founder accepted a ticket to take it off the site ("Yes, add the ticket"), and chose to keep its price pages ("Keep them").

**Goal:**
- **the Trust Ledger:** a public, monthly, append-only record of Valstara's real numbers, at a permanent URL, live before the campaign opens;
- **the per-platform report:** a founder-only report of signups by source, medium and campaign, so TikTok, Instagram and every other platform are counted separately;
- **member messages:** the founder's monthly note in the weekly update, and the referral reminder in the welcome email;
- **the giveaway's dates** moved to the new launch timeline, and **the waitlist opened to 13–17-year-olds** without inviting them into the giveaway or marketing below 16;
- **the launch list:** the landing page shows the same 33 launch providers the Trust Ledger counts.

*8 tickets.*

**Why it runs here.** The Trust Ledger's first entry is due in December 2026, when the pre-launch site goes live (founder, 2026-11-22). Placing the epic before GATE-8 and E12 means GATE-8 audits it, and E12 deploys, load-tests and gates it with everything else. The per-platform report must exist from go-live: UTM values are kept for 12 months, and only links that carry them can be counted. The giveaway's rules revision must be current before `giveaway.open` is switched on. **No ticket before E12 waits on the lawyer (P12).** E11.8-06 builds the 13+ mechanics behind a flag that stays off; E11.8-07, which applies the lawyer's reviewed wording, runs after E12-07 and is the only ticket P12 blocks (founder, 2026-11-25).

**Exit criteria:**

- `/trust-ledger` renders every committed entry, newest first, from validated data files. A published entry cannot change.
- The founder can draft a month's waitlist figures with one audited command.
- The founder can read signups by source, medium and campaign for any date range with one audited command.
- A deployed note appears in the weekly update for its week only, and never reaches anyone the dispatch checks refuse.
- The current giveaway rules revision states the new dates, and the code accrues entries and runs the draw on those dates.
- With `waitlist.age_13` on (after E11.8-07), the site says "13 and over", and no one holds a giveaway entry without the 18+ box or receives marketing without the 16+ opt-in.
- The landing page's provider showcase shows only providers on the current launch list, and Perplexity Pro is not among them.
- No new cookie, island, third-party request or personal data appears in any public response or analytics event.

### Rules for every E11.8 ticket

1. **Counts only.** Every figure is an exact aggregate. No email, code, IP address, country or other personal data reaches a page, a report or an event.
2. **Founder actions go through the existing admin API** (secret key and authenticator code, E5-03a) and founder commands, and every run is audited. Founder words reach members only through committed content files and the existing send paths.
3. **Copy lives in the copy layer and content files**, under the copy rules and the forbidden-copy scan. No literal design values.

### E11.8-01 — The Trust Ledger page
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `trust_ledger.page` · **Area:** frontend
**Why this model:** a public page that publishes figures from the database, at a URL the storefront must keep, under an append-only guarantee.

**Build:**
- **Register `trust_ledger.page`** (default off). Off: `/trust-ledger` answers `404`, is left out of the sitemap, and no link to it renders.
- **Entries as data files.** One file per month in `src/content/trust-ledger/` (`YYYY-MM`), validated at build against a schema for Phase 1's sections (`docs/features/trust-ledger.md#phase-1-pre-launch-december-2026--september-2027`) and the three closing sections. The schema has no field for supplier names, prices, revenue, margins or any individual's data. **A published entry never changes:** CI fails when an entry file on the merge base differs on the branch, as the giveaway rules revisions are guarded.
- **"How we count"** is a content file rendered on the page. A change to it is allowed only together with a new entry that announces the change.
- **The page.** `/trust-ledger`, prerendered from the committed files: the newest month at the top, the full archive below, and "How we count". It uses the trust-page document layout (E11.5-11s), with metadata, a sitemap entry while the flag is on, and the typed `trust` social card. It adds no island and no script beyond the page-view emitter.
- **Links**, rendered only while the flag is on:
  - from `/guarantee`, as a line beside the content, never inside `src/content/guarantee.md`'s prose;
  - from `/partners`;
  - from the site footer.
- **The waitlist figures.**
  - An admin route returns, for a given month (UTC): verified subscribers in total at the run, those verified during the month, and the share of those whose verification confirmed a referral edge.
  - It is authenticated, audited, and returns counts only.
  - The founder command `trust-ledger draft --month YYYY-MM` writes a new entry file holding those figures and empty sections for the founder to complete. It refuses to overwrite an existing entry.
- **The port checklist and the cutover route table** list `/trust-ledger` as a permanent URL the storefront keeps.
- **P11 is supplied (2026-11-25):** the "How we count" text, the December 2026 entry's founder sections and the `/guarantee` line are in `docs/prerequisites/p11-trust-ledger-text.md`, used as written. Before the entry is published, the founder confirms the three checks listed there: the go-live date, the partner counts and the giveaway line.

**Acceptance criteria:**
- **A changed published entry fails CI**, asserted with a planted change
- Every entry renders, newest first, and an entry that fails its schema fails the build
- The schema cannot represent a supplier name, revenue, margin or person, asserted against the schema
- The admin route and the command are refused without the authenticator code, are audited, and return exact counts reconciled against a seeded database, with no personal data
- The flag-off path is tested: `404`, absent from the sitemap, no link anywhere
- The page passes the privacy, accessibility, copy and final-design layout checks at every width, in both themes

**Tests:** The append-only guard · schema validation red paths · ordering and archive · the waitlist figures against seeded data · admin authentication and audit · flag off · the third-party and storage gates · accessibility and layout checks on the page.

**Founder decisions (2026-11-25):**
1. **The page and its sitemap follow the flag on each request; the three links follow the committed entries, fixed at build (D-076 Q1, option B).** Flags are runtime values (ADR-023), and the linking pages (`/guarantee`, `/partners`, `/about`, `/terms`, `/privacy`, `/privacy/storage`, the rules pages, `/404`, `/500`) are prerendered, so their HTML cannot follow a flag (memory: prerendered pages ignore runtime flags). Build exactly this:
   - **`/trust-ledger` renders on request** (not prerendered), the way `/price-index` renders behind `prices.pages`: it reads the entries and "How we count" that were validated at build, and answers `404` while `trust_ledger.page` is off **or** while no entry is committed. This replaces "prerendered from the committed files" in the Build.
   - **Its sitemap entry is a new child sitemap, `/sitemaps/trust-ledger.xml`, rendered on request.** It lists `/trust-ledger` only while the flag is on and at least one entry is committed, and is an empty `<urlset>` otherwise. It is added to `childSitemaps` in `src/server/seo.ts`, so the static `/sitemap.xml` index always lists it; `/trust-ledger` is never in the static `/sitemaps/pages.xml`.
   - **The links from `/guarantee`, from `/partners` and from the site footer are rendered at build, and only once an entry is committed.** Every page that renders them stays as it is today, prerendered or on request. They do not follow the flag: if the flag is switched off in an incident, the links stay and lead to `404` until the next deploy removes them. This replaces "Links, rendered only while the flag is on" in the Build.
   - **Acceptance criterion amended:** "The flag-off path is tested: `404`, absent from the sitemap, no link anywhere" reads "The flag-off path is tested: `/trust-ledger` answers `404` and `/sitemaps/trust-ledger.xml` lists nothing; with no entry committed, no link renders anywhere; with an entry committed and the flag off, the page still answers `404`." The flag-off test proves the links are absent with no entry, and present only with a fixture entry committed.
   - No named test rewrite: no existing page changes its rendering mode. `docs/features/trust-ledger.md` and `docs/features/trust-pages.md` record that the links follow the committed entries, not the flag, and that switching the flag off leaves them leading to `404` until a deploy.
2. **This ticket commits no Trust Ledger entry (D-076 Q2, option A).** December's waitlist figures exist only on the production database in December, and a committed entry never changes and makes `trust-ledger draft` refuse. So:
   - ship P11 Part 1 as the "How we count" content file and Part 3 as the line beside `/guarantee`'s content, both as written in `docs/prerequisites/p11-trust-ledger-text.md`; the Part 3 line is one of decision 1's links, so it renders only once an entry is committed;
   - use Part 2, word for word, as a test fixture outside `src/content/trust-ledger/` that proves the schema holds it and that the page renders it;
   - with no entry committed, `/trust-ledger` answers `404` even with the flag on, and no link renders (decision 1), so no empty page is ever shown;
   - record the December steps for the founder in `docs/features/trust-ledger.md` and `docs/ops/launch-cutover.md`: run `trust-ledger draft --month 2026-12`, paste in Part 2, confirm P11's three checks (go-live date, partner counts, giveaway line), merge, then turn `trust_ledger.page` on.

**Founder decisions (2026-11-26):**
3. **The page title is "The Trust Ledger" and its meta description is "We publish our real numbers every month, the bad ones included." (D-077 Q1, option A, accepted under the founder's standing rule for high-confidence recommendations).** Both are the founder's words (the 2026-11-22 name decision in `docs/features/trust-ledger.md`, and P11 Part 3), kept in the "How we count" content file's frontmatter as built.
4. **`/partners` carries P11 Part 3's line, as written, as its link to the Ledger (D-077 Q2, option A, accepted under the founder's standing rule for high-confidence recommendations).** The same sentence sits in the side card on `/guarantee` and `/partners`, rendered only once an entry is committed (decision 1); no partner-specific line is written.
5. **An entry for 2027-01 or later must give that month's supplier figures (D-077 Q3, option B).** P11 Part 2 promises "From January 2027, each entry also gives that month's figures", so the entry schema refuses an entry whose month is `2027-01` or later while `supplyReadiness.thisMonth` is `null`, with a readable message; an entry before `2027-01` may leave it `null`. `trust-ledger draft` keeps writing `null`, so a 2027 draft fails the schema until the founder completes it. Tested with a red path (a `2027-01` entry with `thisMonth: null` is refused) and a green path (the Part 2 `2026-12` fixture with `null` passes).

**Docs:** `docs/features/trust-ledger.md` · `docs/brand/copy-rules.md#claims-that-must-stay-true` · `docs/features/trust-pages.md` · `docs/ops/launch-cutover.md`

### E11.8-02 — The per-platform signup report
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** admin
**Why this model:** it reads visitor-supplied values stored against every subscriber, and must never turn one into personal data in its output.

**Build:**
- **The convention as configuration.** `config/utm-convention.json` lists the recognised `utm_source` values (`tiktok`, `instagram`, `youtube`, `x`, `reddit`, `telegram`, `discord`, `linkedin`, `facebook`, `threads`, `newsletter`, `press`) and `utm_medium` values (`social`, `email`, `referral`, `paid`). It is validated by `npm run check`. Adding a platform is a configuration change.
- **The report.**
  - An admin route and the founder command `report:sources --from YYYY-MM-DD --to YYYY-MM-DD [--csv]` count, per `utm_source`, `utm_medium` and `utm_campaign`, over signups created in the range:
    - signups;
    - verified signups;
    - confirmed referrals those subscribers went on to make;
    - first survey completions.
  - Values are compared lower-cased and trimmed. A source or medium not on the convention list, and a campaign not matching `^[a-z0-9-]{1,64}$`, is counted under `other`, never printed. Visitor-supplied text therefore never reaches the output.
  - Signups without UTMs are split into `referral link or code` (a valid signed ref) and `none`.
  - One aggregate query per run, bounded by the date range and indexed, with no row-by-row read.
  - Each run is audited with the actor, the range and the row count.
- **Retention.** The report covers only data still held: UTM values are kept 12 months (`docs/legal/compliance.md`). The output says so.

**Acceptance criteria:**
- Every count reconciles with a seeded database, per source, medium and campaign
- **An unlisted or malformed value never appears in the output**, asserted with planted values, including an email address
- No-UTM signups split exactly into the two buckets
- Refused without the authenticator code, and audited with actor, range and row count
- No analytics event changes, and no public response carries any of it

**Tests:** Reconciliation against seeded data · the unlisted-value red path · normalisation · the no-UTM split · range bounds · authentication and audit · the convention file's validation.

**Founder decisions (2026-11-26):**
1. **An absent or empty UTM value prints as `(not set)`; `other` stays for unlisted or malformed values.** For a signup that carries UTM values, a source, medium or campaign that is missing, or empty after trimming, is counted under `(not set)`; a present value off the convention list, or a campaign not matching `^[a-z0-9-]{1,64}$`, is counted under `other`. Neither label prints visitor text. Signups with no UTM values at all stay split into `referral link or code` and `none`. `(not set)` is a fixed report label beside `other`, `none` and `referral link or code` (`docs/features/analytics.md`, the per-platform signup report). *(Accepted under the founder's standing rule for high-confidence recommendations.)*
2. **"Verified signups" counts the signups whose status is `verified` when the report runs.** It uses the one counted status (`countedSubscriberStatus`, standing rule 2), as the Trust Ledger's `verified_total` does (`docs/features/trust-ledger.md`). A member who verified and has since left the waitlist, bounced or been disqualified counts as a signup but not as a verified signup; `verified_at` is not read for this count. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-28):**
3. **The signup report prints only registered campaign IDs (D-088 Q2, option A, G8-1-P2).** Add a `utm_campaign` list to `config/utm-convention.json` for founder-approved, non-personal campaign IDs. Validate unique, canonical IDs matching `^[a-z0-9-]{1,64}$` and reject reserved report labels. An empty list is valid and is used until IDs are approved. Apply the existing trim and lowercase rules, group present unlisted or malformed campaign values under `other` in the bounded aggregate query, and check membership again when shaping the report. The admin response, table and CSV can emit only registered IDs or fixed report labels for campaigns. This supersedes the pattern-only campaign rule in the Build and decision 1. Keep `(not set)`, the two no-UTM buckets, authentication, audit, count definitions, and existing UTM capture and retention. Prove a planted, slug-shaped personal identifier only contributes to `other` and its text appears in none of the outputs. Cover matching IDs with test-only convention entries, including for reconciliation, normalisation and the row cap. See `docs/features/analytics.md#the-per-platform-signup-report-e118-02`. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-28):** `test/source-report.test.ts`, "the committed convention lists the ticket’s sources and media, and is valid": expect the campaign list as part of the convention and retain exact source and medium values, validation and immutability checks.
**Named test rewrite (founder-authorised 2026-11-28):** `test/source-report.test.ts`, "the convention’s validation refuses every malformed file with its reason": use a genuinely unknown key for the unknown-key assertion now that `utm_campaign` is registered. Preserve the other invalid cases and add campaign validation cases.
**Named test rewrite (founder-authorised 2026-11-28):** `test/source-report.test.ts`, "the unlisted-value red path: no planted value, email address or person ever reaches the output": require registered campaign membership or a fixed label in place of the slug-only assertion. Preserve the existing checks across the report, HTTP response, table, CSV and audit log, and add the unregistered slug-shaped identifier to those checks.

**Docs:** `docs/features/analytics.md` · `docs/features/admin.md` · `docs/data/model.md` · `docs/legal/compliance.md`

### E11.8-03 — The founder note in the weekly update
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `email.weekly_note` · **Area:** email
**Why this model:** founder-written words go to every consented member, inside a send whose consent and suppression re-checks must stay intact.

**Build:**
- **Register `email.weekly_note`** (default off). Off: the weekly update is exactly what it is today.
- **Notes as content files.** One file per ISO week in `src/content/weekly-notes/` (`YYYY-Www.md`), validated at build:
  - plain prose of at most 120 words, with at most one link, and that link on the site's own origin;
  - no image, no HTML, no merge field and no personalisation of any kind;
  - covered by the copy rules and the forbidden-copy scan.
- **The send.** When the flag is on and a note exists for the send's ISO week, the weekly update carries it in both the HTML and the plain-text part, through the shared email layout, after the top-10 block. Without a note for that week, the email is unchanged. A note for any other week is never used.
- **One note per run.** The weekly run records the note's content hash when queueing starts, and dispatch renders only a deployed note with that hash. A note changed by a deploy during the send window is left out of the rest of that run, which raises a P3, so one run never mixes two notes.
- **Who receives it is unchanged.** Queueing and dispatch keep the E8-07 checks: `email.broadcast`, verified, unsuppressed and marketing-consented, re-checked at dispatch.

**Acceptance criteria:**
- A note renders for its own week only, in both parts, and a week without a note sends the unchanged email
- **A note that fails validation fails the build**, asserted for length, an off-origin link, an image, HTML and a merge field
- A note changed during the send window is left out of the rest of the run, with a P3, and no run mixes two notes
- **The dispatch re-check still refuses** an unsubscribed or suppressed member while a note is present
- The flag-off path is tested

**Tests:** Rendering in both parts · validation red paths · week matching · the mid-run change · the dispatch re-check with a note present · flag off.
**Docs:** `docs/features/email-campaign.md` · `docs/modules/email.md` · `docs/brand/copy-rules.md`

### E11.8-04 — The referral reminder in the welcome email
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `email.referred_welcome_line` · **Area:** email
**Why this model:** one conditional line in a transactional template, which must never reveal who referred the member.

**Build:**
- **Register `email.referred_welcome_line`** (default off). Off: the welcome email is exactly what it is today.
- **The line.** A member whose confirmed referral edge points to another member, not a partner, gets one short paragraph in the welcome email, in both parts, placed directly before their own referral link. The copy is in the copy layer, for example "You joined because a friend invited you. If you'd like to do the same, here's your own link." **It names no one**, and no detail of the referrer reaches the email (hard rule 11).
- **A partner-referred member keeps the existing "You joined through {CODE}" line** (E11.7-08) and does not also get this one. A member who joined directly gets neither.

**Acceptance criteria:**
- The line appears for a member-referred member only, in both parts, before their own link
- A partner-referred member gets only the partner line, and a direct member gets neither
- **No part of the email carries any data about the referrer**, asserted against a seeded referrer
- The flag-off path is tested

**Tests:** The three referral cases · both parts · no referrer data · flag off.
**Docs:** `docs/features/email-campaign.md` · `docs/features/referral.md`

### E11.8-05 — The giveaway rules revision with the new dates
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** backend
**Why this model:** the prize draw's legal terms and the code that enforces them must state the same dates, under immutable, hashed revisions.

**Build:**
- **Publish a new revision** `VAL-GW-LAUNCH-<publication date>-r1` by copying the current revision and changing only:
  - Section 4: entries close at **23:59:59 UTC on 31 August 2027**;
  - the draw section: winners are drawn on **1 September 2027**;
  - `publishedOn` and `rulesVersion`, and the rendered-article SHA-256, recomputed.
  The opening sentence, every other section and every earlier revision stay unchanged. Earlier revisions get the E11-04 archive treatment. The revision is published before `giveaway.open` is switched on, so no one has entered under the old dates.
- **The code follows the revision.** `giveawayEntryPeriodEnd` becomes `2027-09-01T00:00:00Z` and the draw's earliest start becomes `2027-09-01T00:00:00Z`. A test asserts that both equal the dates the current revision states, so the prose and the code cannot drift apart again.
- **Every other surface** that states a giveaway date reads it from the current revision or matches it: the copy layer, the entry receipt, `/me`, the port checklist, the cutover rehearsal and the design previews.

**Acceptance criteria:**
- The new revision's hash matches its served article, and every earlier revision is unchanged, hash-valid and archived
- The current revision states 31 August 2027 and 1 September 2027 and changes nothing else, asserted by a diff against its source revision
- **Entries accrue up to the new close and not after it, and the draw refuses to start before 1 September 2027**, asserted with an injected clock
- The code dates equal the current revision's dates, asserted by a test
- The claim-to-rules reconciliation (E11-04) passes, and no surface states the old dates

**Tests:** Revision hash and immutability · the archive treatment · the diff-only-dates check · accrual at the boundary · the draw's earliest start · the code-to-rules date test · the claims reconciliation.

**Founder decisions (2026-11-26):**
1. **The revision's publication date is 2026-11-26, the date it was written: `VAL-GW-LAUNCH-20261126-r1`, `publishedOn` 2026-11-26 (D-079).** It is not re-dated to the merge or deploy date. This follows the three earlier revisions, each dated the day it was built, and holds because the site is not live and `giveaway.open` is off, so no one enters under any revision before it. The revision as built on the branch stands unchanged. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Founder decisions (2026-11-28):**
2. **Finish the giveaway awards before handover and open early access after verified cutover (D-088 Q1, option A, G8-1-P1).** Keep the published entry close at 23:59:59 UTC on 31 August 2027 and draw on 1 September 2027. This supersedes references in E11.7 and E11.8 to 1 September as the start of early access or the affiliate handover. Keep the award route and maintenance workers available on the waitlist through the full provisional winner and reserve response windows and any substitution window. Before full freeze or either export, require the published, reproduced draw and a complete set of its award slots in `confirmed`, `delivered` or `exhausted` with no outstanding winner, reserve or substitution response. Follow the E11-06 and E11-07 handoff sequence, including the final verification window, both imports and storefront checks, before opening wave 1. The affiliate programme takes over at the verified cutover, and partner commission starts with actual early-access orders. Communicate early access as conditional on completion, without setting a replacement date. If the award or cutover timeline puts public launch at risk, return to the founder for a launch-date decision. Update the cutover rehearsal and reconcile the operating, storefront handover and partner timing guidance. See `docs/ops/launch-cutover.md#the-handoff-sequence` and G8-1-B7 for the preflight fix owned by E11-06. *(Accepted under the founder's standing rule for high-confidence recommendations.)*
3. **Publish conditional early-access and commission wording under D-088 (D-089 Q4 A).** Use “Early access opens after the giveaway awards are resolved and we verify the handover to the store.” Replace calendar promises with wave-1 qualification language. Where a compact label is needed next to that explanation, use “After handover”. Preserve all qualifying thresholds, wave reasons, coupon conditions, and welcome discounts. On the programme page and dashboard use “Commission starts with eligible early-access orders after the giveaway awards are resolved and the store handover is verified.” Keep the 10% rate, pre-launch referral scope, one-year-after-public-launch end and store payment terms. Apply the same timing condition to landing, verification, member status, referral emails and partner kit copy, including the printable flyer. Preserve the published giveaway close, draw date and response windows.

   In P11 Part 1, replace the Launch status paragraph with “We report whether the giveaway awards are resolved and whether we have verified the handover to the store. We explain any delay to early access here.” In Part 2 and its test fixture, replace the September-bearing introduction, launch status and store build bullet respectively with “This is our first entry. We take no orders until early access, so there are no deliveries, claims or refunds to report yet. We will report those figures once early-access orders begin.”, “Early access opens after the giveaway awards are resolved and we verify the handover to the store.”, and “Building the store and preparing to verify the handover.” In the first genuine entry include `howWeCountChanges` with “We now report what must happen before early access opens, so readers can see what is ready and what is still pending.” Commit that entry and the revised “How we count” together, with the named privacy review for the exact entry bytes and the existing P11 checks, before enabling the Ledger. Gate 8 verifies the publication path with a fixture. *(Accepted under the founder's standing rule for high-confidence recommendations.)*

**Named test rewrite (founder-authorised 2026-11-28):** `test/partner-pages-rendered.test.mjs`, “/partners states the founder’s terms and positioning line, with an apply link”: Require the approved commission sentence and relative one-year end. Keep rate, positioning and application-link assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/partner-pages-rendered.test.mjs`, “dashboard recovery is Turnstile-first and returns the same rendered acknowledgement for eligible and unknown addresses”: Replace the dashboard’s September earnings match with the approved commission sentence. Keep the bearer, contract, hygiene and dashboard assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/e11-04-claims-audit.test.mjs`, “E11.5-12: every rendered reward figure matches the referral configuration and its documented source”: Replace the fixed-month and dated tier assertions with separate literal checks of the approved opening sentence and the configured threshold and percentage earning wave 1 and a coupon. Reject a calendar promise on the early-access surface. Keep all reward-source and rules assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/landing-rendered-page.test.mjs`, “the rendered reward cards follow changed ladder and current-rules fixtures”: Replace the September and August expectations and the fixture month mutation with the same approved condition in both builds. Keep the independently varied thresholds, percentages and prize fixtures.

**Named test rewrite (founder-authorised 2026-11-28):** `test/landing-rewards-rendered.test.mjs`, “every figure comes from the ladder and the published rules: a changed fixture changes N, X, the person icons, the prize count, the gifts and the value”; “no figure is ever shown at a value other than its real one: every frame of the reveal, at its start, middle and end, shows the source values”: Replace the fixture month mutation and dated tier and ladder expectations, including shared frame expectations, with wave-1 qualification and the approved opening condition. Keep baseline and changed figures, icon counts, held terms, prizes and every frame assertion.

**Named test rewrite (founder-authorised 2026-11-28):** `test/landing-rewards.test.ts`, “the drawn equation fragments are the ladder sentence in pieces”: Replace month presence and inclusion with the wave-1 text in the equation and sentence, and exact conditional timing in the supporting copy. Keep the equation and numeric assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/ladder-presentation.test.ts`, “early access says why a member is in wave 1, or exactly what earns it”; “early access figures come from configuration”; “the early-access month label is validated”; “the early-access fact uses the short month, validated like the full label”; “the landing ladder states the first unlock, the steps and wave 1 from configuration”: Replace dated wave, progress and landing assertions with reason, remaining count and approved condition checks. Replace the retired formatter expectations with exact conditional timing and compact-label eligibility checks. Keep the changed thresholds and first-member bands, singular/plural cases, and combined and separate unlock cases.

**Named test rewrite (founder-authorised 2026-11-28):** `test/verification-presentation.test.ts`, “a new member sees the first coupon and early access as the next step”; “the meter ends at a wave-1 threshold that falls before the next ladder step”: Replace the two month-valued meter expectations with conditional access in the same eligible states. Keep the meter boundaries, discounts and no-promise cases.

**Named test rewrite (founder-authorised 2026-11-28):** `test/member-leaderboard-copy.test.ts`, “E11.5-08 the shared presentation keys every field and coupon without changing a value”; `test/member-leaderboard-redesign.test.mjs`, “the member page and the leaderboard render every state from their sources, accessibly”: Replace `Sep 2027` with `After handover` for the qualified fact, and the dated one-referral promise with the one-referral path to wave 1 plus the approved condition. Keep all other facts, coupons, ranking, layout and accessibility assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/status-link-rendered-page.test.mjs`, “the status page makes expiry and tampering identical, sets no cookie, and offers one-click recovery”; `test/ladder-copy-surfaces.test.mjs`, “the landing, verification and member pages state the ladder, each coupon with its held condition, and no retired reward”: Require wave 1 for three confirmed referrals and the approved condition in place of the September sentence. Keep status-link equivalence, recovery, flag and held-coupon coverage.

**Named test rewrite (founder-authorised 2026-11-28):** `test/referred-welcome-line.test.ts`, “the friend line reaches the member-referred member only, before their own link, in both parts, and names no one”; `test/typed-referral-signup.test.ts`, “signup resolves signed and typed codes, preserves a single immutable edge, and confirms only the fixed partner perks”: Replace the dated welcome line with wave-1 qualification and the approved condition. Keep code, discount, position, HTML/plain-text and attribution assertions.

**Named test rewrite (founder-authorised 2026-11-28):** `test/transactional-templates.test.ts`, “a retained friend entitlement presents the perks without the erased partner code”; “E8-03 verification begins with its purpose; E11.7-04 the milestone mail states the ladder and its held condition”; “E8-03 welcome and milestone use the same referral presentation as /me”: Replace the retained-referral and milestone dates with conditional wave-1 copy, and the `Sep 2027` parity value with `After handover`. Keep no-erased-code, percentages, held condition and HTML/plain-text parity.

**Named test rewrite (founder-authorised 2026-11-28):** `test/partner-kit.test.ts`, “only a partner whose link credits signups gets a kit; the perk follows the flag”; `test/partner-flyer-rendered.test.mjs`, “the flyer shows the QR code, code, link and welcome perk; invalid, paused and flag-off states show no flyer”; “the flyer prints the guaranteed floor of the welcome discount, never the current value; the dashboard keeps the current value”: Replace the month-argument perk expectation with a literal approved-condition check independent of the copy helper. Keep each discount floor, eligibility, QR, link and flag assertion.

**Named test rewrite (founder-authorised 2026-11-28):** `test/trust-ledger.test.ts`, “the schema holds P11 Part 2 word for word, and the page view renders every line of it”: Require the three approved replacements and the approved `howWeCountChanges` paragraph in the December fixture. Keep word-for-word checks for the other P11 lines, heading order, real-count formatting, and rejection of extra text. Keep the separate append-only and privacy-review cases intact.

The month-capitalisation sample in the partner copy audit can stay because it exercises a language rule, and the giveaway-date assertions still protect the approved draw.

**Founder decisions (2026-11-29):**
4. **The FAQ and About page state conditional early access and the 1 October 2027 public launch (D-090 Q1 A).** This reconciles #208 (founder, 2026-11-28) with decision 3. The landing FAQ answer to "When does Valstara launch?" is "Early access opens after the giveaway awards are resolved and we verify the handover to the store. The public launch is on 1 October 2027. Join the waitlist and we'll email you when the store opens." The About page's "When we open" paragraph is "The store is not open yet. Early access opens after the giveaway awards are resolved and we verify the handover to the store. The public launch is on 1 October 2027. Join the waitlist and we will email you when the store opens." This replaces #208's "Early access opens on 1 September 2027" and the original FAQ wording in [E11.5-11f](#e115-11f--wireframe-guarantee-band-trust-cards-faq-and-final-call-to-action)'s FAQ list. `landingFaq()` fills the public-launch date from `couponLadder.publicLaunchDate`; `waveOneEarlyAccessMonth` stays retired. No surface names an early-access date. If the award or cutover timeline puts 1 October at risk, decision 2's return to the founder applies before any public date changes.
5. **The landing referral card keeps decision 3's early-access sentence word for word, as a named copy-budget exception (D-091 Q1).** `landingLadder().waveOne` at the default configuration is "Early access opens after the giveaway awards are resolved and we verify the handover to the store." (17 words), two words over E11.5 design rule 3's card budget of 15. It is the only exception to the landing card budget, listed by key and held at exactly 17 words. The sentence, its place in the referral card and every other heading, line, card and FAQ budget stay unchanged. This follows the E11.5-11g copy-budget exception (founder-authorised 2026-10-26).
6. **The /me status card and the /verify referral card keep decision 3's timing sentence in full, and the final-design suites take its rendered height (D-092 Q2, option A).** "Early access opens after the giveaway awards are resolved and we verify the handover to the store." stays in both cards, as decision 3 applies it to verification and member status; "After handover" stays only where a compact label sits next to that explanation. No copy in `src/` changes. In each final-design suite, the E11.7-04 adaptation extends to this sentence: its box keeps the canvas anchors and spacing and takes its own rendered height, and every box below it, inside and after the card, moves by exactly that growth. No tolerance is widened, and every other box is still the canvas's. *(Accepted under the founder's standing rule of 2026-11-11.)*

**Named test rewrite (founder-authorised 2026-11-29):** `test/launch-dates-copy.test.ts`, "the configured launch dates are 1 September and 1 October 2027", "the landing FAQ answer follows the configured dates" and "the About page states the configured launch dates": assert the configured 1 October 2027 public-launch date, the approved conditional sentence and its absence of any early-access date. Keep the changed-setting, other-answers-unchanged and invalid-date assertions.
**Named test rewrite (founder-authorised 2026-11-29):** `test/landing-closing-rendered.test.mjs`, the canvas FAQ entry read by "every string in the four sections matches the canvas verbatim and comes from…": pin the decision 4 FAQ answer. Keep every other string and the `landingFaq()` source.
**Named test rewrite (founder-authorised 2026-11-29):** `test/document-pages-rendered.test.mjs`, "no content file changed: every recorded file is byte-identical": update only the `src/content/about.md` SHA-256 to the decision 4 bytes, alongside the branch's approved `/privacy` pin. Keep existence, byte equality and all other pins.
**Named test rewrite (founder-authorised 2026-11-29):** `test/landing-design.test.ts`, "landing marketing copy stays inside its heading, line, card and FAQ budgets": exempt `landingLadder().waveOne` from the 15-word card budget by key as the one named exception, asserting it is exactly 17 words; add a test that the landing card exception list is exactly that key and that without it the card budget fails on that string. Keep every other heading, line, card and FAQ budget and every other entry in each list.
**Named test rewrite (founder-authorised 2026-11-29):** `test/member-leaderboard-final-design-rendered.test.mjs`, "every /me and /leaderboard state matches the canvas at its widths, in both themes, at rest": extend the E11.7-04 status-card adaptation so the early-access line takes its rendered height at 24px (`--space-3`) under the facts, and the status card and every card below move by that growth (decision 6). Keep the 1px tolerance and every other canvas box, theme and width.
**Named test rewrite (founder-authorised 2026-11-29):** `test/member-leaderboard-final-design-rendered.test.mjs`, "/me renders only the bearer’s data, every fact from the shared status computation, in today’s field order": the `[data-early-access]` text is the shared view's line, one space, then its timing, and the timing is exactly decision 3's sentence. Keep the bearer-only data, field order, meter, coupon and held-condition assertions.
**Named test rewrite (founder-authorised 2026-11-29):** `test/verify-final-design-rendered.test.mjs`, "every /verify state matches the canvas at 1440, 768 and 390, in both themes, at rest" and "the flag-off matrix: referral off has no referral card or meter, survey off no survey, both off neither, each as drawn": extend the E11.7-04 referral-card adaptation to the timing sentence, which takes its rendered height while keeping the canvas anchors, and move the boxes below it inside and after the card by exactly that growth (decision 6). Keep the 1px tolerance, the Copy link width rule, every flag-off presence and absence assertion and every other canvas box.

7. **The /me early-access fact keeps "After handover" in the fact type and may take two lines; the final-design suite takes its rendered height (D-093 Q1, option A).** Decision 3's compact label stays, set like every other fact value (E11.7-04 founder decision of 2026-11-24, whose short-month value decision 3 replaced). The one-line outcome that page-design.md recorded for the month no longer holds for this label: at 390 and 1440 the value wraps to two lines. No copy or style in `src/` changes. In the final-design suite the early-access fact's value takes its rendered height, at most two lines of the fact type. Every fact in its grid row takes that row's height. Facts in later rows, the facts box, the early-access line, the status card and every card below move by exactly that growth. Every other fact keeps the canvas's box apart from its row height, the "Not yet" state matches the canvas exactly, and no tolerance is widened.

**Named test rewrite (founder-authorised 2026-11-29):** `test/member-leaderboard-final-design-rendered.test.mjs`, "every /me and /leaderboard state matches the canvas at its widths, in both themes, at rest": extend the E11.7-04 status-card adaptation (decision 6) so the early-access fact's value takes its rendered height, its grid row takes that height, and the facts after it, the facts box and everything below move by exactly that growth (decision 7). Assert the growth is zero or one line of the fact type and comes only from the early-access fact. Keep the 1px tolerance and every other fact, canvas box, theme and width.

**Docs:** `docs/features/giveaway.md` · `docs/modules/giveaway.md` · `docs/ops/launch-cutover.md` · plan §2 (P4 dates superseded)

### E11.8-06 — The waitlist at 13 and over, with an 18+ giveaway box
**Model:** Opus 5.5 — Extra High · **Priority:** High · **Flag:** `waitlist.age_13` · **Area:** frontend, backend
**Why this model:** it opens a site that holds personal data to minors, and changes who holds giveaway entries and who may receive marketing.

**Founder amendment (2026-11-25): this ticket does not wait on P12.** It builds the mechanics with **draft wording** in the copy layer (the wording in the founder decisions above), behind `waitlist.age_13`, which stays off. The rules revision, the privacy notice and the terms are **not** changed here; E11.8-07 applies the lawyer's reviewed wording to all of them after E12.

**Build:**
- **Register `waitlist.age_13`** (default off). Off: the site says "Open to people aged 18 and over", and entries accrue exactly as today. **The flag cannot be switched on until a server setting records that E11.8-07's reviewed wording is in place**; the enable command refuses otherwise, and this ticket ships that setting as false.
- **The age statement.** Every surface that states the joining age says "13 and over", from the copy layer; every surface that describes the giveaway says it is for people aged 18 and over.
- **The marketing opt-in at 16 or over.** A new consent wording version says the box is for people aged 16 or over, in draft wording. It is recorded as a new version, as every wording change is (ADR-027), and is used only while the flag is on.
- **The giveaway box.** Every signup form (the SignupForm island in all its placements; no new island) gains a separate, unticked box, "I'm 18 or over, enter me in the giveaway", in draft wording, rendered only while the flag is on. It is not needed to join, and it is independent of the marketing box. The subscriber row records when it was ticked; a database check rejects a value without a signup.
- **Entries need the box.** With the flag on, a member's base and referral entries accrue only if they ticked it. Whether a referral by a member who did not tick the box earns their referrer an entry is a validated server setting, **default no** (the conservative choice); E11.8-07 sets it from P12. `/me` shows a member without the box as not entered, never as holding entries.
- **Entering later from `/me`** (founder, 2026-11-24). A member without the box sees the same 18+ box on `/me`, in draft wording, as a Turnstile-protected form posting `POST /api/me/giveaway`, following the `POST /api/me/marketing` pattern: the signed status link identifies the member, Turnstile is verified server-side first, the route is rate-limited, and the change is audited.
  - It **only enters**: it records the box and changes nothing else, not marketing consent and not the referral record (ADR-027).
  - On entering, the member holds their base entry and one per confirmed referral they hold at that moment, each stamped with the rules revision then in force, exactly as if they had ticked at signup.
  - A repeat submission changes nothing and returns the same success. After entries close, the box is not shown and the route refuses with the closed state.
- **Members who joined before the flag** joined under an 18+ statement and keep their entries.
- **Partners and ambassadors stay 18 and over**, unchanged.
- **Not in this ticket:** the rules revision, the privacy notice and terms, and the final wording, all in E11.8-07.

**Acceptance criteria:**
- With the flag on, the site says "13 and over" everywhere it states the joining age, and every giveaway mention says 18 and over
- **No member holds an entry without the giveaway box**, asserted for base and referral entries, under real concurrency against a real database
- The marketing box carries the 16+ wording and records its new version
- Both boxes are unticked by default and independent of each other, and neither is needed to join
- **Entering from `/me`** verifies Turnstile first, is audited, grants exactly the entries ticking at signup would have, changes nothing else, is idempotent, and is refused after entries close
- Earlier members keep their entries, and `/me` states each member's real entry status
- **The flag's enable command refuses** while the reviewed-wording setting is false
- The referral-entry setting is validated, defaults to no, and both values are tested
- The flag-off path is tested, and the privacy, accessibility, copy and layout checks pass on every signup placement

**Tests:** The age statement on every surface · the giveaway box at accrual · the referral-entry setting, both values · the opt-in wording version · default-unticked boxes · entering from `/me`, with its Turnstile, idempotency and closed-state red paths · earlier members · `/me` entry status · the enable-command refusal · flag off · the privacy, accessibility and layout suites on the form.

**Founder decisions (2026-11-26):**
1. **With `waitlist.age_13` on, new members who join through a partner or student ambassador application opt into the giveaway from `/me`.** Both applications remain 18+ and keep their existing fields. Confirming the application joins the waitlist and grants no automatic giveaway entry. While entries are open, the verified member can use the `/me` form specified above to tick the separate 18+ box and receive the same entries as any other member who opts in there. Update the application copy for the flag-on path to explain how to enter and state the giveaway's 18+ requirement. This supersedes E11.7-05's D-050 automatic entry and corresponding application copy only with `waitlist.age_13` on. Preserve D-050 with the flag off and preserve earlier members' entries. (Accepted under the founder's standing rule for high-confidence recommendations, D-080 Q1 A.)
2. **Switching `waitlist.age_13` off preserves the giveaway opt-in requirement for members admitted under the 13+ waitlist policy.** Record which members joined under that policy, including members who join through the partner or student ambassador applications covered by decision 1, so later flag changes cannot remove their 18+ box requirement. Apply that requirement to both base and referral entries the member would hold, during live accrual and [E7-03 reconciliation](#e7-03--the-entry-ledger). Keep existing entries and the separate referral-entry setting. Switching the flag off restores the 18+ signup flow. Restore legacy accrual for new members joining under that flow only when the published giveaway rules in force permit entry through it. `/me` continues to show actual entry status, and members who still need the box can opt in there once `waitlist.age_13` is back on and entries are open. Cover rollback in the flag-off and accrual tests, including verification after rollback and reconciliation for members admitted under the 13+ policy who skipped the box. Test new 18+ joins with legacy accrual permitted and with the published rules requiring the box. (Accepted under the founder's standing rule for high-confidence recommendations, D-081 Q2 A.)
3. **New marketing grants from `/me` require the 16+ affirmation while `waitlist.age_13` is on.** Record the new consent wording version for such grants. If the flag is switched off, pause new grants for members admitted under the 13+ policy recorded under decision 2, and keep withdrawals available. The new wording version is used only with the flag on. Apply the grant restriction on the server as well as in the form. This qualifies the later marketing switch described in [ADR-027](../architecture/adr/027-entry-separate-from-marketing-consent.md). (D-082 Q1 A.)
4. **With the referral-entry setting at its default of no, check whether the referred member had opted in by referral confirmation.** Apply that same check in live accrual and [E7-03 reconciliation](#e7-03--the-entry-ledger). An opt-in from `/me` after confirmation can grant the member their own eligible entries while entries are open. It does not make that already-confirmed referral earn an entry for their referrer under the default setting. (D-082 Q2 A.)
5. **Require a fresh signup form when the age policy shown differs from the current policy.** At `POST /api/signup`, check the server-issued policy for the rendered form against the current `waitlist.age_13` policy before accepting the signup. On a mismatch in either direction, ask the visitor to load the current form and submit again. Keep accepting retained marketing wording versions within the same age policy, as described in the [signup spec](../features/signup.md#user-flows). (D-083 Q1 A.)
6. **With `waitlist.age_13` on, honour a pending signup's recorded 18+ giveaway opt-in when a partner or student ambassador application verifies that same member.** When application confirmation completes verification under [D-050](#e117-05--the-programme-page-and-the-partner-application), use the existing signup opt-in for eligible base and referral entry accrual, referrer eligibility under decision 4 and the referral-entry setting, and [E7-03 reconciliation](#e7-03--the-entry-ledger). Application confirmation alone grants no giveaway entry. The member uses `/me` to opt in while entries are open if they have no recorded giveaway opt-in, as in decision 1. (D-084 Q1 A.)
7. **After rollback, a fresh 18+ signup form leaves pending marketing consent unchanged on an existing pending record admitted under the 13+ policy.** Once the form passes decision 5's age-policy check, return the normal signup response without adding or replacing pending marketing consent. Preserve any previously recorded valid 16+ opt-in for normal promotion at verification. This extends decision 3's pause on new grants to repeat signup for these records and qualifies [ADR-027's pending-consent replacement rule](../architecture/adr/027-entry-separate-from-marketing-consent.md). (D-084 Q2 A.)
8. **With `waitlist.age_13` off, partner and student ambassador applications follow the published giveaway rules in force.** When those rules require the separate 18+ giveaway box, confirming a new applicant verifies their email and joins them to the waitlist. The application form uses its existing waitlist-only confirmation line and keeps the 18+ application fields. For applicants who still need the box, enforce the opt-in for their own base and referral entries in live accrual and [E7-03 reconciliation](#e7-03--the-entry-ledger). Keep earlier entries and apply the existing referral-entry setting. Eligible applicants who still need the box can opt in from `/me` once `waitlist.age_13` is back on and entries are open. D-050's automatic entry and corresponding application claim apply with the flag off only where the published rules and the member's recorded admission policy permit legacy entry, subject to the existing giveaway open and entry-period checks. Cover confirmation, copy, live accrual and reconciliation under both rules states with the flag off. This clarifies decisions 1 and 2 and applies the [giveaway copy rule](../brand/copy-rules.md#claims-that-must-stay-true). E11.8-07 owns the reviewed wording and rules publication. (D-085 Q1 A.)

**Founder decisions (2026-11-28):**
9. **Disclose and retain the existing admission-policy and giveaway-box records only for their defined purposes (D-089 Q3 A).** Approve these rows for `/privacy`, in Data, Purpose, Basis and Retention order:

   - **Age policy in effect when your waitlist record was created** | Apply the eligibility rules that covered your signup or application and preserve the relevant age safeguards when the policy changes. | Contract, to operate the waitlist and apply its eligibility rules. | Until handoff or earlier erasure. If your place expires or you leave, use is limited to resolving eligibility disputes. At handoff, any remaining record stays in the restricted read-only audit copy for up to 90 days.
   - **When you ticked the separate 18+ giveaway box and whether you did so at signup or on your status page** | Check your eligibility for giveaway entries and whether you had opted in when a referral was confirmed. | Contract, to administer the giveaway entry you requested. | Until handoff or earlier erasure. If your place expires or you leave, use is limited to resolving eligibility disputes. At handoff, any remaining record stays in the restricted read-only audit copy for up to 90 days.

   Publish the first row on the 18+ notice before go-live. Submit the second row through P12 and publish it in the reviewed notice before enabling `waitlist.age_13`. Marketing consent remains separate. Include the subject's own fields in access and erasure checks, exclude them from the commerce payload and six-year archive, and document disposal at day 90 under ADR-022 and the existing backup policy.

**Named test rewrite (founder-authorised 2026-11-28):** `test/document-pages-rendered.test.mjs`, “no content file changed: every recorded file is byte-identical”: update only the expected `/privacy` SHA-256 to the founder-approved bytes, including the Q5 disclosure if published together. Keep existence, exact byte equality and all other pins.

**Docs:** `docs/features/signup.md` · `docs/features/giveaway.md` · `docs/features/member-status.md`

### E11.8-07 — Apply the lawyer's review: privacy, terms and the age change
**Model:** Opus 5.5 — High · **Priority:** Medium · **Flag:** `waitlist.age_13` · **Area:** frontend, backend
**Why this model:** it replaces legal text on public pages and publishes an immutable giveaway rules revision.

**Runs after E12-07 (founder, 2026-11-25).** It is the only ticket that waits on the lawyer, so the site can be built, deployed and launched at 18+ without it. No QA gate follows it: its acceptance criteria and CI's privacy, accessibility and copy gates are its audit.

**Founder amendment (2026-11-26): the platforms' promotion rules (VAL-13).** Meta, YouTube and Reddit require a promotion's official rules to release the platform from liability and to state that the platform does not sponsor it, even when the draw runs on our own site and the platform is only used to announce it (sources and dates: `docs/marketing/valstara-launch-playbook-consolidated.md#34-social-giveaways`). The current rules have no such clause. The founder placed it in this ticket's rules revision, "so that once that ticket is implemented and merged, everything is cleared for this task". Meta's live policy (Pages, Groups and Events §7, read by the founder 2026-11-26) also says a promotion "must not require or incentivize participants to share, repost, tag others, or in any other way publicize your promotion". The founder's reading: the referral entry rewards a verified person joining, through a personal link or code shared however the member chooses, not an action on a Meta post; so the rules must not tell anyone to share on a social platform, and say that anyone who does follows that platform's own rules. The founder: "we don't explicitly state that you should share on social medias. We give them the link, we give them the code. If they choose to share on a social media platform on their own account, that's entirely up to them. [...] So I think just word that correctly and it's all good."

**Build:**
- **The reviewed wording,** from P12, replaces E11.8-06's draft wording for the age statement, the 16+ marketing box (a new consent wording version) and the 18+ giveaway box at signup and on `/me`.
- **The referral-entry setting** takes P12's answer.
- **A new rules revision** states the 18+ box as the way to enter, copying the current revision and changing only that, in P12's reviewed wording, with the E11-04 archive treatment. **The same revision also adds the platform clauses (founder, 2026-11-26), in P12's reviewed wording:**
  - **A new final section, "Social media platforms"**, numbered after the last existing section so no existing section number or anchor changes. It states:
    1. the giveaway is in no way sponsored, endorsed, administered by or associated with Meta (Facebook and Instagram), YouTube, TikTok, X, Reddit, Discord or Telegram;
    2. each entrant fully releases and holds harmless each of those platforms, and their owners (Meta Platforms, Google for YouTube, Reddit), from any liability in connection with the giveaway;
    3. Valstara, not any platform, collects and uses entrants' information, as described in the Privacy Notice (linked);
    4. entries must comply with the YouTube Community Guidelines (linked: `https://www.youtube.com/howyoutubeworks/policies/community-guidelines/`), and entries that don't comply are disqualified.
  - **A sharing paragraph in section 3**, after the referral line. It states that a member may pass on their personal link or code however they choose but never has to; that no entry depends on sharing, posting, reposting, tagging, following, liking, subscribing or any other action on a social platform; that a referral entry is earned only by a real, separate person joining and verifying their own address; and that anyone who shares on a social platform must follow that platform's rules, including its rules on disclosing commercial content.
  - Everything else in the revision stays as it is, including section 13's link to the Privacy Notice, which YouTube's rules also require.
- **`/privacy` and `/terms`** take P12's reviewed wording in full, for the whole pages and the new age range. A reviewed point that needs a change in behaviour, not wording, is reported to the founder for its own ticket, never built here.
- **A new ADR** records the review, its scope and the age decision, and states which part of ADR-030's waiver it replaces.
- **The reviewed-wording setting** becomes true, so the founder can switch `waitlist.age_13` on.
- **BLOCKED until P12 is supplied.**
- **The six other languages** *(decided by the tech lead under the founder's standing rule of 2026-12-02)*. This ticket runs after E11.10, so the site is already published in seven languages. The completeness check and the claims audit compare every published language with English. So every text this ticket adds or changes in English also changes in each published language, in the same pull request:
  - **The session translates nothing** (E11.10 decision 3). Once P12 is supplied, and before it builds, it stops with `BLOCKED:` and lists every copy key, content file, rules section and email template whose English it will add or change.
  - **The tech lead supplies the translations through a decision**, as E11.10-07 provides for a missing text. It writes them by E11.10-06's rules into the same files under `docs/translations/<language>/`. Legal wording is translated faithfully, never rewritten, and each legal page keeps its line saying the English version is binding.
  - **The founder approves each language's changed text** in that decision (`founder_only`), as P15 (d) asks. The pre-PR review reads the translations against the English.
  - **The session then builds them in exactly as written**, as E11.10-07 does, and updates each translation file's source blob hash to the English it builds. The new rules revision's translated pages are renderings, never hashed or stamped (E11.10-04).

**Acceptance criteria:**
- Every age and box string matches P12 exactly, from the copy layer, with the new consent wording version recorded
- The new revision is hash-valid, changes only the entry sentence, the section 3 sharing paragraph and the new final platform section, and every earlier revision is unchanged and archived
- **The platform section** names all seven platforms in the non-affiliation statement, releases each of them, says Valstara (not a platform) collects the data, links the YouTube Community Guidelines with the disqualification line, and section 13 still links `/privacy`; asserted against the served page
- **No surface asks anyone to act on a social platform for an entry:** the rules, the copy layer, emails and the partner message templates contain no instruction to share, post, repost, tag, follow, like or subscribe on a named platform in connection with the giveaway; asserted by a scan
- `/privacy` and `/terms` match P12 exactly, and the claims reconciliation (E11-04) passes
- With the flag on, the site says "13 and over" and every giveaway mention says 18 and over; the flag-off path still says 18 and over
- The privacy, accessibility, copy and layout checks pass on every changed page
- In every published language, every text this ticket adds or changes equals its entry in `docs/translations/<language>/`, and the completeness check, the claims audit and the forbidden-string scan pass

**Tests:** The reviewed strings · the consent wording version · the rules revision's hash and immutability · the platform section and sharing paragraph on the served page · the no-social-action scan · the claims reconciliation · the enable command with the setting true · flag on and off · the privacy, accessibility and layout suites · in every published language, the completeness check, the test that each copy key equals its translation-file entry, and the claims audit.
**Docs:** `docs/translations/<language>/` for every published language · `docs/legal/compliance.md` · `docs/features/signup.md` · `docs/features/giveaway.md` · a new ADR · ADR-030 · playbook 3.4 (mark the Meta, YouTube and Reddit giveaway-post hold as lifted)

### E11.8-08 — Perplexity Pro leaves the launch list
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend, content
**Why this model:** a content removal whose risk is in the layout checks and the claims audit, not in new logic.

**Founder decisions (2026-11-25):** Perplexity Pro is no longer on the launch list, which is now 33 providers (P11). Asked what happens to its price pages, the founder chose **"Keep them"**: they stay published with list prices only, and the catalogue marks the service as `planned`.

**Runs after E11.8-06 and before GATE-8**, so GATE-8 audits it and the site goes live with the showcase and the Trust Ledger stating the same launch list.

**Build:**
- **The showcase.** Remove Perplexity from `src/content/provider-showcase.json`, and its served logo files from `public/images/providers/`. The AI tools group shows six banners through the existing rail and grid rules. No new layout and no new component.
- **The P8 record.** `docs/prerequisites/p8-provider-list.md` keeps Perplexity's row and marks it withdrawn on 2026-11-25 (founder), so the 25 October confirmation stays readable. The claims audit (E11-04) checks that every showcased provider is confirmed and not withdrawn, and expects 33.
- **The geometry fixture.** `test/fixtures/final-ui/catalogue-geometry.json` is re-measured by its measure script from the pinned canvas, with Perplexity's banner removed before measuring. The canvas snapshot and its pin stay unchanged, and every other group's geometry is unchanged.
- **The price index.** `config/catalogue.json` sets Perplexity's `status` to `planned`. Its price pages, URLs, published-URL ledger entries and report rows are unchanged.
- **The partner code blocklist keeps `PERPLEXITY`.** It blocks a brand name, not a launch product.
- **Every other surface that counts or lists launch providers** reads 33 or leaves Perplexity out: the copy layer, the content files and the design previews.

**Acceptance criteria:**
- The landing page renders 33 provider banners, none of them Perplexity, at every width in both themes
- No served file, copy string or content file presents Perplexity as a launch provider, and its price pages still render with list prices only
- The claims audit passes with Perplexity marked withdrawn, and **fails with a planted withdrawn provider in the showcase**
- The catalogue geometry and layout checks pass against the re-measured fixture, with every other group unchanged
- `price-index validate` passes with Perplexity `planned`, and its published URLs still resolve

**Tests:** The showcase validation and the rendered banner count · the claims audit, with a planted withdrawn provider · the catalogue geometry and layout suites · `price-index validate` and a Perplexity price page.

**Founder decisions (2026-11-27):**
1. **Keep Perplexity Pro eligible for list-price publication through the existing publish gate (D-086 Q1, option A).** Remove it from the launch showcase, mark it `planned` in `config/catalogue.json`, and keep tracking it in the price index. The 25 November instruction to keep its pages applies to pages that qualify under E11.6-10. The committed data has no publishable Perplexity prices or ledger URLs, so this ticket leaves production price records, ledger entries and report rows untouched. With `prices.pages` on, an unlisted service–market pair without publishable data returns 404. When verified list prices pass the existing gate, the normal publication workflow generates the page and records its URL. Previously published URLs follow the existing ledger rules. For the price-page acceptance criteria and Tests line, run `price-index validate` with Perplexity `planned` and use isolated Perplexity data to cover both the empty, unlisted 404 and a successful render with verified local list prices and no Valstara price. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*
2. **Keep the global six-composition cycle after removing Perplexity Pro (D-087 Q2, option A).** Apply the E11.5-11n cycle to the remaining banners in catalogue order across category boundaries. Filter Perplexity out before the measurement script assigns compositions, then regenerate `test/fixtures/final-ui/catalogue-geometry.json` from the pinned canvas at all test widths in both themes. In groups other than AI tools, preserve the group, group label, rail, banner, chip, logo, provider name and category layout boxes. The shape and ring boxes follow the composition each banner receives at its new catalogue position. Keep the canvas snapshot and pin, the box and composition assertions in `test/landing-catalogue-rendered.test.mjs` and the geometry tolerances. *(Founder decision, accepted under the founder's standing rule for high-confidence recommendations.)*

**Docs:** `docs/prerequisites/p8-provider-list.md` · `docs/prerequisites/founder-prerequisites.md` (P8) · ADR-032 (a dated note) · `docs/features/price-index.md` · `docs/marketing/valstara-launch-playbook-consolidated.md` (0.1, the launch providers)

## Epic E11.9 — The redesign

**Founder-authorised 2026-11-29.** Added after GATE-8 and before E12, with its own gate, GATE-9. Branches follow the usual pattern, e.g. `feat/E11.9-03-the-hero`; commits carry `[E11.9-03]`.

**Why this epic exists.** E11.5 built every surface to the final-UI canvas, and the founder judged the result still flat and dated: "nothing is happening", the catalogue takes half the page and says nothing about price, "Share your link, if you like" gives no reason to share, the four-wave graphic contradicts the E11.7 rules, and the Triple Guarantee is named in the hero but explained only near the bottom. On 2026-11-29 a prototype built with the Taste Skill design kit (a free, MIT-licensed agent skill; nothing from it ships) was accepted as the new direction: "this looks like an actual standard website now". This epic rebuilds every surface a visitor can reach to that direction, inside this repository's rules, and fixes the copy defects the founder named.

**The design source.** `docs/design/redesign-2026-11/` holds the prototype as the founder reviewed it: `index.html` and full-page renders at 1440 and 390 px. **The prototype sets the direction. It is not the finished design.** Its page CSS, its sage panels, its WebGL hero ground and the kit's scripts are not built. Each ticket's Build says what to take from it and what changes, and where a ticket and the prototype differ, the ticket wins.

**Founder decisions recorded with this epic (2026-11-29):**

1. **The direction.** The prototype replaces the final-UI canvas (`docs/design/final-ui/`) as the design source for every surface this epic touches. The founder's review of the prototype is recorded on each ticket it affects: the guarantee band is kept as designed; "How it works" shows its three cards at rest and animates only the arrows; the products section drops in-game currency and splits software in two; each reward gets its own picture; the questions become ten, collapsed; the hero picture becomes product price cards; the two scroll transitions are fixed.
2. **Savings in the hero: "up to" means the real maximum.** The hero's product price cards show, per product, the list price struck through, the Valstara price, and a coral "X% below list price" pill, as `docs/brand/identity-guidelines.md` §6.2 describes. The hero's summary line may say "up to X% below list price" only where X is **the largest saving among the cards shown**, computed from real values and rounded down. **Never an average labelled "up to".** The founder chose this over an average across regions, which "up to" would misdescribe (recommended option, accepted).
   - The cards read `config/valstara-prices.json` and the published list prices, under the existing comparison rules (like for like, the market's own currency, floored, never shown unless at least 0.1% below list), behind the existing `prices.valstara_comparison` flag. **No Valstara price is ever invented.**
   - **ADR-032 is amended** for the hero cards only: a provider banner elsewhere still carries no price or discount.
   - The founder supplies the prices as **P13**. Development does not wait for them; switching the flag on does.
3. **The support photo is real.** The questions section shows a real photograph of the person who answers Valstara support, supplied as **P14**. Until it is supplied, the slot shows the support card alone. A stock photograph presented as our support team is not used (recommended option, accepted).
4. **The brand guidelines are amended for the waitlist.** §6.1's LOCKED type scale gains two display sizes for the waitlist's hero and section headings, and §7.3's "centred hero text" anti-pattern does not apply to the waitlist's hero; §7 is DIRECTIONAL. The storefront keeps its own scale. E11.9-01 records both amendments in `docs/brand/identity-guidelines.md`, dated and founder-authorised (recommended option, accepted). **The palette stays LOCKED:** no new hue. The prototype's sage ground and its near-black band are not built; the guarantee band and the footer are `midnight`, as §5.2 and §7.1 say.
5. **The order.** E11.9 runs after GATE-8 and before E12, then GATE-9, so production launches with the new design. The founder may provision the host (P6) by hand in the meantime (recommended option, accepted).
6. **Every E11.9 session uses the Taste Skill, on Claude and on Codex alike** (founder, 2026-11-29: "the code agent doesn't fall back to the old flat and generic layouts"). The skill (`design-taste-frontend`, MIT, pinned to commit `952435f63acece7d2fcb4b4d3c1786c1c43603e0` of `github.com/Leonxlnx/taste-skill`) must be installed where every agent that runs a ticket loads it. E11.9-01 builds the installer and its check first. Every later ticket's implementation and review sessions load the skill before any other step, and report `BLOCKED:` if they cannot. The skill guides design and checks the result; **it never overrides this repository's rules** (design rule 8 lists where they differ).

**Goal:** every surface a visitor can reach looks like a current, standard product website, and the landing page answers in seconds what Valstara sells, how much less it costs, why it is safe, and what joining earns — without changing what the system does, what it collects or what it claims beyond the decisions above. *18 tickets.*

**Exit criteria:**

- Every rendered route follows this epic's design rules at every test width in both themes, and the layout checks enforce it.
- The landing page shows, above the fold, what is sold, that it is below list price (with real figures once P13 is in and the flag is on), that every order carries the Triple Guarantee, and the signup form.
- The landing page states the real reward rules from configuration: wave 1 for the first 1,000 verified members or 3 confirmed referrals, the coupon ladder with its first-order condition, and the giveaway as its rules page states it. No four-wave graphic remains anywhere.
- Motion is CSS only, the two scroll moments never paint outside their sections, the arrow loop can be paused, and all of it rests under reduced motion.
- The accessibility, claims and privacy audits re-pass on the new surfaces. No new island, script, cookie, storage, dependency or third-party request.
- Every ticket was built and reviewed with the Taste Skill loaded, and its PR carries the skill's report. The founder has signed off the contact sheet and the final Taste report.

### Design rules for every E11.9 ticket

Not restated per ticket. **Violating one fails review.** They replace E11.5's design rules 4, 5, 6 and 12 and final-design rule 1 for every surface this epic redesigns. E11.5's rules 1, 2, 3, 7, 8, 9, 10 and 11 still bind.

1. **Behaviour is frozen.** This epic changes presentation, composition and customer-visible copy. It changes no route contract, response shape, collected field, token purpose or analytics event, except where a ticket's Build names the change. Existing tests stay green unchanged unless the ticket names the test it rewrites and why. **Never weaken a behaviour, privacy, accessibility or claims assertion.** A geometry or computed-style assertion that pins the final-UI canvas may be replaced by this epic's geometry, named in the ticket.
2. **The layout.** One `.wrap`-style container (1280px at most, 80px side margins at 1440, 24px at 390) on a 12-column grid with 24px gutters, used by the header, every section and the footer. Every block starts on the container's left line or on the one split line (the start of column 7). Splits put text left and the picture right, top-aligned, never mirrored. Section headings are left-aligned; the landing hero alone is centred (decision 4). From 1024px wide, each landing section is at least one screen tall with its heading at the top, and its content never clips. Below 1024px, sections take their natural height with the section padding tokens.
3. **Every section has a picture.** A product, interface or diagram drawn in HTML and SVG from tokens, a real provider logo, or a supplied photograph. The questions section's picture is the support card (with P14's photo once supplied). **Every word is live text**; no text is baked into an image.
4. **The palette is LOCKED; the type scale gains two display sizes.** Colours come only from the §5 palette and its tokens; gradients only between palette colours. Provider logos keep their own colours (§5.3). Headings use the new `--text-display-1` and `--text-display-2` tokens (E11.9-01); everything else keeps §6.1.
5. **Motion.** CSS only, built on E11.5-11i's tokens and utilities. It animates `opacity`, `transform` and `stroke-dashoffset` only. These kinds, **and nothing else**:
   - **State transitions** (hover, press, focus, open), as E11.5-11j built them;
   - **the hero's first-paint entrance**, once per load, at most 600ms, the form usable from first paint;
   - **two scroll moments**, scrubbed to the scrollbar inside their own section (E11.9-07, E11.9-08): finished before the section's top reaches 20% of the viewport height, never painting outside the section's box, never cutting a word;
   - **one loop**: the "How it works" arrows (E11.9-09), with a visible pause control;
   - the existing page and theme cross-fades and the in-flight spinner.

   **No scroll reveal on cards, rows or tiles.** E11.5's `data-reveal` is removed from every surface this epic redesigns. Under `prefers-reduced-motion: reduce` everything rests, and a browser without scroll-driven animations shows every moment's finished state.
6. **The copy.** Every customer-visible string lives in `src/copy/` or `src/content/` and passes the forbidden-copy scan and `docs/brand/copy-rules.md`. **Every figure comes from its source:** reward figures from the referral configuration through `ladder-presentation.ts`, dates from the launch configuration, giveaway figures from the current rules revision, prices from the price records and `config/valstara-prices.json`, provider counts from `provider-showcase.json`. Headings name a thing; buttons are a verb and an object. The ticket's copy is the starting text, and the founder may edit it as a content change before or after the ticket.
7. **No new island, script, dependency, storage or third-party request.** ADR-001's three islands stand. The Taste kit's scripts and stylesheets never ship. Fonts and images are same-origin. Every PR that reaches the browser states what it loads (AGENTS.md rule 1).
8. **The Taste Skill, in every session (decision 6).**
   - **Before any other step,** the implementation session and the pre-PR review session each run `npm run taste-skill -- check` (E11.9-01) and load the skill: Claude invokes the `design-taste-frontend` skill; Codex opens its `SKILL.md` from the skill list and reads it in full. A session that cannot load it reports `BLOCKED:` and stops. It never designs without it.
   - **While building,** the session reads the skill's references for what the ticket touches (always `copy.md`, `copy-voice.md`, `system.md` and `layout-v4.md`; then `sections.md`, `motion.md`, `cards.md`, `moments.md` or `diagrams.md` as the surface needs). It plans the ticket's sections as the skill plans screens, writes the copy through the skill's copy layer, and holds the result to the skill's checklist.
   - **Where the skill and this repository differ, the repository wins,** always. Never: copy the skill's `assets/` kit into `public/` or load its scripts or stylesheets; load Google Fonts (the brand faces are self-hosted); deal a palette, type pairing, hero or nav (the brand and this epic fix them); add WebGL, a shader or a script-driven moment; or edit the skill's files. The founder's choices that override the skill: arrows between the steps (E11.9-09), collapsed questions (E11.9-11), the centred hero with the form in it (E11.9-03), and the locked brand colours and type. E11.9-01 records these and every later conflict in `docs/brand/page-design.md`.
   - **Before the PR,** the session runs the skill's checks against the built app served locally: `copy-lint.mjs`, `consistency.mjs --widths 1440,1024,820,768,390`, `assets/layout/check.mjs` and `gate.mjs`. It fixes every FAIL that does not conflict with this repository's rules, and waives each that does in the skill's `.taste-skill/waivers.json` with the repository rule as its reason. It attaches the output, ending in the gate's `GATE: PASS` or `GATE: OPEN` line, to the PR.
   - **The pre-PR review** checks the ticket against the skill's checklist as well as this repository's rules, and a missing or failing Taste report is a finding.
   - Nothing in CI depends on the skill. `.taste-skill/` working folders are git-ignored and never committed.
9. **Evidence in every PR:** the contact sheet (E11.5-01's script) for the pages touched, at small, medium and large widths, in both themes.

### E11.9-01 — Redesign foundations: the Taste Skill for every agent, the design source, the rules, the tokens and the shared components
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend
**Why this model:** it installs the design tooling every later session depends on, on two agent platforms; it amends two LOCKED brand rules into tokens that the storefront inherits verbatim (ADR-015); it restyles every shared component that all later tickets compose pages from; and it changes the motion guards that every later ticket runs through.

**Build:**
0. **Install the Taste Skill and prove every agent loads it. Do this first** (decision 6). The skill must not be committed: it is 40 MB, and its kit trips this repository's third-party and fingerprinting scans.
   - **`scripts/dev/taste-skill.mjs`**, run as `npm run taste-skill -- install` and `npm run taste-skill -- check`:
     - **`install`** clones `github.com/Leonxlnx/taste-skill` at the pinned commit (decision 6) into a cache folder outside the repository (`~/.cache/valstara/taste-skill/<commit>`), or reuses it if it is already there and its `skills/taste-skill/SKILL.md` hash matches. It then links `skills/taste-skill` as `design-taste-frontend` into every agent's skill folder:
       - `~/.claude/skills/` (Claude Code; the orchestrator's Claude sessions inherit `HOME`);
       - `${CODEX_HOME:-~/.codex}/skills/` (Codex);
       - each extra Codex home passed as `--codex-home <dir>` (the orchestrator runs Codex with its own `CODEX_HOME`, `../valstara-orchestrator/runtime/codex-home`);
       - `~/.agents/skills/` (other agents that follow that convention).

       A link already there that points elsewhere, or a real folder in its place, is reported and left alone, never overwritten. The script never runs `sudo` and never edits another repository's files.
     - **Chrome for the skill's checks.** `install` sets `CHROME_PATH` for the skill's scripts to the Playwright Chromium already installed for this repository's tests. If that browser cannot start because system libraries are missing, it unpacks them without `sudo` (`apt-get download` and `dpkg -x` into `~/.cache/valstara/chrome-libs/`, on Debian and Ubuntu) and writes a wrapper there that sets `LD_LIBRARY_PATH`. Elsewhere it prints what to install. It writes the result to `~/.cache/valstara/taste-skill/env`, which the checks source.
     - **`check`** exits non-zero, saying what is wrong, unless: Node is 22 or newer; the cached skill is at the pinned commit; each link exists and points at it; `codex debug prompt-input` (no model call) lists `design-taste-frontend` for each Codex home it was given; and the skill's `shoot.mjs` renders a one-line fixture page with the configured Chrome.
     - The script passes the security gates, which scan every tracked file in `scripts/` for timing, browser-identity and dynamic-loading patterns; it needs none of them.
   - **`AGENTS.md`** gains a short section, "Design work uses the Taste Skill", stating decision 6 and design rule 8 for every E11.9 ticket. Both Claude and Codex read `AGENTS.md`.
   - **`docs/engineering/prompts/`**: the implementation and pre-PR review prompts gain one step for E11.9 tickets, naming design rule 8. The orchestrator's prompts are not edited here.
   - **`.gitignore`** gains `.taste-skill/`.
   - **`docs/engineering/taste-skill.md`** records the pin, the install and check commands, the orchestrator's `--codex-home` call, the Chrome fallback, and how to move the pin (a founder-authorised change to decision 6, then `install`).
   - **This ticket's own session runs `install` and `check` before item 1, and builds items 1 to 7 with the skill loaded,** as design rule 8 says for every later ticket.
1. **The design source** was committed with this epic (2026-11-29) at `docs/design/redesign-2026-11/`: the prototype's `index.html`, renders at 1440 and 390 px, a `README.md` and `SHA256SUMS`. This ticket adds a test that verifies the hashes and that nothing under `src/` imports the folder.
2. **The brand amendments (decision 4)**, recorded in `docs/brand/identity-guidelines.md` as a dated, founder-authorised amendment:
   - §6.1 gains `Display 1` (72/74 at 1440, 38/40 at 390) and `Display 2` (48/52 at 1440, 30/36 at 390), for the waitlist's hero and section headings only;
   - §7.3's "centred hero text" does not bind the waitlist's hero.
3. **Tokens** in `src/styles/tokens.css`, on bare `:root` and in both dark blocks with identical name sets:
   - `--text-display-1` and `--text-display-2` as fluid `clamp()` values between those sizes, with their line heights and a tight display tracking;
   - `--panel-ground`: the ground behind drawn pictures, a gradient between palette colours (`coral-tint` to `paper` in light, `surface` to `paper` in dark);
   - `--shadow-mock`: the soft shadow a drawn interface casts on its panel;
   - `--section-min`: one screen from 1024px wide, none below;
   - `--loop-cycle: 3.2s`, for the one loop.

   **No new hue.** The token tests are extended to cover them.
4. **The design rules** above are recorded in `docs/brand/page-design.md`. That includes a list of the Taste checks' known conflicts with this repository: Google Fonts (self-hosted here), the kit's scripts (never shipped), open FAQ answers (the founder chose collapsed questions, E11.9-11), the no-arrows rule for steps (the founder chose arrows, E11.9-09), and every other conflict met while building. It also gives the command line for running the checks.
5. **The motion guards are amended** (standing rule 19; the guards ship with the change):
   - The reduced-motion assertion in `test/accessibility.test.mjs` stays as written.
   - A new **loop guard**: with motion allowed, every infinite animation on a rendered route must sit inside an element carrying `data-loop` that also contains a labelled pause control (E11.9-09 builds the one loop). Planted fixtures must fail: an infinite animation outside `data-loop`, and a `data-loop` element without a pause control. The in-flight spinner is exempt, as E11.5's rule 12 exempts it.
   - A new **moment guard** walks a page that carries `data-moment` at ten scroll positions. At each, it asserts that no descendant of the moment paints outside the moment's section box, and that every text node in it is either at full opacity with no transform or at zero opacity (never cut or partly drawn). Planted fixtures must fail: a letter that starts outside its section, and a cover that stops mid-word.
6. **The shared components, restyled once for every page** (founder, 2026-11-30: "Yes, add it"). The later tickets compose pages from these and restyle no component themselves, except the page-local controls E11.5-11j left to their pages.
   - **Which components.** Every existing primitive in `src/components/` and its states, in both themes, restyled to the prototype's look with this ticket's tokens:
     - buttons: primary, secondary and on-`midnight`; the 48, 44 and `xs` sizes; full width; default, hover, focus-visible, active, disabled and loading;
     - text links, with and without an arrow;
     - the input with its label, hint and error, and the checkbox with its Optional pill;
     - pills and badges, including the coral savings pill E11.9-04 uses;
     - cards: static, interactive, side, success panel and paused panel. The card on a drawn picture's panel uses `--panel-ground` and `--shadow-mock`;
     - notices (error, neutral, info, success), the FAQ item as a collapsed native `<details>` that opens on its own (E11.9-11), the theme toggle and the spinner.
   - **The look.** The prototype draws it: buttons with the tonal look and a small press, inputs 44px or taller with a visible label, soft realistic shadows instead of hairline outlines (§7 Depth), radii from the existing tokens, and every value from `tokens.css`. The guidance comes from the Taste Skill's `system.md` and `motion.md`, read through design rule 8. Where the skill's recipe and the brand guidelines differ, the brand wins.
   - **Motion.** State transitions only, as E11.5-11j's motion table sets them: hover, press, focus and the FAQ chevron and answer. No component moves on scroll.
   - **What does not change.** No component's props, slots, markup contract, accessible name or behaviour. A page that uses a component before its own E11.9 ticket runs takes on the new look from here, and its tests may change only by this ticket's named rewrites.
7. **The `data-reveal` removal rule.** A test asserts that no route this epic has redesigned carries `data-reveal`. It reads the list of redesigned routes from one constant, which each later ticket extends.

**Acceptance criteria:**
- **On the founder's machine, `npm run taste-skill -- check` passes with the orchestrator's Codex home given:** Claude and both Codex homes load the skill at the pinned commit, and the skill's Chrome renders. The PR includes its output
- `install` is idempotent and never overwrites a foreign link or folder, which tests prove against a temporary `HOME` with a local fixture repository standing in for GitHub (no network in CI)
- `AGENTS.md`, the two prompts, `.gitignore` and `docs/engineering/taste-skill.md` say what the Build says
- Every shared component matches item 6 in every state it has, in both themes, as geometry and computed-style tests at rest, and keeps its props, markup contract and behaviour. Every text pairing clears its WCAG threshold (the contrast matrix extended). The FAQ item is collapsed by default and opens by keyboard and pointer. Each component stops moving under reduced motion
- The Taste Skill's report on the component fixture page (`test/fixtures/interface-primitives/`) at 1440 and 390 is attached to the PR
- The snapshot's hashes verify, and nothing under `src/` imports it
- The display and panel tokens have their stated values in every theme block, with identical name sets. **No new hue**
- The amended motion guards fail on every planted fixture and pass on `main`
- `identity-guidelines.md` records both amendments, dated and founder-authorised. `page-design.md` records the rules, the known Taste conflicts and the command line
- `tokens.css` can still be copied verbatim: the port-checklist test passes

**Tests:** The installer against a temporary `HOME` and a local fixture repository: the links made, idempotence, a foreign link and a real folder left alone, a wrong commit refused, and `check`'s failure messages (a helper under `test/` no-ops when run bare) · Token presence, values and dark-set identity · the no-new-hue assertion · the loop-guard fixtures · the moment-guard fixtures · shared-component geometry, computed styles and states in both themes, the extended contrast matrix, the FAQ item's collapsed default and keyboard operation, and component motion with its reduced-motion stop · axe on the component fixture page in both themes · the `data-reveal` route-list test · the snapshot hash check · the port-checklist reconciliation.
**Named test rewrites:** `test/motion-system.test.mjs` and `test/motion-properties.test.mjs` gain the loop guard and the moment guard, additively; no existing assertion changes. `test/interface-primitives.test.mjs`: the geometry and computed-style assertions for each component read item 6's look, and the FAQ item's default reads collapsed. Every behaviour, accessible-name and state-coverage assertion stays unchanged. Any page suite that pins a component's old geometry is named in the PR, and only that assertion changes.

**Founder decisions (2026-11-30):**
1. **Only the seller statement’s animated letters may be visible while transformed in a scroll moment (D-095 Q1 A).** In E11.9-01 Build item 5, allow a transform at full opacity only on the designated per-letter spans with `aria-hidden="true"` in the heading of `#seller[data-moment="letters-assemble"]`, as specified by E11.9-07 and identified in `docs/design/redesign-2026-11/index.html`. At all ten sampled scroll positions, keep the section paint-boundary check and require each visible seller glyph to fit wholly inside the section before clipping and to remain unclipped. At the 20% viewport-height checkpoint the full statement must be at full opacity and at rest. All other moment text keeps the original opacity and transform rule, including the guarantee’s whole-word reveal. Keep both named failing fixtures and add fixture coverage for a valid transformed letter, a clipped seller glyph, a visible transformed span outside the exception, and a statement that settles too late. The guard is additive to the existing tests. E11.9-07 still owns the production animation, the single accessible statement, and its static rendering under reduced motion, without scroll-animation support, and below 640px.
2. **The component fixture's Taste report meets design rule 8 with `GATE: OPEN`, its five waivers, and a register tying every further open FAIL to its repository rule (D-096 Q1 A).** For the acceptance criterion on `test/fixtures/interface-primitives/`, the PR attaches the gate output at 1440 and 390 ending in `GATE: OPEN 30 (rounds used up)`, the five waivers in `.taste-skill/waivers.json`, and the per-finding register (`fixture-check-conflicts.md`) naming, for each open FAIL, the item 6 or design rule 2 requirement it conflicts with. The pinned gate refuses more than five waivers (`references/gate.md`: "More than 5 waivers is itself a FAIL"), and its OPEN line directs the open FAILs into the report, as rule 8's `GATE: OPEN` ending allows. The fixture keeps its E11.5-11a shape and is not rebuilt as a page to clear the hero, section, screen-height, call-to-action or container checks. This applies to the component fixture only: a page ticket whose conflicts do not fit in five waivers stops for its own decision. *(accepted under the founder's standing rule of 2026-11-11)*

**Founder decisions (2026-12-02):**
1. **Price pages take the shared ink underline with E11.9-01 (D-097 Q1 A).** Build item 6 applies the resting `--ink-600` underline from `src/components/text-link.astro` to the price links covered by E11.6-16’s finding L2 in both themes. This supersedes the coral underline in D-040 item 3 from E11.9-01 onward. The shared style applies before the page redesign in E11.9-16. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-6-16-price-browser.test.mjs`, “L2: every price page link is a 44px text link below 48rem, in both themes”: replace the resting underline-colour expectation from `--coral` with the independently resolved `--ink-600` token in each theme. Keep route, width and theme coverage, the 44px target, text colour and weight, underline presence, 2px thickness and 3px offset, and the full-cell hit checks.

**Docs:** `github.com/Leonxlnx/taste-skill` at the pinned commit (`README.md`, `install.sh`, `skills/taste-skill/SKILL.md`, `references/system.md`, `references/motion.md`) · E2-04 · E11.5-11j · `docs/design/redesign-2026-11/` · `docs/brand/identity-guidelines.md` §5–§7 · `docs/brand/page-design.md` · `docs/brand/tokens.md` · `docs/architecture/adr/015-portable-design-tokens.md` · `docs/engineering/prompts/00-USAGE.md` · E11.5-11i

### E11.9-02 — The site shell: the header with its products menu, and the midnight footer
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:**
- **The header**, fixed and opaque with a hairline, on the container: the "Valstara" wordmark (text only, §4.5) on the left line; five words, Products, Guarantee, Steps, Rewards and Questions, each linking to its landing section (`/#products`, and so on); the theme toggle; and **Join the waitlist** as the one primary button on the right line, keeping its existing behaviour of focusing the email field.
- **Products opens a menu** on hover after 150ms and on keyboard focus, without script. It holds four picture cards, one per E11.9-06 group, each with three of its real logos on `--panel-ground`, the group's name and one line. A click on "Products" goes to `/#products`; each card goes to its group's anchor. Below 1024px the header shows the wordmark, the button and a menu toggle, and the menu lists the four groups as plain rows.
- **The footer**, on `midnight`:
  - a close: the heading "Join the Valstara waitlist", one line ("Free, with early access for the first 1,000 verified members", its figure from configuration), and one wide primary button, **Join the waitlist**, linking to the form;
  - the wordmark with the boilerplate "Valstara sells digital goods with a guarantee.";
  - two link columns, Products (the four groups) and Company (Guarantee, About, Is Valstara legit?, Trust Ledger while it renders, Price index while it renders, Partners while it renders, Contact);
  - the legal row: © year, 3NITY Digital Limited, Privacy, Terms, Storage, Giveaway rules, and the trademark line from `providerShowcaseCopy.trademark`.

  On every page but the landing page the close is left out, and the footer starts at its links.
- Every existing footer link stays reachable, with the same targets and the same render conditions.

**Acceptance criteria:**
- Header and footer match these rules at every test width in both themes; the menu opens by pointer and keyboard without script and closes on Escape and focus loss
- Join still moves focus to the email field (the E11.5-11f focus test passes unchanged)
- Every link the old footer rendered is present with the same target and render condition — the link inventory test
- No `data-reveal` in the shell; axe passes in both themes

**Tests:** Shell geometry at every width · the products menu by pointer, keyboard and with JavaScript off · the footer link inventory and render conditions · the Join focus test · axe in both themes · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/layout-rendered-page.test.mjs`: the header and footer geometry assertions read this epic's layout. The link and focus assertions stay unchanged.

**Founder decisions (2026-11-30):**
1. **Build the Products destinations before the shell links (D-098 Q1 A).** As set out in §5, E11.9-06 runs immediately after E11.9-01 and must merge before this ticket resumes. E11.9-06 owns `#products` and the four group anchors. E11.9-02 keeps the Products menu and footer links and uses those rendered destinations.
2. **Update the exact shell link expectations for the redesigned shell (D-098 Q2 A).** The named rewrites below supersede the earlier instruction to keep the exact link assertions unchanged. Assert the new links, labels and placement from this ticket's Build, preserve legacy footer targets and render conditions, and keep route and fragment resolution, minimum hit targets and every focus assertion, including the E11.5-11f Join focus test. *(accepted under the founder's standing rule of 2026-11-11)*
3. **The footer keeps its `/prices` link during a price pause (D-098 Q3 A).** “Price index while it renders” includes the documented 503 pause, including the flag lookup failure in D-092 Q1 B (E11.6-10). Retain the legacy footer target and render condition and preserve the existing paused response and its assertions. *(accepted under the founder's standing rule of 2026-11-11)*
4. **Use a native Products menu with a script-free fallback (D-101 Q1 A).** At 1024px and up, browsers with native interest invokers open the menu on hover after 150ms or on keyboard focus and close it on Escape or when focus leaves the trigger and menu. Keep the menu usable while focus moves among its links. Where native interest invokers are unavailable, expose a separate, keyboard-operable button that opens the same four group links in a native popover, also with JavaScript disabled. The fallback opens on activation and dismisses natively on Escape or outside click, with a toggle to close it. Hover, focus-to-open and focus-loss dismissal requirements apply to the interest-invoker path. Keep the separate Products link to `/#products` and use the Build's plain group rows below 1024px. Verify both menu paths, keyboard reach and dismissal, the direct link and all four destinations, and no-script operation. E11.9 design rule 7 applies to both paths. *(accepted under the founder's standing rule of 2026-11-11)*
5. **The midnight footer close replaces the old landing final call to action (D-101 Q2 A).** The landing page gets one closing signup action in the new footer. Retire the E11.5-11p surface card and its three decorative banners from the render. This supersedes their rendered presence in E11.5-11p, ADR-032 and D-099. Keep the P8 confirmations, approved logo assets, Products membership and hero banners. The wide primary button uses the existing signup focus hand-off, `#join` with JavaScript off, and the paused panel when signup is off. Keep the Build's heading and supporting line, deriving the figure from configuration. The E11.5-11f primary inventory stays at four below 48rem and three from 48rem, with the footer action in the old close's slot. The redesigned close has no scroll reveal and appears only on the landing page. *(accepted under the founder's standing rule of 2026-11-11)*
6. **Put Contact in Company before the legal row (D-102 Q1 A).** Follow this ticket's Build in both the visual layout and the sequential keyboard order. Contact is the last Company link. From the end of the footer, Shift+Tab reaches Giveaway rules, Storage, Terms, Privacy and Contact in that order. The named rewrite below supersedes D-098 Q2 only for the old reverse-tab sequence. Keep the Contact target and render condition, the existing focus styles and the E11.5-11f Join focus assertion. *(accepted under the founder's standing rule of 2026-11-11)*
7. **Header Join is primary on the landing page and secondary on every other route (D-102 Q2 A).** Apply the Build's “one primary button” wording to the landing header. Keep the route-specific variants in `docs/brand/page-design.md` under “Shell and primitives” so task pages retain their own primary action. Keep the existing Join variant, size, transition, navigation and focus assertions. *(accepted under the founder's standing rule of 2026-11-11)*
8. **Walk the revealed Products links in the full landing keyboard journey (D-103 Q1 A).** On the native interest-invoker path, Tab from Products through `/#ai`, `/#streaming`, `/#creative` and `/#microsoft-security` in that order, then to Guarantee and through the remaining page controls. This is the focus-to-open path approved in D-101 Q1. Keep the page-wide visual-order and no-trap checks and the dedicated menu coverage for both desktop paths and small widths. *(accepted under the founder's standing rule of 2026-11-11)*
9. **Sample sticky-bar visibility earlier in the FAQ (D-103 Q2 A).** D-101 Q2 replaces the old close with the footer close. Sample a visible part of the FAQ after the hero form has left the viewport and before the footer enters. Keep E11.5-11h's requirement to show the bar there and hide it when the footer comes into view. *(accepted under the founder's standing rule of 2026-11-11)*
10. **Land document heading anchors 24px below the fixed header (D-103 Q3 A).** Keep E11.5-11s's native heading fragments and smooth scrolling. The shell's header-height scroll padding combines with the existing 24px heading scroll margin. Clarify the reference edge in the contents-link motion note in `docs/brand/page-design.md`. *(accepted under the founder's standing rule of 2026-11-11)*
11. **Adapt two sticky signup bar fixtures to the fixed header and footer close (D-104 Q1 A).** In the paused visibility sweep, exclude only the fixed site header in addition to the existing skip-link exclusion. In Frame 3, start the FAQ focus probe while the bar is visible and before the footer enters, as in D-103 Q2. Keep the E11.5-11h signup bar visibility and keyboard clearance requirements. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/layout-rendered-page.test.mjs`, “the footer is a midnight band with Company and Legal columns, contact and the legal line”, “the header shows wordmark, Join and toggle at small widths, and the section links from medium” and “the small-width header adds no script and no menu”: replace the old exact link lists, labels, group placement and small-width menu absence expectations with exact expectations for the redesign. Keep the no-new-script assertions, legacy footer targets and render conditions, route and fragment resolution, minimum hit targets and every focus assertion. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/layout.test.mjs`, “the footer copy groups the permanent URLs into Company and Legal, with the legal line” and “the header copy carries the four landing anchors and the Join action”: update the exact copy-layer link lists, labels and grouping for the redesign. Keep the legacy footer targets, nonempty labels, support address, legal copy check, skip link and Join action assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-closing-rendered.test.mjs`, “primary coral appears four times at small widths and three times at medium and large widths” and “the final call to action scrolls to #join and focuses the email field, and works as an anchor without JavaScript”: identify the footer action in place of the retired card. Keep the exact location inventory, coral colour checks, widths and themes, `#join` target, email focus and in-view checks, and native fragment and scroll assertions. The header Join focus assertion remains unchanged. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-closing-rendered.test.mjs`, “the four closing sections match the canvas at 1440, 1024, 768, 390 and 320, in both themes, at rest” and “every string in the four sections matches the canvas verbatim and comes from the copy layer”: replace the retired card and banner geometry, styles and strings with the Build's footer close geometry, styles and exact copy, including the figure from configuration. Read the footer geometry against the redesign in the named shell geometry test if shared. Keep the widths, themes, geometry tolerance and every guarantee, trust and FAQ assertion, including the approved FAQ wording. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-closing-rendered.test.mjs`, “the final call to action banners are the three listed showcase providers, logo only and decorative, hidden on phone” and “the numerals, and the rings drawing elements, are hidden from assistive technology, and each promise heading carries its numeral prefix”: replace the rendered banner checks with asserted absence of the old card and banners, and presence of exactly one landing footer close with one named signup link and no image in its accessibility tree. Keep the numeral, ring, star and promise prefix assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-closing-rendered.test.mjs`, “the reveals: the band header and link, the trust cards in order, the FAQ heading and card, the final card, then its banners in order”, “every moving element is at rest by 70% of the viewport height, and at the page end, at every design width in both themes”, “under reduced motion nothing in the four sections moves: every ring whole, every numeral and line shown”, “with scroll-driven animations unsupported, the four sections are at rest: every ring whole, every numeral and line shown”, “the four closing sections pass the layout checks at every design width, in both themes” and “the four closing sections pass WCAG axe in both themes, at rest and once the motion is over”: replace the old close and banner motion checks with the footer close's absence of scroll reveals and its at-rest state. Keep the primary button press assertion on the new action. Run the same layout and axe checks on the footer close in place of the old card. Keep the other sections' reveal order, motion, layout and axe assertions, widths and themes, and the existing sticky bar test. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-themes.test.mjs`, “the final call to action focuses the hero email with the island and remains an anchor without script”, and `test/landing-hero-rendered.test.mjs`, “with signups paused the panel replaces the form, and the header Join and final call to action scroll to it”: target the footer Join as the final action. Keep enabled focus, native no-script navigation, and all paused-form assertions and header Join coverage. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-rendered-page.test.mjs`, “sections and header targets follow the landing brief in DOM order”, and `test/landing-design.test.ts`, “landing marketing copy stays inside its heading, line, card and FAQ budgets”: assert that the new footer close follows the FAQ and apply the existing heading and line budgets to its copy. Keep the existing section order, anchor destinations, all other copy budgets and the sole recorded card exception. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/e11-04-claims-audit.test.mjs`, “every showcase entry matches a current P8 confirmation and the landing page shows exactly those providers”: require the retired final banners to be absent and the hero banners to remain confirmed. The all-rendered-logos check covers the new menu as well. Keep the full P8 comparison, provenance and negative cases, exact Products membership, omitted-provider checks and all other claims and reward checks. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/accessibility.test.mjs`, “E11.5-12: text on midnight bands and provider banners clears AA contrast at rendered sizes in both themes”: replace the retired logo-only scope with required contrast readings for the footer close's heading, supporting line and action. Keep the existing footer, midnight, hero and Products contrast probes, themes, widths and AA thresholds, and the separate axe, keyboard and focus assertions. Keep the page inventory's exact approved logo request set, privacy probes and allowlist, and the landing performance budgets. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/layout-rendered-page.test.mjs`, “footer links take the coral-lift focus outline and the on-midnight text”: replace the Contact-first reverse-tab sequence with discrete Shift+Tab assertions for Giveaway rules, Storage, Terms, Privacy and Contact in that order. Check `:focus-visible`, `--on-midnight` text and a 2px `--coral-lift` outline in both themes at every stop. Keep the existing link target and render-condition coverage, minimum hit target checks, and all other keyboard and focus assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/accessibility.test.mjs`, “tab order follows the visual reading order with no focus trap”: walk the page with actual Tab presses on the native interest-invoker path. Require Products to open on focus, then require the four exact group links in the recorded order before Guarantee. Keep the visual-order check for the baseline controls and check the revealed cards against their visual order while the menu is open. Keep the positive-tabindex ban, every other sequential stop and the check that focus leaves the final control. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/landing-closing-rendered.test.mjs`, “the sticky bar still hides when the footer comes into view, and shows over the closing sections”: move the 390 × 844 FAQ probe earlier and verify that the FAQ is visible, the hero form is above the viewport and the footer has yet to enter. Keep the assertion that the bar shows there. Scroll to the end, verify that the footer is in view and keep the assertion that the bar hides. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/document-pages-final-design-rendered.test.mjs`, “contents links scroll smoothly to the heading anchors already in the content, and take the link motion on hover”: after scrolling settles, measure the heading top from the rendered fixed header's bottom and assert the same 24px gap with the existing tolerance. Keep both route and width cases, the exact fragment, the H2 inside the article, the computed smooth-scroll and link-transition checks, and the intermediate scroll positions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/signup-sticky-bar-rendered.test.mjs`, “the visibility matrix: small widths only, never over the hero form or with the footer in view, never paused or without JavaScript”: exclude the `body > header.site-header` element alone from the paused fixed-element count because the shell Build requires it to be fixed. Keep the existing skip-link exclusion, the zero count for all other rendered fixed elements at each sampled scroll position, the absence of `[data-dock]` and `valstara-signup-form` when paused, and all width, hero, footer, JavaScript-off and resize assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-11-30):** `test/signup-sticky-bar-rendered.test.mjs`, “frame 3, focus while tabbing: the scroll padding is the bar height plus 16px and focus lands clear of the bar”: position the first FAQ summary in view before the footer enters and focus it without scrolling. The old centred setup can bring the D-101 footer into view and hide the bar before the Tab walk. Keep both themes, the instant setup scroll, the visible-bar prerequisite, the bar-height-plus-16px scroll padding assertion, actual Tab presses and settled scroll reads, the minimum 16px gap checks and the assertion that at least one FAQ item was measured with the bar visible. *(accepted under the founder's standing rule of 2026-11-11)*

**Founder decisions (2026-12-03):**
1. **On the landing page, every shell link to a landing section is fragment-only; every other page keeps `/#section` (D-138 Q1 A, G9-1-P1).** On `/`, the Products link (desktop and compact menu), the four Products menu cards, the four compact-menu group rows and the footer's four Products links are `#products`, `#ai`, `#streaming`, `#creative` and `#microsoft-security`, as the other section links and Join already are. `/#…` in this ticket's Build and in items 4 and 8 names the destination. A `/#…` link on `/?ref=…` reloads the page and drops the signed referral field, the campaign tags and the typed email, against E4-02, ADR-008 and design rule 1. Use the existing `sectionPrefix` in `src/layouts/BaseLayout.astro`. Labels, order, destinations, render conditions, both menu paths and use without JavaScript do not change, and no script is added. A new browser test starts from `/?ref=…&utm_source=…` with a typed email and covers the hero pill (E11.9-03), the Products link, the four cards, the compact-menu Products link and rows, and the footer's Products links. After each, the page has not reloaded, the fragment is right, and the query string, signed field and typed email are unchanged (G9-1-T1). *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-03):** `test/layout-rendered-page.test.mjs`, "the midnight footer carries Products, Company and the legal row", "the header shows the correct controls and section links at each breakpoint", "the small-width menu uses plain rows and adds no script", "native Products interest opens after its pointer delay and retains keyboard access with JavaScript off", "the Products activation fallback toggles and light-dismisses with JavaScript off" and "the mobile Products rows link to all four destinations with JavaScript off": on `/`, expect `#products`, `#ai`, `#streaming`, `#creative` and `#microsoft-security`, in the shared constants and locators as needed. Every other page keeps the exact `/#` expectations, including the trust-page footer inventory and the destination walk from `/terms`. Keep every label, order, logo, focus, dismissal, destination, hit-target, no-script and no-new-script assertion. *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-03):** `test/landing-rendered-page.test.mjs`, "sections and header targets follow the landing brief in DOM order": expect `#products` in place of `/#products`. `test/accessibility.test.mjs`, "tab order follows the visual reading order with no focus trap": expect `#ai`, `#streaming`, `#creative` and `#microsoft-security`, in the same order. Keep every other assertion in both tests. *(accepted under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/design/redesign-2026-11/` · `docs/brand/page-design.md` · E11.5-11k

### E11.9-03 — The hero: centred text, the signup form and the entrance
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `signup.enabled` (existing) · **Area:** frontend
**Why this model:** it restyles the only island that writes personal data, on the page every visitor lands on.

**Build:**
- **The hero**, exactly one screen from 1024px wide, centred (decision 4):
  - a pill linking to `/#rewards`: "Public launch 1 October 2027" (the date from configuration), then muted, "Wave 1 gets early access" (the muted half hides below 1024px). **No early-access date appears anywhere** (GATE-8 decisions D-088 and D-089: early access opens after the giveaway awards are resolved and the handover to the store is verified);
  - the h1 at `--text-display-1`: **"Subscriptions and AI tools for less"**;
  - the lead: "ChatGPT, Netflix, Spotify and {n} more, below list price. Valstara is the seller, so every order is covered by the Triple Guarantee." Here {n} is the number of launch providers in `provider-showcase.json` less three, and the three names must each be a launch provider;
  - the `SignupForm` island, restyled: the email label above a single row holding the field and **Join the waitlist**. Below it, every existing control in its existing order (the marketing box, the 18+ giveaway box while `waitlist.age_13` is on, Turnstile) and every existing state;
  - a note under the form: "Free to join. The first 1,000 verified members get early access." (figure from configuration);
  - the picture frame under it, filling the rest of the screen: a `midnight` panel with a soft `coral-lift` glow, holding E11.9-04's price cards.
- **The paused state** (`signup.enabled` off) replaces the form with the existing paused notice in the same place; the frame stays.
- **The entrance:** the pill, h1, lead and form enter once on load under E11.5-11i's `data-enter` rules; the frame never waits.
- Below 1024px: the same order, left to right becoming top to bottom; the frame shows one price card.

**Acceptance criteria:**
- The hero fills exactly the first screen at 1024, 1280, 1440 and 1920 wide, with nothing of the next section in view; at 390, 768 and 820 the form and its button are above the fold
- Every signup state, error, Turnstile path, marketing and age box and the paused state behaves exactly as before — the signup suites pass, changed only by the named rewrites
- {n} and the dates are derived, asserted by changing the fixtures
- The entrance meets E11.5-11i's guards; the form is usable from first paint

**Tests:** Hero geometry and fold at every width · derived figures · the signup and paused suites · the entrance guards · axe in both themes · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/landing-hero-rendered.test.mjs` and `test/landing-hero.test.ts`: geometry and copy assertions read this epic's hero. Every behaviour assertion stays unchanged.

**Founder decisions (2026-12-01):**
1. **The signup-states suite's position tables are rewritten to the new hero's at-rest boxes (D-106 Q1 A).** The new hero moves the H1 and restyles the form, so every box table in `test/signup-states-rendered.test.mjs` changes. This ticket re-measures them; it does not change how the suite measures. E11.9-05 rewrites the same tables again for its restyled states. *(accepted under the founder's standing rule of 2026-11-11)*
2. **The lead is "ChatGPT, Netflix, Spotify and {n} more, below list price. Valstara is the seller, so the Triple Guarantee covers every order." (D-106 Q2 A).** These 20 words replace the Build's 22-word lead, with the same meaning, so E11.5 rule 3 (a supporting line of at most 20 words) still holds without an exception. {n} is derived as the Build says. The founder may change the wording later as a content change. *(accepted under the founder's standing rule of 2026-11-11)*
3. **Until E11.9-04 adds the price cards, the frame holds the existing hero provider banners (D-106 Q3 A).** The midnight frame with its `coral-lift` glow shows the approved banners from `src/content/landing-hero.json`: three from 1024px wide, one below. They stay decorative and hidden from assistive technology, and keep their `data-hero-banner` marking, so `test/e11-04-claims-audit.test.mjs` stays green unchanged. No new copy and nothing from E11.9-04 is built here; E11.9-04 replaces the banners with its cards. *(accepted under the founder's standing rule of 2026-11-11)*
4. **The field hint stays and the three trust facts leave the hero (D-106 Q4 A).** "We'll email you a link to confirm your address." (`landingCopy.hero.hint`) stays under the email label as the field's accessible description, and every assertion on that description stays unchanged. "Free to join", "One-click unsubscribe" and "Your data is never sold" are no longer rendered in the hero, because the note under the form now says "Free to join". The `hero.facts` copy and its rendering leave the hero with them. *(accepted under the founder's standing rule of 2026-11-11)*
5. **The one-screen fit is built and tested 900 tall at 1024, 1280, 1440 and 1920 wide, and at 1920 × 1080 (D-106 Q5 B).** At each of these sizes, with the form at rest, the hero fills the screen exactly and the Products heading starts at or below the bottom of the screen. The frame takes the remaining height, but never less than a minimum height from a size token in `src/styles/tokens.css`, big enough to show its picture: a banner now, one E11.9-04 price card later. On a shorter screen, the hero runs past the bottom of the screen instead of squeezing the frame, so nothing of the next section is in view there either. `docs/brand/page-design.md` records the minimum and why. The 390, 768 and 820 checks stay as the acceptance criteria say. *(accepted under the founder's standing rule of 2026-11-11)*
6. **The centred hero keeps the zero-shift font-swap guard; the sans fallback gets separate metrics for the regular weight (D-107 Q1 D).** `test/landing-themes.test.mjs`, "the delayed self-hosted fonts swap with zero rendered CLS and selective preload", is not rewritten and passes unchanged. It scored 0.00107 because the centred lead, field hint and note, set in the regular weight, re-centre sideways when Instrument Sans replaces its fallback: the single `Instrument Sans Fallback` face in `src/styles/tokens.css` has one `size-adjust` for every weight, which happens to match the semibold lines but not the regular ones. Split that face by weight under the same family name: one face for the regular weight, sourcing the regular Arial and Liberation Sans faces by their local names, with its own `size-adjust` and overrides measured against Instrument Sans regular; and one for the semibold and bold weights, keeping the current metrics while they still match. The pinned Playwright image (`mcr.microsoft.com/playwright:v1.62.1-noble`) has Liberation Sans installed (regular full name "Liberation Sans", PostScript name "LiberationSans"; bold "Liberation Sans Bold"), so measure and verify there, not only on the host. The lead, hint and note stay centred, as the Build and epic decision 4 say. There is no second `font-display` face, no new font file, no preload change, and nothing new loads; the mono fallback and the test's fixtures are unchanged. If no per-weight fallback brings the score to exactly 0 in that image, stop and report: do not weaken the guard or left-align the text. `docs/brand/tokens.md` records the per-weight fallback faces and why. *(accepted under the founder's standing rule of 2026-11-11)*
7. **The hero's Taste report meets design rule 8 with its five hero waivers and a per-finding register (D-107 Q2 A).** Run the gate at 1440 and 390 to its last round. The PR attaches the final gate line (`GATE: OPEN … (rounds used up)`, or the last round's line), the five hero waivers in `.taste-skill/waivers.json` (the H1 wording, the banner tilt, the banner row, Products in view below 1024px under design rule 2, and the native checkbox focus), the per-finding register and the refreshed contact sheet. The register ties every further open FAIL to its owner or rule. The `hero-screen`, `section-height` and `one-section` findings go to the E11.5-05 `main > div.landing` wrapper, which this ticket does not restructure; the named fold test at the decision 5 sizes proves the one-screen hero. Every finding on another section goes to the ticket that owns it (E11.9-02, E11.9-06, E11.9-07 to E11.9-11). A finding that the hero itself causes and that no waiver or repository rule covers is fixed, not registered. E11.9-18 reruns the checks on the integrated redesign and accounts for each registered finding, and GATE-9 audits as planned. As with D-100 for E11.9-06, this applies to E11.9-03 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*
8. **The three centred regular-weight lines render at their exact size, and the sans fallback gains a regular-weight face (D-108 Q1 E).** Decision 6's per-weight fallback alone cannot reach 0 in the pinned image, because Chrome there hints Liberation Sans to whole-pixel sizes, so `size-adjust` snaps 14px text to 13, 14, 15 or 16px. This decision completes decision 6 and replaces its stop clause for that cause. In `src/styles/tokens.css`, split `Instrument Sans Fallback` by weight under the same family name. The regular-weight face sources the regular Arial and Liberation Sans faces by their local names, at `size-adjust: 101.4%`, with `ascent-override` and `descent-override` set to Instrument Sans's 970 and 250 per 1000 em divided by that size-adjust (about 95.66% and 24.65%) and `line-gap-override: 0%`. The semibold and bold face is today's face unchanged: the same `src`, the same 108% and the same overrides, limited to those weights. It does not source the bold faces, because Liberation Sans Bold at 108% wraps the H1 onto three lines. Give the hero lead, the field hint and the note under the form, and nothing else, `text-rendering: geometricPrecision` in their component styles, so Chrome lays them out at their exact scaled width instead of a whole-pixel size. `test/landing-themes.test.mjs` stays unchanged, harness included. It keeps its own browser connection, adds no `--font-render-hinting` flag, keeps its fixtures, and passes at exactly 0 in `mcr.microsoft.com/playwright:v1.62.1-noble`. Run it there at least three times against a real rebuild, not a routed stylesheet. The lead, hint and note stay centred. The mono fallback, `font-display`, the font files and the preload stay as they are, and nothing new loads. If this still does not bring the score to exactly 0 in that image, stop and report: do not weaken the guard, change its harness or left-align the text. `docs/brand/tokens.md` records the two fallback faces, their metrics and why. `docs/brand/page-design.md`'s hero section records the exact-size rendering on the three lines and its trade-off: on Linux and ChromeOS, where Chrome hints text, those three lines look very slightly softer, and macOS and iOS are unchanged.
9. **The hero form's microline also renders at its exact size (D-111 Q1 A).** The branch centres the microline ("Open to people aged 18 and over.", with the giveaway sentence when open) under the field-and-button row, as the redesign canvas's centred join form and epic decision 4 draw it. It is 217px wide in the regular-weight fallback and 207px in Instrument Sans, so it re-centred 5px when the font swapped, and the font-swap guard scored 0.0000969 in CI whenever the swap landed after its fade-in. Add `text-rendering: geometricPrecision` to `valstara-signup-form form > .signup-age` in `src/islands/SignupForm.astro`, the hero form's microline only (not the sticky dock's). Measured in the pinned image, the move drops to 1.86px, under Chrome's 3px layout-shift threshold, the same mechanism that holds the lead, hint and note. This amends item 8's "and nothing else" to these four lines; it stays nothing else. The microline stays centred. `test/landing-themes.test.mjs`, its harness and its fixtures stay unchanged and pass at exactly 0 in `mcr.microsoft.com/playwright:v1.62.1-noble`, at least three runs against a real rebuild. If it does not, stop and report: do not weaken the guard or left-align the line. `docs/brand/tokens.md` and the exact-size paragraph in `docs/brand/page-design.md`'s hero section name the four lines. *(accepted under the founder's autopilot of 2026-11-30)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/signup-states-rendered.test.mjs`, the frame-box tables of all 17 states at 1440 and 390 in both themes: rewrite the expected boxes to the boxes this ticket's hero renders at rest, including the pill, lead and note above and below the form, the field-and-button row, and, under decision 4, without the trust facts and their divider. Keep the H1 as the origin, the 1px tolerance, the widths, themes and states, and every show/hide, behaviour, focus, motion, settle and axe assertion. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-design.test.ts`, "landing marketing copy stays inside its heading, line, card and FAQ budgets": remove `landingCopy.hero.facts` from the card entries and the eyebrow from the hero entries, and add the pill, the derived lead (read with {n} filled in) and the note, each under its existing budget. Keep every word limit, every other entry and the sole recorded card exception. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-rendered-page.test.mjs`, "with signup.enabled on, the landing page renders the signup form and every section": read the pill and the derived lead where it read `landingCopy.hero.eyebrow`, and remove any hero facts expectation. Keep the signup form, section and copy-layer assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "above the fold matches Fold.dc.html at 1440 × 900, 390 × 844 and 320, in both themes and both microline states", under this ticket's named rewrite of that file: reverse the Products heading check from "starts above 900" to "starts at or below the bottom of the screen", and run the fold check at 1024 × 900, 1280 × 900, 1440 × 900, 1920 × 900 and 1920 × 1080 with the form at rest, under decision 5. D-099 and D-100 kept the old check for E11.9-06 only. Keep the 390 × 844 and 320 cases, both themes, and every behaviour assertion. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/layout-rendered-page.test.mjs`, "the mobile Products rows link to all four destinations with JavaScript off": raise the fixed Tab count after reopening the menu from 11 to 12, because the Build's hero pill (`/#rewards`) is now one tab stop before `#signup-email`. The exact count keeps the pill as the only new stop. Keep the widths 320, 390 and 768, the closed and open menu checks, the link inventory, the 44px targets, the per-link focus-visible checks, the Escape return to the trigger, the signup field's focus-visible and unobscured assertion, and the product destinations. *(accepted under the founder's standing rule of 2026-11-11)*

**Founder decisions (2026-12-03):**
1. **The hero pill links to `#rewards` (D-138 Q1 A, G9-1-P1).** The pill renders only on the landing page. `/#rewards` in this ticket's Build and in its named test rewrite of "the mobile Products rows link to all four destinations with JavaScript off" names the destination. The fragment-only link keeps the signed referral field, the campaign tags and the typed email on `/?ref=…`. The pill's copy, look, place in the tab order and destination do not change. E11.9-02's D-138 test covers it. *(accepted under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/design/redesign-2026-11/` · `docs/features/signup.md` · `src/islands/SignupForm.astro` · E11.5-11l · E11.5-11m

### E11.9-04 — The hero's product price cards
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** `prices.valstara_comparison` (existing) · **Area:** frontend
**Why this model:** it publishes savings claims on the landing page, under the claims rules and an amended ADR.

**Build:**
- **Which products.** `config/valstara-prices.json` entries gain an optional `hero` position (1 to 3). Its validation rejects a duplicate position and a position on an entry whose service is not a launch provider.
- **Three cards** in the hero frame, the middle one raised; one card below 1024px. Each card shows:
  - the provider's real logo, the product and plan as the catalogue names them, and the term ("Netflix Premium · 1 month");
  - **the market**, in words ("United States list price"), because every price is shown in its own market's currency;
  - **with the flag on and a qualifying entry:** the list price struck through in `ink-600`, the Valstara price in `ink`, both in the mono face with tabular figures, and a coral pill, "X% below list price". The figures follow the comparison rules in `docs/features/price-index.md`: like for like, local currency, floored, never shown unless at least 0.1% below list;
  - **otherwise:** the list price, not struck, with "Delivered within 24 hours" and "Covered by the Triple Guarantee" in its place. No Valstara price, no percentage and no placeholder.
- **The summary line** above the cards, only while two or more cards show a saving: "Up to X% below list price", where X is **the largest floored saving among the cards shown** (decision 2). It is never an average, and it is never shown from a single card.
- **The default products** when no entry has a `hero` position are three launch providers, each named with its market, plan and term in `src/content/landing-hero.json`, whose list prices are published for that market. They are shown in the flag-off form.
- **ADR-032 amended** (founder-authorised 2026-11-29): the hero's price cards may carry a list price, a Valstara price and a saving, under the comparison rules; every other provider banner still carries none. `docs/brand/copy-rules.md` records the "up to" rule.
- **P13 is required to switch the flag on, never for development.** P13 is the founder's Valstara launch price for each hero product, entered in `config/valstara-prices.json`. Tests use fixture entries.

**Acceptance criteria:**
- With the flag off, or with no qualifying entry, no Valstara price, saving or "up to" line renders anywhere on the landing page
- With fixture entries, each card's figures equal the comparison rules' output, the pill's percentage is floored, and "up to" equals the largest card saving — asserted with fixtures where the average and the maximum differ
- A price not at least 0.1% below list renders the card in its flag-off form
- Every price names its market and is in that market's currency
- The flag-off path and the validation red paths are tested

**Tests:** Card rendering in both forms · the comparison arithmetic against fixtures · the maximum-not-average assertion · `hero` validation red paths · the flag-off path · the claims audit extended to the hero · axe in both themes · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/e11-04-claims-audit.test.mjs` gains the hero's figures, additively.
**Founder decisions (2026-12-01):**
1. **The hero always shows three cards: each position shows the entry with that `hero` number, or else that position's default product (D-112 Q1 A).** `src/content/landing-hero.json` names three default products in position order (1, 2, 3), each with its catalogue service, plan, market and term. Position N shows the `config/valstara-prices.json` entry whose `hero` is N when one is usable (decision 2); otherwise it shows default N, always in the flag-off form (the list price, "Delivered within 24 hours" and "Covered by the Triple Guarantee"; no Valstara price, no percentage, no placeholder). So one or two positioned entries, or positions that skip (1 and 3), still give three cards, and P13 can be entered one product at a time. A positioned entry follows the Build's two forms: with the flag on and a qualifying comparison it shows its saving, otherwise its flag-off form. The build fails if the same provider would show on two cards (a positioned entry and a default for the same service); the founder then changes the default. The "up to" line still counts only the cards that show a saving, and still needs two or more. *(accepted under the founder's standing rule of 2026-11-11)*
2. **A positioned entry with no published list price hands its position to the default without a build error; a default without one fails the build (D-112 Q2 A).** An entry whose plan has no published list price for its market today (missing, `needs_review`, or `stale`) cannot be compared or shown honestly, so its position shows the default product for that position in the flag-off form, and nothing fails: like a price above list under D-033 Q2, it is caused by data the founder does not control. Every default in `src/content/landing-hero.json` must name a launch service, a catalogue plan and a market whose list price is published at build time; a default that is unknown, not a launch provider, or unpublished fails the build, so a monthly data pull that unpublishes one fails CI and the founder picks another default. Tests cover both paths. *(accepted under the founder's standing rule of 2026-11-11)*
3. **A `hero` position is valid only on a like-for-like entry (D-112 Q3 A).** `price-index validate`'s cross-file rules reject a `hero` position unless the entry is 1 month on a monthly plan or 12 months on a yearly plan (the plan's catalogue `billing_period`). The card has no room for the "monthly list price multiplied by the term" basis sentence in `docs/features/price-index.md`, so the hero never compares on that basis, and no new claim copy is written. Price pages keep their existing rules for every term. Record the rule in `docs/features/price-index.md#valstara-prices-configvalstara-pricesjson`. *(accepted under the founder's standing rule of 2026-11-11)*
4. **"Launch provider" means the catalogue's `status: "launch"`, and logos come through a map in `src/content/landing-hero.json` (D-112 Q4 A).** In `packages/price-index/src/schema/valstara-prices.ts` the entry gains the optional `hero` (integer 1 to 3); in `packages/price-index/src/schema/config.ts` the cross-file rules reject a duplicate `hero` number and a `hero` on an entry whose service's `status` in `config/catalogue.json` is not `launch` (E11.8-08 keeps that status in step with the P8 launch list). The package does not read `src/content/`. `src/content/landing-hero.json` gains an explicit map from every catalogue `service_id` with `status: "launch"` to its name in `src/content/provider-showcase.json` (for example "Spotify Premium" → "Spotify", "Amazon Prime / Prime Video" → "Prime Video", "LinkedIn Premium" → "LinkedIn"), and a test asserts every launch service has a mapping and every mapped name is a showcase entry with a logo, so any entry the package accepts always has its real logo. `src/content/provider-showcase.json` is not changed. The card names the product and plan as the catalogue names them. *(accepted under the founder's standing rule of 2026-11-11)*
5. **Positions run left to right in reading order; position 2 is the raised middle card; only position 1 shows below 1024px (D-112 Q5 A).** From 1024px the three cards render 1, 2, 3 in source and visual order with position 2 raised. Below 1024px only position 1's card shows, as E11.9-03 shows the first banner alone there. The "up to" summary line is hidden below 1024px, because its figure could come from a card that is not on screen. Record both rules in `docs/brand/page-design.md`'s hero section. *(accepted under the founder's standing rule of 2026-11-11)*
6. **The price cards replace the E11.9-03 hero banners, and only the banner reads in the hero suite are rewritten (D-113 Q1 A).** The frame no longer renders `provider-banner.astro` banners; it renders the three cards. Each card keeps `data-hero-banner` set to its provider's `src/content/provider-showcase.json` name (through the decision 4 map), so `test/e11-04-claims-audit.test.mjs` stays additive and the E11.5-12 contrast probe in `test/accessibility.test.mjs` (`[data-hero-banner]`) covers the card text unchanged. The six hero-suite rewrites are named below; every fold, frame-size, centring, behaviour and axe assertion in that file stays as it is. *(accepted under the founder's standing rule of 2026-11-11)*
7. **The frame is no longer `aria-hidden`: the cards are live text in a list (D-113 Q2 A).** Design rule 3 makes every word live text, and the cards publish prices and savings claims, so they must reach assistive technology. The frame drops `aria-hidden`; the cards are a list (one list item per card, in position order). Each card's logo is decorative (`alt=""`), because the product and plan are in the card's text. The product and plan, the term, the market's list-price label, the prices and the pill (or the two flag-off lines) are all live text. The Valstara price carries a visually hidden label reusing the existing `pricesCopy` "Valstara price" string (`src/copy/prices.ts`, the Valstara comparison columns); no new label copy is written. Cards hidden below 1024px, and the "up to" line there, are `display: none`, so assistive technology never reads a card that is not on screen. *(accepted under the founder's standing rule of 2026-11-11)*
8. **The hero banner list and its functions are retired, bounded to the hero (D-113 Q3 A).** Remove `stack` and `strip` from `src/content/landing-hero.json` (it then holds the three defaults and the launch-service logo map), and remove `LandingHeroList`, `HeroBanner`, `stackShapes`, `validateLandingHero` and `resolveLandingHero` from `src/content/landing-hero.ts`, and the banner list from `src/pages/index.astro`. `scripts/ci/provider-showcase-check.ts` validates the defaults and the logo map in place of `validateLandingHero`, and keeps its `heroLeadCount` check. Keep unchanged: `heroLead` and `heroLeadCount`, the re-exported colour and logo-size helpers, `composeBanner`, `src/components/provider-banner.ts` and `src/components/provider-banner.astro` (shared with other surfaces), `src/content/landing-final.*` and `src/content/provider-showcase.json`. Amend ADR-032's mentions of the hero's stack, strip and banners (its E11.5-11n, E11.9-06 and E11.9-02 paragraphs) in the same amendment the Build requires, and update `docs/brand/tokens.md` (the `landing-hero.json` sentence, the `--banner-sheen` row and the `--hero-frame-min` row) and `docs/testing/e11-04-claims-audit.md` (the hero-banner sentence) to describe the cards. The unit-test rewrites are named below. *(accepted under the founder's standing rule of 2026-11-11)*
9. **The three defaults are ChatGPT Plus, Netflix Premium (4K) and Spotify Premium Individual, United States, 1 month, in that position order (D-113 Q4 A).** In `src/content/landing-hero.json`: position 1 `chatgpt` / `plus`, position 2 `netflix` / `premium`, position 3 `spotify` / `individual`, each with market `US` and term 1 month; all three are monthly plans with an `ok` United States list price in `data/price-index/latest.json` today. ChatGPT Plus is the card shown alone below 1024px. Defaults obey decision 3's like-for-like rule (1 month on a monthly plan, 12 on a yearly one), checked at build like a positioned entry. Each card names its product and plan with the existing `pricesCopy.planLabel` (service name, then plan name, as the price pages do) followed by the term, for example "Netflix — Premium (4K) · 1 month" and "Spotify Premium — Individual · 1 month". The founder can change any default later in that file. *(accepted under the founder's standing rule of 2026-11-11)*
10. **Proceed to pre-PR review with the hero cards' Taste evidence and carry the open findings into integrated review (D-120 Q1 A).** For this ticket's design rule 8 report, attach the round-1 run (`GATE: FAIL 61 (round 1 of 3)`, no waivers), the round-2 run (`GATE: FAIL 56 (round 2 of 3)`) and the final-build rerun that reused it, the five waivers in the ticket's `.taste-skill/waivers.json` (the cards' missing buy action, the raised middle card and the card row under the Build and decision 5, the copy-layer H1 under E11.9-03, and the native checkbox focus under E11.5-11i), the per-finding register tying each of the 56 open findings to its owning ticket or repository rule, the refreshed contact sheet with the flag off and on, and the flag-on shots. A further round cannot be spent without changing the page beyond the Build, and an unchanged rerun is not a round (D-110). None of the 56 is caused by the price cards: they are E11.9-03's 55 registered findings, owned as decision 7 of E11.9-03 assigns them, plus `hero-fill` on `#products` at 768 under design rule 2. Record the 56 findings as open. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with. GATE-9 audits the completed redesign as planned. E11.9-04 keeps all acceptance criteria, named tests, CI requirements and decisions 1 to 9. The accepted evidence applies to E11.9-04 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "above the fold the hero fills the screen at 1024, 1280, 1440 and 1920 wide and 1920 × 1080, and the form is above the fold at 390, 768 and 820, in both themes and both microline states": its `.hero-banner` reads (three visible banners from 1024px; one, with its chip, at 320) read the price cards instead: three visible cards from 1024px, position 1 alone below. Every fold, frame-height, Products-heading and microline assertion stays unchanged (D-113 Q1 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "the large hero is centred on the redesign container at 1440, in both themes": the banner names equal to `heroList.stack`, the 304×184 banner size, the 24px gap and the 48px chip become the cards' order (positions 1, 2, 3, left to right), position 2 raised, every card whole inside the frame, the row centred on the frame, and the cards' own geometry from the built styles. The container, text and form centring assertions stay unchanged (D-113 Q1 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "the medium hero is centred at 768, in both themes" and "the small hero is centred at 390, in both themes": the first-banner-alone reads become position 1's card alone, whole inside the frame and centred on it, with the "up to" line not displayed. Every other centring assertion stays unchanged (D-113 Q1 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "the frame shows the three hero banners from 1024px and the first alone below, inside the frame, at every design width": renamed for the price cards; it asserts positions 1–3 from 1024px with position 2 raised and position 1 alone below, each shown card whole inside the frame, at the same design widths (D-113 Q1 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero-rendered.test.mjs`, "the frame is aria-hidden and draws the real providers: logo, name and category": renamed for the price cards; in place of `aria-hidden="true"` it asserts the frame has no `aria-hidden`, the cards are a list of live text in position order, each logo is the provider's real same-origin showcase logo with `alt=""`, each card names its product, plan, term and market, and the Valstara price (when shown) has its visually hidden label (D-113 Q2 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-hero.test.ts`, the five tests on the retired list ("the hero list names the wireframe trio…", "a hero provider outside the showcase, a short or repeated list, or a strip outside the stack fails", "the prebuild check fails the build on a hero name the showcase lacks", "the resolved hero gives each provider its stack shape in both views…", "swapping a hero provider in the list changes the resolved banner") become the defaults and logo-map tests: the defaults name three launch services in position order; an unknown, non-launch, unpublished or non-like-for-like default, or one provider on two cards, fails; the prebuild check fails on a mapped name the showcase lacks; every launch service is mapped to a showcase entry with a logo (decision 4's test); and swapping a default changes the resolved card. The colour, logo-size, hero-lead and pill tests stay unchanged (D-113 Q3 A).
**Named test rewrite (founder-authorised 2026-12-01):** `test/provider-banner.test.ts`, "the hero composes its banners with the same function": retired with `resolveLandingHero`, and rewritten to assert a hero card's logo is its mapped showcase entry's logo. The file's other `composeBanner` tests stay unchanged (D-113 Q3 A).
**Docs:** `docs/features/price-index.md#valstara-prices-configvalstara-pricesjson` · `docs/architecture/adr/032-provider-marks-in-the-prelaunch-showcase.md` · `docs/brand/copy-rules.md#claims-that-must-stay-true` · `docs/brand/identity-guidelines.md` §6.2 · E11.6-11

### E11.9-05 — Signup form states and the mobile sticky bar
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `signup.enabled` (existing) · **Area:** frontend
**Why this model:** every state of the island that writes personal data is restyled, and the sticky bar shares that island.

**Build:**
- Every `SignupForm` state restyled to the E11.9-03 form: field and inline errors, sending, the success panel with the in-card resend, the already-verified and the paused panels, and the Turnstile failure. Copy is unchanged unless this ticket names it.
- The mobile sticky signup bar restyled to the new header's look. Its email field and its button keep the existing reveal rules, and it never covers focus.

**Acceptance criteria:**
- Every state renders to this epic's rules at every width in both themes; the behaviour suites pass, changed only by the named rewrites
- The sticky bar's visibility matrix and focus walk pass unchanged

**Tests:** State geometry and computed styles in both themes · the signup, resend and sticky-bar suites · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/signup-states-rendered.test.mjs` and `test/signup-sticky-bar-rendered.test.mjs`: the geometry and style assertions read this epic's form. Behaviour, focus and visibility assertions stay unchanged.
**Founder decisions (2026-12-02):**
1. **Proceed to pre-PR review with the signup states' Taste evidence and carry the open findings into integrated review (D-124 Q1 A).** For this ticket's design rule 8 report, attach the round-1 run (`GATE: FAIL 65 (round 1 of 3)`, no waivers) and the rerun with the one waiver (`GATE: FAIL 64 (round 2 of 3)`, printed under "page unchanged since the last run: results reused, not a new round"), the one waiver in the ticket's `waivers.json` (the native marketing checkbox focus under E11.5-11i), the per-finding register tying each of the 64 open findings to its owning ticket or repository rule, the copy-lint, consistency and layout-check output with the static success and field-error snapshots, and the contact sheet (design rule 9). A further round cannot be spent without changing the page beyond the Build, and an unchanged rerun is not a round (D-110). None of the 64 is caused by the restyled states or the sticky bar: they belong to E11.9-02, E11.9-03, E11.9-04, E11.9-06 to E11.9-11, the E11.5-05 landing wrapper (D-107) and the shared Container's line-0 reading (D-110). Record the 64 findings as open. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with. GATE-9 audits the completed redesign as planned. E11.9-05 keeps all acceptance criteria, named tests and CI requirements. The accepted evidence applies to E11.9-05 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*
2. **The Build's "already-verified … panel" is the one success panel (D-124 Q2 A).** An unknown, pending or already-verified address receives the identical accepted response and the same success panel, by E3-02's contract ("Unknown, pending and verified addresses return the identical accepted response — the route exposes no membership oracle") and `docs/features/signup.md`; design rule 1 freezes that behaviour. No separate already-verified panel, copy or state is built: restyling the success panel restyles this case. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** E11.5-11m · `docs/features/signup.md`

### E11.9-06 — The products section in four groups
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:**
- **Display groups, separate from the survey taxonomy.** Each `provider-showcase.json` entry gains `landingGroup`, one of `ai`, `streaming`, `creative` or `microsoft_security`, or `null` to leave it off the landing page. The existing `category` stays, because the survey's stored answers depend on it. The schema rejects an unknown group. The founder's split (2026-11-29):
  - **AI tools** (`ai`): ChatGPT, Gemini, Cursor, Bolt.new, Lovable, n8n;
  - **Streaming and subscriptions** (`streaming`): every current `subscriptions` entry;
  - **Design and productivity** (`creative`): Figma, Canva, CapCut, Notion, Adobe Creative Cloud, Dropbox;
  - **Microsoft, security and VPN** (`microsoft_security`): Microsoft, Microsoft 365, NordVPN, Norton, Kaspersky, CyberGhost;
  - **not shown** (`null`): World of Warcraft and AION2. They stay launch providers and stay in every count that counts launch providers.
- **The section** `#products`: the heading "What you can buy at launch. Each sold under its provider's own name." (the second sentence muted), then four cards on the one split line, two by two. Each card has the group's name, one line, and a panel on `--panel-ground` holding its logos as composed tiles: real logos at one optical size on `surface` tiles with `--shadow-mock`, in a balanced grid. No price, no discount and no count on a tile (ADR-032). Each card carries its group's anchor.
- The old catalogue, its category rails and its banners are removed from the landing page.

**Acceptance criteria:**
- Every launch provider with a group renders once in its group; none with `null` renders; the survey taxonomy is unchanged
- Logos keep their aspect ratio at one optical size, with intrinsic dimensions, and lazy-load below the fold
- Four cards on the split line from 1024px, one column below; axe passes in both themes

**Tests:** Group schema red paths · group membership against the showcase data · the survey-taxonomy invariance · section geometry at every width · image attributes · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/provider-showcase.test.ts`, `test/provider-showcase-rendered.test.mjs` and `test/landing-catalogue-rendered.test.mjs`: the catalogue's layout assertions and `test/fixtures/final-ui/catalogue-geometry.json` are replaced by the four groups. The launch-list assertions (only launch providers, no Perplexity Pro) stay unchanged.

**Founder decisions (2026-12-02):**
1. **Keep all 33 confirmed launch providers in the data and audit exactly the 31 approved Products tiles (D-099 Q1 A).** The E11.9-06 Build defines display membership and P8 defines launch confirmation. World of Warcraft and AION2 stay in the launch data, launch counts and existing survey taxonomy, and render no tile or logo on `/`. Keep the three existing named rewrites. Run the five additionally named test files below with the ticket's tests. *(accepted under the founder's standing rule of 2026-11-11)*
2. **Keep CyberGhost's approved white wordmark on a `--banner-ink` chip inside its `--surface` tile in both themes (D-099 Q2 A).** Use the existing `chipTone: "dark"` treatment immediately behind the unchanged mark; the outer tile keeps `--surface` and `--shadow-mock`. Verify the asset and both computed surfaces in both themes in the rendered Products tests. P8's founder decision on the supplied file and its dark-surface note govern this treatment. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-04-claims-audit.test.mjs`, “every showcase entry matches a current P8 confirmation and the landing page shows exactly those providers”: keep the full 33-record P8 comparison, order, confirmation, provenance and negative cases, all confirmed-logo checks, and the hero and final provider checks. Replace the 33-banner expectation with a `#products` assertion for the exact founder-approved membership of each of the four groups, every approved provider once and no extra provider. Check that the two omitted providers have no logo or tile on `/`. Keep the unrelated claims and reward checks. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-05-page-inventory.test.mjs`, “E11-05 crawls every rendered route and completes Turnstile on every protected form”: for `/` replace the whole-showcase logo set with the exact request set for the 31 Products logos, including the existing hero and final logo uses as applicable. Keep whole-page lazy-image loading, same-origin and exact-set assertions, the protected-form and route coverage, the existing allowlist, and all cookie, storage, fingerprinting and off-origin probes. Only the removed sideways catalogue tracks cease to be scrolled. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/accessibility.test.mjs`, “E11.5-12: text on midnight bands and provider banners clears AA contrast at rendered sizes in both themes”: replace the 33-banner presence and rail traversal with coverage of the 31 Products tiles and every visible Products text run using the new markup. Require the section heading, supporting line and each group's heading and description to be read. Keep the rendered AA thresholds, widths and themes, the midnight, footer, hero and final checks that apply to their existing markup, and all separate axe, focus and keyboard assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-hero-rendered.test.mjs`, “above the fold matches Fold.dc.html at 1440 × 900, 390 × 844 and 320, in both themes and both microline states” and “the enabled referral disclosure fits the hero collapsed and expanded at all five canvas widths in both themes”: retarget the shared next-section heading read from `#catalogue h2` to `#products h2`. Keep the 900px heading bound, the referral expansion displacement assertion and all other hero assertions. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-5-12-landing-performance.test.mjs`, “E11.5-12: the landing page at 390px with 4x CPU throttling has zero layout shift and LCP within 2.5s”: require the exact 31 approved logo paths to load, with every file's bytes checked against the shipped file. Keep the 390px viewport, 4× CPU throttling, zero layout shift before and after scrolling, 2.5s LCP budget and script-byte check. *(accepted under the founder's standing rule of 2026-11-11)*

**Founder decisions (2026-11-30):**
1. **Proceed to pre-PR review with the verified Products evidence and carry the open full-page findings into integrated review (D-100 Q1 A, GAP-1).** For this ticket's design rule 8 report, attach the completed implementation run (`GATE: OPEN 64 (rounds used up)`) and the latest fix-and-verify run (`GATE: FAIL 62 (round 1 of 3)`), with the five existing waivers, the per-finding register and the refreshed contact sheet. The latest run cleared two findings and introduced none. Record the 62 findings as open. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with. GATE-9 audits the completed redesign as planned. E11.9-06 keeps all Products acceptance criteria, named tests and CI requirements, including D-099's 900px hero heading bound. D-098's order in §5 still applies. The accepted evidence applies to E11.9-06 only.

**Docs:** `docs/prerequisites/p8-provider-list.md` · `src/content/provider-showcase.ts` · ADR-032 · E11.5-11n

### E11.9-07 — The seller statement and its letters moment
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:**
- **The section** `#seller`, one screen from 1024px: the statement **"Sold and guaranteed by us"** at the largest display size, and under it one line: "On a marketplace, the site steps back and you chase a stranger. Valstara is the seller, so a problem with your order is ours to put right."
- **The moment, rebuilt in CSS** (the founder found the prototype's transition broken). At render time each letter is wrapped in an `aria-hidden` span carrying its start offset and turn as custom properties, from a fixed seed. The full statement stays readable by assistive technology as one string. A scroll-driven animation (`animation-timeline: view()`) moves each letter from its start into place, the first letters first. It finishes before the section's top reaches 20% of the viewport height.
- **The fix:** every start position is inside the section, and the section clips its own overflow. No letter ever paints over the products section or the guarantee band.
- At rest under reduced motion, without support, and below 640px.

**Acceptance criteria:**
- The moment guard (E11.9-01) passes at every width: no glyph outside the section box at ten scroll positions, and the statement whole by 20%
- Screen readers read the statement once, as written
- Reduced motion and no support show the finished statement

**Tests:** The moment guard · the accessible name · the reduced-motion and no-support renders · geometry at every width · axe · the Taste Skill report (design rule 8).

**Founder decisions (2026-12-01):**
1. **Use the animated seller statement as the section’s visual (D-115 Q1, option A).** The `#seller` section is an exception to E11.9 design rule 3. Its live-text heading and supporting line form the entire section, as shown in `docs/design/redesign-2026-11/index.html#seller`. Keep the CSS scroll moment, the single accessible reading, the finished-state fallbacks, and every acceptance criterion and test in E11.9-07. *(accepted under the founder's standing rule of 2026-11-11)*
2. **Start the seller letters animation at the registered `48rem` breakpoint (D-116 Q1, option B).** This supersedes “below 640px” in the Build. Show the finished statement below `48rem` (768px at the default browser font size), under reduced motion, and without scroll-animation support. Use the breakpoint from the closed set in `docs/brand/tokens.md`. Verify the finished state immediately below the cutoff and the animation at the cutoff with motion allowed and support present. Keep the ten-position moment guard and the completion by 20%.
3. **Keep the exact 27-word seller supporting line from the Build (D-116 Q2, option A).** Keep it in `src/copy/` or `src/content/` as written in `docs/design/redesign-2026-11/index.html#seller`. The one seller supporting-line entry is an exception to the inherited E11.5 design rule 3 limit of 20 words. Cover the entry by name in the copy-budget checks, pin it to 27 words, and verify it exceeds the ordinary budget when its exception is removed.
4. **Proceed to pre-PR review with the seller Taste evidence and carry the open findings into integrated review (D-118 Q1 A).** For this ticket's design rule 8 report, attach the final gate output (`GATE: OPEN 59 (rounds used up)`), the five existing waivers, the per-finding register tying each open finding to its repository rule or owning ticket, and the refreshed contact sheet. Keep all 59 findings open. E11.9-18 reruns the checks on the integrated redesign, accounts for each registered finding in its report and ties any remaining FAIL to the repository rule it conflicts with. Its reassessment includes the gap from the seller section to How it works (register row 15) and the seller heading and supporting line alignment against the shared container's inner edge (rows 60 and 61). Independent pre-PR review, all acceptance criteria, named tests and CI requirements still apply. GATE-9 audits the completed redesign as planned. The accepted evidence applies to E11.9-07 only.

**Docs:** `docs/design/redesign-2026-11/` · `docs/brand/page-design.md` (motion)

### E11.9-08 — The Triple Guarantee band and its line reveal
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:**
- **The band** `#guarantee` on `midnight`, edge to edge, one screen from 1024px, **kept as the prototype draws it** (founder, 2026-11-29). It has the heading "The Triple Guarantee. Every order at launch is covered by three promises." and three cards on one row. Each card has the coral numeral (I, II, III), the promise's title and its line, word for word from §2.1 and `landingCopy.trust`, and a panel with its drawn interface:
  - I: an order moving through "Order paid", "Fulfilled by hand" and "Delivered within 24 hours";
  - II: "256-bit encryption", "PCI-compliant payments" and "Your data is never sold";
  - III: Resolved → Replaced → Refunded.

  The numeral is part of the heading's accessible name. A link, "Read the guarantee", goes to `/guarantee`.
- **The line reveal, rebuilt in CSS** (the founder found the prototype's transition broken). As the band rises, an inset cover in the previous section's ground clears from the bottom, behind a one-pixel coral line, using `transform` only. Each block shows whole once the line has passed above it, never cut. It finishes before the band's top reaches 20% of the viewport height, and rests under reduced motion and without support.

**Acceptance criteria:**
- The promises match §2.1 and the copy layer word for word
- The moment guard passes at every width: no word ever cut by the line
- Contrast on `midnight` clears WCAG AA for every text, and axe passes in both themes

**Tests:** The promise text against the copy layer · the moment guard · contrast · geometry at every width · the reduced-motion and no-support renders · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/landing-closing-rendered.test.mjs`: the guarantee band's geometry and `test/fixtures/final-ui/closing-geometry.json` are replaced. The focus and no-JavaScript anchor assertions stay unchanged.

**Founder decisions (2026-12-02):**
1. **Use the full locked Promise III line on the landing page (D-127 Q1 A).** Set `landingCopy.trust.promises[2].line` to the exact 35-word text from `docs/brand/identity-guidelines.md` §2.1: “If anything goes wrong at any point during your subscription period, we resolve it. If it cannot be resolved, we replace it. If it cannot be replaced, we refund you. In that order, without argument.” This key alone gains a named exception to the 20-word landing supporting-line budget. The §2.1 wording governs the Build and the verbatim-copy criterion for this line. The Promise III title and the first two promises still match §2.1.
2. **Place the Guarantee band immediately after Seller and before How it works (D-127 Q2 A).** Follow `docs/design/redesign-2026-11/index.html#guarantee`: `#products`, `#seller`, `#guarantee`, `#how`, `#rewards`. Use Seller's ground for the reveal cover. This placement supersedes E11.9-02's instruction to keep the existing landing section order for this band. Keep the other sections in relative order and preserve all header destinations and anchor behaviour. *(accepted under the founder's standing rule of 2026-11-11)*
3. **Test the new line reveal in place of the legacy Guarantee motion (D-127 Q3 A).** Apply E11.9 design rule 5 and the CSS line reveal in this Build. Verify that the cover and coral line travel with transforms, each block appears whole after the line passes it, and the finished band is visible before its top reaches 20% of the viewport height. Run the E11.9-01 moment guard across the design widths with the mid-word cover negative control intact. Verify a fully visible, still band with reduced motion and with scroll animation support absent. Keep the accessible numeral prefixes, decorative numeral semantics, focus and no-JavaScript navigation, WCAG AA text contrast on midnight, layout and geometry coverage across widths, and axe in both themes. *(accepted under the founder's standing rule of 2026-11-11)*
4. **Proceed to pre-PR review with the Guarantee Taste evidence and carry the open findings into integrated review (D-128 Q1 A).** For E11.9-08's design rule 8 report, attach the final gate output (`GATE: OPEN 53 (rounds used up)`), the five existing waivers, the per-finding register tying each open finding to its owning ticket or repository rule, the copy-lint and layout output, the split consistency output covering 1440, 1024, 820, 768 and 390px with the supplemental sweep, and the contact sheet (design rule 9). Keep all 53 findings open. Also carry the separate 1024px consistency reading of 463px between Seller's last line and the Guarantee content, where the section boxes touch under design rule 2 and D-127 sets the order. E11.9-18 reruns the checks on the integrated redesign, reassesses that spacing alongside D-118's earlier reading, accounts for each registered finding, and ties any remaining FAIL to the repository rule it conflicts with. Independent pre-PR review checks each waiver and the skill's checklist. Fix any finding the Guarantee itself causes that no repository rule or waiver covers. All acceptance criteria, named tests, CI requirements and the GATE-9 audit apply. This evidence satisfies design rule 8 for E11.9-08 only under D-096. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-design.test.ts`, “landing marketing copy stays inside its heading, line, card and FAQ budgets” and “only the named 27-word seller supporting line exceeds the line budget”: add only `landingCopy.trust.promises[2].line` to the supporting-line exceptions, pin the exact §2.1 text and 35-word count, and show that removing this exception reports exactly that key when the seller exception remains. Keep the seller's exact wording, 27-word count and exception coverage, and keep all other budget checks.

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-closing-rendered.test.mjs`, “every closing string matches the approved designs and comes from the copy layer”: update the expected Promise III line to the full §2.1 wording and retain exact comparisons against the copy layer and rendered text, including the first two promises. Keep the Questions and footer copy checks.

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-rendered-page.test.mjs`, “sections and header targets follow the landing brief in DOM order”: assert Products → Seller → Guarantee → How it works → Rewards, with Guarantee the next section after Seller. Keep all existing anchor presence and href checks, the removed trust row assertions, and the FAQ-before-footer and footer close placement checks.

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-closing-rendered.test.mjs`, “the guarantee reveals keep their order, #faq has no data-reveal, and the footer close stays still”, “each ring draws from the top, clockwise, then its numeral, title and line follow, in order I, II, III, at rest by 70%”, “the star turns from -45 degrees to rest once, on the band view timeline, at large widths only”, and “the rings at rest are the E11.5-11f ring exactly, at every width in both themes, and the drawn stroke ends in it”: replace the Guarantee-specific ring, star, reveal-index, `data-reveal` and painted-ring checks with coverage of the moving cover and line, whole-block reveal, and finished band including all three visible numerals and lines. Check that the band has no legacy `data-reveal`. Keep the FAQ and footer close at-rest checks and the footer button press check.

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-closing-rendered.test.mjs`, “every moving element is at rest by 70% of the viewport height, and at the page end, at every design width in both themes”, “under reduced motion nothing in the four sections moves: every ring whole, every numeral and line shown”, and “with scroll-driven animations unsupported, the four sections are at rest: every ring whole, every numeral and line shown”: use the band's 20% finish point and retain the page-end check. In each fallback assert all band content is visible and the cover and line are inactive. Scope the existing animation probes to their intended regions explicitly because How it works now follows Guarantee. Preserve the FAQ and footer checks and their existing width and theme coverage. In “the numerals, and the rings drawing elements, are hidden from assistive technology, and each promise heading carries its numeral prefix”, replace the removed ring drawing selectors and assertions with checks for the new decorative numerals. Keep the three list items, each full accessible heading with its numeral exactly once, and its visually hidden prefix. The existing geometry and fixture rewrite still applies to the Guarantee band only. Keep the focus, no-JavaScript anchor, layout and axe checks.

**Docs:** `docs/brand/identity-guidelines.md` §2 · `docs/design/redesign-2026-11/` · E11.5-11p

### E11.9-09 — "How it works" with the arrow fill
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `referral.enabled` (existing) · **Area:** frontend

**Build:**
- **The section** `#how`: the heading "Join in 3 steps. Free, with a one-click unsubscribe in every email.", then three cards on one row, **all shown at rest** (founder, 2026-11-29). Each card has a number disc and a title, then one line, then a panel with its drawn interface:
  1. "Join with your email address" — "One field, nothing else. No card and no password." — an email field with its button;
  2. "Confirm the email link" — "Your place, your giveaway entries and your referrals count from that click." — the verification email in an inbox;
  3. "Share your referral link" — "3 confirmed friends put you in wave 1 and earn your first coupon." — a progress meter, "2 of 3 confirmed referrals" (the threshold from configuration).
- **The arrows:** between the discs, two drawn arrows, outlined in `ink-300`. **The loop:** coral fills arrow 1 from left to right, then arrow 2, holds, and starts again, over `--loop-cycle`, using `stroke-dashoffset` only. The element carries `data-loop`.
- **The pause control,** without script: a real checkbox labelled "Pause animation", styled as a 44px control at the row's end, pauses the loop through `:has(:checked)`. It is hidden under reduced motion, when the arrows rest fully coral.
- **With `referral.enabled` off,** step 3 is "Watch your inbox" — "We email you when early access opens." — with no referral figure, and only arrow 1 shows.
- Below 1024px the cards stack and the arrows hide.

**Acceptance criteria:**
- All three cards are fully visible at every scroll position; only the arrows move
- The loop pauses and resumes from the keyboard and the pointer; reduced motion shows filled arrows and no control
- Figures come from configuration; the flag-off variant is tested

**Tests:** Card visibility at rest · the loop guard and the pause control · reduced motion · the flag-off variant · derived figures · geometry at every width · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/landing-catalogue-rendered.test.mjs`: the "How it works" connector assertions are replaced by the arrow loop's.

**Founder decisions (2026-12-02):**
1. **Step 3 describes qualification for wave 1 (D-121 Q1 A).** With `referral.enabled` on, the sharing card's one line states that the configured number of confirmed referrals qualifies the member for wave 1. Use the wave 1 referral threshold through `src/server/referral/ladder-presentation.ts` for both that line and the progress illustration's target. With the flag off, use the Build's “Watch your inbox” card. E11.9-10 owns the coupon explanation, including the referred friend's first order and the configured expiry required by ADR-012 and `docs/brand/copy-rules.md`.
2. **Step 2 explains what confirmation does for the member's waitlist place (D-121 Q2 A).** Use “Your waitlist place counts once you confirm” in every variant, regardless of `giveaway.open`, `referral.enabled` or giveaway eligibility. E11.9-10 owns the conditional Rewards copy.
3. **The Steps tests cover the new cards and the pause control (D-121 Q3 A).** Apply the Steps-only rewrite below alongside the existing connector rewrite. Check the three cards at rest, in one row from 1024px and stacked below it. The visible “Pause animation” checkbox is the sole Steps tab stop. Steps has zero tab stops when the checkbox is hidden, including under reduced motion. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-catalogue-rendered.test.mjs`, “step geometry matches the canvas at 1440, 1024, 768, 390 and 320, in both themes, at rest” and “the step styles match the canvas, in both themes”: replace the old shared-panel, tile, badge, title and connector expectations with geometry and style checks for the redesigned Steps cards, discs, illustration panels and arrows, keeping the widths, themes and overflow check. “keyboard traversal reaches the footer and finds no stops in Products or Steps”: replace only the Steps focus expectation with exactly one stop on the pause checkbox when visible and zero Steps stops when it is hidden. Keep the Products and footer traversal checks, Products motion and layout checks, and axe coverage. Update the Steps assertions in the reveal, reduced-motion and unsupported-animation tests for cards at rest and the new arrows. Reduced motion still checks static filled arrows where shown and a hidden control. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** `docs/design/redesign-2026-11/` · `src/server/referral/ladder-presentation.ts` · E11.5-11n

### E11.9-10 — Rewards, each with its own picture
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `referral.enabled`, `giveaway.open` (existing) · **Area:** frontend
**Why this model:** it states the campaign's reward rules under the reward-gating invariant's copy rules, across a flag matrix.

**Build:**
- **The section** `#rewards`, one screen from 1024px: the heading "Rewards for joining. Early access, coupons and a giveaway.", then three rows. Each row has its text on the left and its own picture on the right, on the one split line (founder, 2026-11-29):
  1. **"Early access in wave 1"** — "The first 1,000 verified members are in. After that, 3 confirmed referrals get you in." Under it, word for word, the approved timing sentence from `landingLadder().waveOne` ("Early access opens after the giveaway awards are resolved and we verify the handover to the store.", GATE-8 decisions 3 and 5). Picture: a wave 1 pass, "Wave 1 · Early access", with the compact label "After handover", fed by its two ways in, "First 1,000 verified" and "3 confirmed referrals". **No early-access date**;
  2. **"Coupons up to 30%"** — the ladder sentence from `ladder-presentation.ts`, with its first-order condition (ADR-012). Picture: the first coupon's six steps, 5% at 3 confirmed referrals to 30% at 18, with coupons 2 and 3 marked at 21 and 39;
  3. **"5 bundles worth about €300 each"** — "1 entry when you verify, 1 more for each friend who verifies. No purchase necessary, 18 and over." and "Read the giveaway rules". Picture: five prize tiles and the draw date.
- **Every figure from its source** (design rule 6). **No four-wave graphic, no "wave 2–4" and no "earlier signups get earlier access" anywhere on the site.**
- **The flag matrix:** with `referral.enabled` off, row 2 and wave 1's referral way in are absent; with `giveaway.open` off, row 3 is absent. Every combination renders without a hole.
- Below 1024px each row stacks its text over its picture.

**Acceptance criteria:**
- Every figure matches its source, asserted by changing the configuration and rules fixtures
- The ladder copy scan (`test/ladder-copy-surfaces.test.mjs`) passes: no retired reward anywhere
- Every flag combination renders without a hole; geometry at every width; axe in both themes

**Tests:** Derived figures · the flag matrix · the ladder copy scan · the claims audit · geometry · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/landing-rewards.test.ts`, `test/landing-rewards-rendered.test.mjs` and `test/fixtures/final-ui/rewards-geometry.json`: the card, wave-track and equation assertions are replaced by the three rows. The figure-source, flag and retired-reward assertions stay, rewritten only to find their figures in the new markup.

**Founder decisions (2026-12-02):**
1. **Use “Rewards for joining.” as the heading and list the available rewards in a supporting line (D-129 Q1 A).** With both flags on, the line reads “Early access, coupons and a giveaway.” With just one flag on, it names early access and that flag's reward. With both off, it names early access alone. The line and the rows use the same flag state. Keep E11.5's seven-word heading and 20-word supporting-line budgets and standing rule 16. *(accepted under the founder's standing rule of 2026-11-11)*
2. **Move the old Rewards presentation assertions to the three rows (D-129 Q2 A).** Only the Rewards assertions named below change in the three additional suites. Keep the claims, source, eligibility, flag, leaderboard-link and copy-budget coverage under design rules 1 and 6. The named rewrites are part of this ticket's Tests line. *(accepted under the founder's standing rule of 2026-11-11)*
3. **Retire each four-wave graphic in its page's redesign and verify removal across the site in E11.9-18 (D-129 Q3 A).** E11.9-10 removes the landing track. E11.9-13 removes the badge on `/me` when it renders wave 1 in words, as E11.9-12's first decision already assigns. Apply the graphic prohibition on the landing in this ticket, keep the sitewide ladder copy scan, and verify both surfaces in E11.9-18's integrated audit. *(accepted under the founder's standing rule of 2026-11-11)*
4. **Make the giveaway row follow the entry policy in force (D-129 Q4 A).** While the row is visible, use the existing server-side giveaway-box policy from E11.8-06 and the published rules in force, including the referral-entry setting. Keep “1 entry when you verify, 1 more for each friend who verifies.” for legacy entry with referrals enabled. Omit the referral-entry claim when `referral.enabled` is off. Where the separate box is required, explain in draft copy that the visitor must be 18 or over, verify and tick the separate giveaway box to earn their own entries. With referrals enabled, explain that a verified friend must also have opted in by confirmation when their box is required and `referralEntryWithoutGiveawayBox` is false. With the setting true, the friend's opt-in is optional for the referrer's bonus entry; the referrer's own eligibility still applies. Follow E11.8-06's rollback rules for the active revision and never promise automatic entry when the box remains required. Keep “No purchase necessary”, the 18+ disclosure and the rules link in every visible variant. Test legacy entry, required opt-in with each referral-entry setting, referrals off, giveaway off and rollback with a rules revision that requires the box. E11.8-07 applies P12's reviewed Rewards wording alongside the other entry wording before the reviewed policy can go live. Read `docs/features/giveaway.md#entry-after-the-age-policy-change` and `docs/brand/copy-rules.md#claims-that-must-stay-true`.

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-04-claims-audit.test.mjs`, “current giveaway claims match the approved rules and prize limits” and “E11.5-12: every rendered reward figure matches the referral configuration and its documented source”: replace the old prize line and equation assertions with visible prize heading and tile checks and row-scoped checks of the early-access pass and coupon ladder. Keep current rules and limit checks, prize figures and eligibility disclosures, configured wave and coupon figures and their documented source, coupon first-order and expiry terms, exact handover wording, the rejection of a calendar promise and the retired-reward checks. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-rendered-page.test.mjs`, “the four read-only flags remove only their own landing surfaces” and “the rendered reward cards follow changed ladder and current-rules fixtures”: find the Rewards rows and their text and pictures in place of the old cards, prize sentence and equation. Keep independent flag checks, eligibility disclosure and leaderboard-link coverage. Check that mutations to the ladder and current rules change the corresponding figures shown and that the approved timing line and the retired-reward checks still hold. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/landing-design.test.ts`, “landing marketing copy stays inside its heading, line, card and FAQ budgets”, “only the named seller and Promise III supporting lines exceed the line budget” and “referral and prize copy derives its figures from injected source values”: replace the old Rewards entries in the shared budget lists and the old figure sentence assertions with the new row copy, including all flag and entry-policy variants and independent changed source values. Keep the existing budgets, the existing narrow handover-sentence card exception and its negative check, and every unrelated exception and assertion. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** `docs/features/partner-programme.md` (early access and rewards) · `docs/brand/copy-rules.md` · `docs/architecture/adr/012-reward-gating.md` · `docs/architecture/adr/025-campaign-configuration.md` · E11.7-04

### E11.9-11 — Questions: ten answers, the support photo and the trust links
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** frontend

**Build:**
- **The section** `#faq` on the split line:
  - **Left:** the heading "Questions", one line ("Something else on your mind? Our support team reads every message."), and **Email support** (`mailto:support@valstara.com`). Then the support picture: P14's photograph of the person who answers support (decision 3), with its alt text in the copy layer, intrinsic dimensions, same-origin and lazy, above the support card. The card reads "Valstara support · We aim to answer every message within 24–48 hours. It can take up to 7 days when a question needs investigation." with the address. Until P14 is supplied, the card shows alone and no empty frame renders. Then two links: "Is Valstara legit? See the evidence" (`/legit`) and "Who we are" (`/about`).
  - **Right:** ten questions as the existing FAQ primitive (native `<details>`), **collapsed** (founder, 2026-11-29), each opening on its own:
    1. How is it below list price?
    2. Is Valstara a real company?
    3. When does Valstara open?
    4. Who gets early access?
    5. How do the coupons work?
    6. How does the giveaway work?
    7. What does it cost to join?
    8. What do you do with my email?
    9. How fast is delivery after launch?
    10. Can I leave the waitlist?

    Answers come from existing approved copy and configuration (the About page's sourcing sentence, the wave and ladder sentences, the rules revision, the delivery promise, the email answer), each at most 45 words. Question 3's answer is `landingFaq()`'s GATE-8 answer word for word (decision 4, D-090): conditional early access and the 1 October 2027 public launch, with no early-access date.
- **P14 never blocks this ticket.**

**Acceptance criteria:**
- Ten questions, collapsed by default, each operable by keyboard; the FAQ primitive's behaviour unchanged
- Every figure in an answer is derived; the response-time line is recorded in `docs/brand/copy-rules.md#claims-that-must-stay-true` as the one wording used on the site
- With no photograph committed, no image element renders; with a fixture photograph, it renders with intrinsic dimensions and alt text

**Tests:** FAQ count, collapsed default and keyboard · derived answers · the photo slot in both states · geometry · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/landing-final.test.ts`: the four-question assertions become ten. The derived-date assertions stay unchanged.
**Founder decisions (2026-12-01):**
1. **Each question that states a reward or the giveaway follows that feature's existing flag; "ten" is the count with every flag on.** Question 6 renders only while `giveaway.open` is on and takes its figures from the rules revision `currentRules()` returns, as `src/pages/index.astro` already does (`rules` is `null` while the flag is off). Question 5 and question 4's referral way in render only while `referral.enabled` is on; with it off, question 4 states the first-1,000-verified way in alone. This is E11.9-10's flag matrix and standing rule 16; no flag-off answer is written. `landingFaq()` takes the flag states and the rules revision as explicit arguments, with no default that shows a gated question, and the page passes the values it already computes. Question 3's answer stays word for word (D-090) under every flag. Tests: ten questions in the Build's order with both flags on, nine with `giveaway.open` off (the default), nine with `referral.enabled` off, eight with both off, question 4 with and without its referral way in, and every combination rendering without a hole. *(accepted under the founder's standing rule of 2026-11-11)*
2. **The "Get to know Valstara" trust row is retired.** Remove its section from `src/pages/index.astro`, `landingCopy.trustLinks` from `src/copy/landing.ts` and the `.landing-trust-*` styles. The prototype (`docs/design/redesign-2026-11/index.html`) has no trust row; its three destinations live on in `#faq`'s left column (Email support, "Is Valstara legit? See the evidence" to `/legit`, "Who we are" to `/about`) and in the footer. Record the change in `docs/brand/page-design.md` (the landing sequence and the E11.5-11p section). *(accepted under the founder's standing rule of 2026-11-11)*
3. **The named rewrite applies to the files that hold the FAQ assertions.** `test/landing-final.test.ts` has none and is not changed. The rewrites are named below; every other assertion in those files stays. If the support card's response-time sentence falls under the 15-word landing card budget, stop and ask; do not add a budget exception. *(accepted under the founder's standing rule of 2026-11-11)*
4. **The questions section's line reads "Something else on your mind? We read every message." (D-119 Q1 A).** "team" is a never-use term (`scripts/forbidden-copy.json`, `docs/brand/copy-rules.md`, hard rule 17), and its listed replacement does not fit this sentence, so the line drops the word and keeps its promise. `landingCopy.faq.line` holds this wording in place of the Build's; the forbidden list is unchanged. *(accepted under the founder's standing rule of 2026-11-11)*
5. **The support card's response-time line reads "We aim to reply within 24–48 hours; up to 7 days if it needs investigation." (D-119 Q2 A).** It is 15 words by `test/landing-design.test.ts`'s count, inside the 15-word card budget with no exception; it replaces the Build's 21-word sentence. `landingCopy.faq.card.responseTime` holds it, and `docs/brand/copy-rules.md#claims-that-must-stay-true` records this as the one support response-time wording used on the site. `landingCopy.faq.card.responseTime` joins the card budget list in "landing marketing copy stays inside its heading, line, card and FAQ budgets" as an ordinary entry; no exception is added.
6. **`src/content/about.md` is not changed (D-119 Q3 A).** The Docs line names it as the source of question 1's sourcing answer; no behaviour of `/about` changes, its wording stays as approved, and its hash pin in `test/document-pages-rendered.test.mjs` stays. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/launch-dates-copy.test.ts`, "the landing FAQ answer follows the configured dates" and "the other FAQ answers are unchanged by the dates": `launchQuestion` becomes 'When does Valstara open?' and the list becomes the Build's ten with both flags on. The expected answer, the no-early-access-date checks, the moved-date check, the invalid-date test and the About page test stay unchanged. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-closing-rendered.test.mjs` and `test/fixtures/final-ui/closing-geometry.json` (re-measured with `measure-closing-geometry.mjs`): "the closing sections and footer close match their designs …" drops the trust row and replaces the FAQ geometry and styles with this ticket's split-line `#faq`; "each trust card is one link …" asserts the row absent and each of the three `#faq` left-column links (the `mailto:support@valstara.com` action, `/legit`, `/about`) is one link with a visible focus state; "the first FAQ item is open on load …" asserts every item closed on load, the count per flag state and each item opening on its own, keeping the 68ch measure; "every closing string matches …" drops the trust strings and pins "Questions", the left column's copy and the questions and answers from the copy layer; "the guarantee, trust and FAQ reveals …" asserts no `data-reveal` in `#faq` (design rule 5); the layout and axe tests run on the new `#faq`. Widths, themes, tolerance, and the guarantee, footer close and sticky bar assertions stay. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-themes.test.mjs`, "the landing page renders every section, in light and dark, at both extremes": the first FAQ item is closed on load like the others; the second still opens on click. `test/landing-rendered-page.test.mjs`, "sections and header targets follow the landing brief in DOM order": the trust heading's position check becomes its absence, the anchor order and targets stay; "with signup.enabled on, …": the FAQ loop reads `landingFaq()` for the flag states rendered. `test/landing-design.test.ts`, "landing marketing copy stays inside its heading, line, card and FAQ budgets": the `trustLinks` entries leave the budget lists, `#faq`'s heading, line and link labels join the heading and line budgets, and the FAQ loop reads all ten questions; the 7- and 45-word limits stay. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-01):** `test/landing-design.test.ts`, "landing marketing copy stays inside its heading, line, card and FAQ budgets": `landingCopy.faq.card.responseTime` joins the card list under the 15-word limit, with no exception entry. Every other assertion stays.

**Founder decisions (2026-12-02):**
1. **Proceed to pre-PR review with the questions section's Taste evidence and carry the open findings into integrated review (D-122 Q1 A).** For this ticket's design rule 8 report, attach the round-1 run (`GATE: FAIL 61 (round 1 of 3)`) and the round-2 run (`GATE: FAIL 56 (round 2 of 3)`) on the landing page with `signup.enabled`, `referral.enabled` and `giveaway.open` on, the five `#faq` waivers in `.taste-skill/waivers.json` (the page's closing action in the footer close, the gap to the footer under design rule 2's one-screen floor, the split pair's top alignment over the unchanged FAQ primitive's summary padding, and the two approved coupon-ladder "unlock" sentences), the per-finding register tying each of the 56 open findings to its repository rule or owning ticket, the copy-lint and consistency output, and the contact sheet. A further round cannot be spent without changing the page beyond the Build, and an unchanged rerun is not a round. Record the 56 findings as open. The four `#faq` findings that remain (`edge-left` on the "Questions" heading, its line and its links, and the page-wide `lines` finding) are the shared Container's `edge-left` reading that D-110 names; this ticket does not change `src/components/container.astro`. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with. GATE-9 audits the completed redesign as planned. E11.9-11 keeps all acceptance criteria, named tests and decisions 1–6. The accepted evidence applies to E11.9-11 only. *(accepted under the founder's standing rule of 2026-11-11)*
2. **The tab-order test reads each column of a split section as one block, as it reads a list (D-123 Q1 A).** From 1024px `#faq` is the approved split (`docs/brand/page-design.md`, Questions): the support column on the left line and the questions from the split line, both top-aligned, so the first question sits level with the "Questions" heading and above Email support. A split is read column by column; the DOM already follows that order, which is also the stacked order below 1024px. The layout, the markup and the DOM order do not change. This extends the 2026-10-20 decision (1) that reads a list as one block at its position. Record the reading rule in `docs/brand/page-design.md`'s questions section. *(accepted under the founder's standing rule of 2026-11-11)*
3. **`src/content/support-photo.ts` joins the port checklist's non-Markdown content set, additively (D-123 Q2 A).** It resolves P14's photograph from `src/assets/support/` at build time, carries no prose and has no storefront port target, as `landing-hero.ts` (E11.5-11c) and `landing-final.ts` (E11.5-11p) do. `docs/brand/tokens.md` gains one sentence saying so beside theirs. The file stays where it is. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/accessibility.test.mjs`, "tab order follows the visual reading order with no focus trap", with its helpers `focusLayout()` and `visualReadingOrder()`: the test names a split section's columns by a selector list, `#faq .faq__support` and `#faq .faq__list`; a control inside one of them is read with that column as one block at the column's box, exactly as a control inside a `ul`/`ol` is read at its list's, and within the block by the same rules (a list inside it is still one block). Every other part of the test stays: the positive-tabindex ban, the Products interest-invoker walk and its four group links, every sequential stop and the check that focus leaves the final control. "the reading-order check fails on a list whose DOM order differs from its visual order" keeps every assertion and adds, additively, two named columns side by side whose right column's first control sits above the left column's first: column order passes, the columns swapped visually with `order` must fail, and a column rendered bottom to top must fail. *(accepted under the founder's standing rule of 2026-11-11)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/e11-07-port-checklist.test.ts`, "the checklist maps every portable Markdown source to one known storefront route and back": the expected non-Markdown content files gain `src/content/support-photo.ts` with an E11.9-11 comment (P14's photograph resolver; no prose, no storefront port target), additively, as E11.5-11c and E11.5-11p did. Every other assertion stays. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** `src/content/about.md` · `docs/brand/copy-rules.md` · E11.5-11p

### E11.9-12 — Verification and the success page
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `referral.enabled`, `survey.enabled` (existing) · **Area:** frontend
**Why this model:** the funnel's highest-attention page, carrying the referral link and the reward state.

**Build:** `/verify` restyled to this epic: the confirm card, the invalid-or-expired card, and the success page. The success page shows a confirmed heading, the wave 1 status in words from configuration (in or not yet, never a wave number other than 1), and the referral card with the link, copy and share controls and a progress meter to the next step. Then what the next step unlocks, with the held condition, the survey's chips and segments, and the status link. Every control keeps its behaviour and every figure its source.

**Acceptance criteria:** every state renders to this epic's rules in both themes; the verify, survey, copy, share and referral suites pass, changed only by the named rewrites; no four-wave wording.
**Tests:** State geometry · the verification and survey suites · derived figures · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** the `/verify` geometry assertions and `test/fixtures/final-ui/verify-geometry.json` are replaced; behaviour assertions stay unchanged.

**Founder decisions (2026-12-01):**
1. **The four-bar "Access wave N" badge becomes the `/me` early-access line.** The success page's `[data-access-wave]` element shows `earlyAccess(status).line` from `src/server/referral/ladder-presentation.ts`, the same line `/me` shows, with its words from `referralLadderCopy.waveOne` in `src/copy/referral-ladder.ts` (for example "You're in wave 1 as one of the first 1,000 verified members." or "3 more confirmed referrals to qualify for wave 1."). It is a single text element, not a `<p>`, so the hero's paragraph selectors do not pick it up; it keeps `data-access-wave` and entrance index 2. The bars and `verificationCopy.referral.wave` are removed; no new copy is written, and no wave number other than 1 appears on the page. `/me`'s own badge is E11.9-13's and is not touched here. *(accepted under the founder's standing rule of 2026-11-11)*
2. **With `referral.enabled` off, the success page shows the wave line only to a member already in wave 1.** A member not yet in wave 1 gets no `[data-access-wave]` element and no "to qualify for wave 1" text while referrals are paused, because the page offers no referral link and new referrals do not count; the heading, the line under it and the status link still render. With referrals on, both the in and the not-yet lines show. This follows the landing page, which hides the referral route to wave 1 while referrals are off. The existing referral-off assertions that expect `data-access-wave` (`test/verification-redesign.test.mjs` near line 552 and the flag-off matrix in `test/verify-final-design-rendered.test.mjs`) stay unchanged, because their fixture members verify among the first members and are in wave 1; if either is not, stop and report rather than rewrite them. Add a referral-off case for a member not yet in wave 1 (`verification_order_window='wave-2'`, fewer than the threshold's confirmed referrals) asserting no `data-access-wave` and no "qualify for wave 1". *(accepted under the founder's standing rule of 2026-11-11)*
3. **The success page's survey and status cards lose `data-reveal`, and the motion tests are rewritten so they still check something.** Under design rule 5 neither card carries `data-reveal`, and the success page renders no `[data-reveal]` element. `/verify` is added to `redesignedRoutes` in `test/helpers/redesigned-routes.mjs`, as E11.9-01 item 7 provides, so `test/motion-system.test.mjs` asserts its zero scroll-reveal count. *(accepted under the founder's standing rule of 2026-11-11)*
4. **Proceed to pre-PR review with the /verify Taste evidence and carry the open findings into integrated review (D-110 Q1 A).** For this ticket's design rule 8 report, attach the round-1 run (`GATE: FAIL 29 (round 1 of 3)`) and the round-2 run (`GATE: FAIL 24 (round 2 of 3)`), the five waivers in `.taste-skill/waivers.json` (Copy link's cross-fading faces, the copy-layer H1, no scroll moment, and the two one-screen checks under design rule 2), the per-finding register tying each of the 24 open findings to its repository rule or owning ticket, and the refreshed contact sheet. A further round cannot be spent without changing the page beyond the Build, and an unchanged rerun is not a round. Record the 24 findings as open. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with; the shared Container's `edge-left` reading and the empty band beside the shorter text column are named there for review. GATE-9 audits the completed redesign as planned. E11.9-12 keeps all acceptance criteria, named tests and D-109's decisions. The accepted evidence applies to E11.9-12 only.

**Named test rewrite (founder-authorised 2026-12-01):** `test/verification-redesign.test.mjs`, "verification states, exact figures, native actions and flags render accessibly": the `/Access wave 1/` assertion (near line 318) becomes that member's `earlyAccess` line, and the `/Access wave 2/` assertion (near line 380) becomes the revised state's `earlyAccess` line; both also assert that no "Access wave" text appears. Every other assertion in the test stays.
**Named test rewrite (founder-authorised 2026-12-01):** `test/verify-final-design-rendered.test.mjs`, "every figure comes from ReferralService.status and the ladder: count, next step, coupon, wave and the meter": the expected wave text becomes the `earlyAccess` line for each case in place of "Access wave N", the bar count and filled-bar count become an assertion that no bars render, and a not-yet case with `verification_order_window='wave-2'` and fewer confirmed referrals than the threshold is added. The count, next step, coupon and meter figures stay.
**Named test rewrite (founder-authorised 2026-12-01):** `test/verification-presentation.test.ts`, the card-copy word budget: `verificationCopy.referral.wave('wave-1')` is replaced by every `referralLadderCopy.waveOne` line (with representative arguments), each under the same 15-word limit.
**Named test rewrite (founder-authorised 2026-12-01):** `test/verify-final-design-rendered.test.mjs`, "the success entrance: tile and check, heading and line, wave badge, then the referral card, within 600ms…": `entrance.survey` and `entrance.status` are asserted `false` (no `data-reveal`), and the page's `[data-reveal]` count is asserted 0. The entering sequence, indices, timings and opacity assertions stay.
**Named test rewrite (founder-authorised 2026-12-01):** `test/verify-final-design-rendered.test.mjs`, "the survey and status card reveal on scroll and are at rest by 70% of the viewport height and at the page end, at every design width": renamed "the survey and status cards are at rest at 70% of the viewport height and at the page end, with no data-reveal, at every design width". It selects `.verification-survey-card` and `.verification-status` explicitly, asserts each exists and has no `data-reveal`, and checks each at rest (opacity 1, no translate) at 70% and at the page end, at the same widths and themes with motion on, so it cannot pass with nothing to check.
**Docs:** E11.5-11q · `docs/features/double-opt-in.md`

### E11.9-13 — The member page and the leaderboard
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `member.dashboard`, `leaderboard.public` (existing) · **Area:** frontend
**Why this model:** both pages render authenticated or ranked personal state, under the public-response rules.

**Build:** `/me` and `/leaderboard` restyled to this epic: the status card with wave 1 in words, the referral card, the coupon ladder as E11.9-10 draws it, settled and held states, entries, preferences, data rights and leaving; and the leaderboard's table and states. No field, figure or control changes.

**Acceptance criteria:** every state renders to this epic's rules in both themes; the member and leaderboard suites pass, changed only by the named rewrites; no public response gains a field.
**Tests:** State geometry · the member and leaderboard suites · the public-response assertions · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/member-leaderboard-final-design-rendered.test.mjs`, `test/member-leaderboard-redesign.test.mjs` and `test/leaderboard-final-design.test.ts`: geometry and style assertions only.

**Founder decisions (2026-12-02):**
1. **`/me` shows wave 1 in words, and its four-bar wave badge is removed (D-133 Q1 C).** The status card keeps the Access wave fact, in its place and order. Its `<data>` element keeps the stored wave as its `value`, and `presentReferralStatus`'s fields and values do not change, because the emails print them. The fact's visible text is `referralLadderCopy.earlyAccessPill` ("Wave 1") when `earlyAccess.inWaveOne` is true and `memberStatusCopy.authenticated.earlyAccessNotYet` ("Not yet") when it is false. These words are computed beside `earlyAccessValue` in `src/server/referral/status-presentation.ts`. A member with no stored wave still sees "Not assigned yet" and no `[data-access-wave]` element. `[data-access-wave]` stays a single text element with entrance index 2. The `[data-early-access]` sentence and timing stay below the facts, rendered once and unchanged. The bars, their CSS and `memberStatusCopy.authenticated.waveBadge` are removed; no new copy is written, and no wave number other than 1 is visible on the page. The `--wave-bar-*` tokens stay in `tokens.css`. *(accepted under the founder's standing rule of 2026-12-02)*
2. **The card reveals, the scroll-driven meter fill and the leaderboard row entrance are removed (D-133 Q2 A).** Under design rule 5, `/me` and `/leaderboard` render no `[data-reveal]`, the meter is drawn at its exact value from first paint, and the leaderboard rows are at rest from the frame that renders them. The island stops setting `data-row-enter` and `--row-index`. This supersedes E11.5-11r's 2026-11-11 decision 5; the `--stagger-row` token stays in `tokens.css`. The status card's first-paint entrance (heading, facts, wave words), the state transitions and the loading spinner stay. `/me` and `/leaderboard` are added to `redesignedRoutes` in `test/helpers/redesigned-routes.mjs`. *(accepted under the founder's standing rule of 2026-12-02)*
3. **"Settled and held states" means the states `/me` already reports (D-133 Q3 A).** Confirmed referrals and giveaway entries are the settled facts. Every coupon keeps its held word, icon, outline and first-order condition (ADR-012). Early access keeps its own words ("After handover" or "Not yet") and is never called settled. No "Settled" label, badge, row or field is added. *(accepted under the founder's standing rule of 2026-12-02)*
4. **Proceed to pre-PR review with the member page's and the leaderboard's Taste evidence and carry the open findings into integrated review (D-134 Q1 A).** For this ticket's design rule 8 report, attach the authenticated `/me` runs (`GATE: FAIL 33 (round 1 of 3)`, then `GATE: FAIL 30 (round 1 of 3)` with the waivers) and the `/leaderboard` runs (`GATE: FAIL 30 (round 1 of 3)`, then `GATE: FAIL 28 (round 2 of 3)` with the waivers), the five waivers in the two routes' `waivers.json` (on `/me`, Copy link's cross-fading faces under E11.5-11q and D-133, the live status interface as the page's picture under design rule 3, and no scroll moment under design rule 5; on `/leaderboard`, the live ranked snapshot as the page's picture under design rule 3, and no scroll moment under design rule 5), the per-finding register tying each of the 30 and 28 open findings to its owning ticket or repository rule, the copy-lint and layout output for both routes, the consistency output at 1440, 1024, 820, 768 and 390, the focus probes, and the contact sheet (design rule 9). The member runs that lost their fixture server, including one that printed `GATE: OPEN 25 (rounds used up)`, are diagnostics and not evidence. A bearer URL is removed from anything attached to the public pull request. A further round that counts needs a page change, and the changes the checker asks for conflict with the Build and design rules 1 and 2; an unchanged rerun is not a round (D-110). The register attributes the 58 to the shell (E11.9-02), design rule 2's natural-height views against the one-screen, one-section and heading checks, D-110's shared Container `edge-left` reading, the padded cards' inner edges and fact row (design rule 2), the unchanged copy-layer headings (design rules 1 and 6), the control order on a phone (design rules 1 and 2, E11.5-11r, D-133), the live interface as the picture (design rule 3), and focus readings on elements whose 2px coral ring is painted on the visible control. A finding these pages themselves cause and no rule covers is fixed, not registered. Record the 58 findings as open. E11.9-18 reruns the checks on both templates, accounts for each of these findings in its report, ties any remaining FAIL to the repository rule it conflicts with, and checks the preference switch, Leave button and status notice focus rings by hand. GATE-9 audits the completed redesign as planned. E11.9-13 keeps all acceptance criteria, named tests, CI requirements and D-133. The accepted evidence applies to E11.9-13 only; D-096's rule that a page ticket whose conflicts do not fit in five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/member-leaderboard-redesign.test.mjs`, "the member page and the leaderboard render every state from their sources, accessibly": the `waveBadge` text assertion becomes that member's words from decision 1, and the test also asserts that the visible text of `[data-member-dashboard]` matches no "wave 2", "wave 3" or "wave 4" in any case and that no bars render. Every other assertion stays. *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/member-leaderboard-copy.test.ts`: "the wave badge reads the stored wave" becomes a test that the Access wave words are "Wave 1" for members in wave 1 and "Not yet" for members stored in waves 2, 3 and 4 who do not qualify, while the field's stored value is unchanged; the card-copy budget drops `waveBadge('wave-1')`, its words being covered by the existing `earlyAccessPill` and `earlyAccessNotYet` entries. Every other assertion stays. *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-02):** `test/member-leaderboard-final-design-rendered.test.mjs`, motion tests only. (a) The leaderboard entrance test becomes: with motion on, for 10 and 3 rows, the list is never padded, every row is at rest (opacity 1, no translate, no animation, no `data-row-enter`) and every count is exact from its first rendered frame; after the next poll the rows are still at rest with exact counts, and the check that the island polled again stays. (b) The status card entrance test keeps the entering sequence, indices, timings, exact meter text and the no-motion check on leaving; it asserts zero `[data-reveal]` on the authenticated dashboard and that the meter fill has no animation and is drawn full. (c) The card reveal test becomes: the referral, rewards, preferences and data-rights cards, selected by `data-member-card` and each asserted to exist, have no `data-reveal` and are at rest at 70% of the viewport height and at the page end, with motion on, at every design width; the meter fill, asserted to exist, is at rest. (d) The focus test may drop "and reveals" from its name. Every focus, refresh and reduced-motion assertion stays. *(accepted under the founder's standing rule of 2026-12-02)*
**Docs:** E11.5-11r · `docs/features/member-status.md` · `docs/features/leaderboard.md`

### E11.9-14 — Trust, legal, rules and Trust Ledger pages
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `trust_ledger.page` (existing) · **Area:** frontend

**Build:** the document layout restyled to this epic, for `/legit`, `/guarantee`, `/about`, `/privacy`, `/privacy/storage`, `/terms`, the giveaway rules pages and `/trust-ledger`. It has a left-aligned display heading, a readable measure on the grid, a side card on the split line where the page has one, and the guarantee band as E11.9-08 draws it on `/guarantee`. **No content file's wording changes** (hashed, founder-approved or ported).

**Acceptance criteria:** every document page renders to this epic's rules in both themes; content hashes unchanged; the archived-revision notice and the Trust Ledger links keep their render conditions.
**Tests:** Document geometry · content-hash invariance · the rules-page and Trust Ledger suites · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/document-pages-final-design-rendered.test.mjs`: geometry and style assertions only.

**Founder decisions (2026-12-02):**
1. **On `/guarantee`, E11.9-08's band is the page's midnight header band carried on into the three promise cards, above the prose (D-130 Q1 A).** "The band" is the document layout's full-bleed header band (`docs/brand/page-design.md`, E11.5-11s), which is already `midnight` on `/guarantee`. It keeps the eyebrow, the content's H1 and the summary, then continues full-bleed into E11.9-08's three cards, each with its coral numeral, title, line and drawn interface, from the same `landingCopy.trust` source, laid out as E11.9-08 lays them out: one row from 1024px, stacked below. The prose and side card follow. In the source the cards come after the summary and before the side card, and the grid places them on screen, as it already places the summary. Nothing is added inside the content article, and no content file changes. The band H2, the "Read the guarantee" link (the page links to itself, as with the side card) and the line reveal are left out: design rule 5 allows the line reveal only on the landing page, and it needs a preceding section to scrub. The band takes its natural height (design rule 2's one-screen height binds landing sections only), carries no `id="guarantee"` and no `data-moment`, and its cards are at rest from first paint, with no entrance and no reveal. The card group is one `aria-hidden="true"` picture with no focusable element; inside it the titles are not heading elements and the visually hidden numeral prefixes are omitted, because the article carries the same words and the page keeps one H1 and the article's own outline. Factor E11.9-08's card markup so the landing page and `/guarantee` render from one source, leaving the landing band's output and suites unchanged. Text on `midnight` clears WCAG AA, and axe passes in both themes. `test/document-pages-final-design-rendered.test.mjs` gains, for `/guarantee` at 390, 768, 1024 and 1440 in both themes: the cards inside the full-bleed midnight band, below the summary and above the prose's first block, on the container's left line, three in a row from 1024px and stacked below; the card text equal to `landingCopy.trust`; the picture `aria-hidden` with no focusable or heading element; and no `[data-moment]` on the page. *(accepted under the founder's standing rule of 2026-11-11)*
2. **Proceed to pre-PR review with the document pages' Taste evidence and carry the open findings into integrated review (D-131 Q1 A).** For this ticket's design rule 8 report, on `/guarantee`, attach the round-1 run (`GATE: FAIL 50 (round 1 of 3)`), the round-2 run (`GATE: FAIL 46 (round 2 of 3)`), the round-3 run (`GATE: OPEN 46 (rounds used up)`) and the refresh that spent no round (`GATE: OPEN 45 (rounds used up)`), the five waivers in `.taste-skill/waivers.json` (the content's own H1 and H2s under the Build's unchanged wording, no scroll moment under design rule 5, and the band's natural height and its three cards as the page's picture under design rule 2 and D-130), the per-finding register tying each of the 45 open findings to its owning ticket or repository rule, the copy-lint and consistency output at 1440, 1024, 820, 768 and 390, the layout check on `/guarantee`, `/privacy`, `/giveaway/rules` and `/about`, and the contact sheets for the eight routes and for `/trust-ledger` on the fixture build (design rule 9). None of the 45 is caused by the promise cards or the restyled grid: they are D-110's shared Container `edge-left` reading, the shell's (E11.9-02), design rule 2 and the document model against the checker's hero, section, heading and fold checks, E11.5-11s's unchanged eyebrow and article heading scale, and a focus reading on the shared Button whose 2px coral ring is present. A finding the document pages themselves cause and no rule covers is fixed, not registered. Record the 45 findings as open. E11.9-18 reruns the checks on every document template, including `/trust-ledger`, accounts for each of these findings in its report, ties any remaining FAIL to the repository rule it conflicts with, and checks the Button focus ring by hand. GATE-9 audits the completed redesign as planned. E11.9-14 keeps all acceptance criteria, named tests, CI requirements and D-130. The accepted evidence applies to E11.9-14 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** E11.5-11s · `docs/features/trust-pages.md` · `docs/features/trust-ledger.md`

### E11.9-15 — Partner pages
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `partners.enabled` (existing) · **Area:** frontend

**Build:** `/partners`, `/partners/apply`, `/partners/dashboard` and its kit downloads restyled to this epic. The print flyer (`/partners/dashboard/flyer`) keeps its print stylesheet and its one-page test; only its screen view changes. No field, figure or control changes.

**Acceptance criteria:** every partner page and state renders to this epic's rules in both themes; the partner suites and the flyer's one-page print test pass unchanged.
**Tests:** Page geometry · the partner suites · the flyer print test · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/partner-pages-rendered.test.mjs`: geometry and style assertions only.

**Founder decisions (2026-12-02):**
1. **Proceed to pre-PR review with the partner pages' Taste evidence and carry the open findings into integrated review (D-132 Q1 A).** For this ticket's design rule 8 report, on `/partners/apply`'s application state, attach the round-1 run (`GATE: FAIL 20 (round 1 of 3)`), the five waivers in the ticket's `waivers.json` (the copy-layer heading against the fact check under design rules 1 and 6, Send application below the first screen under E11.7-05's frozen fields and the Build, no scroll moment under design rule 5, and the hero-screen and one-section checks under design rule 2), the per-finding register tying each of the 20 open findings to its owning ticket or repository rule, the copy-lint output on all five partner pages, the consistency output at 1440, 1024, 820, 768 and 390, the layout check on `/partners`, `/partners/apply`, the dashboard recovery request, the signed-in `/partners/dashboard` and `/partners/dashboard/flyer`, and the partner contact sheet (design rule 9). A further round cannot be spent without changing the partner copy, the frozen field set or the shared shell, which the Build and design rule 1 rule out, and an unchanged rerun is not a round (D-110). None of the 20 is caused by a rule this Build sets: they belong to the shell (E11.9-02), design rule 2's natural-height task page, D-110's shared Container `edge-left` reading (and the dashboard card's `edge-right` reading taken from it), the copy-layer H1 (design rules 1 and 6), the task card's padding and its 160px stacked picture below 1024px (E11.9-12, E11.9-17) under E11.7-05's frozen fields, and focus readings on the shared Input and the channel checkboxes whose 2px coral rings are present. A finding the partner pages themselves cause, including through the new `pinnedPicture` option, and that no rule covers is fixed, not registered. Record the 20 findings as open. E11.9-18 reruns the checks on every partner template, accounts for each of these findings in its report, ties any remaining FAIL to the repository rule it conflicts with, and checks the Input and checkbox focus rings by hand. GATE-9 audits the completed redesign as planned. E11.9-15 keeps all acceptance criteria, named tests and CI requirements. The accepted evidence applies to E11.9-15 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** `docs/features/partner-programme.md` · E11.7-05 · E11.7-09

### E11.9-16 — Price pages and the price index
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** `prices.pages`, `prices.valstara_comparison` (existing) · **Area:** frontend

**Build:** the price hubs, service and country pages, `/price-index` and its monthly pages restyled to this epic. Price tables take the brand's price display (§6.2): mono, tabular figures, list price struck only beside a Valstara price. The Valstara comparison block takes E11.9-04's card style. Every figure, rule and render condition stays as E11.6 built it.

**Acceptance criteria:** every price page renders to this epic's rules in both themes, including D-041's narrow-width table rule; the price suites pass unchanged except the named rewrites.
**Tests:** Page geometry at every width, including 320 · the price-page and price-index suites · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** `test/price-pages-rendered.test.mjs`, `test/price-hubs-rendered.test.mjs` and `test/price-index-rendered.test.mjs`: geometry and style assertions only.

**Founder decisions (2026-12-02):**
1. **Proceed to pre-PR review with the price pages' Taste evidence and carry the open findings into integrated review (D-126 Q1 A).** For this ticket's design rule 8 report, on `/prices/netflix/united-states`, attach the round-1 run (`GATE: FAIL 33 (round 1 of 3)`), the round-2 run (`GATE: FAIL 29 (round 2 of 3)`), the run ending `GATE: OPEN 28 (rounds used up)`, and a refresh of `copy-lint.mjs`, `consistency.mjs`, `assets/layout/check.mjs` and `gate.mjs` on the final commit, because the earlier runs predate the 560px form cap; after "rounds used up" a rerun spends no round. Attach the five waivers in the ticket's `waivers.json` (the plan table's missing buy action under design rule 1, the form after the prices under E11.6-10 and D-102, and the hero-screen, section-height and one-section checks under design rule 2), the per-finding register tying each open finding to its owning ticket or repository rule, and the contact sheet (design rule 9). None of the open findings is caused by a rule this Build sets: they belong to the shell (E11.9-02), `SignupForm` (E11.9-03, E11.9-05), D-110's shared Container `edge-left` reading, design rule 2, the copy-layer H1 (design rule 6), the landing-only scroll moments (design rule 5) and a `TextLink` focus reading whose 2px coral ring is present. A finding the price pages themselves cause and no rule covers is fixed, not registered. Record the findings as open. E11.9-18 reruns the checks on every price template, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with; it checks the `TextLink` focus ring by hand. GATE-9 audits the completed redesign as planned. E11.9-16 keeps all acceptance criteria, named tests and CI requirements. The accepted evidence applies to E11.9-16 only; D-096's rule that a page ticket needing more than five waivers stops for its own decision still holds for every other ticket. *(accepted under the founder's standing rule of 2026-11-11)*
2. **The price pages meet design rule 3 as built; add no picture (D-126 Q2 A).** The plan table in its card is the service × market page's picture (docs/brand/page-design.md, "Price pages and the price index (E11.9-16)"), and the call to action's picture column holds the live `SignupForm` card, an interface drawn in HTML from tokens, as design rule 3 allows and as /verify's success state uses the referral card. The checker's `text-only` finding sits on `article.price-page` as a whole: it reads the article, the only child of `<main>`, as the page's one closing section and does not count a table or a form as a visual, the same reading waived as one-section and section-height under design rule 2. Record it as open under design rule 3 with this reason; E11.9-18 accounts for it. *(accepted under the founder's standing rule of 2026-11-11)*

**Docs:** `docs/features/price-index.md` · E11.6-10 · E11.6-11 · E11.6-12

### E11.9-17 — Task pages, and the 404 and 500 pages
**Model:** Opus 5.5 — Medium · **Priority:** Medium · **Flag:** — · **Area:** frontend

**Build:** `/unsubscribe`, `/dsr`, `/giveaway/award`, `/404` and `/500` restyled to this epic's task card and shell. No route contract changes.

**Acceptance criteria:** every task and error page and state renders to this epic's rules in both themes; their suites pass, changed only by the named rewrites.
**Tests:** Page geometry · the task and error suites · axe · the Taste Skill report (design rule 8).
**Named test rewrites:** the task-page geometry assertions only.

**Founder decisions (2026-12-01):**
1. **Proceed to pre-PR review with the task pages' Taste evidence and carry the open findings into integrated review (D-114 Q1 A).** For this ticket's design rule 8 report, attach the round-1 run (`GATE: FAIL 21 (round 1 of 3)`) and the round-2 run (`GATE: FAIL 16 (round 2 of 3)`) on `/unsubscribe`'s confirm state, the five waivers in `.taste-skill/waivers.json` (the copy-layer heading against the headline and fact checks, no scroll moment, and the one-screen and one-section checks under design rule 2), the per-finding register tying each of the 16 open findings to its repository rule or owning ticket, and the contact sheet. A further round cannot be spent without changing the page beyond the Build, and an unchanged rerun is not a round. Record the 16 findings as open. E11.9-18 reruns the checks on the integrated redesign, accounts for each of these findings in its report and ties any remaining FAIL to the repository rule it conflicts with; it checks by hand the footer's "Privacy" link focus finding (the shell draws a 2px ring there) and the 390 `flush` reading of the gap above the footer, neither of which /verify's report carried, alongside D-110's shared Container `edge-left` reading. GATE-9 audits the completed redesign as planned. E11.9-17 keeps all acceptance criteria and named tests. The accepted evidence applies to E11.9-17 only.

**Docs:** E11.5-11t

### E11.9-18 — Design QA, the re-audits and founder sign-off
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** frontend, QA
**Why this model:** it re-runs the accessibility, claims and privacy audits on every surface this epic changed, and proves nothing of the old design survives.

**Build:**
- The `data-reveal` route list covers every rendered route, and the removal test passes on all of them.
- Every `test/fixtures/final-ui/` geometry file this epic replaced is deleted, along with any test left with no assertion; the contact-sheet manifest covers every route.
- Re-run on every rendered route: the accessibility suite (axe, focus walk, reduced motion), the claims audit (including the hero's prices) and the privacy gates (third-party, storage, fingerprinting).
- The Taste Skill's checks on every page template, at every width design rule 8 names, collected into one report under `docs/design/redesign-2026-11/`, with every remaining FAIL tied to the repository rule it conflicts with.
- The founder reviews the contact sheet and the report, and records the sign-off, or the changes, on this ticket.

**Acceptance criteria:** every audit passes on every route; no old-design geometry fixture or `data-reveal` remains; the founder's sign-off is recorded.
**Tests:** The full accessibility, claims and privacy suites · the route-list completeness test · the contact-sheet manifest test.

**Founder decisions (2026-12-03):**
1. **The integrated Taste report uses at most five waivers per page template, the checker's real final line, and one disposition for every finding; real defects are fixed (D-135 Q1 C).** The pinned gate refuses more than five waivers, so for E11.9-18 this evidence meets design rule 8 and D-096, whether a template ends at `GATE: PASS`, `GATE: OPEN` or `GATE: FAIL`. Each page template is its own gate build with its own `waivers.json`, and each waiver names one finding and its repository rule. No run is made only to use up a round, no waiver is added or changed only to reach `GATE: OPEN`, and the skill's files, checks and limits are not changed. The report under `docs/design/redesign-2026-11/` gives every raw FAIL on every template its own row: check, target, width, and one of three dispositions. These are fixed (with the commit), checker misreading (with the measurement or keyboard or accessibility-tree reading that shows the requirement is met), or repository conflict (with the design rule, ticket or decision). A finding shared across templates, such as the shell's, may be explained once and cited by each row. The report also lists each finding that E11.9-01 to E11.9-17 carried here, with its result in the integrated build. No row stays "open review". A finding that no repository rule covers is fixed in this ticket when the fix changes presentation only (design rule 1) and weakens no assertion. A fix that would change approved copy, behaviour, an approved composition or an existing assertion stops for its own decision. Every template is checked in its real state, with `copy-lint.mjs`, `consistency.mjs` and `assets/layout/check.mjs` at 1440, 1024, 820, 768 and 390 where the script takes widths, and the gate at its own widths. The hand checks named by the earlier decisions are done. The contact sheet is regenerated with no failed capture. No bearer URL or token appears in the committed report or the pull request. The founder's visual review and sign-off stay a separate, required step on that report and sheet. This decision does not give it, and GATE-9 audits as planned. *(accepted under the founder's standing rule of 2026-12-02)*
2. **The founder's sign-off is not given; registered stand-in P-001 takes its place (D-136 Q1).** PLACEHOLDER P-001: In docs/design/redesign-2026-11/e11-9-18-audit.md, keep 'Founder sign-off: Pending', add the registered FOUNDER-INPUT marker beside it, and say in the report and the PR that the sign-off criterion is still open; never write that the founder reviewed or approved the design. In the capture script only, load every image before each picture and fail the capture if one does not load, then retake all landing and signup pictures at 320, 360 and 390px in both themes, record the blank-logo problem and the result in the report, change no page, test or check, and stop if a logo still does not load, a layout issue appears, or anything else changes except values drawn afresh on each run. The founder supplies later: Look at the contact sheet (including the retaken phone pictures), the extra views and the audit report, then approve the design or list what to change. Please look first at the empty space below 'Sold and guaranteed by us' and below the three steps on desktop, the wide 'Join the waitlist' button at the bottom, the nearly empty status card after confirming, and the tall pink panel beside the partner form. This is needed before the E11.9 redesign is called complete and before it goes live. *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
3. **E11.9-18 fixes the signup form's early focus; D-136's capture-only limit is lifted for this one fix (D-137 Q1 A).** E11.5-11i already requires the island to focus the email field with `preventScroll` once the scroll ends. The trace shows focus moving first: the `data-focus-signup` click handler in `src/islands/SignupForm.astro` gives up waiting after two frames without a scroll, and on a slow device the smooth scroll starts later than that. The fix stays inside that click handler. When no scroll has started, the handler may focus the field only if the field is already inside the viewport. Otherwise it keeps waiting for the scroll to start and end. The wait is bounded; when the bound passes with no scroll, the handler removes its listeners and leaves focus alone, so a later scroll by the visitor can never move focus. Everything else stays: smooth scrolling, `preventScroll`, the path for browsers without `scrollend`, closing the compact menu, and the `#join` anchor without JavaScript. One test is added to `test/landing-closing-rendered.test.mjs`, and it must fail on the old handler. It holds the scroll back for more than two frames after the final call to action is pressed and checks that the field has no focus. It then lets the scroll run and checks that the field is focused and in view. It also checks that the field is focused when it is already in view and no scroll is needed. No existing assertion, wait or test changes, and no test is made to wait longer to hide the fault. No markup, style, copy, token or other part of the island changes. The pictures are not retaken unless the fix changes what a page draws. *(accepted under the founder's standing rule of 2026-12-02)*

**Docs:** E11.5-12 · `docs/testing/strategy.md`

## Epic E11.10 — Trust-page copy and price-page search copy

**Founder-authorised 2026-12-04.** Added after GATE-9 and before E12, with its own gate, GATE-10. Branches follow the usual pattern, e.g. `feat/E11.10-01-guarantee-copy`; commits carry `[E11.10-01]`.

**Why this epic exists.** On 2026-12-03 the landing page's copy was rewritten by having three copywriting skill sets write every section, scoring each version the same way, and letting the founder pick per section. The founder judged the result clearly better than the old text. `/guarantee` and `/about` never had that pass: their text is still the P3b prose. The price pages' titles, headings and descriptions were written from the price data alone (E11.6-10, E11.6-12), not from what people search for. The founder's keyword research (Semrush, November 2026) now shows what they type: "netflix prices", "n8n pricing", "netflix price increase", and in local languages "netflix cena", "netflix prix", "chatgpt kosten". This epic gives the two trust pages the same three-way pass. It then rewrites the price pages' search copy from the keyword data: in English first, then, if the founder decides so (P15), in the local languages with the most demand.

**Prerequisite:** GATE-9 at GO, and the founder's landing changes of 2026-12-03 and 2026-12-04 merged to `main`. Those changes ship in the same pull request as this epic. They also edit `src/content/guarantee.md` and the P3b source, and E11.10-01 starts from that text.

**Founder decisions recorded with this epic (2026-12-04):**

1. **The order:** `/guarantee`, then `/about`, then the English price pages, then the language layer, emails in the member's language, and two tickets per language: German, French, Polish, Swedish, Italian and Spanish. The tech lead translates, then the code agent builds the translation in.
2. **The method is the landing page's.** Three skill sets write every section, each version is scored the same way, the founder picks per section, and the page is built once. Nothing from the three versions is kept in the repository or beside it (founder, 2026-12-03).
3. **The keyword research stays out of the public repository.** It lives at `~/projects/valstara-marketing/keyword-research-semrush-2026-11.csv` on the founder's machine. A ticket may name the phrases it targets, because they appear in the published copy anyway. It never commits the file, and never quotes a search volume or difficulty in the repository, a commit or a pull request.

**Founder decisions (2026-12-05):**

1. **The whole site in seven languages, now (P15).** Every page and every email is translated into German, French, Polish, Swedish, Italian and Spanish, beside English, before launch. Nothing moves to after launch. This replaces the tech lead's D-146, which had moved the language tickets after launch and recorded it on the first E11.10-04 branch; that branch is abandoned.
2. **How.** One copy module per language, no i18n library (`AGENTS.md` unchanged). Legal pages translated with English binding. A language menu, no automatic redirect, no cookie. Each language reviewed by a fresh AI session and approved by the founder.
3. **Claude translates, Codex builds (founder, 2026-12-05).** Each language has two tickets. In the first, the tech lead (Claude Opus 5.5, High) translates the whole site into Markdown files under `docs/translations/<language>/`, with all three skill sets of "How the copy is written" loaded and applied; it writes one translation per text, not three versions. In the second, the code agent (Codex) builds those files into the site exactly as written and translates nothing itself. The orchestrator runs a ticket whose Model line names the tech lead on Claude (orchestrator D-066).

### How the copy is written (every E11.10 writing ticket)

1. **Three skill sets, pinned.** The session reads each skill named here in full before writing. It clones each repository at its pinned commit into the OS temp folder, outside the worktree, and deletes the clones when it finishes. Nothing from them is installed into the repository or committed. A session that cannot fetch a pinned commit reports `BLOCKED:`.
   - **A** — `github.com/coreyhaines31/marketingskills` at `68882ca594fc09dccb6385118df4b06ded66a26e` (MIT): `copywriting`, `copy-editing`, `cro`.
   - **B** — `github.com/boraoztunc/skills` at `a362f46176d906cce82f9ddaa94a8535a9104379` (MIT): `copywriting`, `copy-editing`, `page-cro`, `ogilvy`, `better-writing`, `stop-slop`.
   - **C** — `github.com/borghei/Claude-Skills` at `76e4d9e7acba187ffbe3e45db481228f66867693` (no licence declared, so it is read and run only, and nothing from it is copied): `copywriting`, `copy-editing`, `landing-page-generator`, `marketing-psychology`, `content-humanizer`. Its scripts `headline_scorer.py`, `page_copy_auditor.py`, `readability_scorer.py` and `style_checker.py` are run on all three versions, and their output goes in the decision brief.
2. **Every section three ways.** For each section the ticket names, the session writes versions A, B and C, each from its own skill set only. Every version follows this repository's rules: `docs/brand/copy-rules.md`, the forbidden strings, and the fixed meanings the ticket lists. A version that breaks a rule is rewritten within its own skill set, never silently dropped.
3. **One score, four or six checks.** Each version scores one point per check:
   - **Short:** it has the fewest words, or is within three words of the fewest.
   - **Clear start:** the first two words of each heading say something.
   - **Specific:** it uses facts, not vague words.
   - **Active:** it says who does what.

   The search-copy tickets add two more checks:
   - **Phrase first:** the page's target phrase opens the title and the H1.
   - **Fits:** the title is 60 characters or fewer and the description 155 or fewer, measured on the longest real names the template fills in.

   Word and character counts are counted. The other checks are the session's reading, and the brief says so.
4. **The founder picks per section.** The session stops with `BLOCKED:` and asks one question per section. Each question carries the three versions in full, their scores and the C scripts' output, and recommends the highest score (shortest on a tie). The questions are `founder_only`, because trust-page prose and published price claims are founder input. **Accept all recommended** takes the highest-scoring version everywhere. The founder may also combine or edit versions, and their answer is what gets built. The decision session records the picks on the ticket's entry, as the decision procedure says (`docs/engineering/prompts/00-USAGE.md#decisions`).
5. **Then built once.** The session resumes with the picks and builds exactly those. No version, comparison or score file stays in the repository or beside it.

**No E11.10 ticket changes layout, tokens or components** beyond placing the text its Build names with existing classes, and the language menu E11.10-04 adds to the header from existing components. This is copy work, not design work, so the Taste Skill (E11.9 decision 6) is not required.

**Goal:** `/guarantee` and `/about` say what they must in the fewest, clearest words the founder chose. Every price page's title, heading, description and opening lines match what people search for, say only what that page's data shows, and differ from every other page. Every page and every email reads in the visitor's or member's language: English, German, French, Polish, Swedish, Italian or Spanish. *17 tickets.*

**Exit criteria:**

- `/guarantee` and `/about` carry the founder's picked copy, the P3b source matches them word for word, and the claims audit passes with every promise's meaning unchanged.
- Every English price page's title, H1, description and intro open with its target phrase, fit the length limits, are unique across all generated pages, and state only values from that page's data.
- Every page and every email exists in German, French, Polish, Swedish, Italian and Spanish, with reciprocal `hreflang`, a language menu and per-language sitemaps. The completeness check, the claims audit and the forbidden-string scan pass in every language, and each language carries its review and the founder's approval. Every translated text was written by the tech lead into `docs/translations/`, and the site matches those files.
- No new route except each page's language paths, and no new dependency, island, script, cookie, storage or third-party request. Nothing from the three skill sets, and no keyword volume, is in the repository.

### E11.10-01 — The /guarantee copy, written three ways and picked by section
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** — · **Area:** content
*Why High: it rewrites the page that states the store's promises, under the claims audit.*

**Build:** `src/content/guarantee.md`, rewritten by "How the copy is written". The sections are:
- the front-matter `description`;
- the opening paragraphs;
- each of the three promises (its heading and its body);
- "The price you see is the price you pay";
- "Cover for each kind of product";
- "Why we can promise this", including the line that links to the Trust Ledger (P11).

**Fixed meanings:** every number, timeframe, condition and exclusion stays exactly as it is, including:
- delivery by hand, Monday to Friday, within 24 hours;
- 256-bit encryption, PCI-compliant payment handling, data never sold, and the sentence that we pass addresses to the companies that deliver our email;
- resolved, replaced or refunded, with every condition;
- the per-product cover;
- the pricing statement.

The promise headings stay the three promises the landing band names (`landingCopy.trust`), in the same order. The band's own copy does not change. The page must not contradict it.

The picked text replaces the `/guarantee` section of `docs/prerequisites/p3b-trust-pages-copy.md` in the same commit. The content hash recorded in `test/document-pages-rendered.test.mjs`, and the claims audit's expected text, move with it.

**Acceptance criteria:** every section is the founder's pick, word for word. `guarantee.md` and the P3b source match. The claims audit passes, with no promise, number or condition changed in meaning. No forbidden string ships. The page renders in both themes with its band, side card and Ledger link under their existing conditions. Nothing from the three versions is in the repository.
**Tests:** `test/e11-04-claims-audit.test.mjs` · `test/document-pages-rendered.test.mjs` · `test/content-pipeline.test.mjs` · the copy-rules scan in `npm run check`.
**Named test rewrites:** `test/document-pages-rendered.test.mjs`: the recorded content hash of `src/content/guarantee.md` only. `test/e11-04-claims-audit.test.mjs`: the expected `/guarantee` wording only.

**Founder decisions (2026-12-05):**
1. **The Trust Ledger sentence is not part of the three-way selection; registered stand-in P-003 keeps it as approved (D-140 Q1).** PLACEHOLDER P-003: Keep P11 Part 3's sentence word for word in src/copy/trust-ledger.ts, in the shared side card under its existing conditions. Leave it out of src/content/guarantee.md and out of the three-way selection, and do not change that file, the layout or any Ledger test. Put the FOUNDER-INPUT marker only in the plan entry or the PR description, never in a page or any code file. The founder supplies later: Confirm that the line linking to the Trust Ledger ('We publish our real numbers every month, the bad ones included, in the Trust Ledger.') stays exactly as you approved it on the guarantee and partner pages. Or say that you want it reworded too, which would be a separate change. "Why we can promise this" in the Build therefore means that section of `src/content/guarantee.md` only: its prose, including the `/legit` line, is written three ways and picked like every other section (E11.8-01 Build and decisions 1 and 4; `docs/prerequisites/p11-trust-ledger-text.md`). FOUNDER-INPUT P-003 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
2. **The front-matter description stays as it is; registered stand-in P-004 holds the founder's pick (D-141 Q1).** PLACEHOLDER P-004: Leave the front-matter description in src/content/guarantee.md exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description, never in the file. The founder supplies later: Pick which short description goes under the guarantee page heading and in Google results: A, B or C, or an edit of one. FOUNDER-INPUT P-004 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
3. **The two opening paragraphs stay as they are; registered stand-in P-005 holds the founder's pick (D-141 Q2).** PLACEHOLDER P-005: Leave the two opening paragraphs in src/content/guarantee.md and in the P3b source exactly as they are now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the two opening paragraphs of the guarantee page: A, B or C, or an edit of one. FOUNDER-INPUT P-005 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
4. **Promise I stays as it is; registered stand-in P-006 holds the founder's pick (D-141 Q3).** PLACEHOLDER P-006: Leave promise I in src/content/guarantee.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the wording for the 24-hour delivery promise: A, B or C, or an edit of one. FOUNDER-INPUT P-006 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
5. **Promise II stays as it is; registered stand-in P-007 holds the founder's pick (D-141 Q4).** PLACEHOLDER P-007: Leave promise II in src/content/guarantee.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the wording for the payment and data promise: A, A with C's 'PCI-compliant' words, B or C. A and B say 'in line with PCI standards', which is weaker than the 'PCI-compliant' your landing page promises. FOUNDER-INPUT P-007 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
6. **Promise III stays as it is; registered stand-in P-008 holds the founder's pick (D-141 Q5).** PLACEHOLDER P-008: Leave promise III in src/content/guarantee.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the wording for the fix, replace or refund promise: A, B or C, or an edit of one. FOUNDER-INPUT P-008 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
7. **The price section stays as it is, heading included; registered stand-in P-009 holds the founder's pick (D-141 Q6).** PLACEHOLDER P-009: Leave the price section, heading included, in src/content/guarantee.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the wording for the price commitment: A (keeps the heading 'The price you see is the price you pay'), B or C, or an edit of one. FOUNDER-INPUT P-009 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
8. **"Cover for each kind of product" stays as it is; registered stand-in P-010 holds the founder's pick (D-141 Q7).** PLACEHOLDER P-010: Leave the section 'Cover for each kind of product' in src/content/guarantee.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the wording for warranty cover by product category: A, B or C, or an edit of one. FOUNDER-INPUT P-010 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
9. **"Why we can promise this" stays as it is, its `/legit` line included; registered stand-in P-011 holds the founder's pick (D-141 Q8).** PLACEHOLDER P-011: Leave the section 'Why we can promise this', including its /legit line, in src/content/guarantee.md and in the P3b source exactly as it is now. Do not touch the Trust Ledger line (P-003). Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the closing section on why Valstara can make these promises: A, B or C, or an edit of one. None of the three keeps the current words 'not a marketplace'; say if you want them back. With items 2 to 9 together, every section the Build names keeps its current text for now, so `src/content/guarantee.md` and the P3b source do not change, the recorded content hash and the claims audit's expected wording stay as they are, and neither named test rewrite is used. FOUNDER-INPUT P-011 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/prerequisites/p3b-trust-pages-copy.md` · `docs/features/trust-pages.md` · `docs/brand/copy-rules.md` · `docs/features/trust-ledger.md`

### E11.10-02 — The /about copy, written three ways and picked by section
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** — · **Area:** content

**Build:** `src/content/about.md`, rewritten by "How the copy is written". The sections are:
- the front-matter `description`;
- the opening;
- "Why we exist";
- "What we are, and what we are not";
- "The name";
- "Who is behind Valstara";
- "When we open", with its closing line.

**Fixed meanings:**
- The founder's name and the operating company, 3NITY Digital Limited, registered in Hong Kong, stay as they are.
- The link to `/legit` for registration details stays.
- The launch date and the early-access condition stay exactly as stated.
- The contact address is support@valstara.com and no other.

**Out of the page, in every version:**
- how or where goods are sourced;
- any exchange or payment business of the founder's;
- that the site was built with AI;
- plans for other products or software;
- any other company or brand of the founder's.

The picked text replaces the `/about` section of the P3b source in the same commit, and the content hash moves with it.

**Acceptance criteria:** every section is the founder's pick, word for word. `about.md` and the P3b source match. No fixed meaning has changed, and nothing on the out list appears. No forbidden string ships. Nothing from the three versions is in the repository.
**Tests:** `test/document-pages-rendered.test.mjs` · `test/content-pipeline.test.mjs` · `test/launch-dates-copy.test.ts` · `test/seo.test.ts` · the copy-rules scan in `npm run check`.
**Named test rewrites:** `test/document-pages-rendered.test.mjs`: the recorded content hash of `src/content/about.md` only. `test/seo.test.ts`: the expected `/about` description only.

**Founder decisions (2026-12-05):**
1. **The landing FAQ's price answer stays word for word; it no longer cites /about; registered stand-in P-012 holds the founder's confirmation (D-142 Q1).** PLACEHOLDER P-012: Keep landingCopy.faq.answers.price and every landing test exactly as they are. Only make the note fixes in D-142's plan text. In the claims-audit row, check each page against the claims it still makes, and don't list /guarantee for sourcing, because guarantee.md has no sourcing words. Put the FOUNDER-INPUT marker only in the plan entry and the PR description, never in a page or a code file. The founder supplies later: Confirm that the homepage answer to 'How can you sell below retail price?' keeps saying 'We buy from verified suppliers or acquire products directly' exactly as you approved it on 2026-12-04, now that the About page no longer talks about sourcing. Or say you want sourcing off the homepage too, which would be a separate change. The note fixes are these. The answer's sourcing claim now rests on `docs/brand/identity-guidelines.md` §1.7, not on `/about`, and every `/about` version leaves sourcing out, as the Build's out list says. In the same pull request: `docs/brand/copy-rules.md`'s landing-questions rule says the price question states where products come from in the founder's approved words of 2026-12-04 (brand guidelines §1.7), not "in the About page's words"; the comment above the price answer in `src/copy/landing.ts` cites the same source (comment only, no string changes); `docs/testing/e11-04-claims-audit.md`'s sourcing row lists each page only for the claims it still makes, with neither `/about` nor `/guarantee` listed for sourcing; and the P3b `/about` source notes cover only claims the picked text still makes. E11.9-11's entry stays as written, as a record of where the answer first came from. No landing test changes. FOUNDER-INPUT P-012 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
2. **The front-matter description stays as it is; registered stand-in P-013 holds the founder's pick (D-143 Q1).** PLACEHOLDER P-013: Leave the front-matter description in src/content/about.md and in the /about section of the P3b source exactly as it is now, and change no assertion in test/seo.test.ts. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the short line that shows under the About heading and in Google results: A, B or C, or an edit of one. The tech lead suggests C, because A says the page explains how the guarantee works, and it doesn't. FOUNDER-INPUT P-013 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
3. **The opening paragraph stays as it is; registered stand-in P-014 holds the founder's pick (D-143 Q2).** PLACEHOLDER P-014: Leave the opening paragraph in src/content/about.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the opening paragraph of the About page: A, B or C, or an edit of one. The tech lead suggests A. FOUNDER-INPUT P-014 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
4. **"Why we exist" stays as it is, minus its sourcing sentence; registered stand-in P-015 holds the founder's pick (D-143 Q3).** PLACEHOLDER P-015: In src/content/about.md and in the /about section of the P3b source, keep 'Why we exist' as it is but delete the whole sentence 'The goods we sell are sourced from verified suppliers or acquired directly, then sold under our own name at our own prices, and we carry full responsibility for fulfilment and support.' and add no words. Remove the matching sourcing source note, and put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the 'Why we exist' section: A, B or C, or an edit of one. The tech lead suggests A. Until you pick, the page keeps your current text minus the sentence about where goods are sourced from. That sentence also said 'sold under our own name at our own prices' and 'we carry full responsibility for fulfilment and support'; say if you want those words back without the sourcing part. FOUNDER-INPUT P-015 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
5. **"What we are, and what we are not" stays as it is, minus its categories sentence; registered stand-in P-016 holds the founder's pick (D-143 Q4).** PLACEHOLDER P-016: In src/content/about.md and in the P3b source, keep this section as it is but delete the whole sentence 'We start with subscriptions for entertainment and for AI tools, and we will add further categories over time.' and add no words. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the 'What we are, and what we are not' section: A, B or C, or an edit of one. The tech lead suggests B. Until you pick, the page keeps your current text minus 'We start with subscriptions for entertainment and for AI tools, and we will add further categories over time.' All three new versions also drop 'We will not rush you' and the line about no countdown timers or invented scarcity; say if you want any of these back. FOUNDER-INPUT P-016 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
6. **"The name" stays as it is; registered stand-in P-017 holds the founder's pick (D-143 Q5).** PLACEHOLDER P-017: Leave 'The name' in src/content/about.md and in the P3b source exactly as it is now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick 'The name' section: A, B or C, or an edit of one. The tech lead suggests A. FOUNDER-INPUT P-017 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
7. **"Who is behind Valstara" stays as it is, with no contact address added; registered stand-in P-018 holds the founder's pick (D-143 Q6).** PLACEHOLDER P-018: Leave 'Who is behind Valstara' in src/content/about.md and in the P3b source exactly as it is now, and add no contact address. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the 'Who is behind Valstara' section: A, B or C, or an edit of one. The tech lead suggests A. All three new versions add support@valstara.com, which today's About page doesn't show. FOUNDER-INPUT P-018 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
8. **"When we open" and its closing line stay as they are; registered stand-in P-019 holds the founder's pick (D-143 Q7).** PLACEHOLDER P-019: Leave 'When we open' and the closing 'Premium for less.' in src/content/about.md and in the P3b source exactly as they are now. Put the FOUNDER-INPUT marker only in the plan entry and the PR description. The founder supplies later: Pick the 'When we open' ending: A, B or C, or an edit of one. The tech lead suggests A, your current sentence. All three new versions drop 'The store is not open yet.' With items 2 to 8 together, the only change to `src/content/about.md` and the P3b `/about` page copy is deleting the two sentences in items 4 and 5. So the recorded content hash of `about.md` in `test/document-pages-rendered.test.mjs` moves, and `test/seo.test.ts` does not change. Under D-142, the P3b `/about` source notes cover only claims the page still makes. FOUNDER-INPUT P-019 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/prerequisites/p3b-trust-pages-copy.md` · `docs/features/trust-pages.md` · `docs/brand/copy-rules.md`

### E11.10-03 — Search copy for the English price pages
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `prices.pages` (existing) · **Area:** content, frontend
*Why High: it rewrites the copy of hundreds of public pages that publish price claims, and a duplicate or thin template costs the whole set in search.*

**Build:**
- **Read the keyword data.** Read the keyword research (founder decision 3). A session that cannot read it reports `BLOCKED:`. The English rows are the United Kingdom's and the United States'. The other English-speaking markets (Ireland, Canada, Australia) have no rows, so their pages take the same patterns.
- **Rewrite the templates in `src/copy/prices.ts`** by "How the copy is written", one section per template:
  - the service × market page: title, H1, description, and a new intro;
  - the service hub, the market hub and `/prices`: title, H1, description and intro;
  - the monthly report pages: title and description.
- **Find the target phrases from the data:**
  - "*service* price" or "*service* prices";
  - "*service* pricing", where searchers use it for software;
  - the market's short name where searchers use one ("UK", "US");
  - "*service* price increase", only on a page that shows a recorded price change.

  A market may gain a `searchName` in `config/markets.json` for its short form. The breadcrumb and structured data keep the full name.
- **Build each intro only from the page's own data,** from the values E11.6 already computes:
  - how many plans the page shows;
  - the cheapest plan and its price;
  - the date of the newest verification;
  - the newest real change from `changes.json`, where there is one;
  - where this market's price ranks among our markets for the same plan, where the service hub has that data.

  A missing value drops its sentence. Nothing fills the gap.
- **Target only services in the catalogue.** Phrases for services Valstara does not track are not targeted, and neither are the student, gift-card, key and discount clusters. No title, H1, description or intro says "cheap", "discount", "deal" or "save". The Valstara comparison block keeps its own copy and conditions (E11.9-16).
- **Add checks to the SEO build check** (`scripts/ci/seo-build-check.ts`), measured on every generated price page: it fails a title over 60 characters, a description over 155, a title or H1 that does not open with its service's name, and any two pages that share a description or an intro.
- **Out of scope:** new pages, URLs, slugs and redirects; `hreflang` (E11.10-04). The unavailable-page copy and its `noindex` stay as they are. The intro takes the existing lead style under the H1.

**Acceptance criteria:**
- Every generated price page's title, H1, description and intro follow the founder's picks.
- Each opens with its target phrase, fits the limits, is unique, and states only values from that page's data.
- A page whose data lacks a value has no sentence for it.
- The build check fails each of the four new conditions on a fixture.
- No URL, slug or sitemap entry changes.
- No keyword volume is in the repository, the commits or the pull request.

**Tests:** `test/seo.test.ts` (each new build-check condition, failing and passing) · `test/seo-rendered.test.mjs` · `test/price-pages-rendered.test.mjs` · `test/price-hubs-rendered.test.mjs` · `test/price-index-rendered.test.mjs` · `test/price-pages-redesign-rendered.test.mjs` · unit tests for the intro builder, covering each missing value.
**Named test rewrites:** `test/price-pages-rendered.test.mjs`, `test/price-hubs-rendered.test.mjs` and `test/price-index-rendered.test.mjs`: the expected title, H1 and description text only.

**Founder decisions (2026-12-05):**
1. **The new SEO checks measure, on each kind of price page, the fields the Build rewrites; the service-name check applies only to pages about one service (D-144 Q1).** The checks added to `scripts/ci/seo-build-check.ts` measure every service × market page that publishes, every service hub, every market hub, `/prices` and every monthly report. Unavailable pages (kind `unavailable`, whose copy and `noindex` are out of scope) and `/price-index` are not measured. For each kind: the service × market page and the service hub — title at most 60 characters, description at most 155, title and H1 open with the service's catalogue name, intro shared with no other measured page; the market hub and `/prices` — title at most 60, description at most 155, intro shared with no other measured page, and no service-name check, because they cover many services (their target phrase is the founder's pick, scored by "Phrase first", not checked by the build); the monthly report — title at most 60 and description at most 155 only, because its H1 (`pricesCopy.monthly.name`) and its intro are not rewritten. A title is measured on the whole served `<title>` text, including the brand suffix if the picked template keeps it. No two measured pages share a description; the existing check that every rendered page's title and description are unique stays as it is. The acceptance criteria's "title, H1, description and intro" mean these fields for each kind. E11.10-04 applies the same table to its pages. *(accepted under the founder's standing rule of 2026-12-02)*
2. **A price card's title comes from its own template with today's wording, so the SEO title can follow the founder's picks within 60 characters (D-144 Q2).** D-039 Q1's outcome stands: every price card shows its service, its market (the full in-sentence name, never the `searchName` short form) and its month in full, with no ellipsis and no " — Valstara", in at most four lines at the positions D-039 set. Only the source changes: a price card's title no longer comes from the page's SEO title. `src/copy/prices.ts` gains one card-title template per price page kind, holding today's titles without the brand suffix, word for word: service × market `{service} price in {market} ({month})`; service hub `{service} prices by country ({month})`; market hub `Subscription prices in {market} ({month})`; `/prices` `Subscription prices by service and country`; monthly report `Price index report: {month}`. The `/price-index` card keeps its title. The card generator takes each price card's title from these templates, so every card image stays as it is today. `og:title` stays the page's title. `docs/features/seo.md#social-card-contract-e9-07` is updated to say a price card's title comes from its own template. The Tests line gains `test/social-cards.test.ts`. *(accepted under the founder's standing rule of 2026-12-02)*
**Named test rewrite (founder-authorised 2026-12-05):** `test/price-pages-rendered.test.mjs`, the D-039 Q1 assertions in the service × market card test: the card title equals the page's card-title template text instead of its SEO title without the brand suffix; the assertions on no " — Valstara", the price line and the served image hash stay. `test/social-cards.test.ts`: `fullScaleEntries` builds each price card's title from the card-title templates instead of the page titles, and "a price card is the SEO title without its brand suffix; other cards keep theirs" checks the card-title template instead, with its expected title and four drawn lines unchanged. Every assertion of "every price card title shows its service, market and month in full, in every month" stays.
3. **The service × market title stays as it is; registered stand-in P-020 holds the founder's pick, and only the title-length condition is switched off for the three page kinds whose titles run long today (D-145 Q1).** PLACEHOLDER P-020: Keep pricesCopy.page.title exactly as it is, and add no searchName to config/markets.json. Build all four new checks in scripts/ci/seo-build-check.ts at 60 and 155, with passing and failing test cases in test/seo.test.ts, and run them on the real pages. Leave only the title-length check off, and only for service × market pages, service hubs and market hubs, because today's titles there are up to 81 characters. Mark that switch with FOUNDER-INPUT and name it in the PR. The founder supplies later: Pick the Google title for the page about one service in one country: A 'Netflix price (UK) — Valstara', B 'Netflix price in the UK — Valstara' or C 'Netflix price for the UK — Valstara', or an edit. The tech lead suggests A: it is the only option that keeps '— Valstara' and still fits 60 characters on the longest names. B or C fit only if 'Valstara' comes off every title. FOUNDER-INPUT P-020 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
4. **The service × market H1 stays as it is; registered stand-in P-021 holds the founder's pick (D-145 Q2).** PLACEHOLDER P-021: Keep pricesCopy.page.heading exactly as it is. Use no named test rewrite for the H1. The founder supplies later: Pick the big heading for the page about one service in one country: A 'Netflix price in the UK', B the same with the month, like today, or C the same plus 'by plan', or an edit. The tech lead suggests A. FOUNDER-INPUT P-021 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
5. **The service × market description stays as it is; registered stand-in P-022 holds the founder's pick (D-145 Q3).** PLACEHOLDER P-022: Keep pricesCopy.page.description exactly as it is, with the new 155-character and no-repeats checks running on it. The founder supplies later: Pick the short Google description for the page about one service in one country: A, B or C, or an edit. The tech lead suggests A: 'Netflix price in the UK, with list prices by plan in GBP and the date we checked each price.' FOUNDER-INPUT P-022 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
6. **The service × market page gets no intro yet; registered stand-in P-023 holds the founder's pick (D-145 Q4).** PLACEHOLDER P-023: Add no intro, intro builder or intro unit tests to service × market pages for now. The intro no-repeats check runs on the intros that already exist. Name the missing intro and its tests in the PR with FOUNDER-INPUT. The founder supplies later: Pick the opening lines for the page about one service in one country: A (the price change in one sentence), B (in two sentences) or C (starting with the date), or an edit. The tech lead suggests A. Each line is built only from that page's own figures, and a line whose figure is missing is left out. FOUNDER-INPUT P-023 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
7. **The service hub title stays as it is; registered stand-in P-024 holds the founder's pick (D-145 Q5).** PLACEHOLDER P-024: Keep pricesCopy.hubs.service.title exactly as it is. The title-length condition stays off for service hubs only, as in Q1. Every other new check runs on them. The founder supplies later: Pick the Google title for the page about one service across all countries: A 'Netflix prices by country — Valstara', B '… across countries' or C '… by plan and country', or an edit. The tech lead suggests A: it is exactly what people search for, and B and C are too long with '— Valstara'. FOUNDER-INPUT P-024 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
8. **The service hub H1 stays as it is; registered stand-in P-025 holds the founder's pick (D-145 Q6).** PLACEHOLDER P-025: Keep pricesCopy.hubs.service.heading exactly as it is. The founder supplies later: Pick the big heading for the page about one service across all countries: A 'Netflix prices by country', B '… by country and plan' or C '… by country (November 2026)', like today. Or send an edit. The tech lead suggests A. FOUNDER-INPUT P-025 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
9. **The service hub description stays as it is; registered stand-in P-026 holds the founder's pick (D-145 Q7).** PLACEHOLDER P-026: Keep pricesCopy.hubs.service.description exactly as it is. The founder supplies later: Pick the short Google description for the page about one service across all countries: A, B or C, or an edit. The tech lead suggests A: 'Netflix prices by country. See each plan's list prices by market in local currency.' FOUNDER-INPUT P-026 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
10. **The service hub gets no intro yet; registered stand-in P-027 holds the founder's pick (D-145 Q8).** PLACEHOLDER P-027: Add no intro to the service hub for now, and name it in the PR with FOUNDER-INPUT. The founder supplies later: Pick the opening lines for the page about one service across all countries: A 'Netflix prices by country: we list 4 plans across 20 markets. We last checked a price on 14 November 2026.', B '… see 4 plans in 20 markets. Our latest price check was on …' or C, or an edit. The tech lead suggests A, so every price page says 'We last checked a price on'. The decision agent suggested B, which is one word shorter. FOUNDER-INPUT P-027 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
11. **The market hub title stays as it is; registered stand-in P-028 holds the founder's pick (D-145 Q9).** PLACEHOLDER P-028: Keep pricesCopy.hubs.market.title exactly as it is. The title-length condition stays off for market hubs only, as in Q1. Every other new check runs on them. The founder supplies later: Pick the Google title for the page about one country: A 'Subscription prices in the UK — Valstara', B '… by service' or C '… (November 2026)', or an edit. The tech lead suggests A: B and C are too long with '— Valstara'. FOUNDER-INPUT P-028 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
12. **The market hub H1 stays as it is; registered stand-in P-029 holds the founder's pick (D-145 Q10).** PLACEHOLDER P-029: Keep pricesCopy.hubs.market.heading exactly as it is. The founder supplies later: Pick the big heading for the page about one country: A 'Subscription prices in the UK', B '… by service' or C '… by category', or an edit. The tech lead suggests A. FOUNDER-INPUT P-029 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
13. **The market hub description stays as it is; registered stand-in P-030 holds the founder's pick (D-145 Q11).** PLACEHOLDER P-030: Keep pricesCopy.hubs.market.description exactly as it is. The founder supplies later: Pick the short Google description for the page about one country: A, B or C, or an edit. The tech lead suggests A: 'Subscription prices in the UK. See each service's list prices in GBP, grouped by category.' FOUNDER-INPUT P-030 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
14. **The market hub gets no intro yet; registered stand-in P-031 holds the founder's pick (D-145 Q12).** PLACEHOLDER P-031: Add no intro to the market hub for now, and name it in the PR with FOUNDER-INPUT. The founder supplies later: Pick the opening lines for the page about one country: A 'Subscription prices in the UK: we list 45 plans from 19 services. We last checked a price on 14 November 2026.', B '… see 45 plans in GBP. Our latest price check was on …' or C, or an edit. The tech lead suggests A: it keeps the number of services and the same wording as the other price pages. B is two words shorter. FOUNDER-INPUT P-031 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
15. **The `/prices` title stays as it is, with every new check on it; registered stand-in P-032 holds the founder's pick (D-145 Q13).** PLACEHOLDER P-032: Keep pricesCopy.hubs.index.title exactly as it is, with every new check, including title length, running on it. The founder supplies later: Pick the Google title for the main prices page: A 'Subscription prices by service and country — Valstara' (today's), B '… by market and service' or C '… by service or country', or an edit. The tech lead suggests A: every description and intro option starts with 'by service and country', so A keeps the page consistent. The first session suggested C. FOUNDER-INPUT P-032 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
16. **The `/prices` H1 stays as it is; registered stand-in P-033 holds the founder's pick (D-145 Q14).** PLACEHOLDER P-033: Keep pricesCopy.hubs.index.heading exactly as it is. The founder supplies later: Pick the big heading for the main prices page: A 'Subscription prices by service and country' (today's), B '… by market and service' or C '… by service or country'. Pick it together with the title. The tech lead suggests A. FOUNDER-INPUT P-033 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
17. **The `/prices` description stays as it is; registered stand-in P-034 holds the founder's pick (D-145 Q15).** PLACEHOLDER P-034: Keep pricesCopy.hubs.index.description exactly as it is. The founder supplies later: Pick the short Google description for the main prices page: A, B or C, or an edit. The tech lead suggests A: 'Subscription prices by service and country. Choose a service or country to see list prices in local currency.' FOUNDER-INPUT P-034 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
18. **The `/prices` intro stays as it is; registered stand-in P-035 holds the founder's pick (D-145 Q16).** PLACEHOLDER P-035: Keep pricesCopy.hubs.index.intro exactly as it is. The founder supplies later: Pick the opening lines for the main prices page: A '… We list 19 services across 20 markets. We last checked a price on 14 November 2026.', B '… Browse 19 services and 20 markets. Our latest price check was on …' or C, or an edit. The tech lead suggests A, for the same wording on every price page. The decision agent suggested B, which is one word shorter. FOUNDER-INPUT P-035 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
19. **The monthly report title stays as it is, with the title-length check on it; registered stand-in P-036 holds the founder's pick (D-145 Q17).** PLACEHOLDER P-036: Keep pricesCopy.monthly.title exactly as it is, with the title-length check running on it. The founder supplies later: Pick the Google title for the monthly report pages: A 'Price index report: November 2026 — Valstara' (today's), B '… report for November 2026' or C '… November 2026 subscription prices', which is too long. Or send an edit. The tech lead suggests A. FOUNDER-INPUT P-036 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
20. **The monthly report description stays as it is, no rendered test's expected text changes, and markers stay out of page text; registered stand-in P-037 holds the founder's pick (D-145 Q18).** PLACEHOLDER P-037: Keep pricesCopy.monthly.description exactly as it is. Change no expected text in any rendered test, and put FOUNDER-INPUT markers only in the plan entry, the PR description and the one comment at the title-length switch, never in page text. The founder supplies later: Pick the short Google description for the monthly report pages: A 'Price index report for November 2026. See whether list prices changed and which plans we could rank across markets.', B or C, or an edit. The tech lead suggests A: it stays true in a month with no price changes. FOUNDER-INPUT P-037 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/features/price-index.md` (the page copy) · `docs/features/seo.md` · `docs/brand/copy-rules.md` · E11.6-10 · E11.6-12 · E11.6-13

### E11.10-04 — The language layer: every page in seven languages, the language menu and hreflang
**Model:** Opus 5.5 — Extra High · **Priority:** High · **Flag:** `site.languages` (new, default off) · **Area:** frontend, server, content
*Why Extra High: it touches every route a visitor can reach, the no-cookie rule, and how search engines index every page.*

**Build:**
- **ADR-034** records P15 as the founder answered it on 2026-12-05. `AGENTS.md` does not change: one copy module per language, with no i18n library, is within its rule.
- **The languages.**
  - English stays the default, at today's URLs.
  - German (`de`), French (`fr`), Polish (`pl`), Swedish (`sv`), Italian (`it`) and Spanish (`es`) are added.
  - `config/languages.json` lists the published languages. A language is listed only by its own build ticket (E11.10-07, -09, -11, -13, -15 or -17), once every text it needs exists. This ticket lists none, and proves the layer with a test-only fixture language.
- **The routes.** Every page a visitor can reach also answers at `/{language}` plus its English path, with the same slugs, which are never translated. For example: `/de/`, `/de/about`, `/de/prices/netflix/germany`, `/de/giveaway/rules`, `/de/me`, `/de/partners/apply`. This covers:
  - the landing page;
  - `/legit`, `/guarantee` and `/about`;
  - `/privacy`, `/privacy/storage` and `/terms`;
  - the giveaway rules and their revisions;
  - `/trust-ledger`;
  - every `/prices` and `/price-index` page;
  - `/verify`, `/me` and `/leaderboard`;
  - `/unsubscribe`, `/dsr` and `/giveaway/award`;
  - every `/partners` page, including the flyer;
  - the 404 and 500 pages.

  API routes, `/r/{CODE}` and the admin pages do not change.
- **The text.**
  - Every `src/copy/*.ts` module and every visitor-facing file in `src/content/` gets a per-language version in the same shape, and one loader picks it by the page's language.
  - Numbers, prices and dates are formatted on the server with the language's locale.
  - No i18n library is added.
- **The language menu.**
  - It sits in the header, built from the existing header components and tokens.
  - It holds plain links to the same page in each published language, each name written in its own language, with the current language marked.
  - There is no cookie, no storage, no script and no automatic redirect (P15).
- **Search.**
  - `<html lang>` is set to the page's language.
  - Every page carries reciprocal `hreflang` links to every published language, with English as `x-default`.
  - Each page's canonical link points to itself.
  - Each language gets a child sitemap.
  - The SEO build check fails a one-way pair, a link to a missing page, or a `lang` that differs from the `hreflang`. It also applies E11.10-03's length and uniqueness rules within each language.
- **Forms and answers.** Every form sends the page's language. Errors, task pages and redirects answer in it. The signup and partner forms pass it on, to be stored by E11.10-05.
- **Legal pages.**
  - A translated `/privacy`, `/terms` or giveaway rules page carries one line, in its language, saying that the English version is the binding one, with a link to it.
  - The giveaway rules' English text, its `rules_version` and its hash stay the only ones an entry stamps. A translated rules page is a rendering of the current revision, never hashed or stamped.
- **The checks.**
  - A completeness check fails the build if a published language lacks any copy key or content section that English has. Email templates join the check in E11.10-05, which creates the per-language templates *(decided by the tech lead under the founder's standing rule of 2026-12-02)*.
  - The forbidden-string scan and the claims audit run on every published language: every number, price, date and promise must match English.
  - The privacy crawl covers one page of each kind in each published language.
- **The flag.** `site.languages` is registered with the other campaign flags and is off by default, and a lookup failure reads as off. With it off:
  - every `/{language}` route answers 404;
  - no language menu, `hreflang` link or language sitemap is written.

  Prerendered pages cannot follow a runtime flag (E11.8-01). So every page that shows the menu or `hreflang`, and every `/{language}` route, must follow the flag, or the session reports `BLOCKED:` with a proposal.
- **Out of scope:** translating any text (the tech lead's translation tickets, E11.10-06, -08, -10, -12, -14 and -16), building it in (E11.10-07, -09, -11, -13, -15 and -17), and emails (E11.10-05).

**Acceptance criteria:**
- With the flag on and the fixture language published:
  - every page answers at its language path, with the fixture text, `lang`, reciprocal `hreflang`, the menu and a sitemap entry;
  - the completeness check fails on a removed key and passes when it is restored;
  - no page sets a cookie, writes storage or makes a new request.
- With the flag off, nothing of it is reachable or listed, and English is unchanged.

**Tests:** a new language-layer suite (routes, `lang`, `hreflang`, the menu, sitemaps; flag on and off) · the completeness check (failing and passing) · `test/seo.test.ts` (the `hreflang` and per-language conditions) · `test/seo-rendered.test.mjs` · `test/e11-05-page-inventory.test.mjs` (one page of each kind per published language) · `test/e11-04-claims-audit.test.mjs` (per language) · `test/flags.test.ts` (the new flag) · axe on one page of each kind in the fixture language.

**Founder decisions (2026-12-05):**
1. **Every page gets its language path, its `lang` and the menu; search metadata in every language follows the crawl rules English already has (D-147 Q1).** Every route in the Build's list answers at `/{language}` plus its English path, with the fixture text, `<html lang>` and the language menu. `hreflang` links and a language sitemap entry go only on pages whose English version is in a sitemap today: the pages in `/sitemaps/pages.xml`, the price pages in the price child sitemaps, `/trust-ledger` while it answers `200`, and the current rules revision's permanent URL. Pages that English leaves out of every sitemap stay out in every language, keep their `noindex` where English has it, and carry no `hreflang`: `/me`, `/verify`, `/partners/dashboard` and its flyer, the 404 and 500 pages, superseded rules revisions, unavailable price pages, price pages while `prices.pages` is off, `/prices` while it is empty, and `/trust-ledger` while it answers `404` (`sitemapPaths` in `src/server/seo.ts`; `docs/features/seo.md`). `robots.txt` disallows `/{language}/me`, `/{language}/verify` and `/{language}/partners/dashboard` for each published language while the flag is on; with the flag off it is today's file, byte for byte. The SEO build check's one-way-pair and missing-page rules, and E11.10-03's length and uniqueness rules, apply within each language to the same pages they cover in English. A page left out on purpose is not a one-way pair. The acceptance criterion's "a sitemap entry" and "reciprocal `hreflang`" mean these pages. No English exclusion changes. *(accepted under the founder's standing rule of 2026-12-02)*
2. **Every page that can show the menu or `hreflang` renders on request; the English 404 and 500 stay on disk with no menu and no `hreflang` (D-147 Q2).** Prerendered pages cannot follow a runtime flag (E11.8-01). So every page in the Build's route list that is prerendered today (`/about`, `/guarantee`, `/privacy`, `/privacy/storage`, `/terms`, the giveaway rules and their revisions, and `/partners`), and every `/{language}` route, is rendered on request. Each goes through the existing render cache (`src/server/cache/render.ts`), with its own bound per page kind, keyed by language and flag state. Each sends the same `Cache-Control` it is served with today, so Cloudflare's cache keeps trust and legal pages readable during an outage (`docs/architecture/fallbacks.md`, "VPS or container down"). The sitemap index and each language's child sitemap render on request, as `/sitemaps/trust-ledger.xml` does (E11.8-01). With the flag off they list no language sitemap and no language page. The branded 500 stays the prerendered English `500.html`, served from disk with no database, configuration or middleware. The unknown-route 404 stays the built English `404.html`. Both keep `lang="en"`, `noindex`, and no menu or `hreflang`, also when they answer a `/{language}` path. They are the fallbacks the acceptance criterion's "every page" does not cover. With the flag off, each moved English page keeps today's text, title, description, canonical, links and `Cache-Control`, and gains no menu or `hreflang`. No head check is lost: `checkRenderedHead` runs on the served HTML of every moved page in `test/seo-rendered.test.mjs`, as it does for price pages. The language-layer suite asserts the normal responses, flag on and off, and, separately, the disk 500, the unknown-route 404 and the cached outage response. *(accepted under the founder's standing rule of 2026-12-02)*
3. **This ticket's completeness check covers copy keys and content sections; E11.10-05 adds email templates to it (D-147 Q3).** E11.10-04 builds the check for every `src/copy/*.ts` key and every visitor-facing `src/content/` section that English has, with the failing and passing test its acceptance criterion names. It builds no template inventory and no check for email templates, because E11.10-05 creates the per-language templates and comes after this ticket (§5). E11.10-05 extends the same check to every email template that English has, with its own failing and passing test, and it must merge before any language is listed in `config/languages.json` (E11.10-07 is the first). The Build's "or email template" is met when E11.10-05 merges. *(accepted under the founder's standing rule of 2026-12-02)*
4. **Language pages offer no marketing opt-in until the founder confirms how consent on a translated page is recorded; registered stand-in P-038 holds the answer (D-148 Q4).** S-01 requires the stored version to name the wording actually shown (S-01 Build items 10 and 11), and the member's language (E11.10-05) is set once, so a translated opt-in under the English version would not prove what the person read. PLACEHOLDER P-038: On every /{language} page, leave the marketing opt-in out. The signup form shows no marketing box, and /me shows the off switch but offers no grant. Both routes refuse a marketing grant from a language page exactly as an unknown version is refused today. English keeps v1, v2 and v3 and behaves exactly as now. Add no qualified version, column or migration. Add tests that a fixture-language signup and /me show no box and refuse a grant, and that withdrawal still works. Put FOUNDER-INPUT in one code comment at the switch and in the PR description only, never in page text. Do not invent a scheme for the partner name-sharing notice; report it if the same question comes up. The founder supplies later: Confirm how we record consent on translated pages. When someone ticks 'email me updates' on a German page, should their record say 'version 3, German' (A, recommended: nothing new collected, no database change), or should we add separate language fields (B)? Until you answer, translated pages show no marketing box, so nobody can opt in on a non-English page, though anyone can still opt out. FOUNDER-INPUT P-038 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
5. **A price pause removes no page from any sitemap in any language; the paused answer carries no `hreflang` (D-149 Q5).** English's price sitemaps are written at build time and do not follow `prices.pages`: during a pause they still list every price page, and `/sitemaps/pages.xml` still lists `/price-index`, because a pause is a temporary `503` with `Retry-After` (`docs/features/price-index.md`, "the sitemaps are unchanged"). Item 1's "price pages while `prices.pages` is off" is corrected to match: no page leaves a sitemap because of a pause. Each language's child sitemap lists exactly the price pages English's sitemaps list, whatever `prices.pages` says. While `prices.pages` is off, every price route in every language answers today's paused `503` with `Retry-After`, `noindex` and no `hreflang`. English's sitemaps and its paused response do not change. The language-layer suite asserts, with the fixture language and `prices.pages` off, that the language sitemap lists the same price paths as English and that a paused language price page answers `503` with `noindex` and no `hreflang`. *(accepted under the founder's standing rule of 2026-12-02)*
6. **A translated partner dashboard offers no new name sharing; a partner turns it on in the English dashboard and can turn it off in any language; registered stand-in P-039 holds the answer (D-149 Q6).** D-067 binds one disclosure version, the English wording, to the signed settings form and saves it with the name, so a translated notice under that version would not prove what the partner read (the reason of item 4). On `/{language}/partners/dashboard` the settings form offers no grant: no field to save a new or changed display name, no way to turn full-name sharing on, and no one-time confirmation of an earlier name. It still offers clearing the saved name, turning full-name sharing off, and the optional programme-email choice, which records no wording version. A settings write from a language page that would save a new or changed name, turn full-name sharing on or confirm an earlier name is refused whole with the existing expired-form response and writes nothing. The English dashboard, the disclosure version, its token binding and every English test stay as they are. Add no version, column or migration. Tests, with the fixture language: the translated dashboard shows no grant control; each grant is refused by the server; clearing the name, turning sharing off and the email choice still work. PLACEHOLDER P-039: Build item 6 of D-149 as recorded. On /{language}/partners/dashboard, offer no way to save a new or changed display name, turn on full-name sharing, or confirm an earlier name. The form sends the saved name back unchanged and still lets the partner clear it, turn sharing off and change the email choice. The server refuses any grant from a language page, with the existing expired-form response, and writes nothing. Keep English, the disclosure version and every English test exactly as they are, and add no version, column or migration. Put FOUNDER-INPUT for this stand-in in exactly one code comment, at the switch, and in the PR description. Never put it in page text. The founder supplies later: Decide whether partners on a translated dashboard (German, French and so on) may turn on showing their name or initials on the partner leaderboard, and if so, how we record which language's wording they agreed to. Answer this together with the open marketing opt-in question (P-038). Until then, partners can stop sharing in any language but can start sharing only on the English dashboard. FOUNDER-INPUT P-039 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
7. **The existing suites that read moved pages from disk read the served response instead, with every assertion kept (D-150 Q7).** D-147 (item 2) stops prerendering `/about`, `/guarantee`, `/privacy`, `/privacy/storage`, `/terms`, the giveaway rules and their revisions, and `/partners`, and renders the sitemap index on request; item 1 makes `robots.txt` follow the flag, so it is served on request too and `public/sitemap.xml` and `public/robots.txt` are no longer written or committed. Each test that read one of these from `dist/client/` or `public/` starts the built app with `site.languages` off and fetches the same path over HTTP, in the suite it is in today. No assertion is removed or loosened; only where the HTML or text comes from changes. Files that stay on disk are read as now: `404.html`, `500.html`, `public/sitemaps/pages.xml` and the price sitemaps (item 5). The planted `dist/client/about/index.html` in `test/seo.test.ts` "the build fixture rejects missing metadata, duplicate metadata and a new uncovered page" is a fixture for the checker, not production output, and stays as it is. Language-page cases go in the language-layer suite and the Tests line's per-language suites, not in these rewrites. *(decided by the tech lead under the founder's standing rule of 2026-12-02)*
8. **A marketing grant from a language page is refused with `400 invalid_input` on both routes, before any subscriber or token work (D-151 Q8 A).** Item 4's "exactly as an unknown version is refused today" means the signup route refuses it at its existing body-validation step, in the same place and with the same `invalid_input` response as an unknown `marketing_opt_in` version: after Turnstile and the rate limit, and before any subscriber lookup or write. `POST /api/me/marketing` refuses `marketing=on` from a language page at its existing input check, with its existing `400 invalid_input`, before the token is read or `change()` is called. "The identical accepted response" in D-148 is the no-membership-oracle property (E3-02, S-01 Build item 9, `docs/features/signup.md`): because both refusals come before any address or token is looked at, every address and every link gets the same answer. A grant is not dropped silently, and no request that carried one gets a 200, as with the partner dashboard's refuse-whole rule (item 6). Signups without a grant, and withdrawals from a language page, keep today's accepted responses exactly. Tests, with the fixture language: each route answers `400 invalid_input` to a grant, the same for an unknown, a pending and a verified address (signup) and for a valid and a tampered link (/me), and writes nothing. *(accepted under the founder's standing rule of 2026-12-02)*

**Named test rewrite (founder-authorised 2026-12-05):** `test/trust-pages.test.mjs` "the two unchanged trust URLs build as static pages with only the approved page-view script" becomes "the two unchanged trust URLs are served with only the approved page-view script": `/guarantee` and `/about` are fetched from the running built app, flag off, and must answer `200`. The title, description, one H1, the single Organization JSON-LD block, the page-view emitter, no other script, no placeholder marker and no "Source notes" all stay. `test/legal-pages.test.mjs` "legal pages use founder-authorised draft content at permanent static URLs" becomes "… at permanent URLs": `/terms` and `/privacy` are fetched, answering `200`, from the app server the test already starts, before the signup request. Every content, draft-notice, H1, JSON-LD, emitter, script, representative and signup-route assertion stays. `test/storage-inventory.test.mjs` "the inventory page renders at its permanent route with plain no-banner reasoning": `/privacy/storage` and `/privacy` are fetched, answering `200`, from the app started from the same build, flag off. Every assertion stays. `test/e11-04-claims-audit.test.mjs` "E11.8-05: no current surface states the superseded giveaway dates": HTML files still on disk are scanned as now, and every moved page is fetched and scanned too: `/about`, `/guarantee`, `/privacy`, `/privacy/storage`, `/terms`, `/partners`, `/giveaway/rules` and every revision URL. The three archived revisions are found from the revision URLs and are still the only pages excused. "The current rules page is built" becomes "`/giveaway/rules` answers `200`". `checked > archived.length` and the rendered-landing check stay. `test/seo.test.ts`: "a missing page PNG serves the typed fallback through both rendered card layouts" reads the head of `/terms` and `/about` from the served response; its image and fallback assertions stay. "the committed /sitemap.xml is an index over pages.xml and the price sitemap" becomes "the /sitemap.xml index lists pages.xml and the price sitemaps": the served `/sitemap.xml`, flag off, equals `sitemapIndexXml()` byte for byte and lists the same seven child sitemaps in the same order; the `childSitemaps` assertion stays. "robots excludes only the named private and API route prefixes" reads the served `/robots.txt`, flag off, with the same exact directive list and the same crawlable-route loop. `test/seo-rendered.test.mjs`: every moved page and `/sitemap.xml` are fetched from the served app, flag off; `pages.xml` is read from disk as now. Every title, description, canonical, uniqueness, JSON-LD and sitemap-listing assertion stays, and `checkRenderedHead` runs on each moved page as item 2 says. `test/admin-auth.test.ts` "admin routes are excluded from robots and unlinked from rendered public surfaces" reads the served `/robots.txt`, flag off, still matching `Disallow: /api/admin/`; the unlinked-surfaces part stays as it is.

**Docs:** ADR-034 (new) · `docs/features/seo.md` · `docs/features/README.md` (the flag) · `docs/brand/copy-rules.md` · `docs/architecture/modules.md`

### E11.10-05 — Emails in the member's language
**Model:** Opus 5.5 — High · **Priority:** High · **Flag:** `site.languages` (from E11.10-04) · **Area:** server, data, email
*Why High: a migration on the subscriber record, and every email the campaign sends.*

**Build:**
- **The stored language.**
  - A migration adds `language` to the subscriber and partner records, limited by a check constraint to the seven codes, with `en` as the default.
  - It is set once, from the page the person signed up or applied on, and nothing else is collected.
  - It appears in the data export (DSR) and in no analytics event.
- **Per-language templates.** Every email template gets a per-language version in the same shape, as E11.10-04 does for pages: verification, welcome, status, the weekly update's frame, referral, giveaway award, unsubscribe, and every partner email.
- **Dispatch.**
  - Dispatch picks the member's language, and every link in an email leads to that language's page.
  - A language not yet published, or the flag off, sends English.
  - The weekly update is rendered per language.
- **Founder-written parts stay as written.** The weekly note, partner announcements and Trust Ledger text go out as the founder writes them; a language ticket translates the frame around them.
- **The completeness check covers emails** *(decided by the tech lead under the founder's standing rule of 2026-12-02)*. E11.10-04's completeness check also fails the build if a published language lacks any email template that English has. This ticket adds that part, because it creates the per-language templates.
- **Out of scope:** translating any template (the tech lead's translation tickets) and building it in (the language build tickets).

**Acceptance criteria:**
- A member who signed up on a fixture-language page gets every email in it, with links to fixture-language pages. Everyone else gets English.
- The constraint refuses an unknown code.
- The export includes the language.
- The flag off sends English to everyone.
- The completeness check fails when a fixture-language email template is removed, and passes when it is restored.

**Tests:** `test/db.test.ts` and `test/legal-pages.test.mjs` (the migration pins) · `test/transactional-templates.test.ts` · `test/transactional-producers.test.ts` · `test/weekly-campaign.test.ts` · `test/partner-digest.test.ts` · `test/dsr.test.ts` · a new dispatch-language test (fixture language, unpublished language, flag off) · the completeness check for email templates (failing and passing).

**Founder decisions (2026-12-06):**
1. **Only links to site pages switch to the member's language. The permanent share link, the one-click unsubscribe endpoint, `mailto:` links and links inside founder-written text stay exactly as they are (D-152 Q1).** ADR-034 says "API, referral and admin URLs stay in place." An email link takes the language prefix only when its path is a language page by the rule `localPageHref` already uses in `src/server/languages/routes.ts` (`isLanguagePage`), and only when the language is published and `site.languages` is on. So `/verify`, `/me`, `/unsubscribe?t=…`, `/leaderboard`, `/giveaway/rules`, `/partners/dashboard` and the other listed pages get the prefix, with their query strings kept. `/r/{CODE}`, the RFC 8058 `POST /api/unsubscribe` header URL, `mailto:` links and any link written inside the weekly note, a partner announcement or Trust Ledger text keep their exact URL. The link contract in `docs/features/partner-programme.md#links-and-codes` does not change. *(accepted under the founder's standing rule of 2026-12-02)*
2. **Partner-programme emails use the language the partner applied in. Every other email, including the partner auto-invite, uses the language the member signed up in (D-152 Q2).** Mail sent to someone as a partner (the application answers, the partner welcome, the partner digest, the frame of a partner announcement and the partner's milestone and first-signup mail) reads the partner record's language. Mail sent to someone as a waitlist member reads the subscriber record's language; the auto-invite (E11.7-12) goes to a member, so it is member mail. Build this choice in one place: a function that takes the kind of email and returns the language. Under P-040 (item 4) no language is stored, so it returns English for both kinds. *(accepted under the founder's standing rule of 2026-12-02)*
3. **After an unclear provider answer, the existing operator hold applies, even if the flag has turned off since (D-152 Q4).** `docs/modules/email.md#rules` already holds a changed envelope for the operator after an ambiguous outcome. A send whose fresh render differs from its bound envelope because the language or flag changed is held under that rule. Add no exception and never replay an old localized envelope. Every fresh render uses the current flag and language, including a retry after a definite refusal (G8-2-I1), which renders English when the flag is off. *(accepted under the founder's standing rule of 2026-12-02)*
4. **No language is stored until the founder approves the privacy-notice row that discloses it; registered stand-in P-040 holds the answer (D-152 Q3).** The required legal-pages test maps every collected field to a public privacy row, and the notice has none for language yet. PLACEHOLDER P-040: Store no language until the founder approves the row. Add no migration or language column, keep no language from the signup or partner forms, change nothing in src/content/privacy.md, test/legal-pages.test.mjs or the privacy pin in test/document-pages-rendered.test.mjs, and have dispatch treat every member and partner as English. Build the per-language templates, the D-152 Q1 link rules, the completeness check and render-time language choice, tested by passing the fixture language directly to the renderer. Put FOUNDER-INPUT in one code comment where the stored language would be read and in the PR description, never in page or email text. The founder supplies later: Approve one new line on the privacy page, or change its wording: 'The language of the page you signed up or applied on | Send your emails in that language, with links to pages in that language | Contract | The same as the waitlist place or partner application it belongs to.' Approving it also lets the team update the page's recorded fingerprint (hash) to match. Until you answer, the site stores nobody's language, and everyone gets their emails in English. What it means for this ticket: the acceptance criteria "the constraint refuses an unknown code" and "the export includes the language", and the migration pins in `test/db.test.ts` and `test/legal-pages.test.mjs`, are left out until the founder answers. That is not a defect or an unmet criterion. The fixture-language criterion is met by rendering every template with the fixture language passed directly, and the dispatch-language test shows that dispatch sends English to everyone, flag on or off. `docs/data/model.md` and `docs/features/legal-and-dsr.md` stay unchanged. `docs/features/email-campaign.md`, `docs/features/signup.md` and `docs/features/partner-programme.md` say that every email goes in English until the founder approves storing the language. FOUNDER-INPUT P-040 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Docs:** `docs/data/model.md` · `docs/features/email-campaign.md` · `docs/features/signup.md` · `docs/features/partner-programme.md` · `docs/features/legal-and-dsr.md`

### E11.10-06 — The German translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content
*Why the tech lead: the founder decided (2026-12-05) that Claude writes every translation, and the code agent only builds what Claude wrote (epic decision 3; orchestrator D-066).*

**Build:** the German translation of the whole site, as Markdown files under `docs/translations/de/`, and nothing else. No source, test or configuration file changes.
- **One file per source file, in the same tree:**
  - `docs/translations/de/copy/<module>.md` for each `src/copy/<module>.ts`;
  - `docs/translations/de/content/<file>.md` for each visitor-facing file in `src/content/`: the trust pages, the legal pages, the giveaway rules' rendering, the Trust Ledger's committed entries and the price-index method;
  - `docs/translations/de/email/<template>.md` for each email template.
- **What a file holds.**
  - Each file opens with its source path, the git blob hash of the English source it was translated from, and the language.
  - A copy-module file holds a table with one row per key, in source order: `Key | English | German`. Placeholders such as `${service}` are kept exactly.
  - A content file holds the whole translated document, with the same headings in the same order.
  - An email file holds its subject, preheader and body.
- **How it is written.**
  - The session reads the epic's three pinned skill sets (A, B and C) in full and applies all three while translating. Each text gets one translation, which reads naturally and persuasively in German, never word for word.
  - It does not write three versions per text, and it does not run C's scripts, which score English only.
  - Every number, price, date, condition and promise means exactly what it means in English.
  - Legal and consent wording is translated faithfully, never rewritten.
  - The English-prevails line of E11.10-04 is written for each legal page.
- **Price-page search copy** follows E11.10-03's rules: phrase first, length limits, unique, only the page's own data. It uses the German, Austrian and Swiss rows of the founder's keyword research (`preis`, `kosten`, `preiserhöhung`) under the epic's founder decision 3.
- **`docs/translations/de/forbidden.md`** lists the German equivalents of `docs/brand/copy-rules.md`'s forbidden strings, for E11.10-07 to add to the scan.
- **Approval.** The pre-PR review is a fresh session on a development account that did not write the text; it reads the translation against the English, as P15 (d) asks. Once its findings are fixed, the session stops with `BLOCKED:` and asks the founder to approve the translation (`founder_only`). The founder approves or lists changes.

**Acceptance criteria:**
- Every English source file has its German file.
- Every key and every section is translated, and every placeholder is kept.
- Every figure and promise matches English.
- No keyword volume appears.
- The founder's approval is recorded in the pull request.

**Tests:** none run. The review and the founder check the files, and E11.10-07's completeness check proves them.

**Docs:** the epic's "How the copy is written" (the skill sets) · `docs/brand/copy-rules.md` · E11.10-03 · E11.10-04

### E11.10-07 — German, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` (from E11.10-04) · **Area:** content, frontend

**Build:** the German text from `docs/translations/de/` (E11.10-06), built in **exactly as written**.
- **Where it goes:** the per-language copy modules, content files and email templates that E11.10-04 and E11.10-05 set up.
- **No translating.** This session translates, rewrites and shortens nothing. A missing, unclear or overflowing text stops the session with `BLOCKED:`, naming the file and key, and the tech lead supplies the text through a decision.
- **The scan.** `docs/translations/de/forbidden.md` is added to the forbidden-string scan.
- **Publish.** `de` is listed in `config/languages.json`.

**Acceptance criteria:**
- Every German text on the site and in every email equals its entry in `docs/translations/de/`.
- The completeness check passes for `de`.
- The claims audit, the forbidden-string scan and the SEO checks pass in German.
- Every page and every email renders in German.

**Tests:** the completeness check · a test that every German copy key equals its translation-file entry · `test/e11-04-claims-audit.test.mjs` · `test/seo.test.ts` · `test/e11-05-page-inventory.test.mjs` · the email template suites · axe on one page of each kind in German.

**Docs:** `docs/translations/de/` · `docs/brand/copy-rules.md` · ADR-034

### E11.10-08 — The French translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content

**Build:** E11.10-06's Build, Acceptance criteria and Tests, for French, into `docs/translations/fr/`. The price pages' search copy uses the French, Swiss and Belgian rows of the keyword research (`prix`).

**Docs:** as E11.10-06

### E11.10-09 — French, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` · **Area:** content, frontend

**Build:** E11.10-07's Build, Acceptance criteria and Tests, for French, from `docs/translations/fr/` (E11.10-08). `fr` is listed in `config/languages.json`.

**Docs:** `docs/translations/fr/` · as E11.10-07

### E11.10-10 — The Polish translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content

**Build:** E11.10-06's Build, Acceptance criteria and Tests, for Polish, into `docs/translations/pl/`. The price pages' search copy uses the Polish rows of the keyword research (`cena`, `ile kosztuje`, `cennik`).

**Docs:** as E11.10-06

### E11.10-11 — Polish, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` · **Area:** content, frontend

**Build:** E11.10-07's Build, Acceptance criteria and Tests, for Polish, from `docs/translations/pl/` (E11.10-10). `pl` is listed in `config/languages.json`.

**Docs:** `docs/translations/pl/` · as E11.10-07

### E11.10-12 — The Swedish translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content

**Build:** E11.10-06's Build, Acceptance criteria and Tests, for Swedish, into `docs/translations/sv/`. The price pages' search copy uses the Swedish rows of the keyword research (`pris`, `vad kostar`).

**Docs:** as E11.10-06

### E11.10-13 — Swedish, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` · **Area:** content, frontend

**Build:** E11.10-07's Build, Acceptance criteria and Tests, for Swedish, from `docs/translations/sv/` (E11.10-12). `sv` is listed in `config/languages.json`.

**Docs:** `docs/translations/sv/` · as E11.10-07

### E11.10-14 — The Italian translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content

**Build:** E11.10-06's Build, Acceptance criteria and Tests, for Italian, into `docs/translations/it/`. The price pages' search copy uses the Italian rows of the keyword research (`prezzo`, `quanto costa`, `abbonamento`).

**Docs:** as E11.10-06

### E11.10-15 — Italian, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` · **Area:** content, frontend

**Build:** E11.10-07's Build, Acceptance criteria and Tests, for Italian, from `docs/translations/it/` (E11.10-14). `it` is listed in `config/languages.json`.

**Docs:** `docs/translations/it/` · as E11.10-07

### E11.10-16 — The Spanish translation, written by the tech lead
**Model:** Opus 5.5 — High · **Agent:** the tech lead (Claude) · **Priority:** High · **Flag:** — · **Area:** content

**Build:** E11.10-06's Build, Acceptance criteria and Tests, for Spanish, into `docs/translations/es/`. The price pages' search copy uses the Spanish rows of the keyword research (`precio`, `precios`).

**Docs:** as E11.10-06

### E11.10-17 — Spanish, built into every page and every email
**Model:** Opus 5.5 — Medium · **Priority:** High · **Flag:** `site.languages` · **Area:** content, frontend

**Build:** E11.10-07's Build, Acceptance criteria and Tests, for Spanish, from `docs/translations/es/` (E11.10-16). `es` is listed in `config/languages.json`.

**Docs:** `docs/translations/es/` · as E11.10-07

## Epic E12 — Production bring-up

**Goal:** provision the VPS, put the whole system on it, and collect every piece of evidence that could not be gathered locally. *7 tickets.*

**Why this epic exists.** E1-06, E1-07, E1-08, E1-11, E10-01, E11-01, E11-02 and E11-08 each carried an acceptance criterion that needed real infrastructure — a host, a registry pull over the network, R2, Cloudflare, live keys. The founder's decision (2026-08-27) is to build the entire site locally first and provision the VPS once. Rather than let those tickets merge with criteria that read as satisfied but were not, **the production half of each was moved here**, named, and gated.

**This epic is not optional and it is not a formality.** It holds the RTO measurement, the backup that has actually been restored from R2, and the load figure for the box the campaign actually runs on. Every one of those is a number the campaign depends on and none of them can be inferred from a laptop.

**Exit criteria:** the site serves from the VPS behind Cloudflare, a rollback has been timed under five minutes, a restore from R2 has been verified, the drills have run against real limits, and the launch gate passes on the real host.

**Prerequisite: the VPS is provisioned and reachable, and E11.5, E11.6, E11.7, E11.8 (except E11.8-07) E11.9 and E11.10 are merged, with GATE-10 at GO.** No ticket here starts before both hold, so E12 deploys, load-tests and gates the final build (founder-authorised 2026-10-19; E11.6 and E11.7 added 2026-11-17; E11.8 added 2026-11-24). E11.8-07 is left out because it runs after E12-07 (founder, 2026-11-25). E11.9 and GATE-9 are named because the founder placed them before E12 (founder-authorised 2026-11-29). *(decided by the tech lead under the founder's standing rule of 2026-12-02)* E11.10 and GATE-10 are named because the founder placed them before E12 too (founder-authorised 2026-12-04), with all seventeen of its tickets (founder, 2026-12-05).

### E12-01 — Provision the host and run the production stack on it
**Model:** Opus 5.5 — Low · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this model:** routine host work against an existing assertion script (§3).

**Build:** Provision the VPS. Install Docker and Compose. Bring up `infra/compose/docker-compose.production.yml` **unchanged** — it has been running locally since E1-06, and any edit needed here is a defect in that file, to be fixed there and re-verified locally first. Create `infra/ENV.md` entries for the host and every production-only variable.

**Acceptance criteria:**
- The production Compose file runs on the host **with no modification** — a required change is reported, fixed in the file, and re-verified locally before proceeding
- Every service starts with its documented hard memory limit and equal swap limit — asserted from the running config on the host
- **No data service publishes a host port**
- Every production variable is documented in `infra/ENV.md`; **no value is in the repository**
- The box's total memory headroom with the full stack running is recorded

**Tests:** `assert-production-stack.mjs` passes against the host.
**Docs:** `docs/architecture/adr/003-self-hosted-vps.md` · `infra/ENV.md`

### E12-02 — Deploy from GHCR against the real host, with the migration audit
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this model:** the first real pull-migrate-restart against live data paths; a mis-recorded migration here is the failure E1-07 exists to prevent, now with somewhere to actually happen.

**Build:** Run `infra/deploy/deploy.sh` on the host against a real GHCR image. Confirm the migration audit record is written to persistent storage. Then run the E1-11 thin slice end to end against the deployed site.

**Acceptance criteria:**
- A deploy pulls a SHA-tagged image from GHCR and records **which migrations ran, when, on which release** — durably, on the host
- A failed health check aborts the rollout, leaving the previous version serving — induced and evidenced
- **The E1-11 slice completes against the real host**: a signup writes a row and a verification email is queued
- The audit directory's permissions are as documented; it is not publicly reachable

**Tests:** An induced health-check failure; the recorded audit files.
**Docs:** `docs/engineering/ci-cd.md#deploy-and-the-migration-audit`

### E12-03 — The timed rollback drill
**Model:** Opus 5.5 — Medium · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this ticket exists:** this is the RTO. E1-07 proved the rollback *logic* locally; the number is dominated by a real registry pull to a real host, and an unmeasured RTO is a guess written down.

**Build:** Deploy release A, deploy release B, then roll back to A with `rollback.sh`. Time it with a monotonic clock, from command to the previous release verifiably serving. Repeat from a cold local image cache, which is the honest worst case.

**Acceptance criteria:**
- **Rollback completes in under five minutes, measured on the host, recorded in the repository** — warm and cold-cache figures both recorded
- The previous release is confirmed serving **through the proxy by its release identity**, not by the script's own claim
- Because migrations are additive-first, the previous image runs against the migrated schema — asserted, not assumed
- **If the cold-cache figure exceeds five minutes, that is a blocking finding** — fix the deploy path or change the documented RTO, never neither

**Tests:** The drill is the test; both timings recorded.
**Docs:** `docs/engineering/ci-cd.md#rollback`

### E12-04 — Backups to R2, and a restore proven from the remote
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** infra
**Why this model:** the waitlist is the campaign's only durable asset, and a backup that has only ever been restored from a local repository has not been tested against the failure that matters — losing the box.

**Build:** Point the E1-08 pgBackRest configuration at Cloudflare R2. Enable the schedule. Move the repository passphrase off the host. Then restore **from R2** into a scratch container and verify against known rows.

**Founder-authorised 2026-10-02:** E12-04 owns the scheduled off-host copy of E9-05's append-only erasure ledger to R2, so restores can re-apply the newest available ledger before serving traffic.

**Acceptance criteria:**
- Backups run on schedule and land in R2 — full, differential and WAL all confirmed present
- **A restore from R2 into a scratch container succeeds and is verified against known rows — evidenced**
- **Restore timing recorded — this is the RTO, measured not estimated**
- **The passphrase is absent from the repository and from the VPS**, and its location is documented
- A deliberate loss of the local repository still permits a full restore — the case this ticket exists for

**Tests:** The restore drill is the test.
**Docs:** `docs/engineering/ci-cd.md#backups` · `docs/architecture/adr/003-self-hosted-vps.md`

### E12-05 — Cloudflare: proxy, origin lock-down and Turnstile, with Web Analytics off
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** security
**Why this model:** an origin reachable around the proxy defeats the caching the spike plan depends on and exposes the box directly.

**Build:** Put the zone in front of the host, proxied. Restrict the origin to Cloudflare. Move Turnstile to production keys. **Keep Cloudflare Web Analytics switched off for the zone, including its automatic beacon injection** (founder, 2026-11-25: Umami is the only analytics; the beacon loads from `static.cloudflareinsights.com`, an off-origin request standing rule 1 does not allow). Implement and verify the recorded landing-cache contract: a ref-less/default-flag response is cached with `X-Valstara-Flag-Generation` in the custom key (no country since ADR-026); `?ref=` and non-default flag states remain `private, no-store`. Verify static-asset cache behaviour as well.

**Acceptance criteria:**
- **The origin is not reachable except through Cloudflare** — verified by attempting a direct connection, from outside
- TLS terminates correctly; no mixed content; security headers as documented
- **Turnstile verifies server-side with production keys**, and a failure still fails closed
- **The anonymous/default landing page and static assets are served from Cloudflare's cache** — cache-status and cache-key assertions cover two flag generations and prove the key does not vary by country; `?ref=` and a non-default flag state are confirmed misses with `private, no-store`
- **No page loads the Cloudflare Web Analytics beacon or calls `/cdn-cgi/rum`**, and nothing sets a cookie or writes storage — the privacy gate re-run against the live site, with the zone's Web Analytics setting recorded as off

**Founder-authorised 2026-11-17:** the same cache contract covers the price routes of E11.6-10 to E11.6-13 — a ref-less, default-flag price page is served from Cloudflare's cache, and a `?ref=` or non-default flag state is a confirmed miss with `private, no-store`, asserted on one route of each price page kind.

**Tests:** Direct-origin attempt; cache-status assertions; the rendered-page privacy check against production.
**Docs:** `docs/architecture/adr/003-self-hosted-vps.md` · `docs/architecture/adr/006-turnstile.md` · `docs/architecture/adr/007-cookieless-analytics.md`

### E12-06 — Chaos drills and the capacity run on the real box
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** infra

**Build:** Execute drills 7, 9 and 10 from `docs/architecture/fallbacks.md#chaos-drills` — restore from R2, a host OOM against real limits, and the Cloudflare-absent path — plus drills 1–6 and 8 re-run on the host. Then the capacity run: the signup endpoint at 10× expected peak against the VPS, and the leaderboard under spike load.

**Acceptance criteria:**
- **Drills 7, 9 and 10 executed on the host and recorded**, and drills 1–6 and 8 re-run there to confirm they behave the same on real infrastructure
- **Any drill that does not behave as the matrix claims is a blocking finding** — fix the system or fix the matrix, never neither
- **The signup endpoint holds at 10× expected peak on the real box** with correct behaviour, not just throughput — no duplicate rows, no dropped emails
- **The leaderboard serves from cache under spike load and never touches `subscriber`** — asserted under load on the host
- An OOM kill restarts the service and is visible in monitoring; **recurrence is recorded as a capacity signal**
- Memory headroom under full load is recorded against E12-01's baseline

**Tests:** The drills and the load run are the tests; all figures recorded.
**Founder decisions (2026-11-13):**
1. **The capacity run also covers the two uncacheable page renders: referral-link landings (`/?ref=<code>`) and the `/leaderboard` page.** Both are served `private, no-store` by the origin on every view (`src/pages/index.astro`, `src/pages/leaderboard.astro`; E12-05's landing-cache contract keeps `?ref=` uncached), so a viral spike reaches the box through them. On the host, run each at 200 requests/s for two minutes — the leaderboard spike rate founder-authorised for E11-01 on 2026-10-07 — with rates as configurable inputs and `?ref=` spread across valid referral codes, then once more concurrently with the 20 signups/s profile. Record 5xx against a target of zero, p95 latency, and container memory against E12-01's baseline, and confirm `/leaderboard` page renders run no `subscriber` query. A failure is a blocking finding under this ticket's "fix the system or fix the matrix" rule. The figures are recorded with the rest of the run and cited from threat-model T8. (GATE-7 finding G7-1-P2.) *(Accepted under the founder's standing rule for high-confidence recommendations.)*
**Docs:** `docs/architecture/fallbacks.md` · `docs/security/threat-model.md#t8--the-box-goes-down-under-a-viral-spike`

### E12-07 — Production readiness gate
**Model:** Opus 5.5 — High · **Priority:** Highest · **Flag:** — · **Area:** docs

**Build:** Install live provider keys on the host. Deploy Umami to production behind the proxy. Then verify a single checklist, **every item evidenced rather than asserted**:

- **Live Resend and Brevo keys on the host; no sandbox key present** — and no live key in the repository or any developer environment
- **SPF, DKIM and DMARC verify on both sending domains from the production host**, and a seed test round-trips to the inbox at all four major providers. This is the first live seed run; E8-04 and E11-08 defer it here (founder-authorised 2026-09-29)
- **Every transactional template renders correctly in Gmail, Outlook, Apple Mail, GMX and Web.de** — checked manually on the messages delivered to the seed mailboxes from the production host, in both themes where the client supports them. Moved here from E8-04 (founder-authorised 2026-09-29)
- **The first live Brevo broadcast seed lands with a real plain-text MIME part, no tracking pixel and no rewritten first-party link**, and account-level open/click tracking is confirmed off for both providers (founder-authorised 2026-09-29)
- Umami serving first-party through the proxy, **setting no cookie** — the privacy gate re-run against production
- MFA active on the admin account; admin routes unreachable except as documented
- Backups running on schedule with the E12-04 restore evidence recorded
- The E12-03 rollback timing recorded and inside five minutes
- Every flag at its intended state — **`giveaway.open` and `email.broadcast` off** until P4 and P5 complete
- **The E11-08 campaign launch gate re-verified on the real host**, not on a laptop
- Every founder prerequisite P1, P2, P3b, P4, P5 complete or expressly waived, including P2 under ADR-029
- **The founder's sign-off on the redesign (E11.9-18) is recorded.** Stand-in P-001 let E11.9-18 merge without it, and the site does not go live until it is given (D-136 Q1) *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Acceptance criteria:**
- **Every item verified with evidence recorded per line**
- Any open blocker from any QA gate is closed
- **The plan itself is reconciled** — every ticket done, or explicitly deferred with founder authorisation. E11.8-07 is recorded as deferred until after this ticket: the founder decided on 2026-11-25 that it runs after E12-07 *(decided by the tech lead under the founder's standing rule of 2026-12-02)*

**Tests:** The checklist is the gate.
**Docs:** This plan · `docs/engineering/ci-cd.md#campaign-open-sequencing` · `docs/architecture/adr/README.md`

---

## Summary

| Epic | Tickets | Focus |
|---|---:|---|
| E1 Foundations | 12 | Scaffold, Compose, schema, CI, security gates, deploy, backups, audit, flags, thin slice |
| E2 Design system and shell | 8 | Tokens, fonts, theme toggle, primitives, layout, landing page, a11y, copy layer |
| E3 Signup and double opt-in | 10 | Normalisation, signup route, Turnstile, geo, form, tokens, verify, reminders, resend, rate monitoring |
| E4 Referral engine | 9 | Codes, signed capture, edges, confirmation, milestones, **reward gating**, waves, status, repair |
| E5 Fraud and integrity | 8 | Blocklist, flags, IP handling, admin authentication, review queue, disqualification, board integrity, top-20 gate |
| E6 Leaderboard, survey, member area | 5 | Snapshot, island, survey, status link, dashboard |
| S-01 Standalone | 1 | **Align built work with the Hong Kong giveaway strategy** (ADR-026, ADR-027) — runs before E7 |
| E7 Giveaway | 6 | Entry eligibility, **one global rules page**, entry ledger, free entry route, **reproducible draw**, awards |
| E8 Email | 10 | Service, unsubscribe, Resend, templates, transactional queue producers, seed tests, Brevo, bounces, weekly, quotas |
| E9 Content, trust, legal, SEO | 8 | Content pipeline, trust pages, legal pages, inventory, DSR, SEO, OG, llms.txt |
| E10 Analytics and admin | 5 | Umami, event registry, funnel events, export, health view |
| E11 Hardening and launch | 8 | Load, chaos, a11y, claims, **privacy audit**, **handoff rehearsal**, cutover, launch gate |
| E11.5 Frontend design | 32 | Foundations, survey v2, shell, **provider showcase**, landing, **mobile sticky signup bar**, verify, `/me` and leaderboard, content pages, task and error pages, email layout, **the eight wireframe tickets**, **the twelve final-design tickets and the motion system**, design QA and re-audits |
| E11.6 Price index and price pages | 17 | Discovery spike, config and schemas, exact money, **the browser fetcher**, the source adapter, **merge and the publish gate**, the run and its isolation from the site, coverage and overrides, change log and monthly report, the price pages and hubs, the index and monthly pages, social cards, the first real run and its runbook, the audit, and **faster local checks, eight CI shards and the known test flakes** |
| E11.7 Pre-launch partner programme | 15 | Shared code registry, voids, **the coupon ladder and wave 1 under the reward-gating invariant**, ladder copy, the application, founder commands, activation and `/r/{CODE}`, the typed code, the private dashboard, the partner leaderboard, the asset kit, the invite and first-signup emails, the digest, **the attribution export and hand-over**, the audit |
| E11.9 The redesign | 18 | The Taste Skill for every agent, the design source and amended brand rules, **the shared components**, the shell, **the hero with its product price cards**, signup states, the products in four groups, the two scroll moments rebuilt in CSS, the guarantee band, "How it works" with the arrow loop, rewards with their own pictures, ten questions and the support photo, every other page, design QA and re-audits |
| E12 Production bring-up | 7 | Provision, deploy, **timed rollback**, **restore from R2**, Cloudflare, drills, readiness gate |
| **Total** | **179** | |

**Models (founder-authorised 2026-11-11):** every ticket not yet merged runs on Opus 5.5 at the level on its Model line (§3). The Codex distribution recorded on 2026-09-28 and the tier distribution below are history.

**Tier distribution before 2026-09-28** (all 96 tickets as first planned; the merged ones keep these tiers): Tier B Extra High 4 · Tier B High 15 · Tier B Medium 30 · Tier A High 16 · Tier A Medium 31. *(2026-09-25: S-01 added at Tier B High; E7-01 moved from Tier B High to Tier A Medium once jurisdiction gating was removed; E7-06 moved from Tier A Medium to Tier B Medium because it now collects provisional winners' countries of residence and runs the sanctions check. 2026-09-27: E8-08 removed from Tier B High by ADR-028.)*

Under the tier policy, **Tier B carried the personal data, the privacy properties, the fraud invariants, the prize draw, the sending reputation and the handoff** — the places where a mistake is expensive, subtle, or discovered too late to fix. Tier A carried the well-specified majority.

**The four deepest tickets** are the ones where a subtle error invalidates a whole class of work: reward gating (E4-06), the reproducible draw (E7-05), the privacy audit (E11-05), and the handoff rehearsal (E11-06). The first two were built at Tier B Extra High. Under the 2026-09-28 binding, E11-05 runs at GPT-6 Astra Extra High and E11-06 at GPT-6 Astra High, because Extra High adds one point on the Intelligence Index over High and E11-06 is not mainly terminal work (§3).

---

## Effort reconciliation

The stack decisions estimate is **~119–139 hours full, ~76 lean**. This plan is the full scope: 97 tickets at roughly 1.4 hours each, plus E11.5's 32 design tickets (founder-authorised 2026-10-19, 2026-10-26 and 2026-10-30), which are heavier per ticket and are not in the stack-decisions estimate. E5-03a extracts security work previously held inside E10-05, so it does not add to the estimate. **E11.6's 17 tickets and E11.7's 15 tickets (founder-authorised 2026-11-17) are estimated separately below** and are not in the stack-decisions estimate either. **The lean path is the cut list**, not a different plan — each cut removes named tickets:

| Cut | Removes | Saves |
|---|---|---|
| 2. Admin UI → SQL + export script | E5-04 reduced, E10-05 reduced; E5-03a retained as the mandatory boundary | ~5 h |
| 3. Member dashboard → status in email | E6-05, E6-04 reduced | ~8 h |
| 4. Public leaderboard → top-10 in email | E6-01, E6-02, E5-06 | ~6 h |
| 6. Advanced fraud checks | E5-03 velocity portion | ~4 h |
| 7. Milestone ladder beyond tier 1 | E4-05 reduced | ~3 h |

### E11.6 estimate and dependencies

| Ticket | Depends on | Estimate |
|---|---|---:|
| E11.6-01 Discovery spike | The founder's capture (P9) | 4 h |
| E11.6-02 Markets, catalogue, schemas | 01; the founder's confirmed name mappings | 4 h |
| E11.6-03 Exact money, record, storage | 01, 02 | 5 h |
| E11.6-04 The browser fetcher | 01, 03 | 6 h |
| E11.6-05 Source adapter | 01, 04 | 7 h |
| E11.6-06 Merge and the publish gate | 03, 05 | 8 h |
| E11.6-07 The run, dry run, isolation | 04–06 | 5 h |
| E11.6-08 Coverage and overrides | 06, 07 | 5 h |
| E11.6-09 Change log, monthly report | 06, 07 | 6 h |
| E11.6-10 Service × market page | 06, 07 | 8 h |
| E11.6-11 Page content and Valstara price | 09, 10 | 6 h |
| E11.6-11a Local checks, CI shards, flakes | — | 6 h |
| E11.6-12 Hubs and `/prices` | 11 | 5 h |
| E11.6-13 Index, methodology, monthly pages | 09, 12 | 5 h |
| E11.6-14 Social cards | 12, 13 | 4 h |
| E11.6-15 First run and the runbook | 01–09 merged; the founder at the keyboard | 3 h |
| E11.6-16 Audit and sign-off | 10–15 | 6 h |
| **E11.6 total** | | **93 h** |

The estimate excludes the founder's own time on the monthly run and on the P9 answers.

### E11.7 estimate and dependencies

The founder's brief targeted 40–60 hours for the partner programme. The founder's answers (2026-11-17) cut the Brevo sync and all milestone emails but the first, kept the leaderboard, and added the coupon ladder as new scope, estimated separately here.

| Ticket | Depends on | Partner programme | Coupon ladder |
|---|---|---:|---:|
| E11.7-01 Shared code registry, code rules | — | 4 h | |
| E11.7-02 Voiding, founder command line | 01 | 4 h | |
| E11.7-03 Coupon ladder and wave 1 | 02 | | 8 h |
| E11.7-04 Showing the ladder | 03 | | 6 h |
| E11.7-05 Programme page and application | 01 | 7 h | |
| E11.7-06 Review, contract, lifecycle commands | 02, 05 | 6 h | |
| E11.7-07 Activation, `/r/{CODE}`, retroactive | 03, 06 | 5 h | 1 h |
| E11.7-08 Typed code, perks at signup | 07 | 5 h | |
| E11.7-09 Partner dashboard | 07 | 7 h | |
| E11.7-10 Partner leaderboard | 09 | 3 h | |
| E11.7-11 Asset kit | 09 (P10 optional, added later) | 5 h | |
| E11.7-12 Auto-invite, first-signup email | 07 | 3 h | |
| E11.7-13 Partner digest | 09, 10 | 4 h | |
| E11.7-14 Attribution export, hand-over | 07, 03 | 5 h | |
| E11.7-15 Seed data, audit, sign-off | 01–14 | 5 h | |
| E11.7-16 Partner announcements | 13 | 4 h | |
| **E11.7 total: 82 h** | | **67 h** | **15 h** |

**The partner programme lands at 63 h, 3 h over the brief's 60-hour ceiling.** The overrun is the repository's standing rules: personal-data export and erasure for every new table, the audit, and the flag-off paths. If it must come down, the next cut is the digest (E11.7-13, 4 h): the founder sends a quarterly update from the partners CSV instead.

**A cut requires founder authorisation and is recorded here before it is implemented.** Cutting is a legitimate response to schedule pressure; cutting silently is not.

**Never cut:** the signup form · double opt-in deliverability · referral attribution · trust pages · legal and giveaway rules pages · funnel analytics. **If one of these is unfinished, delay the campaign rather than launch without it.**

---

### E11.8 estimate and dependencies

| Ticket | Depends on | Estimate |
|---|---|---:|
| E11.8-01 The Trust Ledger page | E11.7-05 (the `/partners` link); P11 | 6 h |
| E11.8-02 The per-platform signup report | E10-03 (the stored UTM capture) | 5 h |
| E11.8-03 The founder note in the weekly update | E8-07 (the weekly send) | 4 h |
| E11.8-04 The referral reminder in the welcome email | E11.7-08 (the partner welcome line) | 2 h |
| E11.8-05 The giveaway rules revision with the new dates | E11-04 (the revision pattern) | 3 h |
| E11.8-06 The waitlist at 13 and over, with an 18+ giveaway box | E11.8-05 | 9 h |
| E11.8-07 Apply the lawyer's review: privacy, terms and the age change | E11.8-06; E12-07; P12 | 4 h |
| E11.8-08 Perplexity Pro leaves the launch list | E11.5-04 (the showcase); E11.6-02 (the catalogue) | 3 h |
| **E11.8 total** | | **33 h** |

### E11.9 estimate and dependencies

| Ticket | Depends on | Estimate |
|---|---|---:|
| E11.9-01 Redesign foundations, with the Taste Skill installer and the shared components | GATE-8 | 10 h |
| E11.9-02 The site shell | 01, 06 | 5 h |
| E11.9-03 The hero | 01, 02 | 6 h |
| E11.9-04 The hero's product price cards | 03; E11.6-11 (the comparison rules); P13 only to switch the flag on | 6 h |
| E11.9-05 Signup form states and the sticky bar | 03 | 5 h |
| E11.9-06 The products section in four groups | 01 | 5 h |
| E11.9-07 The seller statement and its letters moment | 01 | 4 h |
| E11.9-08 The guarantee band and its line reveal | 01 | 4 h |
| E11.9-09 "How it works" with the arrow fill | 01 | 4 h |
| E11.9-10 Rewards, each with its own picture | 01 | 6 h |
| E11.9-11 Questions, the support photo and the trust links | 01; P14 optional | 4 h |
| E11.9-12 Verification and the success page | 01, 02 | 5 h |
| E11.9-13 The member page and the leaderboard | 01, 02 | 5 h |
| E11.9-14 Trust, legal, rules and Trust Ledger pages | 01, 02 | 4 h |
| E11.9-15 Partner pages | 01, 02 | 4 h |
| E11.9-16 Price pages and the price index | 01, 02, 04 | 5 h |
| E11.9-17 Task pages, and the 404 and 500 pages | 01, 02 | 3 h |
| E11.9-18 Design QA, the re-audits and founder sign-off | 01–17 | 6 h |
| **E11.9 total** | | **91 h** |

### E11.10 estimate and dependencies

| Ticket | Depends on | Estimate |
|---|---|---:|
| E11.10-01 The /guarantee copy, written three ways and picked by section | GATE-9; the landing changes of 2026-12-03 and 2026-12-04 merged | 4 h |
| E11.10-02 The /about copy, written three ways and picked by section | 01 | 3 h |
| E11.10-03 Search copy for the English price pages | 02; the keyword research on the founder's machine | 8 h |
| E11.10-04 The language layer: every page in seven languages, the language menu and hreflang | 03 | 16 h |
| E11.10-05 Emails in the member's language | 04 | 10 h |
| E11.10-06 The German translation, written by the tech lead | 05 | 6 h |
| E11.10-07 German, built into every page and every email | 06 | 4 h |
| E11.10-08 The French translation, written by the tech lead | 07 | 6 h |
| E11.10-09 French, built into every page and every email | 08 | 4 h |
| E11.10-10 The Polish translation, written by the tech lead | 09 | 6 h |
| E11.10-11 Polish, built into every page and every email | 10 | 4 h |
| E11.10-12 The Swedish translation, written by the tech lead | 11 | 6 h |
| E11.10-13 Swedish, built into every page and every email | 12 | 4 h |
| E11.10-14 The Italian translation, written by the tech lead | 13 | 6 h |
| E11.10-15 Italian, built into every page and every email | 14 | 4 h |
| E11.10-16 The Spanish translation, written by the tech lead | 15 | 6 h |
| E11.10-17 Spanish, built into every page and every email | 16 | 4 h |
| **E11.10 total** | | **101 h** |

---

## Reconciliation rule

**When this plan and any other document disagree, the plan is what gets built** — and the disagreement is a defect to be fixed here, with founder authorisation, before implementation continues.
