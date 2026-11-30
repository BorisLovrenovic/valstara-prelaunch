# Taste Skill workflow

Epic E11.9 decision 6 pins the MIT-licensed `design-taste-frontend` skill from `github.com/Leonxlnx/taste-skill` to commit `952435f63acece7d2fcb4b4d3c1786c1c43603e0`. Installation needs Node 22 or newer, Git and this repository's Playwright Chromium.

```sh
npm run taste-skill -- install
npm run taste-skill -- check
```

The installer verifies the pinned commit and `SKILL.md` hash in `~/.cache/valstara/taste-skill/<commit>`. It links the skill into Claude Code, `${CODEX_HOME:-~/.codex}`, every extra Codex home, and `~/.agents/skills/`. If a link points elsewhere or a real directory occupies the path, the installer reports the path and leaves it in place.

Pass both homes when running in the orchestrator, where `CODEX_HOME` already names its runtime home.

```sh
npm run taste-skill -- install --codex-home "$HOME/.codex" --codex-home ../valstara-orchestrator/runtime/codex-home
npm run taste-skill -- check --codex-home "$HOME/.codex" --codex-home ../valstara-orchestrator/runtime/codex-home
```

The check verifies the links, checks discovery with `codex debug prompt-input` for each Codex home without a model call, and renders a local fixture with the skill's `shoot.mjs`. At session start Claude invokes `design-taste-frontend` and Codex opens and reads the listed `SKILL.md`. Apply the referenced design guidance and run the local report commands in [Page design](../brand/page-design.md#the-redesign-e119). An implementation or review session that cannot load the skill reports `BLOCKED:`.

The installer writes the browser location to `~/.cache/valstara/taste-skill/env`. Source that file before running the skill scripts. If Playwright Chromium is absent, run `npx playwright install chromium`. On Debian and Ubuntu the installer downloads missing shared-library packages with `apt-get download`, unpacks them with `dpkg -x` into `~/.cache/valstara/chrome-libs/` and configures a wrapper there. On other platforms, install Playwright Chromium's required system libraries and rerun the installer.

Moving the pin requires a founder-authorised change to E11.9 decision 6. Update the commit and `SKILL.md` hash in the installer, set aside the previous links, then run `install` and `check` again. Keep work reports in the git-ignored `.taste-skill/` folder and attach the report to the PR.
