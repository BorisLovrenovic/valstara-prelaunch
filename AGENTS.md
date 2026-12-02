# AGENTS.md — binding rules for coding agents

This repository builds the **Valstara pre-launch waitlist site**. You are working on a production system that will hold real people's personal data, run a real prize draw, and sit on the root domain of a brand whose entire proposition is that it is trustworthy.

**`docs/plan/development-plan.md` is the single source of truth for what gets built.** Read it before writing any code. It changes only with founder authorisation, and never by you.

---

## The five rules that break most often

**1. Nothing may set a non-essential cookie, write a browser-storage identifier, call a fingerprinting API, or make a third-party request from a rendered page.** This site has no consent banner because it has nothing to consent to. One careless dependency reverses that, and the cost is not a banner — it is the conversion the banner takes and the measurement it corrupts. Three CI gates enforce it. **If your change reaches the browser, say in the PR what it loads.**

**2. Nothing counts an unverified subscriber.** Not the leaderboard, not a referral tier, not a giveaway entry, not the broadcast list, not the export. Verification is the boundary the campaign's honesty rests on.

**3. A high-value referral reward can never settle from a verification alone.** Cheap rewards settle on verification; high-value rewards are held until a post-launch first order. This is the anti-fraud design, and it is an invariant with a test on it.

**4. No code path sets `disqualified` without a recorded human actor.** Fraud signals flag. Humans decide. Every decision is audited.

**5. No literal colour, font, radius, spacing or duration value appears in a component**, and no customer-visible prose appears inline in markup. Tokens live in `src/styles/tokens.css`; prose lives in `src/content/` and `src/copy/`. Both files are what the storefront inherits.

---

## Scope discipline

- **Implement exactly what your ticket's Build section specifies.** No scope creep, no unrequested refactors, no drive-by improvements, no dependency bumps, **no scaffolding for future tickets.**
- **Permanently out of scope — never scaffold**: a consent banner · device fingerprinting · GA4 or Meta pixels · passwords or sessions · an i18n framework · SMS · a hosted waitlist or referral SaaS · a public API · a fourth island · any write into Medusa's database · position inflation, countdown timers or manufactured scarcity.
- **A new runtime dependency only if the ticket genuinely requires it.** Record name, why, licence, and what it loads in the browser, for the PR description. **No new paid service, ever** — that needs founder approval through an ADR.

## Design work uses the Taste Skill

Epic E11.9 decision 6 and design rule 8 require both the implementation and pre-PR review sessions to run `npm run taste-skill -- check` and load `design-taste-frontend` before starting. Claude invokes the skill. Codex reads its listed `SKILL.md` in full. A session that cannot load it reports `BLOCKED:`. E11.9-01 bootstraps the installer and runs both commands before starting design work. Follow the [Taste Skill workflow](docs/engineering/taste-skill.md) for the required references and local report. Repository rules govern every rendered page.

## Stop and ask

**Write no speculative code** when: the ticket and its docs conflict · the ticket contradicts the wider plan · a decision that materially changes the implementation is unrecorded · a `Proposed` ADR is in the path · a required founder input (brand token values, trust-page prose, the representatives' names, prize details) is missing.

**Registered stand-ins — founder-authorised 2026-12-02.** When a missing founder input would stop a ticket, the tech lead may settle it with a registered stand-in, numbered like `P-001`. Then do not stop: put in exactly what its instruction says, mark the place with `FOUNDER-INPUT P-001` in a comment or a Markdown file, and finish the ticket. Never put the marker, or any stand-in words, in text a visitor sees. Never change a test, gate or check for a stand-in: if a check refuses it, leave that part out or switched off. Without a registered number, a stand-in is still a defect.

**Never resolve an ambiguity by assumption, and never edit the plan yourself.** The one exception: a decision session (`docs/engineering/prompts/06-decision.md`) writes an accepted decision — accepted by the founder, under the founder's standing rule of 2026-11-11 for high-confidence answers, under the founder's autopilot of 2026-11-30 for answers not marked `founder_only`, or by the tech lead under the founder's standing rule of 2026-12-02 — onto its ticket's entry, in one `docs(plan)` commit. The tech lead may also change the plan and other documents through its own pull request (founder-authorised 2026-12-02). Likewise, only the pre-push step (`07-pre-push-checks.md`) touches `docs/plan/ticket-register.md`, to mark its own ticket done.

## Hard rules, in full

1. Every public, unauthenticated write route verifies Turnstile **server-side first**. A write authenticated by a single-use signed token consumes that token first, in place of Turnstile. Rate limiting applies to both kinds. Founder-authorised amendment 2026-09-28 (ADR-006).
2. Email is **normalised before any uniqueness check**; the normalised form is the unique key.
3. **One referral edge per referred person**, enforced by a database constraint. `referred_by_id` is write-once.
4. **Referral attribution is server-side and signed.** No cookie, no client-side attribution path.
5. **One email per business key**, and **suppression is re-checked at dispatch**, not only at queue time.
6. **A verification token is stored only as its hash**; a replay returns success, not an error.
7. **Every giveaway entry stamps the `rules_version` and rules hash in force when it accrues.** The giveaway is one global draw under Hong Kong law: **no country or location is collected except from a provisional winner at award time**, and entry never depends on marketing consent (ADR-026, ADR-027).
8. **A draw is not published until it reproduces** from its recorded seed and snapshot hash.
9. **A full IP address is never stored, logged or returned** — truncate, then hash with the server-side pepper.
10. **No analytics event property carries personal data.**
11. **No public response carries another person's data.**
12. **The audit log is append-only, by database permission.**
13. **Every sweep, export and bulk operation caps its batch size.** The box has hard memory limits and no swap.
14. **Every state that waits on a person has a defined expiry and a defined fallback.**
15. **Business logic lives in server modules, not in routes.** Only `server/db` issues SQL.
16. **Every feature sits behind its registered flag** with a code-level fail-safe default, and the flag-off path is tested.
17. **No forbidden copy string ships** — CI-scanned.
18. **Docs and ADRs update in the same PR** as behaviour changes. Doc drift is a review blocker.
19. **A ticket that creates a structure also creates the constraints that make it correct** — permissions, triggers, indexes, defaults, checks. They ship with the thing they constrain, never in a later ticket. If your ticket creates a table that a standing rule governs, that rule is enforced in your ticket.
20. **Your ticket is self-contained by construction.** If you cannot meet an acceptance criterion without building something another ticket owns, that is a defect in the plan — **stop and report it**, do not work around it and do not build ahead.

## Testing

The QA gate later is an **audit, not the safety net.** Every ticket implements **every test named on its Tests line**, plus unit tests for new logic and integration tests where it wires components together.

**The Tests line is the contract.** A seeded property test is required where, and only where, the ticket names one — do not add one speculatively, and do not convert working example tests into generated ones. Fixtures are explicit by default; generate only where a test asserts a property over many inputs, and seed it when you do.

Concurrency is tested under real concurrency against a real database. **Time-dependent logic injects a clock — never `Date.now()` in a test path.**

**A test that would still pass if the feature broke is a defect.**

## Before you commit

Run the quick local checks. **The full suite runs in CI on the pull request,** split across eight parallel runners, and every check must be green before merge (founder-authorised 2026-10-23, narrowed 2026-11-19; `docs/engineering/ci-cd.md#local-checks`).

```
docker compose -f infra/compose/docker-compose.yml up -d
npm run check
npm run test:changed -- <each test file on your ticket's Tests line>
```

`npm run check` runs lint, format, typecheck, the security and privacy scans, and the build. `npm run test:changed` runs **exactly** the files you name and the test files your branch adds or changes, and prints why it picked each one. It follows no imports, file reads or dependencies, and adds no privacy or accessibility suite: **the same rule applies to a dependency upgrade**, and `npm run check` still rebuilds and audits. Every other test the change reaches runs in CI's full suite. **The trade-off:** a test outside your Tests line that your change breaks is caught in CI, not locally, and is handled by CI triage like any CI failure. A change that reaches the browser still says in its PR what it loads (rule 1); CI's privacy and accessibility gates enforce it. `npm run test:changed -- --wide` shows, and runs, the wider selection CI will cover (every test whose imports or reads reach your change, and the browser suites for a browser-facing change); use it when you want that view before pushing. It is not part of any gate. `--dry-run` prints the selection without running it, with or without `--wide`. The full `npm test` is not part of the local gate. To reproduce a CI failure, run the failing file.

Fix every failure. **Never skip, delete or weaken a test or gate to get green.** Work on the branch you are given (`feat/<ticket-id>-<slug>`, from `main`); Conventional Commits including the ticket ID. **Do not push or open a PR** — that happens only after the pre-PR review passes and the pre-push checks are green, and never with `--force`.

## Reference

`docs/README.md` is the map. `docs/plan/ticket-register.md` is the execution order and status. `docs/engineering/prompts/00-USAGE.md` is the ticket cycle, the review cap and the decision procedure. `docs/architecture/modules.md` is the boundary model. `docs/data/model.md` is the schema. `docs/testing/strategy.md` is the definition of done.

**The folder `docs/example development plan and prompts/` is reference material from a different project. Nothing in it is a decision for this campaign.**
