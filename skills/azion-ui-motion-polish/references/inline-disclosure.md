# Inline disclosure: show more, show less

Part of [azion-ui-motion-polish](../SKILL.md), which holds the rules every motion follows (utilities, timing
tokens, properties, reduced motion).

Content folded inside a card, a message, a row or a form (a reasoning trace, a sources list, a
queued message, a subagent's steps, a trace span, tool details, a collapsible field set or form
section) opens with one shape everywhere, never with a "Show more" text link. `Reasoning`,
`Sources`, `Trace`, `SubagentCard`, `PromptQueue`, `ToolCall`, `ToolApproval`, `Field.Group` and
the `SchemaForm` sections draw it; a new design copies it.

- **The trigger is the chevron and the label, and the whole row.** A 16px box holds
  `az az-chevron-right`, which turns 90° when open (`data-[state=open]:rotate-90`, and
  `rtl:data-[state=open]:-rotate-90`, because the glyph mirrors in right-to-left) with
  `transition-transform`. The label is `--text-muted` and turns `--text-default` on hover. When the
  disclosure heads a row, the whole row is the button; another control on the row (a Stop, a
  menu) stops its own click.
- **The button says what it controls**: `aria-expanded` and `aria-controls` pointing at the
  panel. `Enter` and `Space` toggle it, like any button.
- **The panel grows from a `0fr` grid track.** The panel is a one-column grid whose row goes from
  `grid-rows-[0fr]` to `grid-rows-[1fr]` while its child fades from `opacity-0`, in a Vue
  `Transition`: `transition-all duration-fast-02` on the panel (it changes nothing else), the
  child's fade through `*:transition-opacity`, `ease-productive-entrance` in and
  `ease-productive-exit` out, `motion-reduce:transition-none` on both. The child is
  `min-h-0 overflow-hidden` and carries no padding, so it closes to nothing; spacing goes on the
  element inside it.
- **A long text folds the same way.** A message clamped to a few lines shows the chevron
  disclosure only when the text is actually clamped, and its panel grows from the clamped height.
- **A tree row only turns its chevron.** Where the opened content is more rows of the same list
  (the `Trace` spans), the chevron turns and the rows appear; there is no panel to grow.

```vue
<Button variant="ghost" :aria-expanded="open" :aria-controls="panelId" @click="open = !open">
  <span class="flex size-4 items-center justify-center" aria-hidden="true">
    <i
      :data-state="open ? 'open' : 'closed'"
      class="az az-chevron-right transition-transform duration-fast-02 ease-productive-entrance data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90 motion-reduce:transition-none"
    />
  </span>
  <span>{{ label }}</span>
</Button>
<Transition
  enter-active-class="transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none *:transition-opacity *:duration-fast-02 *:ease-productive-entrance *:motion-reduce:transition-none"
  enter-from-class="grid-rows-[0fr] *:opacity-0"
  enter-to-class="grid-rows-[1fr] *:opacity-100"
  leave-active-class="transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none *:transition-opacity *:duration-fast-02 *:ease-productive-exit *:motion-reduce:transition-none"
  leave-from-class="grid-rows-[1fr] *:opacity-100"
  leave-to-class="grid-rows-[0fr] *:opacity-0"
>
  <div v-show="open" :id="panelId" class="grid">
    <div class="min-h-0 overflow-hidden">…</div>
  </div>
</Transition>
```

Not this pattern: a list that pages in more rows keeps `Load more` (`ListState`), a page section
uses `Accordion`, and a menu opens a `DropdownMenu`.
