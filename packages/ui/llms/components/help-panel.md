---
title: "Help Panel"
description: "The content of a help side region: a topic's title, a few sections of short guidance, and the \"Learn more\" links that leave for the documentation."
import: "@aziontech/ui/help-panel"
structure: composition
stability: ga
url: https://design.azion.run/components/help-panel
md_url: https://design.azion.run/components/help-panel.md
json_url: https://design.azion.run/components/help-panel.json
---

# Help Panel

> The content of a help side region: a topic's title, a few sections of short guidance, and the "Learn more" links that leave for the documentation. Guided tutorials belong to `tutorial-panel`. It is the thing that goes **inside** a side region, not the region itself: the consumer places it in a `Drawer` or in the page's side rail, and that host owns opening, closing and the close button. It owns no open state, so it has no `Trigger` / `Content` and no `data-state="open|closed"`. Its anatomy is the anatomy of a help page (`Header`, `Group`, `Footer`) composed by hand, so a topic can omit the links or carry one section or five.

- Import (dot notation): `import HelpPanel from '@aziontech/ui/help-panel'`
- Root only (tree-shakeable): `import HelpPanelRoot from '@aziontech/ui/help-panel-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [help-panel.json](help-panel.json)

## Usage

```vue
<script setup>
  import HelpPanel from '@aziontech/ui/help-panel'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <HelpPanel aria-label="Help: Workloads">
    <HelpPanel.Header
      title="Workloads"
      description="Where your domains meet the applications that answer them."
    />

    <HelpPanel.Group label="What is a workload?">
      <p>A workload binds one or more domains to an application and a firewall.</p>
    </HelpPanel.Group>

    <HelpPanel.Footer>
      <Link
        label="Workloads documentation"
        href="https://www.azion.com/en/documentation/"
        target="_blank"
      />
      <Link
        label="Domains and certificates"
        href="https://www.azion.com/en/documentation/"
        target="_blank"
      />
    </HelpPanel.Footer>
  </HelpPanel>
</template>
```

Tree-shaking alternative: the standalone root and each sub-component from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import HelpPanel from '@aziontech/ui/help-panel-root'
  import HelpPanelHeader from '@aziontech/ui/help-panel-header'
  import HelpPanelGroup from '@aziontech/ui/help-panel-group'
  import HelpPanelFooter from '@aziontech/ui/help-panel-footer'
</script>
```

## When to use

- Use HelpPanel for static page help (title, guidance, Learn more links) in the app layout's tools region.
- A Console screen needs contextual help beside the work: what this page is for, what a field means, where the docs are.
- The help content is loaded asynchronously and the region must reserve its space while it arrives (`loading`).

## When not to use

- A one-line hint attached to a single control: use `tooltip` or `hint`, or the field's `field-description`.
- A guided tutorial with tasks, progress and hotspots on the real controls: use `tutorial-panel`.
- The region itself (overlay, slide-in, close button, focus trap): use `drawer`; put `help-panel` inside it.
- Ordered steps the reader navigates between, with the step's form filling the column beside it: use `stepper`.
- Numbered instructions inside a documentation page, read all at once: use `doc-steps` (`DocSteps.Step`).
- A page with nothing configured yet, which needs one call to action: use `empty-state`.

## Do

- One topic per panel. When the reader moves to another part of the page, swap the panel's content: do not stack two headers.
- Keep each `Group` to a short paragraph or a short list. If the reader has to scroll a section, the content belongs in the docs and the panel should link to it.
- Title sections with the question the reader is asking (`What is a workload?`), not with a noun (`Overview`).
- Put links to the documentation in `HelpPanel.Footer`, at the end, not inline in every section.
- Close affordances belong to the host. Do not put a close button in `HelpPanel.Header`; the `Drawer` or side rail already has one.
- How it opens in the console: the panel is the body of `ConsoleLayout`'s `tools` slot, and the page opens it with `ConsoleLayout.ToolsTrigger`, the `Info` link placed first in `PageHeader`'s `meta` slot, right after the page title. The trigger's `click` runs before the region toggles, so the page sets the topic there. Never open help from a boxed icon button, a typed `?` or a `Tooltip`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `HelpPanel.Group`: `title` is now `label`.

## Related

- [drawer](drawer.md): the host that opens, closes and traps focus around a help panel shown as an overlay.
- [tutorial-panel](tutorial-panel.md): guided tutorials, drawn with these parts plus its own task list.
- [link](link.md): the standalone link each `HelpPanel.Footer` row is composed from.
- [skeleton](skeleton.md): what the panel renders in place of its content while `loading`.
- [doc-prose](doc-prose.md): long-form documentation prose; a help section is a few short paragraphs, not an article.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the complementary landmark the panel renders. Empty uses the locale catalog (`Help`). |
| `loading` | `boolean` | `false` | Renders skeleton lines in place of the content while the help topic loads; sets aria-busy. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The panel's parts — `HelpPanel.Header`, `HelpPanel.Group`, `HelpPanel.Footer` — in reading order. Not rendered while `loading`. |

The root ships a **compound API**: an `index.ts` (beside `help-panel.vue`) attaches every sub-component to the root so `<HelpPanel.Header>`, `<HelpPanel.Group>` and `<HelpPanel.Footer>` resolve from one import; the standalone imports remain the tree-shaking path. The panel has no open/closed state, so there is no `Trigger` / `Content`: every member is named after a part of a help page. 6.0 removed the tutorial mode (`HelpPanel.Tutorial`, `HelpPanel.Task`): `TutorialPanel` owns tutorials.

### HelpPanel.Header

Import: `import HelpPanelHeader from '@aziontech/ui/help-panel-header'`

The topic's title and an optional one-line description. Renders a `<header>` holding an `<h2>` and, when `description` is non-empty, a `<p>`. No close affordance: the host owns closing.
- Props: `title?: string` (default `''`: the topic's name, rendered as the panel's heading), `description?: string` (default `''`, one line under the title saying what the topic covers; not rendered when empty).
- Slot: `default`: optional extra content under the description (a `Tag` naming the product state, for example).
- `data-testid` fallback: `help-panel-header`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The topic's name, rendered as the panel's heading. |
| `description` | `string` | `''` | One line under the title saying what the topic covers; not rendered when empty. |

### HelpPanel.Group

Import: `import HelpPanelGroup from '@aziontech/ui/help-panel-group'`

One block of guidance with its own heading. Renders a `<section aria-labelledby>` holding an `<h3>` (only when `label` is non-empty) and the slot, in `text-body-sm`, with a fixed vertical rhythm between paragraphs and lists inside it.
- Props: `label?: string` (default `''`: the question this section answers; the section renders no heading when empty).
- Slot: `default`: the section's prose: paragraphs, short lists, inline `text-link` anchors.
- `data-testid` fallback: `help-panel-group`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | The question this section answers; the section renders no heading when empty. |

### HelpPanel.Footer

Import: `import HelpPanelFooter from '@aziontech/ui/help-panel-footer'`

The "Learn more" footer: a heading over a column of `Link` items the consumer composes. Renders a `<section aria-labelledby>` holding an `<h3>` and a vertical flex column of the slot, separated from the content above by a `Separator`.
- Props: `title?: string` (default `undefined`: the heading over the links; absent uses the locale catalog, `Learn more` in English, and an empty string renders no heading).
- Slot: `default`: `Link` items, one per destination.
- `data-testid` fallback: `help-panel-footer`. Composed DS components (imported by relative path inside the package): `skeleton` (root, `loading`), `separator` (`Footer`). `link` is composed by the consumer through slots, never imported by the panel.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `undefined` | The heading over the links. Absent uses the locale catalog (`Learn more`); an empty string renders no heading. |

## States

- `data-loading` on the root mirrors the `loading` prop
- `data-slot="help-panel"` on the root (each part carries its own name), so an app can style any part from outside
- No `data-state`: the panel has no open/closed state (the host owns it)
- No `data-disabled`: nothing in the panel is interactive on its own; interactive content (`Link`, `Button`) is composed by the consumer and carries its own states

The root, while `loading`: the default slot is not rendered; in its place the root renders a title line and three body lines with `Skeleton` (`variant="rectangle"`; title `width="60%"` `height="1.25rem"`, body lines `width="100%"`, `width="100%"`, `width="75%"`, each `height="0.875rem"`), and sets `aria-busy="true"`. The loading lines carry `aria-hidden="true"`; the landmark keeps its accessible name.

- Responsive: the root is the `@container/help-panel`, so the content in the side panel adapts to the panel width.

## Accessibility

- Keyboard map: `Tab` moves through the composed links and action buttons in reading order. The panel adds no key handling of its own: no roving tabindex, no arrow navigation. `Esc` and focus trap / restore are owned by the host (`Drawer`), not by the panel.
- ARIA: the root is an `<aside>` (complementary landmark) named by `aria-label` from `ariaLabel`; `aria-busy="true"` while `loading`. Headings form an outline (`HelpPanel.Header` is `<h2>`, `Group` / `Footer` titles are `<h3>`; the levels are fixed, with no heading-level prop) and each `<section>` is `aria-labelledby` its heading via `useId()`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the help topic of a page in its side panel: a header, two sections that each answer one question, and the Learn more links at the end.

File: `examples/help-panel/default.vue`

### Loading

Use while the topic loads. Skeleton lines reserve the space and the landmark is marked busy.

File: `examples/help-panel/loading.vue`
