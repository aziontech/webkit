---
name: <kebab-case-name>
category: <action|ai|chart|code|content|data|docs|feedback|input|layout|marketing|navigation|overlay|section>
structure: <monolithic|composition>
status: draft
stability: preview
spec_version: 1
template: 2
figma:
  url: <https://figma.com/design/...>
  node_id: <e.g. 10:42>
checksum: 6e022d9f5037b24d1a7f1ea33dfac093c912bcac55b36e519367ecd8ac3fd6be
created: <YYYY-MM-DD>
last_updated: 2026-11-15
---

# <Name> — Component Spec

## Purpose

<1–3 sentences. What the component is, when to use it, what makes it different from siblings in the same category.>

## When to use

<!-- Bullets: the concrete situations this component is the right choice for. Extracted
     into the catalog (useWhen) + surfaced by the MCP (get_best_practices / suggest_component).
     Write them in the words of the product task: the usage check (`check:usage`, step 8 of
     /component-new) only passes when a fresh agent finds the component from its intent. -->

- <use case>

## When NOT to use

<!-- Bullets: situations where a sibling/other component fits better — name it. This is
     what resolves "X vs Y" (e.g. badge vs tag, dialog vs drawer). Extracted as avoidWhen. -->

- <anti-case → use `<other-component>` instead>

## Related

<!-- Sibling / commonly-paired components, each with one-line "why/when". Extracted as related. -->

- `<component>` — <how it differs / when to reach for it instead>

## Best practices

<!-- Bullets: do/don't guidance specific to this component. Extracted as bestPractices. -->

- <practice>

## Usage

<!-- ONE fenced ```vue block with:
       • the canonical import path from packages/ui/package.json#exports
       • a minimal <script setup> that imports the component
       • a minimal <template> showing the public API
     For structure: composition, the template MUST render the full anatomy
     (every sub-component listed in the Sub-components section, in the order
     the consumer would compose them). For structure: monolithic, render the
     root with the most representative props.
     The catalog and the docs page show this block as the usage of the
     component; the examples in examples/<name>/ are separate files. -->

```vue
<script setup>
import MyComponent from '@aziontech/ui/<name>'
</script>

<template>
  <MyComponent label="Click me" />
</template>
```

<!-- Composition example (structure: composition):
     LEAD with the compound dot-notation form — one import of the root, every
     sub-component reached as `<Root.Part>`. The standalone imports remain
     available (and are the tree-shaking path) — the root via `<name>-root`,
     each sub-component via `<name>-<part>` — but the docs lead with compound.
     The root binding MUST be PascalCase (`Dialog`); a lowercase root would
     collide with a native element and not resolve. See
     `contributing/rules/compound-api.md`.

```vue
<script setup>
import Dialog from '@aziontech/ui/dialog'
</script>

<template>
  <Dialog>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>Confirm action</Dialog.Title>
      <Dialog.Description>This cannot be undone.</Dialog.Description>
      <Dialog.Close>Cancel</Dialog.Close>
    </Dialog.Content>
  </Dialog>
</template>
```

Tree-shaking alternative — the standalone root + each sub-component from its own
entry (no `Object.assign` compound pulled in):

```vue
<script setup>
import Dialog from '@aziontech/ui/dialog-root'
import DialogTrigger from '@aziontech/ui/dialog-trigger'
import DialogContent from '@aziontech/ui/dialog-content'
</script>
```
-->

## Sub-components

<!-- Omit this section when structure: monolithic. -->
<!-- For structure: composition, list every public sub-component AND the folder layout the component-scaffolder must emit. Each sub-component lives in its own folder under the root component, one folder per part. The file name keeps the full prefix (e.g. `dialog-trigger.vue`, never `index.vue`) so traces and editor breadcrumbs stay unambiguous. -->
<!-- Composition components ship a COMPOUND API: an `index.ts` that uses `Object.assign` to attach every sub-component to the root (vue-tsc generates the adjacent `index.d.ts`, so `<Root.Part>` is typed; never hand-write the `.d.ts` — it is gitignored). Consumers reach `<Root.Part>` with one import, while the standalone sub-component imports remain for tree-shaking. Member names mirror THIS component's anatomy (`SortButton`, not a generic `Trigger`); `Trigger`/`Content` are for overlay/disclosure components only. See `contributing/rules/compound-api.md`. -->

<!-- Part words come from the closed list in `contributing/rules/naming.md` § 2 (Trigger, Content,
     Header, Body, Footer, Title, Description, Close, Item, Group, Label, Separator, List) or a
     domain part the root declares. There is no Portal or Overlay part: Content renders both. -->

- `<name>-trigger/<name>-trigger.vue` — purpose
- `<name>-content/<name>-content.vue` — purpose
- `<name>-title/<name>-title.vue` — purpose
- `<name>-description/<name>-description.vue` — purpose
- `<name>-close/<name>-close.vue` — purpose

<!-- Resulting layout (composition, canonical):

  packages/ui/src/components/<category>/<name>/
  ├── <name>.vue
  ├── index.ts                    (compound: Object.assign attaches every sub-component; vue-tsc emits index.d.ts)
  ├── injection-key.ts            (shared by every sub-component; one directory up from each sub-component)
  ├── composables/
  │   └── use-<name>-context.ts   (exported, with its context type: CODE_QUALITY.md § 3.5)
  ├── <name>-trigger/
  │   └── <name>-trigger.vue
  ├── <name>-content/
  │   └── <name>-content.vue
  └── ...

  No per-component package.json. The root export (`./<name>`) points at
  `index.ts`, NOT the root `.vue`, and a standalone `./<name>-root` points at
  the root `.vue`. Sub-component exports stay flat (`./<name>-trigger`) and
  point at their `.vue` regardless of the folder nesting. Run
  `pnpm --filter @aziontech/ui build:exports` after adding them. -->

<!-- Compound API file (composition only), beside `<name>.vue` — one `.ts`; vue-tsc derives index.d.ts:

```ts
// index.ts
import Root from './<name>.vue'
import RootPart from './<name>-part/<name>-part.vue'
export default Object.assign(Root, { Part: RootPart })
```
-->

## Props

| Prop | Type | Default | Required | JSDoc |
|---|---|---|---|---|
| `label` | `string` | `''` | false | Text content rendered inside the component. |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost'` | `'primary'` | false | Visual variant. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | false | Size token; affects height, padding, typography. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies disabled tokens. |

<!-- Rules enforced by spec-validator:
     - camelCase prop names (consumers write the kebab attribute); no `is`/`has` prefix on booleans;
       names and value sets from `contributing/rules/prop-vocabulary.md`.
     - At most 20 props on a root (`contributing/docs/CODE_QUALITY.md` § 3.4); past that, a feature
       becomes a companion part. The `.vue` declares them as an exported `interface <Component>Props`.
     - Visual variants always named `variant` (a sort of part is `type`). Sizes always named `size`.
     - Every prop has a JSDoc one-liner; no empty cells.
     - Types are union literals or primitives; no `any`.
     - Required is `true` / `false` — never `yes` / `no`, so the column reads as the
       boolean it is, like the Type and Default columns beside it.
     - Escape every `|` inside a union type (`'a' \| 'b'`), or the pipe closes the cell
       and the row renders with extra columns.
     - Defaults — pick the value that makes rendering predictable, never the word "undefined":
         • An optional string holding renderable text (`label`, `value`, `placeholder`,
           `description`, `icon`, `href`) defaults to `''` (empty string).
         • An optional boolean defaults to `false`; an optional number to its neutral value.
         • Reserve `undefined` — written UNQUOTED — only for props where absence ≠ empty:
           controlled state (`open`, `modelValue`) or an optional resource whose presence
           toggles rendering (`src`).
         • NEVER write the literal `` `'undefined'` `` (quoted) in the Default column — that is the
           string "undefined", not the absence of a value. The matching `.vue` must use the same
           value in `withDefaults` (`label: ''`, never `label: undefined`). -->

## Events

| Event | Payload | Notes |
|---|---|---|
| `click` | `(event: MouseEvent)` | Fires on activation. |
| `update:open` | `(value: boolean)` | v-model:open. |

<!-- Rules:
     - Event names in kebab-case (or `update:<prop>` for v-model, declared with defineModel).
     - An activation event's payload is the DOM event first, then the subject:
       `(event: MouseEvent, item: <Component>Item)` (`contributing/rules/event-payloads.md`).
     - A model or value event carries the new value only; no `<x>-change` echo of `update:<x>`. -->

## Slots

| Slot | Scope | Notes |
|---|---|---|
| `default` | — | Main content. |
| `actions` | — | Trailing action area. |

<!-- Use `—` (em-dash) in Scope when the slot has no scoped props. -->

## States

- Visual states: `<only the states this component draws, and on which part, e.g. hover and focus-visible on the trigger>`
- `data-state`: `open` | `closed`
- `data-disabled` mirrors the `disabled` prop
- `data-orientation`: `horizontal` | `vertical`
- `<loading, empty, error, readonly, invalid: one line each the component owns>` (`contributing/rules/component-states.md`); a component that shows a list takes the list state contract of `contributing/docs/CODE_QUALITY.md` § 3.7

<!-- Describe this component. Delete every line that does not apply, never write "where applicable".
     A static component writes "`default` only; <what it is> is static". -->

## Motion & Animations

| Trigger | Animation / Transition | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback |
|---|---|---|---|
| open (overlay / popover) | `animate-popup-scale-in` | semantic (150ms · cubic-bezier) | `motion-reduce:animate-none` (instant) |
| close (overlay / popover) | `animate-popup-scale-out` | semantic (110ms · cubic-bezier) | `motion-reduce:animate-none` (instant) |
| hover/focus state change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog) | `motion-reduce:transition-none` |
| loading indicator | component (`Spinner`) | semantic (`animate-spin-settle`) | `aria-hidden="true"` + `motion-reduce:animate-none` |

<!-- Rules:
     - Every animation MUST come from packages/theme/src/tokens/primitives/animations/animate.js.
     - Every motion-bearing transition pairs with `motion-reduce:transition-none` (or `motion-reduce:transform-none` / `motion-reduce:animate-none`).
     - No `@keyframes` declared inside the component.
     - Decorative spinners/loaders use `aria-hidden="true"`.
     - If the component is static (no motion), write `_none_` in this section. Do not omit the section. -->

## Tokens

| Region | Token (TOKENS.md) |
|---|---|
| typography (label) | `.text-button-lg` |
| surface | `var(--bg-surface)` |
| spacing.x | `var(--spacing-md)` |
| shape | `var(--shape-button)` |
| ring | `var(--ring-color)` |

<!-- Every token here must exist in contributing/docs/TOKENS.md.
     spec-validator and token-mapper independently verify this. Spacing is semantic
     (`--spacing-2xs` … `--spacing-2xl`), never the primitive `--spacing-1` … `--spacing-96`.
     A status icon on a surface takes its `-mark` token, never `-foreground` or the fill. -->

## Theme gaps

<!-- One row per Figma variable that has no TOKENS.md equivalent yet; delete the row when the token lands.
     With no gap, write `_none_` in place of the table. -->

| Figma variable | Temporary primitive | Follow-up |
|---|---|---|
| `<figma var>` | `<closest primitive>` | `TODO: tokenize` |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` (`focus-ring` in a tight frame, `focus-ring-inset` where the edge clips); `<which element draws it>`
- Keyboard map: `<each key this component handles and what it does>`
- ARIA: `<the role or native element of the root, and each aria-* attribute it sets and when>`
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state, and the APCA targets: name the documented token pair (`rules/azion-ui-tokens.md` § Contrast), not a measured ratio, which goes stale when a token changes
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states
- Touch target: at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer, through an invisible hit area (`contributing/rules/accessibility.md` § Touch targets), or a justified deviation
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): `data-slot="<name>"` and the `data-testid` fallback `<name>` on the root, the exported `<Component>Props`, how a consumer `class` reaches the root, and the exported context composable of a compound

<!-- A static component (not focusable, no keys) writes "Not interactive and not focusable; no keyboard map"
     in place of the focus, keyboard and touch-target lines, and keeps the ARIA, contrast and extension lines. -->

## Internationalization

<!-- Required on template 2 (every spec created by spec-create from 2026-11-12 on).
     List every built-in string the component renders or announces (visible text, aria-label,
     aria-live text, placeholder, title) as a message key, its English source and the
     prop that overrides it. Dates, numbers, currency, relative time and plurals go through
     `Intl` with the locale from `ConfigProvider`. Write "No built-in strings" when that is true.
     Keys sit in the camelCase component namespace (`<componentName>.<key>`; shared words in
     `common`) and are added to all three catalogs, `packages/ui/src/locales/en.ts`, `pt-BR.ts`
     and `es.ts` (`contributing/rules/naming.md` § 13). -->

| Key | English source | Override prop |
|---|---|---|
| `<name>.<part>` | `<English text>` | `<prop or —>` |

- Formatting: `<Intl API used, or "none">`

## Right-to-left

<!-- Required on template 2. How the component renders under `dir="rtl"`. When it only composes another
     component, write "Follows `<component>`" and nothing else. -->

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`); `<any exception and why>`
- Icons: `<mirrored icons (arrows, chevrons) / non-mirrored icons (play, logos, code)>`
- Keyboard: `<which arrow key moves where under rtl (ArrowLeft = next in rtl, ...)>`
- User data: `<bdi> / dir="auto" around <domains, IDs, code, a number formatted with a Latin unit (1.2 MB, 42 ms), or "none">`

## Responsive

<!-- Required on template 2. Behaviour from 320 px to 2560 px and in narrow containers.
     When it only composes another component, write "Follows `<component>`" and nothing else. -->

- Container queries: `<@container breakpoints the component reacts to, or "none: fixed size">`
- Narrow (≤ 640 px or a narrow container): `<what changes: stacking, sheet, truncation, ...>`
- Touch: targets ≥ 24 px (44 px on `pointer: coarse`); `<hover-only affordances and their touch alternative>`
- Reflow: no horizontal scroll at 320 px and 200 % zoom (WCAG 1.4.10, 1.4.12); `<exceptions such as data tables>`

## Performance

<!-- Required on template 2. The budgets CI and review hold the component to. Never copy the size
     figure here: `.size-limit.json` is the one place it lives. -->

- Bundle budget: the `<name>` entry in `.size-limit.json`; `<what the entry pulls in, when it is not obvious>`
- Runtime budget: `<interaction or render budget, e.g. "1k options open in < 100 ms", or "none: static">`
- Heavy parts: `<lazy-loaded parts (editor, charts), virtualization, or "none">`

## Examples

One card is one thing a person or an agent would copy (`contributing/rules/naming.md` § 4).

- Default: `default.vue`, always first.
- One file per value of each meaning axis (`variant`, `severity`, `status`, `type`), named by the value: `outline.vue`, `danger.vue`.
- Sizes: `sizes.vue`, the whole ordered scale side by side. Only when the component has more than one `size`.
- Loading: `loading.vue`, only when the component has a `loading` prop.
- Disabled: `disabled.vue`, only when the component has a `disabled` prop.
- One file per other state in ## States: `empty.vue`, `error.vue`, `readonly.vue`.
- One file per icon or slot job (`with-icon.vue`) and per real use case (`form-submit.vue`).

<!-- Rules:
     - Replace the list above with the real one, one bullet per file. Every bullet is counted as an
       example by `check:complete` (examples-count), so any other remark goes in Purpose or Best practices.
     - `variants.vue`, `severities.vue`, `statuses.vue`, `types.vue`, `basic`, `playground` and `demo` are
       retired names, and `check:naming` fails them.
     - A state file changes only the prop it demonstrates. No `variant` × `size` crossing.
     - No LightDark, Accessibility, WithSlots, Controlled or Uncontrolled example unless it is justified here.
     - The harnesses (a11y, hydration, server render) and the styled visual suite cover every example. -->

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
