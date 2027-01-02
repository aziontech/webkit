# Testing Azion UI

How the suites run: the component tests, the engines, the real phones and tablets, and the pictures. Read it
when you run or change a suite, refresh a picture or move the Playwright version. What a component test
must hold is the rule [`testing.md`](../rules/testing.md).

Azion UI ships a co-located `*.test.ts` per component, run in **Vitest browser mode** (real Chromium — never jsdom). See [`contributing/rules/testing.md`](../rules/testing.md).

```bash
pnpm test:ui                              # whole suite (headless Chromium)
pnpm --filter @aziontech/ui test:ui       # interactive UI (headed browser)
pnpm --filter @aziontech/ui test:coverage # v8 coverage report
```

The first run installs the browser: `pnpm --filter @aziontech/ui exec playwright install chromium`.

The `browser` gate of `pnpm --filter @aziontech/ui run gates` runs this suite on Chromium too
(skip it with `--no-browser`).

The real mobile browsers run in [`devices.yml`](../../.github/workflows/devices.yml) (every night, never on a pull request): Chrome on an Android emulator, Safari on an iPhone and an iPad simulator. `pnpm test:devices` runs the Android part locally in a container; it needs `/dev/kvm` and the built site (`pnpm build:demos:docs && pnpm build:docs`). The Apple simulators need a Mac. Details: [`apps/visual/README.md`](../../apps/visual/README.md), "Real mobile browsers".

Every engine runs in CI too ([`cross-browser.yml`](../../.github/workflows/cross-browser.yml), everything every night, and on a pull request only Firefox and WebKit on what changed; the stages and their time limits are in [`contributing/docs/CI.md`](./CI.md)): the component suite on Firefox and WebKit, and a page suite that opens every example and every block state on Chromium, Edge, Firefox, WebKit and on a phone and a tablet of each mobile engine with touch. `pnpm test:engines` runs the same locally, one engine at a time so memory stays low, and prints a summary:

```bash
pnpm test:engines --dry-run                            # what would run, which browsers are missing
pnpm test:engines --install --build                    # install the missing browsers, build the docs site, run everything
pnpm test:engines --engine webkit                      # the WebKit component suite and the three WebKit page projects
pnpm test:engines --engine firefox --suite components  # one suite on one engine
pnpm test:engines --engine chromium,edge --suite pages --scope first   # first example of each component only
```

`--engine` takes `chromium`, `edge`, `firefox` and `webkit` (all by default); `--suite` takes
`components` (Vitest with `vitest.matrix.config.ts`, then its load-sensitive suites one file at a
time; Firefox and WebKit, as in CI, plus Chromium when you name it) and `pages`
(`apps/visual/tests/engines.spec.ts` against `apps/docs/dist`). A missing browser is reported with
the command that installs it (`--install` runs it; on Linux the browsers also need
`sudo pnpm --filter @aziontech/ui exec playwright install-deps`, and Edge installs system-wide), and
its runs show as not run. WebKit does not run on every Linux host; there, run the command inside the
Playwright image:

```bash
docker run --rm --ipc=host -v "$PWD":/w -w /w mcr.microsoft.com/playwright:v1.66.0-noble \
  node scripts/test-engines.mjs --engine webkit
```

The single-engine scripts stay: `pnpm --filter @aziontech/ui test:browser-firefox` and
`test:browser-webkit` run the component suite on one engine.

If pnpm aborts with a deps-verify error (common when `node_modules` is symlinked, e.g. a git worktree), prefix the command:

```bash
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm test:ui
```

Tests never ship to npm — `packages/ui/package.json#files` excludes them, asserted in CI by `pnpm --filter @aziontech/ui check:pack`.

A test that fails for a known reason (a pre-existing failure, or a flake that passes alone) is
listed in [`contributing/docs/KNOWN_FAILURES.md`](./KNOWN_FAILURES.md) with how to re-run
it. Check there before treating a red test as your regression, and add or remove the row in the
commit that finds or fixes it.

## Visual regression (styled, Playwright)

The unit suite above runs on an **unstyled** DOM (no Tailwind) and owns behavior/structure/ARIA.
Pixels are owned by [`apps/visual`](../../apps/visual/README.md): Playwright serves the built docs
site and demos and screenshots them **with the real theme CSS** — the first example of every
component (`/frame/example/<dir>/<file>`) in light and dark at 1280 px and light at 390 px, the primary
state of every block (`/frame/block/<id>/<state>`) in light and dark at 1280 px and dark at 390 px, every
state of the AI blocks (light, dark, 320 px, right to left), every demo route (plus the demo flows
end to end) and the geometry checks in `tests/geometry.spec.ts`.

```bash
pnpm build:docs && pnpm build:demos
pnpm test:visual             # compare with apps/visual/baselines
```

**Add an example and you are done**: the docs page and its visual test follow from
`packages/ui/examples/<name>/`, and a new block from `packages/ui/blocks/`. The only manual
step is the baseline. Baselines are committed and are valid only when taken in
`mcr.microsoft.com/playwright:v1.66.0-noble` (the image the CI `visual` job runs in): dispatch
`.github/workflows/visual-baselines.yml` with `update_baselines=true`
(`pnpm update:baselines`), review the `visual-baselines` artifact and commit it
(`/baselines-regenerate`). Failed comparisons upload the Playwright report (with diffs) as an artifact.

## Playwright version (one pin)

Every browser test in this repo runs on **one Playwright version**, written in one place:
[`playwright-version.json`](../../playwright-version.json) at the repo root.

| What | Today |
| --- | --- |
| npm packages | `playwright` and `@playwright/test` `1.66.0`, exact (no `^`) |
| Container image | `mcr.microsoft.com/playwright:v1.66.0-noble` |
| Image digest | `sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe` (the multi-arch index) |
| Where it is checked | `pnpm check:playwright` (also in the `toolkit` job and the `toolkit` gate) |

- **Why the image matters.** A screenshot depends on the browser build, the fonts and the
  rasterizer, so the visual baselines are valid only when taken in that exact image. The CI
  `visual` job, the baselines workflow, the cross-browser jobs and the starter apps job run in it,
  pinned by digest, so a tag that is pushed again cannot change the pixels. Never commit baselines taken on your own
  machine or in another image.
- **What the check fails on.** A `package.json` whose `playwright`, `playwright-core` or
  `@playwright/test` is not exactly the pinned version; a lockfile that resolves another version;
  a workflow whose image tag or digest differs; a doc, script or skill that names another image
  tag or another "Playwright X.Y" version. History (`ROADMAP.md`, changelogs, `DECISIONS.md`,
  `packages/ui/docs/reviews/`) is not checked.

**To upgrade:**

1. Pick the newest release that has a `vX.Y.Z-noble` tag on `mcr.microsoft.com/playwright`, and
   read its digest:
   `curl -sI -H 'Accept: application/vnd.oci.image.index.v1+json' https://mcr.microsoft.com/v2/playwright/manifests/vX.Y.Z-noble | grep -i docker-content-digest`.
2. Write the version, image and digest in `playwright-version.json`.
3. Run `pnpm check:playwright`. It lists every `package.json`, workflow and doc that still names
   the old version; update each, then `pnpm install` for the lockfile, and run it again until it
   passes.
4. Rebuild the docs and demos and regenerate every baseline in the new image
   (`/baselines-regenerate`); commit them on their own, as
   `test(visual): regenerate baselines for Playwright X.Y.Z`.
5. Run the component suite on Chromium, and the Firefox and Safari engine shards, in the new
   image before you open the PR.
