---
title: "Contact Hub Section"
description: "The band under the Contact title band: the team lanes side by side (Sales and Support), each with its scope in one sentence and the action that reaches that team, over a row of self-serve channels."
import: "@aziontech/ui/contact-hub-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/contact-hub-section
md_url: https://design.azion.run/components/contact-hub-section.md
json_url: https://design.azion.run/components/contact-hub-section.json
---

# Contact Hub Section

> The band under the Contact title band: the team lanes side by side (Sales and Support), each with its scope in one sentence and the action that reaches that team, over a row of self-serve channels. It is a page section: the site places it from a `{ _id: 'contact-hub-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `card-grid`, `feature-item`, `button` and `status-indicator`. Lanes and channels share one frame, the channels in the rows under the lanes. A lane can carry a second button and a link to the system status page, so a reader can check for an incident before opening a ticket.

- Import: `import ContactHubSection from '@aziontech/ui/contact-hub-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [contact-hub-section.json](contact-hub-section.json)

## Usage

```vue
<script setup>
  import ContactHubSection from '@aziontech/ui/contact-hub-section'
</script>

<template>
  <ContactHubSection
    anchor="contact"
    :lanes="[
      {
        icon: 'az az-briefcase',
        title: 'Sales',
        description: 'Discuss your requirements or get custom pricing.',
        action: { label: 'Talk to sales', href: '/contact/sales' },
        secondaryAction: { label: 'See pricing', href: '/pricing' }
      }
    ]"
    :channels="[
      {
        icon: 'az az-book',
        title: 'Read the docs',
        description: 'Guides and API reference for every Azion product.',
        href: 'https://www.azion.com/en/documentation/',
        target: '_blank'
      }
    ]"
  />
</template>
```

## When to use

- On the Contact page, to route a reader to the team or channel that answers them.

## When not to use

- For a closing ask at the end of a page: use `closing-call-to-action-section`.
- For a grid of product use cases: use `customer-use-cases-section`.

## Do

- Give it as many lanes and channels as the page has: both rows balance themselves (`card-grid` `layout: 'balanced'`), so two channels split the row in halves, three in thirds, four into 2 × 2 and five into 3 + 2, with no empty cell; between `sm` and `lg`, where the channels run two across, an odd last channel spans the row.
- Don't pad `channels` to three or drop one to make the row fit.
- Put an emergency channel (an attack in progress) first and give it `severity: 'danger'`, so a reader under attack finds it at a glance; no other channel takes a severity.
- Keep each lane's description to one sentence that states what that team handles.
- Set `target: '_blank'` on a channel or status link that leaves the site.
- Lead each lane with its `action`; add a `secondaryAction` only for a second route to the same team (an outlined button after the first).
- Give the band an `anchor` when a page links to it with a `#hash`.

## Related

- [feature-item](feature-item.md): each self-serve channel is a linked topic.
- [customer-use-cases-section](customer-use-cases-section.md): the sibling band of icon-led topics.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `lanes` | `ContactHubSectionLane[]` | `[]` | The team lanes side by side, in order; each is `{ icon, title, description, action?, secondaryAction?, statusLink? }` where `action` is the lane's leading button, `secondaryAction` an outlined button after it, and `statusLink` the system status link beside them (its optional `severity` draws the live status). |
| `channels` | `ContactHubSectionChannel[]` | `[]` | The self-serve channels in the rows under the lanes, in order; each is `{ icon, title, description, href, target?, severity? }`, rendered as a linked topic; `severity: 'danger'` draws the glyph in `var(--danger-mark)` for the emergency channel. |

## States

- Empty: with neither `lanes` nor `channels` the band renders nothing but its root
- Empty frame: with neither lanes nor channels the frame is left out; lanes alone or channels alone still draw one frame
- A lane's action, secondary action and status link render only when given, in that order
- Status link: `statusLink` is `{ label, href, target?, severity? }`. With a `severity` (the live status the site reads from its status page) the pill carries a `status-indicator` in that severity with the link's label; without one it shows a neutral `az-wave-pulse` glyph and the label, and claims no status, so the band never says "all systems up" during an incident. A `target: '_blank'` link adds the shared `common.newTab` text to its accessible name
- One frame: lanes fill rows of up to two and the channels the rows under them, up to three per row, each group balanced so every row is full
- Anchor: the root carries `id` = `anchor` when set, with a scroll margin so a `#hash` jump clears a sticky header

## Accessibility

- Keyboard map: `Tab` reaches each lane action, its secondary action, the status link and each channel; `Enter` follows it.
- ARIA: the band is an unnamed `<section>`; each lane heading and each channel is an `h2`, so the outline reads one entry per route. Glyphs are `aria-hidden`; the status pill's dot belongs to `status-indicator`, which hides it and keeps the label as the link's name; a new-tab status link or lane button (`target: '_blank'` on `statusLink`, `action` or `secondaryAction`) is named by `aria-label`: its label followed by the shared `common.newTab` text. A link with `target: '_blank'` carries `rel="noopener noreferrer"`. A new-tab channel takes its `common.newTab` words from `FeatureItem`.
- Reflow: the status link has `min-h-10` and `max-w-full`, and the lane floor wraps its buttons and the status link onto new lines, so nothing overflows a narrow column or a 200% zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the Contact page band: Sales and Support lanes, Support with its system status link, over three self-serve channels. A band with no lanes and no channels renders nothing.

File: `examples/contact-hub-section/default.vue`

### Content

#### Secondary action

Use a lane's second action when it offers two ways in: the Sales lane leads with its action and adds an outlined second button. Two channels share the frame under the lanes, and the band carries an anchor for #hash links.

File: `examples/contact-hub-section/secondary-action.vue`
