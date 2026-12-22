---
title: Select
description: "Select control for choosing exactly one option from a list; several values are `multi-select`."
import: "@aziontech/ui/select"
structure: composition
stability: ga
url: https://design.azion.run/components/select
md_url: https://design.azion.run/components/select.md
json_url: https://design.azion.run/components/select.json
---

# Select

> Select control for choosing exactly one option from a list; several values are `multi-select`. The trigger field mirrors `Input`'s visual API (size, hover/focus/filled/disabled/invalid/required states) so a Select sits next to a TextInput without visual drift. The dropdown panel is teleported to `body` and anchored to the trigger.

- Import (dot notation): `import Select from '@aziontech/ui/select'`
- Root only (tree-shakeable): `import SelectRoot from '@aziontech/ui/select-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [select.json](select.json)

A selected option shows a trailing check (`az az-check`) (the shadcn pattern), optionally a leading slot/icon and a trailing tag. The trigger shows the selected option's label (each option records its text, as Radix `SelectValue` does), not its raw value. Search and "Create new" footer are exposed as slots on `<SelectContent>`. The options come either as `Select.Item` children or as an `options` data list the content renders through its own `Select.Item` and `Select.Group` parts; the content also owns the list states (loading, failed, no data, no match, load more) through the shared `ListState` part. **Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Usage

```vue
<script setup>
  import Select from '@aziontech/ui/select'

  const value = defineModel({ default: '' })
</script>

<template>
  <Select
    v-model="value"
    size="medium"
    placeholder="Select an option"
  >
    <Select.Trigger />
    <Select.Content>
      <Select.Group label="Group A">
        <Select.Item value="opt-1">Option 1</Select.Item>
        <Select.Item value="opt-2">Option 2</Select.Item>
      </Select.Group>
      <Select.Group label="Group B">
        <Select.Item
          value="opt-3"
          icon="az az-heart"
          >Option 3</Select.Item
        >
      </Select.Group>
    </Select.Content>
  </Select>
</template>
```

## When to use

- Use Select to pick exactly one value from a list of more than about seven options. For several values use MultiSelect; when the person may type a value that is not in the list use Combobox; for two to seven options shown at once use RadioGroup.
- One value from a list too long to show inline (regions, runtimes, plans).
- Options grouped under headings, with icons or trailing tags.
- A list that needs a search box or a "Create new" action inside the panel.

## When not to use

- A select with a visible label and helper/error text in a form: put it inside a `field`; the trigger picks up the field's id, description and state.
- The field is always multi-pick: use `multi-select`.
- Two to seven options that fit on screen: use `radio-group` (`variant="card"` for cards).
- The list triggers actions or navigation instead of holding a value: use `dropdown-menu`.

## Do

- Render `Select.Trigger` and `Select.Content` inside the root; the parts read the root's context and throw outside it.
- Give each `Select.Item` a stable `value`; pass `displayValue` to control how the trigger renders the selection.
- Pass a plain list as `:options` (typed `SelectOptionItem<string>[]`, with `group` for headed sections) and leave `Select.Content` empty, but keep both parts: `<Select :options>` (or `SelectRoot`) with no `Select.Trigger` and `Select.Content` renders no control at all; write `Select.Item` children by hand only when a row needs the `#leading` or `#tag` slot. Bind a typed model so `displayValue` and `update:modelValue` take that type with no cast.
- Drive `loading`, `error`, `moreRows` and `loadingMore` on `Select.Content` from the request that fetches the options, and fetch again on `retry` and `load-more`; the component fetches nothing.
- Use `readonly` to show a fixed selection and `disabled` when the field is unavailable; neither opens the panel.
- A switcher inside a line of text, such as the environment that ends a resource's breadcrumb (`Workloads › workload_01 › Production ⌄`), is `variant="ghost"` with `size="small"` and an `aria-label` on `Select.Trigger`: no border or fill until hover, sized to its value. Never restyle the trigger with `!` overrides.
- An outline Select in a toolbar or a header (inside a `header` element or `role="toolbar"`, beside outline `Button`s and `IconButton`s) draws the toolbar's border, `--border-default`, instead of the field outline `--border-input`, so the row keeps one border colour (styling "One outline per toolbar"); it needs no prop. Inside a form it keeps the field outline.
- Keep `variant="ghost"` out of forms: it draws no border, so it cannot show the `invalid` border; a form field is the default `outline` inside a `Field`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `multiple` was removed: use MultiSelect (same options, same array v-model).
- `kind` is now `variant`; values: `outlined` → `outline`, `transparent` → `ghost`.
- On `Select.Trigger`: Slot `#prefix` is now `#leading`.
- On `Select.Item`: Slot `#left` is now `#leading`.

## Related

- [field](field.md): label, this select, and description/error, with the wiring done.
- [multi-select](multi-select.md): multi-only variant with checkbox rows and an array model.
- [dropdown-menu](dropdown-menu.md): action menu that reports the chosen option as an event and holds no form value.
- [input-group](input-group.md): joins a select to an input, such as currency plus amount.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `placeholder` | `string` | `''` | Trigger placeholder shown when no option is selected. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects trigger height (small=28px, medium=32px, large=40px) matching `Input`. |
| `variant` | `'outline' \| 'ghost'` | `'outline'` | Trigger look: `outline` is the bordered field; `ghost` has no border or fill until hover, sized to its value, for a switcher inside a line of text such as the environment at the end of a breadcrumb. |
| `disabled` | `boolean` | `false` | Disables the trigger and prevents opening; applies disabled tokens. |
| `readonly` | `boolean` | `false` | Marks the field read-only; the current selection is visible but the dropdown cannot open. |
| `required` | `boolean` | `false` | Marks the field as required and sets `aria-required` on the trigger, matching `Input`; it draws no border of its own. The label's Required tag is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | Applies the invalid border + ring tokens and sets `aria-invalid` on the trigger. |
| `displayValue` | `(value: TValue) => string` | `undefined` | Custom formatter used by the trigger to render the selection; receives the current `modelValue`, typed as the bound model. Unset, the trigger shows the selected options' labels. |
| `options` | `SelectOptionItem<TValue>[]` | `[]` | Options as data, rendered by `Select.Content` through `Select.Item` (and `Select.Group` for entries with a `group`) when it has no default slot; their labels name the selection before the list first opens. |
| `name` | `string` | `''` | Form field name. Set, the root renders one hidden input per selected value (`String(value)`, objects as JSON) so a native `form` and `FormData` submit the selection; `required` then adds a hidden required proxy that blocks an empty submit, and `disabled` leaves the value out, as a native control does. |

Two-way values (`v-model`, `v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composition slot; receives `<SelectTrigger>` and `<SelectContent>` (and the option tree inside it). |

### Parts

Props, events and slots of each part: [select/api.md](select/api.md).

- `Select.Trigger`: `@aziontech/ui/select-trigger`
- `Select.Content`: `@aziontech/ui/select-content`
- `Select.Group`: `@aziontech/ui/select-group`
- `Select.Item`: `@aziontech/ui/select-item`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `TValue` | `undefined` | `update:modelValue` | The selection via `defineModel`: the one picked value. Its type flows to `displayValue` and `update:modelValue`. Fires when an option is selected. Uncontrolled when unbound. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the dropdown via `defineModel`. Fires when the dropdown opens or closes. Unbound, the dropdown keeps its own state, seeded by `defaultOpen`. |

**Empty value.** `undefined` and `null` mean no selection: the trigger shows the placeholder. `''` is a selection when an option has `value=""` (an `Auto` or `Any` choice): the trigger shows that option's label (or `displayValue('')`), `data-filled` is set and a named field submits `''`. With no such option, `''` means no selection, so a model seeded with `ref('')` still shows the placeholder.

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `invalid`, `required`, `opened`
- `data-state` on the root and trigger: `open` | `closed`
- `data-size` on the trigger mirrors the `size` prop
- `data-variant` on the root, the trigger and the panel mirrors `variant` (`outline` | `ghost`)
- `data-disabled`, `data-invalid`, `data-required`, `data-readonly`, `data-filled` mirror the matching props (or the selection state for `data-filled`)
- `data-selected` on `<SelectItem>` when the option's value is part of the current selection
- `data-slot` on every part's root, named after its file: `select`, `select-trigger`, `select-content`, `select-group`, `select-item`, so an app can style a part from outside
- Scroll: the panel follows the Popover's scroll rule through the same `onDismiss` path of `useAnchoredPopover` (and its `usePlacement` fallback): a scroll of the page or of an ancestor of the trigger (a Drawer body) that moves the trigger closes the panel, and focus returns to the field when it was inside the panel; a scroll inside the panel's own list, or of an unrelated scroller, keeps it open. Resize repositions it.
- Long lists: without a `#search` slot, a list of more than 16 options mounts the first 16 (about two screens of the list) when it opens and the rest in chunks of 16 as they scroll near view; with a `#search` slot (whose field points at options with `aria-activedescendant`) the chunking starts above 300 options, in chunks of 100. Unmounted chunks keep their height (32 px per option), and the list state below the options stays mounted, so its announcements never depend on what is mounted. Revealing a chunk mounts only that chunk; the options already shown are not rendered again. An arrow key that would wrap past the mounted options, any arrow key while a chunk that is not mounted sits between mounted ones, and `End` mount every option first, so keyboard navigation always reaches every option. Opening on a selected option that is not mounted yet mounts only the chunk of the first selected option and the chunks on either side of it, so a long list opened on its last option does not mount every option.
- `variant="outline"`: the panel takes the trigger's width and at least `--container-3xs`, so a select in a narrow cell (a table column type, a grid filter) still opens a list that reads; a panel wider than its trigger stays inside the viewport, lined up with the trigger's start edge when it fits
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the listbox panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Keyboard map (trigger): `Tab` focuses; `Space`/`Enter`/`ArrowDown` opens the panel; `Escape` closes it.
- Keyboard map (closed trigger): `Enter`, `Space`, `ArrowDown` and `ArrowUp` open the list (focus lands as described below); `Home` opens it on the first enabled option and `End` on the last; typing a printable character opens it on the first enabled option whose label starts with that character (with a search field, focus goes to the search field instead). Clicking the trigger while the list is open closes it. `⌘ Enter` (`Ctrl Enter` off Apple) on the trigger never opens the list, with or without a page shortcut: the trigger prevents the press (so the button's own activation never fires) and dispatches a copy of it from the trigger's parent, which bubbles to the page, so a form dialog, drawer or create page that binds `meta+enter` (rule `azion-ui-keyboard`) submits from the trigger as it does from any other field.
- Keyboard map (open panel): opening focuses the search field when there is one, else the selected option, else the first enabled option; `ArrowDown`/`ArrowUp` move the active option and wrap; `Home`/`End` jump to first/last; `Enter`/`Space` select, close and return focus to the trigger; typing a printable character moves focus to the next enabled option whose label starts with the typed text (characters typed within 500 ms add up, and a repeated character cycles through the options that start with it; ignored while the search field has focus); `Escape` closes and returns focus to the trigger; `Tab` closes and moves focus to the control after the trigger; `Shift+Tab` closes and returns focus to the trigger.
- ARIA: trigger uses `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` bound to open state, `aria-controls` pointing to the list. The teleported content is a plain panel holding the optional search field, the list and the optional footer; the list (not the panel) carries `role="listbox"`, so the search field sits outside it, and is named by the root's `aria-label`, else by the root's `aria-labelledby`, else by the enclosing `Field` label, else by the trigger (which always has an `id`). The list uses `role="listbox"` (single-select, no `aria-multiselectable`). Each option uses `role="option"` with `aria-selected` mirroring its selection. Decorative icons (`az az-chevron-down`, `az-heart`, etc.) are `aria-hidden="true"`.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` an option click or `Escape` in the list closes only the list; the host overlay stays open.
- `aria-invalid` and `aria-required` on the trigger mirror the matching props; `readonly` sets `aria-readonly="true"` on the focusable combobox, so a screen reader says why it does not open. A list that is open when `disabled` or `readonly` turns on closes.
- List states: the `ListState` part sits in the panel after the listbox, never inside it (its Try again and Load more buttons are not options). It announces loading, a failure, the empty and no-match states and the result count after a search changes it, through the page's one polite announcer (`useAnnouncer`); the panel has no `aria-live` node of its own. After Try again, focus moves to the state part so it is not lost.
- Teleported content: the teleported `role="listbox"` content binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

19 examples: Default, Ghost, Sizes, Filled, Readonly, Disabled, Invalid, Required, Loading, Error, Empty, Load more, With icon, With leading, With tag, Groups, With options, Long list, With search and footer. Each one with its summary and code: [select/examples.md](select/examples.md).
