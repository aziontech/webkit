---
title: "Media Scroll"
description: "A band that pins to the viewport and is read by scrolling through it: a stack of claims on one side, one piece of media on the other, and the scroll position (not a pointer) deciding which claim is open."
import: "@aziontech/ui/media-scroll"
structure: monolithic
stability: ga
url: https://design.azion.run/components/media-scroll
md_url: https://design.azion.run/components/media-scroll.md
json_url: https://design.azion.run/components/media-scroll.json
---

# Media Scroll

> A band that pins to the viewport and is read by scrolling through it: a stack of claims on one side, one piece of media on the other, and the scroll position (not a pointer) deciding which claim is open. Each claim expands in turn while the ones already read collapse and stack above it, so the column keeps one height and the reader always sees where they are in the run. The media beside it is replaced, not dimmed: the outgoing scene leaves and the incoming one mounts, so a scene that animates plays its entrance every time it is reached.

- Import: `import MediaScroll from '@aziontech/ui/media-scroll'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [media-scroll.json](media-scroll.json)

## Usage

```vue
<script setup>
  import CodeBlock from '@aziontech/ui/code-block'
  import MediaScroll from '@aziontech/ui/media-scroll'

  const samples = [
    {
      label: 'azion.config.js',
      value: 'build',
      language: 'javascript',
      fileName: 'azion.config.js',
      code: "import { defineConfig } from 'azion'\n\nexport default defineConfig({ build: { preset: 'typescript' } })"
    }
  ]
</script>

<template>
  <div class="[--media-scroll-top:3.5rem]">
    <MediaScroll
      :items="[
        {
          title: 'Automated deployment via Git or CLI',
          description:
            'Push to a branch or run one command; the platform builds the project and puts the result in every location.'
        },
        {
          title: 'Infrastructure as code with Terraform',
          description:
            'Declare workloads, rules and domains in the provider and apply them the same way as the rest of your estate.'
        }
      ]"
    >
      <template #media>
        <CodeBlock
          :tabs="samples"
          show-line-numbers
        />
      </template>
    </MediaScroll>
  </div>
</template>
```

## When to use

- Use MediaScroll (primitive) for claims that open one by one as the reader scrolls past pinned media.
- For a sequence of claims a reader should take in one at a time, each with a medium worth looking at: five ways a platform is used, each with the file you would actually write.
- When the media is the payload and the copy is the caption: a code sample, a console shot, an official scene.
- As the one band on a page that rewards scrolling slowly, placed where a reader has already committed to the page.

## When not to use

- For peer claims a reader should be able to jump between at will: use `media-tabs`, which selects on hover, click and a timer without taking the scroll.
- For one claim beside one picture: use `media-split`.
- For questions and answers, or any run longer than about six items: use `faq`. A pinned band holds the page for its whole run, and a long run holds it too long.
- On a page that is already a single short screen: there is no scroll to spend.
- For the product-page walkthrough placed from page JSON: use `feature-scroll-section`.

## Do

- Keep the run to three to six claims. The band holds the page for `dwell` of a screen per claim, and a reader who cannot see the end of it reads it as a page that will not let go.
- Write each claim to stand alone. A reader can land mid-band from a deep link or a focus jump, so no claim may depend on the one above it.
- Keep a title to one line. The collapsed rows set the column's height, and a title that wraps changes it for every claim at once.
- Keep a description to two or three lines. Only the open claim shows one, and a long one pushes the stack past the pinned frame.
- Give every claim a medium. The frame holds one at a time and mounts it fresh, so a claim with nothing to show reads as a band that broke rather than one that is quiet.
- Use media of the same shape. The frame does not resize between claims, and a scene that changes the frame's height un-pins the band mid-read.
- Set `--media-scroll-top` to the height of any sticky header above the band, or the first claim opens underneath it. Set it on a wrapper around the band rather than on the band's own tag: custom properties inherit, and the band is not a style seam.
- Leave `showProgress` on. It is the only thing telling a reader how much of the pin is left.
- Raise `dwell` for claims that carry code a reader must actually read; lower it for scenes that are grasped at a glance.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Event `@index-change` is now `@active-index-change`.

## Related

- [media-tabs](media-tabs.md): the pointer-driven sibling. Same two-column anatomy; the selection moves on hover, click and a timer, and the band does not pin.
- [media-split](media-split.md): one claim, one medium, no selection and no pin.
- [code-block](code-block.md): the medium this band most often holds, one sample per claim.
- [illustration](illustration.md): the official scene a claim's `media` slot otherwise holds.
- [module-header](module-header.md): the heading above the band; this component carries no title of its own.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `MediaScrollItem[]` | `[]` | The claims, in reading order; each item is a title, the sentence that opens with it, and the image shown while it is open. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Height the open claim is held to, and so the height of the whole stack beside the media. |
| `dwell` | `number` | `0.7` | Screen-heights of scrolling each claim holds while the band is pinned; the band's total scroll is one screen plus this much per claim. |
| `showProgress` | `boolean` | `true` | Fills a hairline along the open claim's bottom edge as its share of the scroll is spent. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `active-index-change` | `number` | The open claim changed; the payload is the index now open. Fires on the scroll that moved it, on a reader selecting a claim, and with `0` when the list shrinks below the open claim. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `media` | { item: MediaScrollItem, index: number, active: boolean } | The claim's medium; replaces the image built from the item's own source. From `lg` up every claim's medium is mounted once in the media frame and kept, and `active` says which one shows, so a medium replays its entrance when `active` turns on (a scene's `active`, a code block's `animateLines`) and focus inside it is never dropped when the open claim changes. Below `lg` every claim is open, so `active` is `true` for all of them. Its root fills the media frame's width (and never its height), so a scene sizes to the cell instead of keeping its phone size. |
| `actions` | { item: MediaScrollItem, index: number, active: boolean } | The claim's own controls, pinned to the bottom edge of the open claim. From `lg` up they show only while the claim is open and are `inert` while it is collapsed, so they leave the tab order the moment the claim closes and join it the moment it opens; below `lg` every claim is open and carries its own, with `active` `true`. Nothing renders when the slot is empty. |
| `backdrop` | — | Fills the media frame behind every claim's medium, from `lg` up. Mounted once and never swapped, so a texture or an animated surface placed here holds still while the media change over it. Nothing renders when the slot is empty. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`, `hover`, `focus-visible` on each claim's title control
- `data-active` marks the open claim; it holds the plain text tone and shows its description
- `data-size` carries the size token, which is what sets the open claim's height and so the stack's height
- `data-progress` is present on the root while `showProgress` is on
- The media frame shows exactly one medium: every claim's medium stays mounted, stacked in the frame, and only the open claim's is opaque; the others are transparent and `inert`, so they take no pointer, no focus and no place in the accessibility tree
- Below `lg` each claim carries its own medium inside its row; the server renders those in-row copies too (CSS hides them from `lg`), and once mounted from `lg` up they leave the document, so only the pinned frame's media stay mounted, one per claim
- The backdrop is not part of the medium: it stays mounted across every change, under the medium that is leaving and the one arriving
- Below `lg` the band does not pin: every claim is open, each with its own medium under it, and nothing moves
- Empty: when `items` is empty the band renders nothing

## Accessibility

- Keyboard map: `Tab` reaches each claim's title control in reading order; focusing or activating one opens that claim at once and scrolls the band to its share of the scroll, so a keyboard reader moves the band exactly as a pointer reader does, and the next `Tab` reaches the claim's actions without waiting for the scroll to settle, then the controls inside the claim's own medium (a code sample's copy button), then the next claim's title. `Shift+Tab` walks the same order back: from a claim's title it opens the claim before it and lands on the last control of that claim's medium. Every claim's medium is reached this way, although the media frame comes after the whole list in the document; the closed claims' media are `inert`, so `Tab` never lands in a medium that is not showing. There is no key that scrolls the page other than the reader's own: the band never takes the scroll it is given. Below `lg` the claims stack open and nothing pins, so each title renders as plain heading text with no control, and `Tab` skips it.
- ARIA: the claim list is an `<ol>` (the run is ordered); the open claim's control carries `aria-current="true"`; the progress hairline is `aria-hidden="true"`
- Every claim's description stays in the accessibility tree while collapsed (clipped, never `display: none`), so the whole run is readable without scrolling through it

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to walk a reader through a few claims that share one media frame as they scroll. The band opens on the first claim; scrolling into it pins the frame, and each further screen-height of scroll opens the next claim and collapses the one before it to its title. The hairline under the open claim fills as its share of the scroll is spent. Every claim title is a real button, so `Tab` reaches each one, and focusing or activating it scrolls the band to that claim: a keyboard reader moves the band exactly as a pointer reader does. Scroll the page to see the run; the card shows the band at rest.

File: `examples/media-scroll/default.vue`

### Sizes

#### Sizes

Use it to pick how tall the open claim is held. The whole `size` scale, one band under the other with the same three claims: `small`, `medium` (the default) and `large` hold the open claim to three, four and five times the padding step. The collapsed claims are the same height at every size, so each stack keeps one height through its whole run: the open claim grows, the read ones shrink to their titles, and the column never reflows the media beside it. `size` is a floor, not a ceiling: a description longer than the height it sets grows its claim instead of being clipped.

File: `examples/media-scroll/sizes.vue`
