---
paths:
  - '.specs/**/*.md'
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
---

# Rule: accessibility — role, keyboard, focus, motion, owned by the component

A component in this package is accessible **by construction**, not by the consumer's remediation. Every interactive component ships its role, its keyboard model, its focus behaviour, and its reduced-motion fallback. This rule fixes that contract so a consumer who drops in `<Dialog>` or `<Table>` gets WCAG-correct behaviour without wiring anything.

## The rule

> Every interactive component declares its **role / ARIA**, a **keyboard model**, correct **focus management** (`useId` for associations, `focus-visible` ring, focus trap + restore for overlays), and a **`motion-reduce:` fallback** for every animation. These are part of the spec and part of the component, never left to the consumer.

### Roles & ARIA

- Use the **native element** whose semantics match before reaching for `role` (`<button>`, `<a href>`, `<input>`); add `role` only when no native element fits.
- ARIA state attributes mirror the component's `data-*` state (`aria-expanded` with `data-state="open"`, `aria-disabled` with `data-disabled`, `aria-invalid` with `data-invalid`).
- Accessible name via **`ariaLabel`** prop (+ prefixed `xAriaLabel` for sub-parts) per [`prop-vocabulary.md`](./prop-vocabulary.md), never `aria-label` as a raw prop name.
- **The consumer writes the kebab attribute** (`aria-label="Delete domain"`, `:aria-label="label"`) in every spec `## Usage`, example, block and skill; never the camelCase `ariaLabel=` attribute. Vue maps it onto the `ariaLabel` prop at runtime, but vue-tsc does **not** camelize `aria-*` attributes onto props (its `htmlAttributes` default is `['aria-*']`), so the **`ariaLabel` prop is declared optional with a `''` default** and bound as `ariaLabel || undefined`. A required `ariaLabel` makes the obvious `aria-label="…"` fail to type-check in a fresh create-vue app. Where the name is mandatory (an icon-only control), the requirement lives in the lint rule `azion-ui/require-accessible-name` (and axe in the component test), not in the prop type.

### Keyboard

- The spec's a11y section lists the **keyboard map** (e.g. dialog: `Esc` closes, `Tab` is trapped; menu: arrows move, `Enter` selects, `Esc` closes). The component implements exactly that map.
- Anything clickable is reachable and operable by keyboard: no `@click` on a non-interactive element without the matching key handler (enforced by `vuejs-accessibility/click-events-have-key-events`).
- **Every shortcut obeys the keyboard-shortcuts switch** (`ConfigProvider` `keyboardShortcuts`, decision KB-2). A shortcut is a key that acts beyond the focused control's own keyboard map: a global key (`/`, `?`, `⌘ K`), or a modifier combination inside a field (`⌘ Enter`, `⌘ B`). Register it with `useShortcuts`, or check `useShortcutsEnabled().enabled` in your own listener; bind `aria-keyshortcuts` only while `useShortcutsEnabled().enabled` is true; draw the hint with `Kbd`, which renders nothing while shortcuts are off. The focused control's own keys (arrows, `Enter`, `Space`, `Esc`, `Tab`, `Delete`, typeahead) are not shortcuts and never read the switch.

### Focus

- **`useId()`** for every id used in a `for`/`aria-labelledby`/`aria-describedby` association, stable across SSR, never a hand-rolled counter (see [`composables.md`](./composables.md)).
- **`focus-visible`** ring using the ring token through the theme utilities (`focus-ring`, `focus-ring-offset`, `focus-ring-inset`, which stand for `focus-visible:ring-2 focus-visible:ring-(--ring-color)` and its offset or inset form), never a raw color and never the long form, which the `long-form-focus-ring` token check blocks (see [`styling.md`](./styling.md) and TOKENS.md § Interactive states).
- **Overlays trap focus and restore it**: focus moves into the overlay on open, is trapped while open, and returns to the trigger on close, via the focus-trap composable (VueUse primitive, per [`dependencies.md`](./dependencies.md)), not a hand-written trap.

### Touch targets

- **Fine pointer (mouse, pen): every control's hit area is at least 24 × 24 px** (WCAG 2.5.8 AA). A
  dense desktop control may draw at 24 to 32 px; that is the market's desktop range, and a smaller
  floor for icon-only controls is not set.
- **Coarse pointer (touch): the hit area is at least 44 × 44 px** (Apple HIG, Fluent, WCAG 2.5.5
  AAA). The drawn control does not grow: it carries the TT01 pattern, an `aria-hidden` span with
  `data-slot="touch-target"` and `absolute hidden inset-[min(0rem,calc(50%-22px))]
  pointer-coarse:block`. Where that span would be clipped or overlap a neighbour (menu rows, tabs,
  stacked headers), the row grows on a coarse pointer only, which the `--height-row-*` tokens do by themselves; joined
  segments keep their height, answer across 44 px and grow `pointer-coarse:min-w-11` wide.
- **No minimum** for a link inside a sentence (WCAG inline exception), a native browser control, a
  control hidden on a coarse pointer (the column grip), and anything that is not a control.
- **A long tap still clicks**: on a coarse pointer the theme's base layer turns text selection off on
  every pressed control (buttons, tabs, options, menu items), because Safari on iPhone and iPad
  otherwise selects the label and drops the click (`text-selection.test.mjs`, `touch-long-tap.test.ts`).
- Two hit areas never overlap: a spacing gap, not a bigger drawn control, keeps neighbours apart. On a
  coarse pointer two 32 px controls side by side take 12 px between them (`PanelHeader` does), and rows of
  20 px choices take 24 px (`RadioGroup` and a nested `Field.Group` do).
- **The words beside a checkbox or a radio are part of the control**: the label answers across the same
  24 and 44 px, through the `tap-label` layer behind its text, so a link inside it still works.
- **A control drawn scaled down grows its hit area by the scale** (`FlowDiagram` titles).

### Motion

- Every motion-bearing class pairs with **`motion-reduce:`** (`motion-reduce:transition-none` / `motion-reduce:animate-none`). No animation is exempt (see [`styling.md`](./styling.md) and the animation catalog in [`tokens.md`](../docs/TOKENS.md)).

### WCAG 2.2: focus in sight, dragging, help and sign-in

The target is **WCAG 2.2 level AA**. It keeps every criterion of 2.1 AA except 4.1.1, which it removed, and adds six at A and AA. Each one is held like this:

| Criterion | What it asks here | Held by |
| --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | A pinned bar or a floating panel never hides the whole of the focused control. | `focus-not-obscured.test.ts` focuses every control of every block at 390 × 844 on a pull request, and at 1280 × 720 as well at night. `useScrollClearance` pads the scroll region under a sticky bar; `revealFocus` on `focusin` scrolls a control out from under it where the browser does not (Firefox, Safari); `useScrollEdges` scrolls focus clear of frozen columns. `yieldToFocus` moves a toast stack or the transfers panel off the focused control (`floating-yields-to-focus.test.ts`). |
| 2.5.7 Dragging Movements | Whatever a drag does, a single click or tap does too. Keys alone do not count. | `wcag-22.test.mjs` finds every drag in the source and asks for its alternative; `drag-by-click.test.ts` works each handle with single clicks. |
| 2.5.8 Target Size (Minimum) | Every hit area is at least 24 × 24 px. | axe `target-size` in the styled harness, `touch-targets.test.ts` and the `tap-target` rules of the audit probe. |
| 3.2.6 Consistent Help | Help sits in the same place on every page of a set. | One shared layout per set (`ConsoleLayout`, the site header and footer, the docs layout); `wcag-22.test.mjs` checks that the site and docs demos use it. Console pages in review. |
| 3.3.7 Redundant Entry | A step takes what an earlier step already asked. A repeated new password is allowed. | `wcag-22.test.mjs` for the reset email and the billing address. Other flows in review. |
| 3.3.8 Accessible Authentication (Minimum) | Sign-in takes a password manager and a paste, and asks no puzzle. | `wcag-22.test.mjs`: the `autocomplete` tokens, no blocked paste, no captcha. |

- **A component that pins itself over a scroll region calls `useScrollClearance`** with the element it draws.
- **A panel that floats over the page calls `yieldToFocus`** (`src/utils/yield-to-focus.ts`) with the fixed element it draws, and gives it `transition-transform` with its `motion-reduce:transition-none`. It moves to the opposite block edge (or, when that does not clear the control, the opposite inline side) while keyboard focus is under it and comes back after; a mouse never moves it. No panel is outside the test.
- **A drag handle opens its steps on a click** (2.5.7). `useHandleMenu` tells a click from a drag (4 px) and `LazyHandleMenu` (`navigation/dropdown-menu/lib/lazy-handle-menu.ts`) draws the menu, loaded on the first click. Give it the steps the drag can take, in the order bigger then smaller; a step that changes a size stays open, a step that ends the job sets `closes`. On a `role="separator"` handle `Space` opens the same menu. `drag-by-click.test.ts` does each one with a real pointer: a new handle joins its list. No gap is open; `wcag-22.test.mjs` asks for the alternative of every drag it finds.

### Contrast — WCAG 2.2 AA and APCA, both

Since 2026-11-14 every colour pair in the theme passes **both** WCAG 2.2 AA (4.5:1 text, 3:1 large text, icons and UI marks) **and** APCA 0.0.98G-4g at these `|Lc|` targets: **Lc 75** body text, **Lc 60** other text, **Lc 45** icons, **Lc 30** solid marks (dots, bars, chart series, the focus ring), **Lc 15** borders and dividers. A component picks its colours from token pairs that already pass, never a pair the theme does not document.

The accepted exceptions are recorded once, with their reasons, in [`rules/azion-ui-tokens.md`](../../rules/azion-ui-tokens.md) § "Contrast: APCA and WCAG 2": the black label on the primary orange button (Lc 46.6, to match the logo), the brand text set in the logo orange in light (about 3:1 on white, decision EB-2), the dark dividers `--border-default` `#2B2B2B` / `--border-muted` `#242424` (the original look; since 2026-12-22 a field outline is the same `--border-default`, decision A9-BRD-1, and an empty checkbox, radio or switch keeps `--border-mark` `#535353`), and three pairs a hair under their target that the owner kept as is on 2026-11-16 (light `--border-muted` on `--bg-canvas` Lc 13.3, dark `--text-muted` on `--bg-surface-raised` Lc 59.9, dark `--border-mark` on `--bg-surface-raised` Lc 14.6), and the dark code colours `--code-syntax-function` (Lc 43.5) and `--code-syntax-comment` (Lc 46.5), which pass WCAG. Do not "fix" them, and do not add one without the design owner's decision.

An owner-accepted exception that the automated axe checks would flag is listed once more, as data, in [`packages/ui/src/test/a11y-accepted.json`](../../packages/ui/src/test/a11y-accepted.json): one axe rule, the themes it applies to, and the selector of the one part that carries the colour. The list holds the brand text set in the logo orange, in light (owner decision EB-2, 2026-12-10, which reverses the 2026-11-22 bars, underlines and fills): the `Eyebrow` label, the `Quote` name, the `CompetitorComparisonSection` category heads, the `HeroTitle` highlight, the `LinkDirectory` column titles, the `Stats` prefixes and a hovered linked `FeatureItem` (hover is not checked by axe). The a11y harness and the docs smoke test drop only listed nodes; every other finding fails. An entry there needs its row in the exceptions table and an owner decision; findings that are defects go to `a11y-known.json`, which stays empty.

### Announcements, disabled reasons, native elements

- **One announcer.** A component speaks to screen readers through `useAnnouncer` (one polite live region per page), never through its own `aria-live` node (`CODE_QUALITY.md` 3.8).
- **Disabled with a reason.** Every action control takes `disabledReason`; a disabled control with a reason stays focusable (`aria-disabled`) and carries the reason in `title` (3.9).
- **Native elements first.** A table is `table`, `tr`, `th`, `td`; a list is `ul` / `li`; a button is `button`. A `role` that stands in for a native element is a defect, except table roles inside a `grid` (3.10).

## App-level keyboard contract

The keys of one control are this rule's; the keys of a whole console screen (focus when a page
opens, what `Esc` means, `⌘ S`, `/`, `?`, list keys, nothing firing while typing) are the
owner-approved contract in the consumer rule [`rules/azion-ui-keyboard.md`](../../rules/azion-ui-keyboard.md)
(decision KB01). Blocks, examples and console-facing components follow it; the `ui-craft` review
checks it, and the `keyboard` check of the styled visual suite drives it over every block and demo.

## Hard prohibitions

- Do not add `role`/ARIA to fake an interactive element when a native one fits.
- Do not put `@click` on a non-interactive element without a keyboard handler.
- Do not hand-roll ids: use `useId()`.
- Do not add a drag without a button, a menu or a click that does the same.
- Do not pin a bar over a scroll region without `useScrollClearance`.
- Do not use a raw color for the focus ring: use the ring token.
- Do not open an overlay without trapping focus and restoring it to the trigger on close.
- Do not ship a motion class without its `motion-reduce:` fallback.
- Do not introduce a colour pair that misses its APCA target or WCAG 2.2 AA, unless the design owner accepted it and it is in the exceptions table (a brand exception the axe checks flag also gets its narrow entry in `a11y-accepted.json`).
- Do not name the accessible-name prop `aria-label`: use `ariaLabel` (see [`prop-vocabulary.md`](./prop-vocabulary.md)).
- Do not declare `ariaLabel` required, and do not teach the camelCase `ariaLabel=` attribute or a `vueCompilerOptions.htmlAttributes` override; consumers write `aria-label="…"`.

## Enforcement

- **`check-contracts.mjs`** (`check:contracts`) fails a new hand-made `aria-live` node, an action control without `disabledReason` and a role standing in for a native element. Today's findings are in `scripts/code-quality-baseline.json`, which only shrinks.

- **`eslint-plugin-vuejs-accessibility`** runs in the flat config ([`eslint.config.js`](../../eslint.config.js)) at `error`. Today `alt-text`, `aria-props`, `aria-role`, and `click-events-have-key-events` are **blocking** in CI (`lint` job, zero warnings). Expanding to the full `flat/recommended` a11y set is a **ratchet**: enable the rest, fix the violations they surface, then keep them at `error`.
- **Automated a11y (`axe`)** runs in every component test (`expectNoA11yViolations`), in the a11y harness over every block and example (`src/test/a11y-blocks-*.test.ts`, `src/test/a11y-known.json` stays empty; owner-accepted brand exceptions in `src/test/a11y-accepted.json`) and on a sample of docs routes (`pnpm test:docs:smoke`). Contrast and focus rings are checked with the theme in the styled visual suite (`apps/visual`). Behavioural a11y (focus, keyboard, restore) is still also checked in review.
- **`azion-ui/require-accessible-name`** (ESLint, `error` in both presets) flags an `IconButton` or `ButtonGroup` with neither `aria-label` nor `aria-labelledby`; `test/copyable/fixtures/icon-button-name.vue` and `button-group-name.vue` proves the kebab form type-checks under create-vue compiler options; `scripts/codemod-kebab-aria-label.mjs` rewrites camelCase `ariaLabel=` attributes to the kebab form.
- **Touch targets**: `packages/ui/src/test/touch-targets.test.ts` (styled, touch emulated) measures
  the real hit area with `elementFromPoint` and holds each component at 44 px on a coarse pointer;
  the `tap-target` and `tap-target-touch` rules of the audit probe (`apps/visual/tests/audit-probe.ts`)
  sweep every docs page, example and block at 24 px with a mouse and 40 px on touch (the probe's
  measuring floor, R1-L2-3; its armed baseline only shrinks).
- **[`validate-spec-compliance.mjs`](../hooks/validate-spec-compliance.mjs)** enforces the `ariaLabel` naming; the spec's a11y section (role + keyboard map) is required by [`.specs/_template.md`](../../.specs/_template.md).

- **APCA**: [`packages/theme/test/apca-contrast.test.mjs`](../../packages/theme/test/apca-contrast.test.mjs) computes APCA 0.0.98G-4g Lc for every documented token pair (text on the surfaces, `-foreground` on its fill, icons, marks, borders) in both themes, in the theme tests of the `governance.yml` build job. It fails a pair below target that is not in the exceptions table, an exception that now passes, and an exception missing from `rules/azion-ui-tokens.md`. WCAG 3:1 for chart and severity marks is `chart-role.test.mjs` / `severity-role.test.mjs`.

## Why this rule exists

The ESLint a11y plugin catches only the static ~40% (missing `alt`, bad `role`). Focus trapping, restore-on-close, the keyboard map, and `useId` associations (the behavioural 60%) need a contract. Making them a per-component contract (declared in the spec, implemented in the component, checked by `axe` in the test layer) is what lets a consumer trust every Azion UI component in a WCAG-audited app.
