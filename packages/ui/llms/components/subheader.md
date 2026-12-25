---
title: Subheader
description: "The heading of one band inside a page: an h2 with a one-line description, a copy-link button that appears when the heading is hovered or focused (when it has an `anchor`), and the band's own actions on the right."
import: "@aziontech/ui/subheader"
structure: monolithic
stability: ga
url: https://design.azion.run/components/subheader
md_url: https://design.azion.run/components/subheader.md
json_url: https://design.azion.run/components/subheader.json
---

# Subheader

> The heading of one band inside a page: an h2 with a one-line description, a copy-link button that appears when the heading is hovered or focused (when it has an `anchor`), and the band's own actions on the right. Below `md` the actions drop under the copy.

- Import: `import Subheader from '@aziontech/ui/subheader'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [subheader.json](subheader.json)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Subheader from '@aziontech/ui/subheader'
</script>

<template>
  <Subheader
    title="Payment methods"
    description="Every card on the account. Invoices are charged to the default one."
    anchor="payment-methods"
  >
    <template #actions>
      <Button
        label="Add payment method"
        variant="outline"
        size="medium"
        icon="az az-plus"
      />
    </template>
  </Subheader>
</template>
```

## When to use

- Use Subheader for the h2 heading of one band inside a console page; for marketing pages use ModuleHeader, and for a settings band use SettingsGroup.
- A band of a page that holds a card, a table or a list: Payment information on Billing, Get started on a resource, General in a create form.
- A band that someone should be able to link to (`anchor`).

## When not to use

- The page title: use `page-header`.
- A settings band whose guidance sits in a Hint and whose body is a card of setting rows: use `settings-group`.

## Do

- Keep the description to one sentence; put longer guidance in the band body.
- Set `anchor` on bands people link to, so the h2 takes the id and the copy-link button appears.
- Keep band actions to one or two outlined medium buttons.
- Help for a band: the `description` first (level A of the in-product help standard). A band that needs more puts a help button in the `info` slot, which opens the page's `HelpPanel`; never an `Info` link: the page's one `Info` link (`ConsoleLayout.ToolsTrigger`) sits after the h1 in `PageHeader`. A settings band that needs a click-open note uses `SettingsGroup`, whose `hint` renders a `Hint` after its title (level C).

## Related

- [page-header](page-header.md): the page's h1.
- [settings-group](settings-group.md): the settings band with a Hint, a gutter copy-link and an optional disclosure; use it, not this, for a band of `SettingsRow`s.
- [module-header](module-header.md): the marketing section heading (centred, left or horizontal); use it on site pages, this one in the console.
- [copy-button](copy-button.md): the copy-link affordance it renders, with the `az az-link` glyph that `settings-group` uses for the same action.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** The band title, rendered as an h2. |
| `description` | `string` | `''` | One sentence under the title. |
| `size` | `'small' \| 'medium'` | `'medium'` | Kept for compatibility: in the console type set both sizes render the title at 14px medium. |
| `anchor` | `string` | `''` | Id of the h2 that a hash link targets; when set, a copy-link button appears beside the title on hover or focus. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `description` | — | Rich description content (links, inline code); replaces the `description` prop. |
| `actions` | — | The band's own actions, on the right of the copy. |
| `info` | — | An affordance right after the title and outside the h2, before the copy-link: a help button that opens the page's `HelpPanel`. |

## States

- Visual states: `default`, `hover` / `focus-within` (reveals the copy-link button)
- `data-size` mirrors the `size` prop on the root and the h2
- Responsive: the root is the `@container/subheader`; the actions take the full width under the copy below `@md` of the box and sit beside it from `@md`.
- Hover-free devices: the copy-link stays visible where the primary pointer cannot hover (`@media (hover: none)`), so it is never a hover-only affordance.

## Accessibility

- Keyboard map: `Tab` reaches the `info` slot's controls, the copy-link button, then the actions; `Enter`/`Space` copies the link, built from the page's address when the button is hovered, focused or pressed.
- ARIA: the `info` slot sits outside the h2, so its button's name never joins the heading's name; name it after the topic (`Help: Domains`).
- ARIA: the copy-link button is named "Copy link to the {title} section" and announces "Link copied".

## Right-to-left

- Icons: the copy glyph does not mirror.

## Responsive

- Container queries: the root is `@container/subheader`; the actions take the full width under the copy below `@md` and sit beside it from `@md`.
- Narrow (≤ 640 px or a narrow container): the title wraps (`text-balance`); the `info` slot stays on the title's line.
- Touch: the copy-link stays visible where the pointer cannot hover (`@media (hover: none)`).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `subheader.copyLink` | `Copy link to the {title} section` | — |
| `subheader.linkCopied` | `Link copied` | — |

- Formatting: none. The `title`, `description` and slots are the consumer's text.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to open a band of a page that people link to. `anchor` gives the h2 its id, a copy-link button appears when the heading is hovered or focused, and the band's action sits at the end of the row.

File: `examples/subheader/default.vue`

### Sizes

#### Sizes

Both `size` values stacked. Leave `size` at its default: since the console type set both render the same 14px medium title in the same colour, and the prop is kept for compatibility only, so it changes nothing a reader sees.

File: `examples/subheader/sizes.vue`

### Content

#### With actions

Use it when the band has one action that adds to it, like the Billing payment-methods heading: the outlined Add payment method button with its plus glyph sits at the end of the row.

File: `examples/subheader/with-actions.vue`

#### With info

Use it when the band needs help that does not fit in the description. A help button in the `info` slot sits right after the title, outside the h2, and opens the page's HelpPanel in a drawer beside the page.

File: `examples/subheader/with-info.vue`
