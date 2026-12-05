# /baselines-regenerate <branch | pr-number | pr-url> [grep]

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 7 (examples): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

Regenerate the **styled visual baselines** (`apps/visual/baselines/`) for a branch and land
them on it, in CI or in the same container locally. Baselines are valid only when rendered in
`mcr.microsoft.com/playwright:v1.65.2-noble`, the image the `governance.yml` `visual` job runs in.

Run the **baselines-regenerate** skill (`contributing/skills/baselines-regenerate/SKILL.md`). It:

1. Resolves the branch and confirms the state to snapshot (e.g. the `main` merge) is pushed.
2. Dispatches `Visual baselines` (`.github/workflows/visual-baselines.yml`) with
   `update_baselines=true`, optionally narrowed by a Playwright `grep` pattern.
3. Downloads the `visual-baselines` artifact into a fresh directory.
4. Mirrors it into `apps/visual/baselines/` (`rsync -a --delete` for a full run).
5. Reviews the scope: every changed image must be explained by the branch.
6. Commits only the baselines (`test(visual): regenerate baselines …`) and pushes.

**Before the 6.0 merge, or with no CI** (`gh workflow run visual-baselines.yml` answers 404 until
the workflow is on `main`): run the same image locally. It needs Docker and the built sites.

```bash
pnpm build:docs && pnpm build:demos
pnpm update:baselines:local                              # rewrite the screenshots that differ
pnpm update:baselines:local --grep "block ai/ai-chat"    # one part of the suite
pnpm update:baselines:local --all                        # every screenshot, as the workflow does
```

`apps/visual/scripts/regenerate-baselines.mjs` reads the image and its digest from
`visual-baselines.yml`, runs `playwright test --update-snapshots=changed` (or `all`) in it with the
repository mounted, writes the before and after page to `apps/visual/baseline-review/index.html`
and lists every added, modified and removed baseline. Then continue from step 5 (review, commit).
