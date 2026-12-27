---
title: "Closing Call To Action Section"
description: "The last ask at the end of a landing page, followed by a hatched closing frame with no rules of its own, because the site footer under it opens with one."
import: "@aziontech/ui/closing-call-to-action-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/closing-call-to-action-section
md_url: https://design.azion.run/components/closing-call-to-action-section.md
json_url: https://design.azion.run/components/closing-call-to-action-section.json
---

# Closing Call To Action Section

> The last ask at the end of a landing page, followed by a hatched closing frame with no rules of its own, because the site footer under it opens with one. It is a page section: the site places it from a `{ _id: 'closing-call-to-action-section', props }` entry and binds `props` straight onto it, and it composes `module`, `call-to-action`, `button`, `registration-frame` and `texture`.

- Import: `import ClosingCallToActionSection from '@aziontech/ui/closing-call-to-action-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [closing-call-to-action-section.json](closing-call-to-action-section.json)

`variant` picks the layout only: `panel` (the default) sets the copy and its actions on one surface, over a short closing frame; `primary` is the loud close, one centred ask on the canvas under a pixelated texture whose waves keep travelling, over a tall closing frame. Both take the same copy, the same two actions and an optional copyable shell `command` set before the actions. `frame` draws the closing frame alone, with no ask: the close of a page whose last band already carries its own action. `hatch` turns the closing frame off when another closing band stacks directly below and draws the shared one (`site-page` sets it for stacked closings). In `primary`, `audiences` turns the ask into a switch between ways in (a person or an agent): each audience swaps in its own copyable line and actions, and a typed line (`typedLead` + `typedWords`) loops under them; the switch block loads on demand, only when `audiences` is set.

## Usage

```vue
<script setup>
  import ClosingCallToActionSection from '@aziontech/ui/closing-call-to-action-section'
</script>

<template>
  <ClosingCallToActionSection
    variant="panel"
    anchor="contact"
    eyebrow="Build"
    title="Build once. Run everywhere."
    description="Get a faster path to launch, lower latency, and less infrastructure overhead."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Talk to sales', href: '/contact', trailing: true }"
  />
</template>
```

## When to use

- Use ClosingCallToActionSection for the last band before the site footer that asks for one action, with links or a command.
- Rendering page JSON, or you need a whole band with no custom content: this section. Building an SFC by hand, needing slots, or nesting inside another band: the `call-to-action` primitive.
- In `primary` with `audiences`, to close a page whose reader may be a person or an agent, each with its own way in.
- To close a solution or product page on its one or two asks, or a page such as Careers on one action (`panel`), or a page that ends on its one loud ask (`primary`).

## When not to use

- For a newsletter sign-up close: use `newsletter-section`.
- For a close that lists deployable templates: use `template-gallery-section` with `closing`.
- For an ask in the middle of a page: compose `call-to-action` directly.

## Do

- Place it last on the page, right above `site-footer-section`, after a hatched `spacer`. It draws the hatched closing frame itself, so nothing follows it inside the page column: no trailing `Spacer` and no closing `RegistrationFrame` + `Texture` (the `shell/shell-site` close is for a page that ends on any other band). `azion-ui/no-gap-after-closing-section` flags the doubled close.
- Set `anchor: 'contact'` so the page's contact links scroll to the close.
- Use `variant: 'frame'` (no copy) to close a page that ends on a band with its own actions (a listing, a legal page); `site-page` draws no gap before it.
- Turn `hatch` off only on a closing band that another closing band follows directly; the last one keeps the frame.
- Give `command` a short shell line (`npm create azion@latest`); it is copied as written and reads as a command, with the `$` prompt.
- Give `audiences` two or more entries so the switch renders; set `audiencesAriaLabel` and `lineAriaLabel` so the switch and the copyable field are named. With `audiences` set, `description` is the closing sentence under the typed line, and `command` and the two actions are not drawn.
- Mark a command line with `copy.shell` so it draws the `$` prompt; leave a prompt meant for an agent bare.
- Keep `title` to one short line; `primary` does not draw `eyebrow`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`; values: `split` → `panel`.
- `variant` values: `split` → `panel`.
- `titleMuted` was removed: the split layout is gone; write the whole headline in title (SitePage joins an old title and titleMuted with a space).

## Related

- [call-to-action](call-to-action.md): the framed band this section renders.
- [newsletter-section](newsletter-section.md): the closing band whose ask is a subscribe form.
- [template-gallery-section](template-gallery-section.md): with `closing`, the closing band that lists deployable templates.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'panel' \| 'primary' \| 'frame'` | `'panel'` | Layout of the band: `panel` is one surface over a short closing frame, `primary` a centred ask under a pixelated texture over a tall closing frame, `frame` the tall closing frame alone. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Short overline above the headline; not drawn in `primary`. |
| `title` | `string` | `''` | Headline of the band, rendered by the call to action as its `h2`; the band renders nothing when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | The white button of the band, under the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | The outlined button of the band, beside the primary one; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `command` | `string` | `''` | Shell command on a copyable line before the actions, copied as written; drawn in `panel` and `primary`. |
| `hatch` | `boolean` | `true` | Draws the hatched closing frame under the band; turn it off when another closing band stacks directly below and draws the shared frame. |
| `audiences` | `ClosingCallToActionSectionAudience[]` | `[]` | The ways in of the `primary` close, in switch order; each is `{ value, label, copy?, actions? }` (`copy` is `{ label, text, shell? }`, `shell` drawing the `$` prompt; an action is `{ label, href, variant?, trailing? }`) and the first one opens. Replaces the command and the two actions; the switch renders only with two or more. |
| `typedLead` | `string` | `''` | Fixed opening of the typed line under the audiences, before the typed word. |
| `typedWords` | `string[]` | `[]` | Words typed, held, erased and typed again in order after `typedLead`; the typed line renders only with `audiences` and words. |
| `audiencesAriaLabel` | `string` | `''` | Accessible name of the audience switch. |
| `lineAriaLabel` | `string` | `''` | Accessible name of the read-only field that shows an audience's copyable line. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` mirrors the `variant` prop and drives the call-to-action layout and the closing frame height
- `primary`: the call to action takes its `primary` register with a pixelated `texture` in its `background` slot; its waves stop under reduced motion (owned by `texture`)
- `frame`: only the tall closing frame renders, whatever the copy; `hatch` does not apply
- `hatch` off: the band renders without its closing frame
- Empty: when `title` is empty the band renders nothing but its root (except in `frame`)
- Each action and the command line render only when given
- `audiences` (in `primary`): picking an audience swaps the copyable line and the actions; the swapped row fades in and its line and action labels are announced through the page's one polite live region (`useAnnouncer`). After mount the typed words are typed (90 ms a character), held (1.8 s), erased (45 ms a character) and the next one typed (after 270 ms), in a loop; the timer is cleared on scope dispose. The loop runs past five seconds, so a pause control sits under the typed line and the description: an outline `IconButton` (`closing-call-to-action-section-audiences__pause`, size `small`) that reads "Pause animation" (`common.pauseAnimation`, icon `az-pause`) while the words type, and "Play animation" (`common.playAnimation`, icon `az-play`) while paused. Paused, every word shows at once, joined by commas, and the cursor is hidden; play types again from the first word. Under reduced motion it starts paused; the viewer's own choice then wins over the preference

## Accessibility

- Keyboard map: `Tab` reaches the command line and its copy button, then the primary and the secondary action; `Enter` follows an action. With `audiences`, `Tab` reaches the switch (arrow keys move it, owned by `toggle-group`), the copy button, each action and, with `typedWords`, the pause control; `Enter` / `Space` pauses or plays the typed line.
- With `audiences`: the switch is a `radiogroup` named by `audiencesAriaLabel`; a swap announces the new line and action labels through `useAnnouncer`; the read-only field is named by `lineAriaLabel` and the copy button by the audience's `copy.label`. The typed line reads its whole sentence from a visually hidden copy while the animated letters are `aria-hidden`. The pause control is a real button whose label switches between "Pause animation" and "Play animation" (no `aria-pressed`).
- Moving content (WCAG 2.2.2 Pause, Stop, Hide): the typed line loops for longer than five seconds, so it always ships the visible, keyboard-reachable pause control, and it does not start under a reduced-motion preference. The `primary` texture's waves are owned by `texture`.
- ARIA: the `call-to-action` renders the band's `<section>` named by its title; the root is a plain `div` so the band has one landmark. The closing frame is decorative. An action whose `target` is `_blank` opens a new tab (the button adds `rel="noopener noreferrer"`) and is named by its label followed by the locale's `common.newTab` words.

## Right-to-left

- Icons: the trailing chevron on an action mirrors with `button`; the texture is not mirrored.
- Keyboard: the audience switch's arrow keys follow the direction (owned by `toggle-group`); nothing else handles arrows.
- User data: the command line renders `dir="ltr"` (owned by `copy-command-section`).

## Responsive

- Container queries: none of its own; `call-to-action` lays out the panel.
- Narrow (below `sm`): the command line and the audience actions stack at full width; from `sm` they share one centred row that wraps, the command line first, so the actions never stack at two widths.
- Touch: the actions are large buttons and the copy button is large; the read-only command field can take focus, so on coarse pointers (`pointer-coarse:`) its text steps up to 16 px (`text-label-code-lg`) and iOS Safari does not zoom the page; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a long command scrolls inside its field.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use the `panel` close, the default, to end a solution page: the eyebrow, the headline and the sentence on one surface, the white and the outlined button side by side, over the short closing frame. A band with no title renders nothing.

File: `examples/closing-call-to-action-section/default.vue`

#### Primary

Use `variant="primary"` for the loud close of a page that ends on its one ask: a centred headline under the pixelated texture, over the tall closing frame. It draws no eyebrow, even when one is passed.

File: `examples/closing-call-to-action-section/primary.vue`

#### Frame

Use `variant="frame"` when the page ends on a band that carries its own actions (a listing, a legal page): it draws the bare closing frame, with no copy and no gap before it.

File: `examples/closing-call-to-action-section/frame.vue`

### Content

#### Single action

Use the single-action `panel` close when the page has one next step, such as the Careers page sending readers to its open roles, over the short closing frame.

File: `examples/closing-call-to-action-section/single-action.vue`

#### Command

Use `command` when the next step is a shell command: the `primary` close sets a copyable install line before its actions, draws the `$` prompt and copies the command as written.

File: `examples/closing-call-to-action-section/command.vue`

### Behavior

#### Audiences

Use `audiences` on the `primary` close when the reader may be a person or an agent: a switch under the title. For humans opens on two actions; For agents swaps in a copyable prompt and the agent docs. The typed word loops under both, and the description closes the band under it.

File: `examples/closing-call-to-action-section/audiences.vue`

### Compositions

#### Stacked

Use this when two closings stack on one page: the upper `panel` turns `hatch` off, so only the lower `primary` draws the closing frame.

File: `examples/closing-call-to-action-section/stacked.vue`
