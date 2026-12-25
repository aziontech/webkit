---
title: "Settings Group"
description: "A band of a settings page: an h2 with a `Hint` glyph that opens the one-sentence guidance on click, over the band body (usually a flush `Card` of `SettingsRow` rows)."
import: "@aziontech/ui/settings-group"
structure: monolithic
stability: ga
url: https://design.azion.run/components/settings-group
md_url: https://design.azion.run/components/settings-group.md
json_url: https://design.azion.run/components/settings-group.json
---

# Settings Group

> A band of a settings page: an h2 with a `Hint` glyph that opens the one-sentence guidance on click, over the band body (usually a flush `Card` of `SettingsRow` rows). Bands stack at the section gap with no rule between them. An anchored band shows a copy-link button in the gutter when the heading is hovered or focused; a collapsible band turns the heading into a disclosure that unfolds the body along the grid track.

- Import: `import SettingsGroup from '@aziontech/ui/settings-group'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [settings-group.json](settings-group.json)

## Usage

```vue
<script setup>
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { ref } from 'vue'

  const name = ref('web-app')
</script>

<template>
  <SettingsGroup
    label="General"
    hint="How this resource is identified, and whether it is serving traffic."
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Name"
            description="A unique and descriptive name to identify the resource."
          >
            <Input
              v-model="name"
              size="large"
              class="w-full"
              aria-label="Name"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## When to use

- Use SettingsGroup for a band of a settings page whose body is SettingsRow rows; any other band heading is a Subheader.
- Every settings page and create page: a resource's Settings tab, Account Settings, a create form, a create drawer.
- An Advanced band that starts closed (`collapsible`).

## When not to use

- A band whose heading carries a description line and actions: use `subheader`.
- The page title: use `page-header`.
- A disclosure list of several independent panels: use `accordion`.

## Do

- One sentence of guidance in `hint`; the title names the band in one or two words.
- Set `anchor` on bands people link to.
- Use `collapsible` only for an Advanced band whose defaults are right for most people; it starts closed.
- Stack the bands inside one form column (`layout-column-form`); the first band takes no top margin.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `title` is now `label`.

## Related

- [settings-row](settings-row.md): the rows inside the band's card.
- [card](card.md): the flush (`:padded="false"`) surface the rows sit on.
- [hint](hint.md): the guidance glyph beside the title.
- [subheader](subheader.md): the band heading with a description and actions. Pick by content: a settings band of `SettingsRow`s (a Hint, a gutter copy-link, an optional disclosure) is `SettingsGroup`; a console band heading with a description and its own actions is `Subheader`; a marketing section heading is `module-header`. The three share the h2 and the copy-link anchor; folding SettingsGroup's heading onto Subheader is a planned refactor, not a behaviour change.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` |  | **Required.** The group heading, rendered as an h2. |
| `hint` | `string` | `''` | One-sentence guidance in a click-open Hint note beside the label. |
| `anchor` | `string` | `''` | Id of the h2 that a hash link targets; when set, a copy-link button appears in the gutter on hover or focus. |
| `collapsible` | `boolean` | `false` | Turns the label into a disclosure that folds the band body. |
| `icon` | `string` | `''` | Glyph shown before the label of a collapsible band (e.g. `az az-settings`). |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The band body, usually a flush Card of SettingsRow rows. |
| `label` | — | Rich label content; replaces the `label` prop text in the h2. |
| `info` | — | An affordance beside the heading, after the `hint` glyph and outside the h2 and the disclosure button: a help button that opens the page's `HelpPanel`. Clicking it never folds the band. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## v-model

- **`v-model:open`**: `boolean`, default `false`. Whether a collapsible band is unfolded; it updates when the disclosure toggles. Ignored unless `collapsible`.

## States

- Visual states: `default`, `hover` / `focus-within` (reveals the copy-link button)
- `data-state` on the root: `open` | `closed` when `collapsible`
- `data-state` on the body: `open` | `closed`, mirroring whether it is unfolded
- Only a collapsible band folds along the `0fr`/`1fr` grid track (`data-collapsible` on the body); a band that is not collapsible lays its body out in normal flow, so it has no track that can resolve to zero height.
- Responsive: the body is the `@container/settings-group`, so rows and fields inside lay out for the section, not the window.
- Gutter copy-link: a 24px button whose hit area is the button itself, so it hangs exactly into the 24px start gutter and never crosses the page edge (under `dir="rtl"` that edge is the right one)
- Hover-free devices: the copy-link button is hidden where the pointer cannot hover (`@media (hover: none)`), because it can only be revealed by hovering the heading and, drawn inline, it read as a stray icon beside the Hint. The heading keeps its id, so a hash link still lands on it. On a hybrid device that can hover, the button carries its own invisible 44px hit area on a coarse pointer (`data-slot="touch-target"`).

## Accessibility

- Keyboard map: `Tab` reaches the copy-link, the disclosure, the `hint` glyph, the `info` slot's controls and then the body; `Enter`/`Space` toggles the disclosure.
- ARIA: the `info` slot sits outside the h2, so its button's name never joins the heading's name or the disclosure's; name it after the topic (`Help: Advanced`).
- ARIA: the disclosure is a `button` inside the h2 with `aria-expanded` and `aria-controls` pointing at the body (`useId`); a folded body is `inert` and `aria-hidden`. The copy-link button is named "Copy section link" and described by its heading (`aria-describedby` on the h2 id), so its name never repeats the band label: on a collapsible band named "Advanced" the disclosure is the one control whose name holds "Advanced", and a voice command or a test that asks for that name finds one control; after a successful copy its glyph turns into a check and its name into "Link copied" for two seconds, then both return.

## Right-to-left

- Icons: the chevron and the link glyph do not mirror.

## Responsive

- Container queries: the body is `@container/settings-group`, so the rows inside lay out for the band, not the window.
- Narrow (≤ 640 px or a narrow container): the title wraps (`text-balance`); the `hint` glyph and the `info` slot stay on the title's line.
- Touch: the copy-link is hidden where the pointer cannot hover (`@media (hover: none)`). The disclosure trigger is drawn at its text height and carries a hidden hit area of 24 px on a fine pointer and 44 px on a coarse one.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `settingsGroup.copyLink` | `Copy section link` | — |
| `settingsGroup.linkCopied` | `Link copied` | — |

- Formatting: none. The `label`, `hint` and the `info` slot are the consumer's text.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for one band of a settings page: the h2 with its Hint guidance and a gutter copy-link (`anchor`), over a flush Card of SettingsRow rows.

File: `examples/settings-group/default.vue`

### Content

#### With info

Use the `info` slot for a help button beside the heading of a band, here a collapsible Advanced band: it sits outside the disclosure, so pressing it opens the help without folding the band.

File: `examples/settings-group/with-info.vue`

### Layout

#### Stacked

Use for a resource's Settings tab: the General and Features bands stacked one under the other at the section gap, with no rule between them.

File: `examples/settings-group/stacked.vue`

### Behavior

#### Collapsible

Use `collapsible` for a band of settings whose defaults suit most people, such as Advanced, shown closed: the cog glyph (`icon`) and the title are the disclosure trigger, and the body unfolds along the grid track when it opens.

File: `examples/settings-group/collapsible.vue`
