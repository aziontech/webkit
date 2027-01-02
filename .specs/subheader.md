---
name: subheader
category: layout
structure: monolithic
status: implemented
checksum: 7d78e935e73df4e41e2f9fd0efddebeccd4b587e1e5fee6c92ac0b991a3b7552
spec_version: 11
template: 2
created: 2026-11-10
last_updated: 2026-12-28
---

# Subheader — Component Spec

## Purpose

The heading of one band inside a page: an h2 with a one-line description, a copy-link button that appears when the heading is hovered or focused (when it has an `anchor`), and the band's own actions on the right. Below `md` the actions drop under the copy.

## When to use

- Use Subheader for the h2 heading of one band inside a console page; for marketing pages use ModuleHeader, and for a settings band use SettingsGroup.
- A band of a page that holds a card, a table or a list: Payment information on Billing, Get started on a resource, General in a create form.
- A band that someone should be able to link to (`anchor`).

## When NOT to use

- The page title: use `page-header`.
- A settings band whose guidance sits in a Hint and whose body is a card of setting rows: use `settings-group`.

## Related

- `page-header`: the page's h1.
- `settings-group`: the settings band with a Hint, a gutter copy-link and an optional disclosure; use it, not this, for a band of `SettingsRow`s.
- `module-header`: the marketing section heading (centred, left or horizontal); use it on site pages, this one in the console.
- `copy-button`: the copy-link affordance it renders, with the `az az-link` glyph that `settings-group` uses for the same action.

## Best practices

- Keep the description to one sentence; put longer guidance in the band body.
- Set `anchor` on bands people link to, so the h2 takes the id and the copy-link button appears.
- Keep band actions to one or two outlined medium buttons.
- Help for a band: the `description` first (level A of the in-product help standard). A band that needs more puts a help button in the `info` slot, which opens the page's `HelpPanel`; never an `Info` link: the page's one `Info` link (`ConsoleLayout.ToolsTrigger`) sits after the h1 in `PageHeader`. A settings band that needs a click-open note uses `SettingsGroup`, whose `hint` renders a `Hint` after its title (level C).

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

## Props

| Prop          | Type                  | Default    | Required | JSDoc                                                                                                           |
| ------------- | --------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`              | `—`        | true     | The band title, rendered as an h2.                                                                              |
| `description` | `string`              | `''`       | false    | One sentence under the title.                                                                                   |
| `anchor`      | `string`              | `''`       | false    | Id of the h2 that a hash link targets; when set, a copy-link button appears beside the title on hover or focus. |

## Events

| _none_ | — | — |

## Slots

| Slot          | Scope | Notes                                                                                                                          |
| ------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------ |
| `description` | —     | Rich description content (links, inline code); replaces the `description` prop.                                                |
| `actions`     | —     | The band's own actions, on the right of the copy.                                                                              |
| `info`        | —     | An affordance right after the title and outside the h2, before the copy-link: a help button that opens the page's `HelpPanel`. |

## States

- Visual states: `default`, `hover` / `focus-within` (reveals the copy-link button)
- Responsive: the root is the `@container/subheader`; the actions take the full width under the copy below `@md` of the box and sit beside it from `@md`.
- Hover-free devices: the copy-link stays visible where the primary pointer cannot hover (`@media (hover: none)`), so it is never a hover-only affordance.

## Motion & Animations

| Trigger                      | Animation / Transition                                             | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------- |
| heading hover / focus-within | `transition-opacity duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region         | Token (TOKENS.md)                                                                         |
| -------------- | ----------------------------------------------------------------------------------------- |
| title          | `.text-title-sm` (14px medium; console type set) · `var(--text-default)`             |
| description    | `.text-body-sm` · `var(--text-muted)`                                                     |
| inline padding | none: the title starts on the same edge as the content it heads                           |
| row gap        | `var(--spacing-md)`                                                                       |
| actions gap    | `var(--spacing-xs)`                                                                       |
| scroll margin  | `var(--spacing-xl)`                                                                       |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: the copy-link `CopyButton` and the actions carry their own focus ring; focusing the copy-link reveals it.
- Keyboard map: `Tab` reaches the `info` slot's controls, the copy-link button, then the actions; `Enter`/`Space` copies the link, built from the page's address when the button is hovered, focused or pressed.
- ARIA: the `info` slot sits outside the h2, so its button's name never joins the heading's name; name it after the topic (`Help: Domains`).
- ARIA: the copy-link button is named "Copy link to the {title} section" and announces "Link copied".
- Contrast ≥4.5:1 for the title and the description.
- `motion-reduce:transition-none` on the reveal.

## Internationalization

| Key                    | English source                     | Override prop |
| ---------------------- | ---------------------------------- | ------------- |
| `subheader.copyLink`   | `Copy link to the {title} section` | —             |
| `subheader.linkCopied` | `Link copied`                      | —             |

- Formatting: none. The `title`, `description` and slots are the consumer's text.

## Right-to-left

- Layout: logical utilities only (`px-`, `gap-`, `justify-between`); the `info` slot and the copy-link follow the title on its inline end, and the actions sit at the inline end of the row.
- Icons: the copy glyph does not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Responsive

- Container queries: the root is `@container/subheader`; the actions take the full width under the copy below `@md` and sit beside it from `@md`.
- Narrow (≤ 640 px or a narrow container): the title wraps (`text-balance`); the `info` slot stays on the title's line.
- Touch: the copy-link stays visible where the pointer cannot hover (`@media (hover: none)`).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: the `subheader` entry in `.size-limit.json` (it carries `CopyButton`).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default: an anchored heading with one action.
- WithActions: the Billing payment-methods heading.
- WithInfo: a help button in the `info` slot opening a `HelpPanel` in a non-modal `Drawer`; justified because the slot's place, after the title and outside the h2, is the contract.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
