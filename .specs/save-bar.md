---
name: save-bar
category: layout
structure: monolithic
status: implemented
checksum: 0b264e3ef66ee878534920ae6f721b4bde7154bd4d0b992731cb74c2a8e41a2f
spec_version: 13
template: 2
created: 2026-11-10
last_updated: 2026-12-27
---

# SaveBar — Component Spec

## Purpose

The bar at the bottom of a settings or create page that holds the status of unsaved work and its Discard (or Cancel) and Save actions. `floating` overlays the bottom of the scroll region without moving the content and is shown while the form is dirty; `docked` takes its own row at the bottom; `plain` closes a form column saved as one unit, always shown; `fade` closes a wizard step with no border or surface, the step content fading into the canvas above Back and Next; `centered` floats the actions as a raised card centred over the bottom of a create page, always shown.

## When to use

- A settings page whose changes are staged and saved together: show the floating bar while the form is dirty or saving.
- A create page or account form with one Save for the whole page (`plain`).
- A full-page wizard step: Back in `leading`, the step's primary action in `actions` (`fade`).
- A create page (Create Team, Create Zone, Create Function): Cancel and Create in a raised card centred at the bottom of the form, over the content, at every width (`centered`). Use it instead of a full-width `floating` bar there.

## When NOT to use

- A card that saves on its own: put the actions in the card footer.
- A drawer or dialog form: use the `PanelFooter` of `drawer` or `dialog`.
- A one-off confirmation: use `confirm-dialog`.

## Related

- `button`: the actions: an outlined Discard or Cancel, then a primary Save with `loading` while it runs.
- `settings-group`: the bands the bar saves.
- `confirm-dialog`: the guard shown when someone leaves with unsaved changes.

## Best practices

- Render the floating bar with `v-if="dirty || saving"` inside a `Transition`, so it slides in when the first change is made.
- Say what changed and when it takes effect in the status sentence; keep it to one line.
- Disable Discard and set `loading` on Save while saving.
- Do not build a centred action pill by hand (a sticky footer with a bordered card and a shadow): that is `variant="centered"`.
- `floating` and `docked` are for the dirty state of a settings page; `centered` and `plain` are for a create page or a form saved as one unit and stay on screen.
- Listen to `save` to give the page `⌘ S` (`Ctrl S` off Apple): run the same save as the Save button, and do nothing when the form has no unsaved changes. Show the shortcut on Save with `Kbd` and `aria-keyshortcuts="Meta+S Control+S"` (the console keyboard standard, `rules/azion-ui-keyboard.md`).

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'

  const save = () => {}
</script>

<template>
  <SaveBar shortcut="meta+s" @save="save">
    You have unsaved changes.
    <template #actions>
      <Button
        type="button"
        label="Discard"
        variant="outline"
        size="medium"
      />
      <Button
        variant="primary"
        size="medium"
        aria-keyshortcuts="Meta+S Control+S"
        @click="save"
      >
        Save
        <Kbd
          meta
          size="small"
          aria-hidden="true"
          >S</Kbd
        >
      </Button>
    </template>
  </SaveBar>
</template>
```

## Props

| Prop       | Type                                                        | Default      | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | ----------------------------------------------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `variant`  | `'floating' \| 'docked' \| 'plain' \| 'fade' \| 'centered'` | `'floating'` | false    | How the bar sits at the bottom of its scroll region. See the variant table below.                                                                                                                                                                                                                                                                                                                                              |
| `column`   | `'full' \| 'form' \| 'focused' \| 'form-single'`            | `'full'`     | false    | Lines the content of a `floating` or `docked` bar up with the page column above it (`layout-column-form` / `layout-column-focused` / `layout-column-form-single`); the bar's border and fill still span the region. `plain` and `fade` always close a form column: `form-single` narrows it to the single-column create form measure, any other value keeps `layout-column-form`. Ignored by `centered`, which centres itself. |
| `shortcut` | `string`                                                    | `''`         | false    | Keys that emit `save` while the bar is shown, in the `useShortcuts` syntax (`meta+s` is `⌘ S`, `Ctrl S` off Apple). Empty binds no key.                                                                                                                                                                                                                                                                                        |

Each `variant` is one placement plus one surface, named for what a reader sees:

- `floating`: overlays the bottom of the scroll region; the content does not move; canvas band with a top border; use for the dirty state of a settings page.
- `docked`: its own row at the bottom of the region; the content ends above it; canvas band with a top border; use for the dirty state when nothing may be covered.
- `plain`: the last row of a form column, always shown; surface band with a muted top border; use for a form saved as one unit.
- `fade`: the last row of a wizard step, always shown; a gradient from transparent to the canvas, no border; use for a full-page wizard step (Back, Next).
- `centered`: a card centred at the bottom of the region, over the content; raised card with a border and a large shadow; use for a create page (Cancel, Create).

## Events

| Event  | Payload                  | Description                                                                                                                                                                                                                                                                                           |
| ------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `save` | `(event: KeyboardEvent)` | The `shortcut` keys (`meta+s`: `⌘ S`, `Ctrl S` off Apple) were pressed while the bar is mounted. The bar registers the shortcut only while `shortcut` is set, prevents the browser's own save, and lists it in `ShortcutsDialog` as Save changes. The page decides whether there is anything to save. |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                |
| --------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The status sentence on the left, such as You have unsaved changes.                                                                                                                                   |
| `leading` | —     | Replaces the whole leading region (the info icon and the sentence) with your own content, such as a `StatusIndicator` (Saving…, Saved) or an unsaved-changes count. Takes precedence over `default`. |
| `actions` | —     | Discard or Cancel, then Save, on the right.                                                                                                                                                          |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop on the root
- `data-column` mirrors the `column` prop on the content row of a `floating`, `docked`, `plain` or `fade` bar (decision R1-G1-2: a single-column create form, OD-1129-7, passes `form-single` so the actions end at its column)
- Floating inset: while a `floating` bar is mounted it publishes its measured height on the document root as `--save-bar-inset` (for a scroll region of its own, such as a code editor, to pad its bottom) and `--save-bar-height` (so the `toaster` stacks above the bar, on top of any `--toast-offset-bottom` the app sets for its own bottom chrome, which the bar never overwrites), and updates both when the bar resizes. When the bar would cover the end of the content, the root grows to the bar's height so the last field can scroll clear of it, whether the content scrolls in a scroll region of its own or the page itself scrolls; when there is nothing left to cover, the root stays at zero height. The check runs again whenever the content around the bar resizes (rows that load after the bar mounts, a table that grows), so content that only grows under the bar later still gets its room. Both properties are removed when the bar unmounts or changes to another `variant`. Every other variant sits at the bottom too, so it publishes `--save-bar-height` the same way (a toast never covers its Save or Discard) but no `--save-bar-inset` and no reserved height.
- Responsive: the root is the `@container/save-bar`. `floating` and `docked` put the message and the actions on one row from `@xl` of the bar; below it the actions stack full width under the message, Discard above Save, so the screen order is the focus order. `plain` stacks the same way below `@md`. `fade` keeps `leading` (Back) and the actions on one row at every width, the actions at the inline end. `centered` keeps the card centred and one row: the optional `leading` or `default` content first, then the actions; the card never grows wider than the bar and lets clicks through around it. Below `@md` of the bar (a phone) the card docks: the row becomes a full-width opaque strip with a top border (`var(--bg-canvas)`, `var(--border-default)`), the card drops its border, fill, radius and shadow, and the leading content starts and the actions end on the page inset, so the bar reads as the bottom of the screen instead of a card floating over the form (decision R1-N3-3, A7-263). The bar keeps `env(safe-area-inset-bottom)` clear on phones.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, ⌘ S / Ctrl S does not emit `save`, the browser's own save is not prevented and the shortcut is not listed.

## Motion & Animations

_none_: the consumer wraps the bar in a `Transition` when it appears with the dirty state. The root carries `transition-none`, so the height it reserves applies at once, also where a reduced-motion rule gives every element a short transition.

## Tokens

| Region                  | Token (TOKENS.md)                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| floating/docked surface | `var(--bg-canvas)` · border `var(--border-default)`                                                                                                                                 |
| plain surface           | `var(--bg-surface)` · border `var(--border-muted)`                                                                                                                                  |
| fade surface            | gradient `transparent` to `var(--bg-canvas)`, no border                                                                                                                             |
| centered card           | `var(--bg-surface-raised)` · border `var(--border-default)` · `var(--shape-card)` · `var(--shadow-lg)`; docked below `@md`: `var(--bg-canvas)` · top border `var(--border-default)` |
| status text             | `.text-body-sm` · `var(--text-default)`                                                                                                                                             |
| status glyph            | `var(--text-muted)`                                                                                                                                                                 |
| gaps                    | `var(--spacing-xs)` · `var(--spacing-sm)` · `var(--spacing-xl)`                                                                                                                     |
| padding                 | `var(--spacing-sm)` · `var(--spacing-md)` · `var(--spacing-lg)` · `var(--spacing-xl)`                                                                                               |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by the action buttons.
- Keyboard map: `Tab` reaches Discard, then Save, in reading order; on a phone the actions stack in the same order, Save last at the bottom nearest the thumb, so the screen order matches the focus order. With `shortcut="meta+s"`, `⌘ S` (`Ctrl S` off Apple) emits `save` from anywhere on the page, also while typing in a field (a shortcut with a modifier), and the browser's Save page dialog never opens; inside an open modal layer it fires only for a bar inside that layer (registered through `useShortcuts` with the bar as its element). Tests: `save-bar.test.ts` › save shortcut.
- ARIA: the root is a `footer`; the status glyph is `aria-hidden`. The status sentence (`__message`, the `leading` / default slot) is spoken through the page's one persistent polite live region (the shared `useAnnouncer`), not through a `role="status"` on the message, since a live region mounted together with its text is often not announced: a `floating`, `docked` or `centered` bar speaks its sentence shortly after it appears (shown when the form turns dirty), and every variant speaks it again whenever it changes; an always-shown `plain` or `fade` bar is silent at mount (WCAG 4.1.3 Status Messages), all without moving focus. When the bar unmounts, its last sentence leaves the live region (a `Saving changes…` that ended is never read again).
- Contrast ≥4.5:1 for the status sentence.

## Internationalization

The status sentence and the action labels come from the consumer's slots. One built-in string labels the shortcut in the `ShortcutsDialog` list:

| Key                    | English source | Override prop |
| ---------------------- | -------------- | ------------- |
| `saveBar.saveShortcut` | `Save changes` | —             |

- Formatting: none.

## Right-to-left

- Layout: logical utilities only (`ms-auto`, `me-auto`, `ps-`); the message sits at the inline start and the actions at the inline end.
- Icons: the info glyph is not mirrored.
- Keyboard: none of its own; `Tab` order follows the actions in the slot.
- User data: none.

## Responsive

- Container queries: the root is `@container/save-bar`; `floating` and `docked` go to one row from `@xl`, `plain` stacks below `@md`.
- Narrow (≤ 640 px or a narrow container): the actions stack full width under the message, Save last at the bottom (screen order is focus order); the bar keeps `env(safe-area-inset-bottom)` clear.
- Touch: the actions are `Button` at `medium`, full width when stacked; no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the floating bar reserves scroll room so it never hides the last field.

## Performance

- Bundle budget: the `save-bar` entry in `.size-limit.json` (it carries the `useShortcuts` registry behind the `save` shortcut, which an app loads once and shares with every other shortcut).
- Runtime budget: one shortcut registration in the shared `useShortcuts` registry while `shortcut` is set; one `ResizeObserver` on the floating bar while it is mounted; a resize writes two custom properties on the document root and measures the nearest scroll container (the page when nothing around the bar scrolls) once.
- Heavy parts: none.

## Examples

- Default: `variant="floating"`, the default: the dirty-state bar over a scroll region.
- Docked: the bar on its own row; justified because `variant` changes the layout.
- Plain: the form footer; justified because `variant` changes the surface and width.
- Fade: the wizard step footer with Back in `leading`; justified because `variant` changes the surface and keeps one row.
- Centered: the create page footer, Cancel and Create in a raised card centred under the form; justified because `variant` changes the surface, the width and the placement.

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
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
