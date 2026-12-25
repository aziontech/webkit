# The audit in CI (ROADMAP 1.12)

Run R1, lane L2, 2026-11-27. What audit rounds 5 and 6 found, which of it a machine can catch,
and the gate that now catches it on every pull request.

## Summary

- **847 findings read**: 543 from round 5 (`A5-001` … `A5-543`, numbered in report order, the
  numbering `DECISIONS.md` already uses) and 304 from round 6 (`A6-001` … `A6-304`).
- **Every finding is classified** into one of 22 classes and one of three answers to "could a
  machine have caught it": an existing gate, a new deterministic check, or judgment only. The
  per-finding table is [`audit-in-ci/findings.json`](./audit-in-ci/findings.json)
  (`[id, severity, class, machine, gate, status, title]`).
- **43 % is machine-checkable** (363 of 847), 57 % is judgment (484).

| Status                                                   | Findings | Share |
| -------------------------------------------------------- | -------: | ----: |
| `existing` — a gate that exists today covers it          |       96 |  11 % |
| `gated-r1` — the gates added in this lane cover it       |      162 |  19 % |
| `proposed` — deterministic, but no gate yet (list below) |      105 |  12 % |
| `judgment` — taste, meaning, copy, data story            |      484 |  57 % |

By severity: of the 18 P1s, 6 are covered by existing gates, 3 by the new ones, 6 are proposed
(supply-chain settings, CI wiring) and 3 are judgment. Of the 373 P2s, 181 are machine-checkable:
52 were covered by an existing gate, 80 are covered by the gates added here.

How the classification was made: three reviewers read every finding (title, evidence, fix, files)
against a fixed taxonomy and wrote one row each; the rows were merged and checked for one entry per
id in order. The taxonomy and the raw rows stay in the run folder of run R1.
`machine: new` was given only where the defect has a mechanical signature that does not flood
with false positives (a measured size, a forbidden string, a missing attribute).

## What the round-5 audit was, and what moved into CI

| Audit part                                        | What it measured                                                                                                            | In CI now                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Measurement probe (`measure.mjs`)                 | targets under 24 / 40px, off-screen controls, page overflow, text under 11.5px, iOS-zoom fields, controls with no name, axe | All of it: the `audit-probe` visual check (below) ports the probe; names and the rest of axe were already in the a11y harness and the docs smoke test                                                                                                                                                                                                                                                                                                                      |
| Impeccable `detect` sweep (27,903 hits, 29 rules) | design anti-patterns on every page                                                                                          | Not run. Its rules worth keeping are rewritten as our own checks: `text-overflow` / `text-occlusion` → `truncated-label` and `control-covers-text`, `undersized-ui-text` → `small-text`, `low-contrast` → APCA test + axe. The rest (`border-accent-on-rounded`, `nested-cards`, `flat-type-hierarchy`, `monotonous-spacing`, `line-length`, `em-dash-overuse`…) are taste with high false-positive rates in a design system and stay with the reviewer (decision R1-L2-1) |
| 19 AI design lanes, 3 technical lanes             | judgment, Nielsen, security, performance, code quality                                                                      | Security, size, Lighthouse, maintainability and the authoring ratchets were already gates; the design lanes stay judgment (an AI review on pull requests is item 5, left open)                                                                                                                                                                                                                                                                                             |

## Class → gate → status

`existing`, `r1`, `proposed` and `judgment` count findings in that class.

| Class                 | Findings | Existing |  R1 | Proposed | Judgment | Gate                                                                                                                                                                                                 |
| --------------------- | -------: | -------: | --: | -------: | -------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| touch-target          |       46 |        0 |  45 |        1 |        0 | **new** `audit-probe` `tap-target` (24px, desktop) and `tap-target-touch` (40px on a coarse pointer, measured as the real hit area with `elementFromPoint`)                                          |
| truncation            |       45 |        0 |  44 |        1 |        0 | **new** `audit-probe` `truncated-label` (a heading, button, link, tab, label or current item cut by an ellipsis or a line clamp; table cells excluded)                                               |
| rtl-bidi              |       20 |        6 |  14 |        0 |        0 | **new** `audit-probe` `unisolated-value` (a value that leads with a digit, sign or currency, in an rtl box with no `bdi` or `dir`); existing `rtl` suite, `no-physical-direction`, `rtl-double-flip` |
| new-tab-link          |       16 |        0 |  16 |        0 |        0 | **new** `audit-probe` `new-tab-unannounced`, `external-glyph-same-tab`; **new** static `example-data:new-tab-unannounced` (raw `<a target="_blank">`)                                                |
| keyboard-hint-touch   |       11 |        0 |  11 |        0 |        0 | **new** `audit-probe` `kbd-on-touch` (a visible `kbd` on a touch phone, outside prose)                                                                                                               |
| overflow-clipped      |       21 |        0 |   8 |       13 |        0 | **new** `audit-probe` `page-overflow`, `offscreen-control`; content clipped inside its own box (a cut scene, a column cut mid-word): **new** `clipped-text` (lane G1)                                |
| small-text            |        2 |        0 |   2 |        0 |        0 | **new** `audit-probe` `small-text` (under 11.5px), `zoom-input` (a field under 16px on a phone)                                                                                                      |
| example-content       |       30 |        3 |  10 |        1 |       16 | existing `example-data` (domains, brands, retired names), `example-copy` test; **new** `example-data:placeholder-copy`, `misspelled-name`                                                            |
| dead-or-fake-control  |       12 |        0 |   0 |        0 |       12 | judgment (a fake save needs to know what the screen means); **new** `example-data:dead-link` stops the one mechanical form, `href="#"` (also in link props and link data since run R2); 0 left       |
| performance           |       48 |       19 |   3 |       20 |        6 | existing `size`, Lighthouse, `table-scroll-performance`, `editor-chunks`; **new** token check `layout-property-transition`                                                                           |
| responsive-layout     |      105 |        0 |   4 |        9 |       92 | **new** `audit-probe` `control-covers-text` (a floating copy button or grip over text); the rest is a layout choice → judgment                                                                       |
| other                 |       34 |        0 |   5 |       12 |       17 | **new** `audit-probe` `broken-image`, `control-covers-text`                                                                                                                                          |
| aria-keyboard-focus   |       60 |       25 |   0 |       12 |       23 | existing keyboard visual check, a11y harness, component tests                                                                                                                                        |
| accessible-name       |       23 |        4 |   0 |        3 |       16 | existing a11y harness (axe on every example and block); a generic or repeated name is judgment                                                                                                       |
| contrast-theme        |       17 |        9 |   0 |        1 |        7 | existing APCA test, `status-fill-as-text`, axe in the docs smoke test                                                                                                                                |
| layout-lines          |        9 |        3 |   0 |        3 |        3 | existing `doubled-lines`, `text-on-line`, `region-gaps`, `toolbar-heights`, `toolbar-outlines`, `texture-backdrop`, `band-edges`                                                                     |
| code-quality-tooling  |       41 |       22 |   0 |       12 |        7 | existing naming, authoring, maintainability, type coverage, `universal-sibling-selector`                                                                                                             |
| security-supply-chain |       20 |        5 |   0 |       13 |        2 | existing security job, `check:workflows`; repository settings and headers proposed                                                                                                                   |
| visual-design         |      157 |        0 |   0 |        0 |      157 | judgment                                                                                                                                                                                             |
| data-integrity        |       59 |        0 |   0 |        2 |       57 | judgment                                                                                                                                                                                             |
| copy                  |       42 |        0 |   0 |        2 |       40 | judgment                                                                                                                                                                                             |
| missing-state         |       29 |        0 |   0 |        0 |       29 | judgment (`check:blocks` already requires the state files; whether a state is right is not mechanical)                                                                                               |

## The new gates

### `audit-probe` — the measurement probe, on every pull request

[`apps/visual/tests/audit-probe.ts`](../../../../apps/visual/tests/audit-probe.ts) runs in the
page and returns hits; [`audit-probe.spec.ts`](../../../../apps/visual/tests/audit-probe.spec.ts)
runs it in the styled `visual` CI job (the four shards pick the file up like every other spec) on
the docs home, component and block indexes and foundation pages, the first example of every
component, the primary state of every block and the demo routes, in three passes:

| Pass        | Width | Theme | Direction | Pointer | Rules                                                                                                                                                                                                                            |
| ----------- | ----: | ----- | --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `phone`     |   390 | light | ltr       | touch   | `tap-target-touch`, `page-overflow`, `offscreen-control`, `small-text`, `zoom-input`, `kbd-on-touch`, `truncated-label`, `new-tab-unannounced`, `external-glyph-same-tab`, `control-covers-text`, `broken-image`, `clipped-text` |
| `phone-rtl` |   390 | dark  | rtl       | touch   | `page-overflow`, `offscreen-control`, `unisolated-value`                                                                                                                                                                         |
| `desktop`   |  1280 | light | ltr       | mouse   | `tap-target`, `page-overflow`, `offscreen-control`, `truncated-label`, `clipped-text`                                                                                                                                            |

It is a ratchet like the keyboard check: today's hits go in
[`apps/visual/audit-probe-baseline.json`](../../../../apps/visual/audit-probe-baseline.json) per page
and pass, a new hit fails, a fixed one is reported so the baseline can shrink. A hit is keyed by
rule and element (tag, test id, role, text), never by pixel size, so a one-pixel change does not
churn the baseline.

**Arming.** The baseline shipped with `"armed": false` (the check listed its hits as test
annotations without failing) until the lead's full visual run recorded today's hits and armed it
(952f29d46, 2026-11-28). To re-record from scratch, with the built docs site and demos served:

```sh
node apps/visual/scripts/audit-probe.mjs --write-baseline --init --arm
```

That records every current hit and flips `armed` to `true`; from then on a new hit fails the pull
request. Later runs of `--write-baseline` without `--init` only shrink the baseline.

The nightly sweep opens about 8,000 page passes the pull request does not, so its report can record
them without a local run: download `audit-sweep.json` from the night and pass it with `--from`
(`--from audit-sweep.json --write-baseline --init`). The first full night (2026-12-25) recorded them
that way. A page that does not open twice in a row fails the sweep. A new hit counts
only when it is still there after the page is opened again.

**Fixtures.** Two tests in the same spec render a page broken in every way the probe checks and a
sound page; the first must fire every rule, the second none. This is the "deliberately broken
fixture of each class fails CI" of step 6, for the probe classes.

### Nightly and release sweep

[`.github/workflows/audit-sweep.yml`](../../../../.github/workflows/audit-sweep.yml) runs
`audit-probe.mjs --all` over every example, every block state, every docs page and the demos every
night at 03:17 UTC, on demand, and on the release-please pull request. It uploads the report
(`audit-sweep.json` with per-rule counts and every hit, and the readable log) for 30 days, so the
trend is visible between audit rounds, and fails when an armed baseline gains a hit.

### Static checks (write time in review, CI in the authoring ratchet)

In the shared engines, so `check:authoring` (the `authoring` gate and the `toolkit` job) runs them
with the existing ratchet baseline (`packages/ui/scripts/authoring-baseline.json`):

| Check                              | Scope                            | Fires on                                                                           | Known today |
| ---------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------- | ----------: |
| `example-data:dead-link`           | examples, blocks                 | `href="#"`, an empty `href`, `javascript:`; `"#"` in a link prop or link data      |           0 |
| `example-data:required-suffix`     | examples, blocks (`.vue`)        | a "(Required)" word after a label (REQ-1 marks a required field with a lone `*`)   |           0 |
| `example-data:placeholder-copy`    | examples, blocks                 | lorem ipsum, TODO, TBD, FIXME, foo, asdf                                           |           0 |
| `example-data:new-tab-unannounced` | examples, blocks (`.vue`)        | a raw `<a target="_blank">` with no `common.newTab` words inside                   |           0 |
| `example-data:misspelled-name`     | every example-data folder        | Javascript, Typescript, Github, Gitlab, Nodejs, Vuejs, Postgresql, Mysql, Graphql  |           0 |
| `token:layout-property-transition` | component sources                | `transition-[…]` naming width, height, an inset, margin or padding                 |          14 |
| `example-data:autocomplete-token`  | examples, blocks, `src` (`.vue`) | an `autocomplete` value that is not an HTML autofill token (`password`, `phone`)   |           0 |
| `scroll-listener-options`          | `packages/ui/src`                | a `scroll`, `wheel`, `touchstart` or `touchmove` listener with no options argument |           0 |
| `example-data:raw-spacing`         | examples, blocks (`.vue`)        | a raw spacing step `1` to `4` (`gap-4`, `px-1`, `-ms-2`) where a token is exact    |           0 |
| `example-data:third-party-image`   | examples, blocks                 | an image URL (or a favicon service) on a host that is neither Azion nor reserved   |           0 |
| `example-data:sandbox-escape`      | examples, blocks, `src`          | one string that allows both `allow-scripts` and `allow-same-origin`                |           0 |

Each is pinned both ways (fires / stays silent) in `test/eslint-plugin/example-data.test.mjs` and
`token-checks.test.mjs`.

## Proposed: deterministic, not built yet

105 findings (12 %). Run R1 lane N5 built the cheap, deterministic ones (static or probe-based)
and left the rest with the reason.

**Built (run R1, lane N5):**

- **`autocomplete` tokens**: `example-data:autocomplete-token` (examples, blocks and `src`
  templates) fails an `autocomplete` value that is not an HTML autofill token; 0 today.
- **Passive scroll listeners**: `scroll-listener-options` (authoring ratchet, `packages/ui/src`)
  fails a `scroll`, `wheel`, `touchstart` or `touchmove` listener added with no options; 0 today.
- **Dist leaks and prerendered HTML size**: `check:dist` (`apps/docs/scripts/check-dist.mjs`, in
  the docs CI job after the demos build) fails a `.vite/` folder, a source map or a `.env` file in
  the docs or demos build, a file that holds the build host's repository path, a page that links
  the same stylesheet twice, and a page over 3.4 MB of HTML (the largest today is
  `/foundations/color`, 3.35 MB: A7-188).
- **An `h1` per page and one load per stylesheet**: the docs smoke test fails a docs route
  (frames excepted) with no visible `h1` or more than one, and a page that requests the same
  stylesheet twice.
- **Already covered, found while building**: `font-display` on the icon font is pinned by
  `packages/icons/test/package.test.mjs`; the docs build drops `dist/.vite` after the build
  (`moveBuildManifests`); `serve.mjs` sends the security headers and a per-page CSP and never
  serves `/.vite/` (`apps/docs/test/serve.test.ts`); a hydration mismatch already fails the docs
  smoke test, because Vue's production build logs "Hydration completed but contains mismatches."
  as a console error, which the smoke test counts (the mismatch details flag only adds detail).

**Built (run R1, lane G1):**

- **Clipped content inside its own box**: the `audit-probe` rule `clipped-text` (phone and
  desktop passes) reports text that a box hiding its overflow (`hidden` or `clip`) cuts part-way:
  more than 15 % of its width or 20 % of its height outside the box while the rest shows. Text
  that scrolls (any `auto` or `scroll` box between it and the clip, per axis), that is cut on
  purpose (an ellipsis or a line clamp, which `truncated-label` judges), that is fully out of view
  (a hidden slide), that sits in a box under 3px (visually hidden text) or in an SVG is skipped.
  It catches the column cut mid-word at a card edge (A5-192, A6-160, A6-174, A6-240), a scene or
  a link cut by its card (A5-186, A6-074, A6-220) and a window that halves its own text (A5-240).
  A clipped descender (A6-083) is too small a cut to tell from a tight line height, so it stays
  with the reviewer. Its hits wait in the baseline with the rest until the probe is armed.
  Two more cases are skipped (lane F14): text under a mask that sits at or inside the clipping
  box (a scene whose edges fade out on purpose, like the runtime API pill field), and text in a
  `content-visibility: auto` region the browser has not rendered yet (it is laid out at its
  placeholder size, so its last row reads as cut until it scrolls into view).
- **Raw spacing in copyable code** (A6-012): `example-data:raw-spacing` (authoring ratchet)
  fails a raw Tailwind spacing step that equals a spacing token (`1` to `4`: `--spacing-2xs` to
  `--spacing-md`) in an example or block `.vue`. It found 54 (`gap-1` to `gap-4`, `px-1`,
  `py-1`, `pt-1`, `-ms-2`); all now use the token, with no pixel change, so the check starts at 0. Steps with no token on every width stay with the reviewer: `gap-6` and `gap-8` (7 each,
  between the items of composite examples; `--spacing-xl` and `--spacing-2xl` grow on wider
  screens, so moving them changes the screenshots) and the 2px and 6px steps (`gap-0.5`,
  `mt-0.5`, `pt-0.5`, `py-0.5`, `-ms-1.5`, 12 in all).
- **Third-party images in sample data** (A6-302): `example-data:third-party-image` fails an
  image URL, or a favicon service, on a host that is not Azion or a reserved example domain. 0
  today: the favicons were already removed.
- **A sandbox the framed page can lift** (A5-488): `example-data:sandbox-escape` fails one
  string that holds both `allow-scripts` and `allow-same-origin`. `Embed` builds its list at
  runtime and adds `allow-same-origin` only for a foreign origin (pinned by its test), so 0 today.
- **Already covered, found while building**: following a clicked link after the unsaved-changes
  confirm (A6-298) goes through `leavingLink` (`@aziontech/ui/utils/leave-link`), which returns
  only a link that passes `safeWebUrl`, and `MediaSplit` follows `safeHref(mediaHref)`; a static
  check on `location.assign` could not see that and would only flag safe code.

**Built (run R2, lane E1, 2026-12-04):**

- **Dead links beyond the `href` attribute**: `example-data:dead-link` now also fails `"#"` (or
  `javascript:`) passed to a link prop (`action-href="#"`, `home="#"`) or held in the data a
  component renders as links (`{ href: '#' }`, `providersHref: '#'`). It found 74 in examples
  and one block default (`create-deploy-template` `providersHref`); all point at real routes now,
  so it starts at 0. An empty link prop stays allowed (`back-href=""` is the documented no-link
  default). The 30 `href="#"` keys of the original baseline were cleared on 2026-11-28
  (a84f32553, af42ffa5d, 3be229efe, e77f1bbee).
- **"(Required)" after a label** (A6-249): `example-data:required-suffix` fails the word REQ-1
  removed, in an example or block template; 0 today (`guidelines.md` section markers are not
  templates and stay out).
- **Already covered, found while checking the list**: a LICENSE in every published package
  (A5-162) is pinned by `test/standards/package-license.test.mjs`; `init` pins the MCP server to
  the installed major (A5-492, `test/cli/plan.test.mjs`); personal emails and host paths in the
  public review docs (A5-496) fail `test/standards/review-docs-privacy.test.mjs`; block titles keep
  their acronyms (A5-423, `apps/docs/test/search.test.ts`).
- **Not static, so not built here**: an endless blurred animation (A5-450), a fixed edge with no
  safe-area inset (A6-008), a prop name quoted wrong in an example summary (A5-147) and an event
  with no test (A5-480) have no signature a scan can tell from correct code without flooding; the
  probe-based rows (focus, line length, hydration, layout shift, axis labels, reduced-motion
  duplicates, min field width) need the running page and per-page intent; the budgets (docs
  stylesheet, shared chunk, demos CSS, DOM nodes, SVG paths) need a measured baseline from a
  build; the unit-test rows (avatar initials, markdown links, theme menu, Vitest console noise)
  are tests, not scans.

**Left, with the reason:**

- **DOM budgets** (nodes per example, SVG paths per logo): a budget per example needs a measured
  baseline from the full visual sweep the lead runs; the probe can carry it once armed.
- **Repository settings** (6): the `npm` environment, a tag ruleset, private vulnerability
  reporting, Dependabot alerts; reading them needs a token with admin read on the repository
  (owner).
- **Security headers on the deployed hosts**: the repository servers send them; the hosts are
  configured outside the repository (owner, A6-299).
- **`autocapitalize` on identifier fields, a field with no label in an example**: which field holds
  an identifier, and whether a visible label is needed, are meaning, not syntax; axe already
  fails a field with no accessible name.
- **`touch-action` on drag handles, a block slot inside a `p`**: one finding each, and no stable
  signature (a drag handle is any element with pointer handlers); kept for review.
- **One-off probes** (the current page marked in a rail, focus order against visual order, focus
  kept on load, colliding axis labels): each needs per-page knowledge of the intended order or the
  current item; the keyboard visual check covers the focus cases it can.

## Not done in this lane (left for the roadmap)

- **Arm the probe baseline**: done in 952f29d46 (2026-11-28); re-record after the next full
  visual run with `--write-baseline` (lead).
- **Changed pieces only**: the probe runs on the first example of every component and every
  block's primary state on every pull request (about 1,450 page passes across the four shards);
  limiting it to what a diff changes through the catalog's dependency graph is not built.
- **AI review on pull requests** (step 5): needs the owner's budget and scope.
- **The proposed checks** left above (after lane G1: DOM budgets, repository settings and host
  headers, `autocapitalize` and visible labels, drag-handle `touch-action`, and the one-off
  probes that need per-page intent).
- **Done line** (step 6): the next audit round should find nothing in the `existing` and
  `gated-r1` classes.
