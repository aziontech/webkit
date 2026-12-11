# Doc Prose

> The typography contract every documentation page inherits. A markdown or MDX pipeline compiles text to plain semantic HTML (`h2`, `p`, `ul`, `table`, `a`, `code`) and this container is what gives that HTML the Azion type scale, the semantic colors and the vertical rhythm, so an author writes markdown and never a class. It styles **descendants** rather than itself, so it works the same over any renderer's output, a slot of hand-written markup, or raw HTML from a CMS.

- Import: `import DocProse from '@aziontech/ui/doc-prose'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-prose.json](doc-prose.json)

## When to use

- Wrapping the body of a documentation or changelog page, whatever produced its HTML.
- Giving authored prose inside a documentation block (a step's body, a tab's panel) the same type contract as the page around it.

## Do

- Mark a documentation component's root `data-doc-chrome` so prose rules stop there, and `data-doc-block` so it takes the block rung of the ladder. A callout is both.
- Do not add per-page overrides. If a rung is wrong, it is wrong for every page and belongs in this contract.
- Keep the consumer's column cap outside this component; it is typography, not layout.

## Don’t

- To cap the whole column: `DocProse` caps only running text (see the reading measure under Tokens). The consumer sets the column width with `.layout-column-content` (`--layout-measure-content`, 876px).
- To style an Azion UI component's internals. Those are chrome and are excluded by design; restyle nothing from here.
- For a single run of body copy in an application screen: use the `text-body-*` tokens directly.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocPageHeader`: the page masthead above this container; its `h1` is chrome, so authored content starts at `h2`.
- `DocCallout` / `DocCard` / `DocSteps`: blocks that sit inside prose and mark themselves `data-doc-chrome` so the contract stops at their edge.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `'small' \| 'medium'` | `'medium'` | false |  |
| `variant` | `'page' \| 'answer'` | `'page'` | false |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The document body: markdown-rendered HTML or hand-written markup. |

## States

- Visual states: `default`, plus `hover` and `focus-visible` on descendant links, and `hover` on an authored inline `code` chip (a ring, and a tooltip offering the copy)
- No `data-state`: the container is static and holds no state of its own
- Variant: `data-variant` mirrors `variant`. `answer` sets paragraphs and list items in `var(--text-default)` instead of `var(--text-muted)`; a paragraph inside a blockquote stays muted, and everything else (headings, code, links, tables, rules) is the same in both (`StreamingResponse` uses `answer`)
- Size: `data-size` mirrors `size`. `small` sets paragraphs and list items in `.text-body-sm` (14px), the body size of the drawer, card or panel around it, so a README inside a drawer is not set larger than the drawer's own text (A7-149); headings, code and tables keep their sizes
- Reflow: an inline `code` chip wraps at any character (`wrap-anywhere`, with `box-decoration-clone` so each line keeps the chip's outline and padding), so a long path or URL never widens the column at 320px or at 200% zoom. Code inside `pre` keeps its lines
- Inline code chip: `.text-label-code-md` (14px, one step under the 16px paragraph) in a paragraph or list item, `.text-label-code-sm` (12px) in a table cell and at `size="small"`, so the chip always reads one step under the text around it; 2px of block padding (`py-0.5`), an inline padding of `var(--spacing-2xs)`, and its outline drawn inside the box (`inset-ring`, a real `border` only under `forced-colors`), so the chip sits inside the line box of the text around it and chips on consecutive wrapped lines keep at least a 1px gap. It wraps at any character (`wrap-anywhere` + `box-decoration-clone`, so each line keeps its own outline and padding). In a table cell the chip stays on one line (`whitespace-nowrap`), so a class or token name never breaks at its hyphens; the table scrolls sideways instead. The same chip renders in `DocProse`, `DocCallout` and `DocItem`. The chip is for inline code only: its selector excludes `code` inside `pre`, so a fenced code block never gets the outline, the fill, the per-line box or the copy ring and keeps the plain code-block look. `src/test/inline-code.test.ts` measures the gap and checks a `pre code` block stays plain, in a styled suite.
- Clicking an authored inline `code` chip copies its text (a chip inside a link is the link: no copy ring, no tooltip, the click follows the link); the tooltip reads `Copy`, then `Copied`, and falls back to `Press ⌘C to copy` on macOS (`Press Ctrl+C to copy` elsewhere, the modifier from the `kbd` catalog) with the chip selected when the clipboard is refused. A chip inside `pre`, inside a link, or generated by a component (it carries a `data-testid`, or holds child elements) is excluded
- A chip marked as a command (`<code data-command>`) is also a control: on mount it gets `role="button"`, `tabindex="0"` and the name `Copy {value}` (the `copyText.copy` key), `Enter` or `Space` copies it, focus shows the same tooltip, and a focus ring (`var(--ring-color)`) marks it. Only commands become tab stops; a plain chip keeps its look and stays a pointer shortcut. Every copy selects the whole chip and announces the result (`Copied`, or the manual shortcut) through the page announcer (`useAnnouncer`, one polite live region per page). The behaviour is the shared `useInlineCodeCopy` composable; a chip is handled by its nearest `data-code-copy` root only, so a DocCallout inside DocProse copies once.
- Reads two descendant contracts: `data-doc-chrome` (every prose rule stops there) and `data-doc-block` (takes the block rung of the ladder)

## Accessibility

- Visible focus: descendant links take `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)`.
- Keyboard map: `Tab` moves through descendant links, command chips and prose tables; `Enter` / `Space` on a command chip copies it; arrow keys scroll a focused table that is wider than the page; the container itself is not focusable. After mount (and when the slot content changes) `DocProse` gives every prose table outside `[data-doc-chrome]` `tabindex="0"` unless it already has one, the same as the docs markdown renderer, so a table that scrolls sideways is reachable from the keyboard (axe `scrollable-region-focusable`).
- ARIA: none: the container adds no role. The semantics are the author's HTML (`h2`, `ul`, `blockquote`), which is the point of the contract.
- Contrast: headings, `strong` and inline `code` are `--text-default` (≥14.7:1). **Body copy and list items are `--text-muted`, which is 3.78:1 on canvas and 3.95:1 on surface in light mode: under the 4.5:1 AA needs for body text** (dark is fine at 5.32:1 / 5.01:1). The contract carries that gap knowingly and in one place; closing it means a documentation body ink one step darker (`#737373` reads the same and clears AA at 4.54:1), not a per-page override.
- A plain chip copy adds **no tab stops**: it is a pointer shortcut over text that stays selectable the ordinary way, so a page of thirty chips does not become thirty stops. A command chip (`data-command`) is the exception, a `role="button"` stop that `Enter` / `Space` copies, because a reader runs a command and should reach it from the keyboard. The tooltip is `role="tooltip"` and `pointer-events-none`; the result is announced in a polite live region.
- `motion-reduce:transition-none` on the descendant link transition.
- Touch target: not applicable; the container is not interactive.
- Teleported content: the teleported copy tip binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Examples

### Default

```vue
<script setup>
  import DocMarkdown from '@aziontech/ui/doc-markdown'
  import DocProse from '@aziontech/ui/doc-prose'

  const source = [
    '## Deploy an application',
    '',
    "Templates are ready-made projects that go live in a few clicks. You don't need any local tooling, and the [template's guide](https://www.azion.com/en/documentation/) lists what each one needs.",
    '',
    '### What you get',
    '',
    '- A **workload** bound to its own Azion domain',
    '- An application built from your `azion.config.js`',
    '- A certificate issued and renewed for you',
    '',
    '1. Pick a template',
    '2. Fill in the fields it asks for',
    '3. Deploy',
    '',
    '> The first request to a location is a cache miss. Warm-up is per location, not global.',
    '',
    '#### Build command',
    '',
    'An h4 is a label inside a section rather than a new section, so it shares the base gap of the prose around it and carries its level on weight instead.',
    '',
    '---',
    '',
    'A section break above resets the reader before the next part of the page.'
  ].join('\n')
</script>

<template>
  <DocProse>
    <DocMarkdown :source="source" />
  </DocProse>
</template>
```

### Sizes

```vue
<script setup>
  import DocProse from '@aziontech/ui/doc-prose'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <DocProse size="medium">
      <h4>Deploy</h4>
      <p>Deploy copies the repository into your Git account, builds it and publishes it.</p>
      <ul>
        <li>The build command is read from the project.</li>
      </ul>
    </DocProse>
    <DocProse size="small">
      <h4>Deploy</h4>
      <p>Deploy copies the repository into your Git account, builds it and publishes it.</p>
      <ul>
        <li>The build command is read from the project.</li>
      </ul>
    </DocProse>
  </div>
</template>
```

### Variants

```vue
<script setup>
  import DocProse from '@aziontech/ui/doc-prose'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <DocProse variant="page">
      <h4>Purge one URL</h4>
      <p>Use Real-Time Purge when one object changed at the origin.</p>
      <ul>
        <li>A purge reaches every data center in a few seconds.</li>
      </ul>
    </DocProse>
    <DocProse variant="answer">
      <h4>Purge one URL</h4>
      <p>Use Real-Time Purge when one object changed at the origin.</p>
      <ul>
        <li>A purge reaches every data center in a few seconds.</li>
      </ul>
      <blockquote>
        <p>A purge does not change the origin.</p>
      </blockquote>
    </DocProse>
  </div>
</template>
```
