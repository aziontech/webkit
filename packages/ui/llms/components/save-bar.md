---
title: "Save Bar"
description: "The bar at the bottom of a settings or create page that holds the status of unsaved work and its Discard (or Cancel) and Save actions."
import: "@aziontech/ui/save-bar"
structure: monolithic
stability: ga
url: https://design.azion.run/components/save-bar
md_url: https://design.azion.run/components/save-bar.md
json_url: https://design.azion.run/components/save-bar.json
---

# Save Bar

> The bar at the bottom of a settings or create page that holds the status of unsaved work and its Discard (or Cancel) and Save actions. `floating` overlays the bottom of the scroll region without moving the content and is shown while the form is dirty; `docked` takes its own row at the bottom; `plain` closes a form column saved as one unit, always shown; `fade` closes a wizard step with no border or surface, the step content fading into the canvas above Back and Next; `centered` floats the actions as a raised card centred over the bottom of a create page, always shown.

- Import: `import SaveBar from '@aziontech/ui/save-bar'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [save-bar.json](save-bar.json)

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

## When to use

- A settings page whose changes are staged and saved together: show the floating bar while the form is dirty or saving.
- A create page or account form with one Save for the whole page (`plain`).
- A full-page wizard step: Back in `leading`, the step's primary action in `actions` (`fade`).
- A create page (Create Team, Create Zone, Create Function): Cancel and Create in a raised card centred at the bottom of the form, over the content, at every width (`centered`). Use it instead of a full-width `floating` bar there.

## When not to use

- A card that saves on its own: put the actions in the card footer.
- A drawer or dialog form: use the `PanelFooter` of `drawer` or `dialog`.
- A one-off confirmation: use `confirm-dialog`.

## Do

- Render the floating bar with `v-if="dirty || saving"` inside a `Transition`, so it slides in when the first change is made.
- Say what changed and when it takes effect in the status sentence; keep it to one line.
- Disable Discard and set `loading` on Save while saving.
- Do not build a centred action pill by hand (a sticky footer with a bordered card and a shadow): that is `variant="centered"`.
- `floating` and `docked` are for the dirty state of a settings page; `centered` and `plain` are for a create page or a form saved as one unit and stay on screen.
- Listen to `save` to give the page `⌘ S` (`Ctrl S` off Apple): run the same save as the Save button, and do nothing when the form has no unsaved changes. Show the shortcut on Save with `Kbd` and `aria-keyshortcuts="Meta+S Control+S"` (the console keyboard standard, `rules/azion-ui-keyboard.md`).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [button](button.md): the actions: an outlined Discard or Cancel, then a primary Save with `loading` while it runs.
- [settings-group](settings-group.md): the bands the bar saves.
- [confirm-dialog](confirm-dialog.md): the guard shown when someone leaves with unsaved changes.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'floating' \| 'docked' \| 'plain' \| 'fade' \| 'centered'` | `'floating'` | How the bar sits at the bottom of its scroll region. See the variant table below. |
| `column` | `'full' \| 'form' \| 'focused' \| 'form-single'` | `'full'` | Lines the content of a `floating` or `docked` bar up with the page column above it (`layout-column-form` / `layout-column-focused` / `layout-column-form-single`); the bar's border and fill still span the region. `plain` and `fade` always close a form column: `form-single` narrows it to the single-column create form measure, any other value keeps `layout-column-form`. Ignored by `centered`, which centres itself. |
| `shortcut` | `string` | `''` | Keys that emit `save` while the bar is shown, in the `useShortcuts` syntax (`meta+s` is `⌘ S`, `Ctrl S` off Apple). Empty binds no key. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `save` | `(event: KeyboardEvent)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The status sentence on the left, such as You have unsaved changes. |
| `leading` | — | Replaces the whole leading region (the info icon and the sentence) with your own content, such as a `StatusIndicator` (Saving…, Saved) or an unsaved-changes count. Takes precedence over `default`. |
| `actions` | — | Discard or Cancel, then Save, on the right. |

## States

- `data-variant` mirrors the `variant` prop on the root
- `data-column` mirrors the `column` prop on the content row of a `floating`, `docked`, `plain` or `fade` bar (a single-column create form, passes `form-single` so the actions end at its column)
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, ⌘ S / Ctrl S does not emit `save`, the browser's own save is not prevented and the shortcut is not listed.

## Accessibility

- Keyboard map: `Tab` reaches Discard, then Save, in reading order; on a phone the actions stack in the same order, Save last at the bottom nearest the thumb, so the screen order matches the focus order. With `shortcut="meta+s"`, `⌘ S` (`Ctrl S` off Apple) emits `save` from anywhere on the page, also while typing in a field (a shortcut with a modifier), and the browser's Save page dialog never opens; inside an open modal layer it fires only for a bar inside that layer (registered through `useShortcuts` with the bar as its element).
- Focus in sight: while the bar floats, its scroll region pads its scroll by the height of the bar, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- ARIA: the root is a `footer`; the status glyph is `aria-hidden`. The status sentence (`__message`, the `leading` / default slot) is spoken through the page's one persistent polite live region (the shared `useAnnouncer`), not through a `role="status"` on the message, since a live region mounted together with its text is often not announced: a `floating`, `docked` or `centered` bar speaks its sentence shortly after it appears (shown when the form turns dirty), and every variant speaks it again whenever it changes; an always-shown `plain` or `fade` bar is silent at mount (WCAG 4.1.3 Status Messages), all without moving focus. When the bar unmounts, its last sentence leaves the live region (a `Saving changes…` that ended is never read again).

## Right-to-left

- Icons: the info glyph is not mirrored.
- Keyboard: none of its own; `Tab` order follows the actions in the slot.

## Responsive

- Container queries: the root is `@container/save-bar`; `floating` and `docked` go to one row from `@xl`, `plain` stacks below `@md`.
- Narrow (≤ 640 px or a narrow container): the actions stack full width under the message, Save last at the bottom (screen order is focus order); the bar keeps `env(safe-area-inset-bottom)` clear.
- Touch: the actions are `Button` at `medium`, full width when stacked; no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the floating bar reserves scroll room so it never hides the last field.

## Internationalization

The status sentence and the action labels come from the consumer's slots. One built-in string labels the shortcut in the `ShortcutsDialog` list:

| Key | English source | Override prop |
| --- | --- | --- |
| `saveBar.saveShortcut` | `Save changes` | — |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for the dirty state of a settings page: `variant="floating"`, the default, overlays the bottom of the scroll region without moving the content, with the status sentence on the left and Discard and Save on the right. Command S (Control S off Apple) saves, shown on the Save button.

File: `examples/save-bar/default.vue`

#### Docked

Use `variant="docked"` for the dirty state when nothing may be covered, in a layout whose scroller ends above the bar: the same bar on its own row at the bottom of the region. The status sentence carries a muted second clause.

File: `examples/save-bar/docked.vue`

#### Plain

Use `variant="plain"` for the footer that closes a form saved as one unit: Cancel and Save on the right of the form column, always shown.

File: `examples/save-bar/plain.vue`

#### Fade

Use `variant="fade"` for the footer of a full-page wizard step: Back on the left and the step's primary action on the right, with no border; the step content fades into the canvas above it.

File: `examples/save-bar/fade.vue`

#### Centered

Use `variant="centered"` for the footer of a create page: Cancel and Create in a raised card centred at the bottom of the form, over the content. On a phone the card docks as a full-width strip at the bottom of the screen.

File: `examples/save-bar/centered.vue`
