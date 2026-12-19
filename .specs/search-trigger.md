---
name: search-trigger
category: action
structure: monolithic
status: implemented
spec_version: 11
template: 2
checksum: 28dd916ab86cb3c08789738faade2fafe8a985ad1e7abfc3a02524118d58a935
created: 2026-11-12
last_updated: 2026-12-19
---

# SearchTrigger — Component Spec

## Purpose

The field-shaped button in a top bar that opens search: a magnifier, a muted label (`Search` by default) and the keycap of the shortcut that opens the same palette (`⌘K` on macOS, `Ctrl K` elsewhere, drawn by `Kbd`). It looks like an input so the bar reads "you can search here", but it is one `<button>` that emits `open`: on click and on the shortcut itself, which it binds on the window unless a mounted `Command` already listens for it. The consumer opens `Command` (or its own search) from `open`. Every app header: console, demo, docs and site: carries one: it is the single way search is offered in a top bar. With `collapsible` it folds to the magnifier alone inside a narrow container (with its label as a tooltip), so one element serves the wide and the narrow bar.

## When to use

- Use SearchTrigger only in the top bar to open the ⌘K palette (Command); search over one table is TableSearch.
- The search entry of every app header, console, demo, docs or site top bar (`AppHeader.End`), that opens the `Command` palette or a search dialog. A header without it is incomplete.
- Anywhere a shortcut-backed launcher should look like a field without being one.

## When NOT to use

- To type a query in place (filter a list, search a table): use `Input` with a search icon, `PropertyFilter`, or the `Table` search part.
- For the palette itself: use `Command`; this only opens it.
- For an icon-only toolbar action that is not search: use `IconButton`.

## Related

- `Command`: the palette this button opens; when it is mounted it owns the global ⌘K / Ctrl+K listener and `v-model:open`, and the trigger stands its own listener down.
- `Kbd`: draws the keycap with the OS-aware modifier glyph.
- `IconButton`: the shape the trigger folds to when `collapsible` and the container is narrow.
- `Tooltip`: shows the label over the folded magnifier on hover and focus.
- `AppHeader`: the bar it sits in, usually in `AppHeader.End`.

## Best practices

- Wire `@open` to the same state the shortcut opens (`<Command v-model:open="open">`), so the button and ⌘K never disagree. Without a `Command` on the page, `@open` also fires on ⌘K / Ctrl K, so a custom search dialog gets the shortcut for free.
- Keep `shortcut` equal to the key the `Command` root listens for (`K`), or clear it (`shortcut=""`) when no shortcut exists.
- Do not hand-roll the field (`<button>` + magnifier + `Kbd`) or put a bare magnifier `IconButton` in a header: the `azion-ui/require-header-search` lint rule flags both.
- With `collapsible`, put the bar inside an `@container` (the header blocks do); the trigger folds while that container is narrower than 47rem (752 px, the `--container-2xl` token) and without a container it stays folded. Do not add your own breakpoint around it: 47rem is the one threshold every header uses.
- With `collapsible`, the button sits inside the `Tooltip` wrapper, so put layout classes (`ms-auto`, `order-*`) on a parent, not on the trigger.
- Name the target in the label when the scope is narrow (`Search docs`); the label is also the accessible name.
- Leave the accessible name to the label: to name a narrower scope, change `label` (`Search docs`), not `aria-label`. An `aria-label` attribute replaces the name and must start with the visible text, or a voice-control user who says what they see cannot activate the button (WCAG 2.5.3 Label in Name).

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import Command from '@aziontech/ui/command'

  const open = ref(false)
</script>

<template>
  <SearchTrigger @open="open = true" />
  <Command v-model:open="open" />
</template>
```

## Props

| Prop             | Type      | Default | Required | JSDoc                                                                                                                                                                                                |
| ---------------- | --------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`          | `string`  | `''`    | false    | Visible muted text and accessible name; empty uses the catalog's `Search`.                                                                                                                           |
| `shortcut`       | `string`  | `'K'`   | false    | Key that opens search with ⌘ or Ctrl: drawn in the keycap, announced through `aria-keyshortcuts` and bound on the window unless a mounted `Command` already listens for it; empty removes all three. |
| `collapsible`    | `boolean` | `false` | false    | Folds to the magnifier alone while the nearest container is narrower than 47rem (752px, the `--container-2xl` token); the label stays the accessible name and shows as a tooltip on hover and focus. |
| `disabled`       | `boolean` | `false` | false    | Disables the button and its shortcut; `open` is not emitted.                                                                                                                                         |
| `disabledReason` | `string`  | `''`    | false    | Why search is unavailable. While `disabled`, the button stays focusable and carries this text as its title.                                                                                          |

## Events

| Event  | Payload                       | Notes                                                                                                                                                 |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open` | `MouseEvent \| KeyboardEvent` | Fires when the button is activated (pointer, Enter or Space) and on ⌘K / Ctrl K when no mounted `Command` claims that shortcut; not while `disabled`. |

## Slots

_none_

## States

- Visual states: `default`, `hover` (border strengthens to `--border-strong`), `focus-visible` (ring), `disabled` (the disabled fill, its outline kept, the icon and label in the disabled ink).
- Field form (the trigger wider than the folded 32 px box: `w-56`, and every non-`collapsible` trigger): a search field look with a leading search icon at the `Input` adornment size, the `Input` frame timing and the field outline `var(--border-input)`, like an `Input`: it is a search field, so it keeps the field outline beside outlined buttons, the way a text-entry field does (styling.md, One outline per row; decision CR-ACT-2, narrowed).
- Folded form (`collapsible` in a container narrower than 47rem): the icon-only square is a toolbar control with the button outline `var(--border-default)` and the medium `IconButton` glyph, like the outline icon buttons beside it.
- `data-disabled` mirrors `disabled`; `data-collapsible` mirrors `collapsible`; `data-folded` is set while a `collapsible` trigger draws its folded, icon-only form (measured with the `ResizeObserver` below), so a check can tell the button form from the field form.
- Folded (`collapsible` in a container narrower than 47rem): a `Tooltip` (`side="bottom"`, test id `<testid>__tooltip`) shows the label on hover and focus. It is disabled while the trigger is unfolded or `disabled`; the trigger measures its own label with a `ResizeObserver` to know which form is drawn.
- Not applicable: `loading`, `empty`, `error`, `readonly`, `invalid` (a trigger holds no value, no data and no validation) and `open`/`closed` (the palette owns open state). `disabled` applies.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, ⌘K / Ctrl K does not emit `open`, the keycap is not drawn and `aria-keyshortcuts` is dropped; the button still opens search on click, `Enter` and `Space`.

## Motion & Animations

| Trigger                  | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------ | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover/focus state change | `transition-colors duration-moderate-01 ease-productive-entrance`, the timing of the `Input` frame | semantic (moderate-01 · productive entrance)           | `motion-reduce:transition-none` |

## Tokens

| Region   | Token (TOKENS.md)                                                            |
| -------- | ---------------------------------------------------------------------------- |
| surface  | `var(--bg-surface)`                                                          |
| border   | field form `var(--border-input)`; folded form `var(--border-default)`; hover `var(--border-strong)` |
| label    | `.text-label-sm`, `var(--text-muted)`                                        |
| icon     | field `.text-label-sm` (the `Input` adornment), folded `.text-button-md` (the medium `IconButton` glyph); `var(--text-muted)` |
| keycap   | `Kbd` (its own tokens), `size="small"`                                       |
| spacing  | `var(--spacing-xs)` gap, `var(--spacing-sm)` inline padding                  |
| shape    | `var(--shape-control)`                                                       |
| ring     | `var(--ring-color)`, offset `var(--bg-canvas)`                               |
| disabled | `var(--bg-disabled)`, `var(--text-disabled)`; the outline stays, as on `Input` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Pattern: a WAI-ARIA APG **button** (`<button type="button">`) named from its content: a visually hidden span (`sr-only`, test id `<testid>__name`) carries the label, and the drawn label, the magnifier and the keycap are `aria-hidden`. The name is exactly the visible label (`Search`), in the wide and in the folded form, and the button carries no `aria-label`, so the visible text (`Search ⌘K`) never disagrees with an author-supplied name (WCAG 2.5.3 Label in Name; axe `label-content-name-mismatch` only applies to `aria-label` / `aria-labelledby`). A consumer `aria-label` attribute still wins and must start with the visible text.
- Shortcut: `aria-keyshortcuts="Meta+K Control+K"` (both chords `Command` listens for, in ARIA key syntax, so the server and the client render the same attribute) when `shortcut` is set; the keycap is `aria-hidden`, so the shortcut is announced once, through `aria-keyshortcuts`, and stays out of the name.
- Keyboard map: `Tab` focuses; `Enter` and `Space` activate; `⌘K` / `Ctrl K` anywhere on the page opens search (handled by `Command` when one is mounted, otherwise by the trigger, which emits `open`).
- Visible focus: the theme utility `focus-ring-offset` (a 2 px `--ring-color` ring, 2 px clear of the button, on `--bg-canvas`).
- Disabled: native `disabled` (out of the tab order, not announced as actionable); the label and icon take `--text-disabled` on `--bg-disabled` and the outline stays.
- Disabled with a reason: with `disabledReason` on a `disabled` trigger, the button carries `aria-disabled` instead of the native `disabled` attribute, keeps its tab stop, shows the disabled look (`data-disabled`) and the reason as its `title`; `open` is not emitted.
- Contrast: documented pairs only: `--text-muted` on `--bg-surface` for the label (≥ 4.5:1, light and dark) and the magnifier (≥ 3:1), `--text-default` on `--bg-surface`, the outline `--border-input` (field form) or `--border-default` (folded form) on the surface, and the focus ring `--ring-color` at ≥ 3:1 (non-text).
- `motion-reduce:transition-none` on the colour transition.
- Touch target: drawn 32 px tall in the wide form and 32 × 32 px folded on every pointer, the same box as the header's `IconButton` medium neighbours. On a coarse pointer an invisible `aria-hidden` span (`data-slot="touch-target"`, `inset-[min(0rem,calc(50%-22px))]`, the `IconButton` technique) grows the hit area to 44 px minimum on both axes without changing the drawn size.
- Extension points: the button carries `data-slot="search-trigger"` and the `data-testid` fallback `search-trigger` (the consumer's `data-testid` wins; inner parts are `search-trigger__icon`, `__name`, `__label`, `__shortcut`, and `search-trigger__tooltip` on the `collapsible` wrapper). The consumer `class` and attributes land on the button itself; layout classes (`ms-auto`, `order-*`) go on a parent, because under `collapsible` the button sits inside the `Tooltip` wrapper. The typed surface is the exported `SearchTriggerProps`.

## Internationalization

| Key                   | English source | Override prop |
| --------------------- | -------------- | ------------- |
| `searchTrigger.label` | `Search`       | `label`       |

- Formatting: none. The modifier glyph comes from `Kbd` (`kbd.ctrl` on non-Apple platforms).

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `gap-`, `text-start`); the magnifier leads at the inline start.
- Icons: the magnifier and the keycap are not mirrored.
- Keyboard: no arrow keys.
- User data: none; the keycap is `dir="ltr"` (from `Kbd`) so `⌘K` keeps its order.

## Responsive

- Container queries: with `collapsible`, while the nearest `@container` is narrower than 47rem (the `@2xl:` variant, 752 px, the `--container-2xl` token: the theme declares its container scale in `@theme`, so `@2xl` is 752 px and the code writes the variant, never a raw `@min-[47rem]`) the label and keycap hide and the button becomes a 32 × 32 px square with a tooltip; from 47rem it is the field (`w-56`), and it may shrink below that, its `Tooltip` wrapper with it, when the bar's end region gives way, so a crowded header narrows the field instead of overlapping the bar's start. The threshold is the design sample's measured one (the console bar with breadcrumb, Create, Agent and avatar runs out of room at 740 px of content box).
- Narrow: without `collapsible` the label truncates with an ellipsis and the keycap stays.
- Touch: drawn at 32 px everywhere; the hit area grows invisibly to 44 px minimum on coarse pointers, and the keycap hides there (`pointer-coarse:hidden`), since a touch screen has no keyboard to press it (the label and `aria-keyshortcuts` stay); no hover-only affordance (hover only strengthens the border; the folded tooltip also opens on focus).
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the field shrinks to its content.

## Performance

- Bundle budget: 10.5 KB gzip for `./search-trigger` in `.size-limit.json` (includes `Kbd`, `Tooltip` with its placement composable, the translate composable and the window `keydown` listener with the shared shortcut registry). `Tooltip` is 4.5 KB of it, and an app header already ships `Tooltip` for its other icon buttons, so the marginal cost in a real bundle is the wrapper alone.
- Runtime budget: one `keydown` listener on the window and one `ResizeObserver` on the button (VueUse, disposed with the component) while mounted.
- Heavy parts: none.

## Examples

- Default: the field with its `⌘K` / `Ctrl K` keycap.
- Disabled: `disabled`.
- DisabledReason: `disabled-reason` says why search is unavailable: the button stays in the tab order, carries the reason as its title and does not open, and the reason is also shown beside it so keyboard and touch users can read it.
- Collapsible: the same trigger in a narrow and a wide `@container`, folded (tooltip on hover and focus) and unfolded.

The Collapsible example is justified: `collapsible` is the prop whose output depends on the container, and only a side-by-side frame shows both forms.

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
