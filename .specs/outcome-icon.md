---
name: outcome-icon
category: feedback
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: 935f69e8f95a134f15f0c1f229a76ec0ad2ba56627a6cf9c0f47e4946c802846
created: 2026-11-11
last_updated: 2026-12-22
---

# OutcomeIcon — Component Spec

## Purpose

Use OutcomeIcon for the bare round glyph that says how one run ended, or whether a value is set: a setting on or off, a certificate issued or not. The live state of a resource with a label (Active, Running) is a StatusIndicator.

A small round mark that states how something ended: a check for success, a cross for danger, an exclamation for warning and a dash for neutral (not set, not run). With `animated` the disc scales in and the glyph draws itself when the mark appears and every time its severity changes, so an outcome screen or a finished row can mark the moment a run lands; under reduced motion it shows at once.

## When to use

- At the head of an outcome screen (deploy succeeded or failed), at the large size, animated.
- In a checklist of finished items, at the small size, to say one is done or not set.
- Beside a label that reports a finished run, when the run's state turns from running to an outcome.
- Beside a value that is on or off, or set or missing, at the small size: `success` when it is on or set, `neutral` when it is off or missing. A capability of a deployment setting reads Enabled or Disabled; a domain's certificate reads its name, or No certificate.

## When NOT to use

- A state that is still running: use `spinner` or `status-indicator` with `loading`.
- Steps that can still be running, or a static icon: an `az-circle-*` icon in `-mark`.
- A labelled status pill in a table cell: use `tag` or `status-indicator`. A cell that holds a value set or missing (a certificate) is the exception: the mark beside the value, never a `tag`.
- A value that is simply off or missing: never `danger`; danger is a run that failed.
- A message with text and actions: use `alert` or `toast`.

## Related

- `status-indicator`: a coloured dot with a label, for live states.
- `tag`: a labelled pill for a state.
- `toast`: reports the outcome of an async action wherever the user is.

## Best practices

- Pair the mark with words that say the same thing; the mark is not the only cue.
- Animate only the mark that just changed; a list of animated marks on load is noise.
- Give a specific `ariaLabel` (`Deployed`, `Done`) when the catalog name is too generic.
- On or off, set or missing: the check (`success`) for on or set, the dash (`neutral`) for off or missing, the label in `--text-default` for on and `--text-muted` for off, with `--spacing-xs` between the mark and the label.
- When the label already states the outcome (Enabled, Disabled, No certificate), hide the mark with `aria-hidden="true"`; when the label only names the value (a certificate's name), name the mark with the outcome (`aria-label="Verified"`).

## Usage

```vue
<script setup>
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
</script>

<template>
  <OutcomeIcon
    severity="success"
    size="large"
    animated
    aria-label="Deployed"
  />
</template>
```

## Props

| Prop        | Type                                              | Default     | Required | JSDoc                                                                                                        |
| ----------- | ------------------------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `severity`  | `'success' \| 'danger' \| 'warning' \| 'neutral'` | `'success'` | false    | The outcome the mark shows: a check, a cross, an exclamation or a dash.                                      |
| `size`      | `'small' \| 'medium' \| 'large'`                  | `'medium'`  | false    | Size token: 16, 20 or 48 px.                                                                                 |
| `animated`  | `boolean`                                         | `false`     | false    | Scales the disc in and draws the glyph when it appears or its severity changes; static under reduced motion. |
| `ariaLabel` | `string`                                          | `''`        | false    | Accessible name. Empty uses the locale catalog name of the severity.                                         |

## Events

_none_

## Slots

_none_

## States

- `data-severity`: `success` | `danger` | `warning` | `neutral`; `data-size`: `small` | `medium` | `large`
- `data-state`: `pending` (disc scaled down and transparent, glyph undrawn) | `settled`; a static mark is always `settled`. `pending` applies at once and only the way back to `settled` is animated, so every severity change replays in full
- `data-animated` mirrors the `animated` prop

## Motion & Animations

| Trigger                           | Animation / Transition                                                                                                                                                                | Token                                               | Reduced-motion fallback                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------- |
| appear or severity change (disc)  | `transition duration-moderate-02 ease-expressive-entrance`                                                                                                                            | duration `moderate-02`, curve `expressive-entrance` | `motion-reduce:transition-none`; the flip is skipped |
| appear or severity change (glyph) | `transition-all duration-slow-01 ease-expressive-entrance`, delayed by `[transition-delay:var(--transition-duration-moderate-01)]` (the `moderate-01` value; there is no delay token) | duration `slow-01`, curve `expressive-entrance`     | `motion-reduce:transition-none`                      |

## Tokens

| Region                      | Token                                                                      |
| --------------------------- | -------------------------------------------------------------------------- |
| success disc / glyph        | `var(--success-mark)` / `var(--text-contrast)`                             |
| danger disc / glyph         | `var(--danger-mark)` / `var(--text-contrast)`                              |
| warning disc / glyph        | `var(--warning-mark)` / `var(--text-contrast)`                             |
| neutral disc / ring / glyph | `var(--bg-surface-raised)` / `var(--border-default)` / `var(--text-muted)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Not focusable; no keyboard map.
- ARIA: the root `svg` is `role="img"` named by `ariaLabel` or the catalog name of the severity.
- The shape of the glyph tells the outcomes apart without colour (WCAG 1.4.1); the disc is a mark-weight status colour (`--*-mark`) that meets 3:1 and APCA Lc 45 on every surface, and the glyph (`--text-contrast`) meets the same against the disc, in both themes (WCAG 1.4.11; `packages/theme/test/status-mark-role.test.mjs`).
- Motion is decorative and skipped under `prefers-reduced-motion`.

## Internationalization

| Key                   | English source  | Override prop |
| --------------------- | --------------- | ------------- |
| `outcomeIcon.success` | Succeeded       | `ariaLabel`   |
| `outcomeIcon.danger`  | Failed          | `ariaLabel`   |
| `outcomeIcon.warning` | Needs attention | `ariaLabel`   |
| `outcomeIcon.neutral` | Not set         | `ariaLabel`   |

- Formatting: none.

## Right-to-left

- Layout: no layout of its own.
- Icons: the check, cross, exclamation and dash are not mirrored.
- Keyboard: none.
- User data: none.

## Responsive

- Container queries: none: fixed size per `size`.
- Narrow: unchanged.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: 2.31 KB gzip for `./outcome-icon` in `.size-limit.json`.
- Runtime budget: none: two `requestAnimationFrame` ticks per replay.
- Heavy parts: none.

## Examples

- Default: the four severities.
- Danger: `severity="danger"` for something that failed: a cross, named Failed by the locale catalog.
- Warning: `severity="warning"` for something that finished but needs attention: an exclamation, named Needs attention by the locale catalog.
- Neutral: `severity="neutral"` for something off, missing or not run yet: a dash, named Not set by the locale catalog.
- Sizes: small, medium and large in context.
- Animated: justified: the mark turns from neutral to an outcome on a button press, which is the only way to show the replay.
- WithLabel: justified: the on or off and set or missing pattern beside a label, as deployment settings and certificates use it, with the accessible name rule.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
