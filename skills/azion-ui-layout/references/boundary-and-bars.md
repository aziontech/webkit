# The boundary, sticky bars and field rows

How the page inset and the column class work together, why a sticky bar lines up with the form it
submits, why no layout value is a literal, and how wide a control may get in a field row. It is a
reference file of [Page layout](../SKILL.md) and keeps its section numbers; read it when you add a
sticky bar or a settings row, or when a column does not line up.

## 3. The boundary is not part of the measure

`layout-boundary` sets all three insets; `layout-boundary-inline` sets the sides only, for a band
that takes the page's side inset but owns its own vertical padding (a sticky bar, whose `py` is a bar
height, not a page boundary).

Who carries it depends on the shell:

- Inside `ConsoleLayout` (and every app layout) the page carries the boundary **itself**: the layout
  pads nothing, so the body puts `layout-boundary` on the same block as the measure.
- A **padded** container you own (a split view's pane, a scroll box around a capped block) can carry
  the boundary _outside_ the capped block instead, so the measure lands as content width.

Those two would normally disagree. With `box-sizing: border-box`, 1620px of cap minus 24px a side is
a 1572px content column: 48px narrower than the same measure gives a padded page. That is the
measure describing something other than content, which is the one job it has.

**So when the boundary rides along, the cap grows by exactly the inset it now contains.** Both shapes
resolve to the same content column at every viewport, which means a page can gain or lose its own
boundary (pick up a tab bar, drop one, move from padded to self-padded) without moving a pixel.

This is automatic, and it is the reason a sticky bar works:

```vue create-page.vue
<template>
  <div class="overflow-auto">
    <form class="layout-column-form layout-boundary-inline flex flex-col pt-(--layout-section-gap)">
      …
    </form>
  </div>

  <footer
    class="layout-column-form layout-boundary-inline sticky bottom-0 flex justify-end gap-(--spacing-sm) py-(--spacing-md)"
  >
    <Button
      variant="ghost"
      label="Cancel"
    />
    <Button label="Save" />
  </footer>
</template>
```

Same column class, same inline boundary, on both, so the bar's buttons land inside the form's own
right edge by construction. `SaveBar variant="plain"` (`@aziontech/ui/save-bar`) is this footer,
already carrying `layout-column-form layout-boundary-inline`; reach for it instead of writing the bar.
Naming the inline half is what lets the measure rule see a self-inset band and treat it exactly like
the scrolling body it sits under.

**The boundary is padding, never margin.** A top margin on an `h-full` child of a padded scroll box
overflows by exactly the margin: `h-full` resolves against the parent's content box, the margin sits
outside it, and the overflow lands as a silent clip at the bottom of a table.

## 5. Every value is a reference

Layout tokens are a **derived** group: each one is a `var()` reference to the spacing or container
scale. Never a literal length.

That indirection is the point. The spacing scale is already fluid: `--spacing-lg` is 1rem, then
1.5rem from `sm`, and `var()` is substituted at _use_ time on the element, so a layout token follows
the breakpoint override without owning a breakpoint map of its own. A layout token with its own map
would duplicate the spacing scale and let the two drift.

Practical consequence: you never write a responsive variant for the boundary or the rhythm. They are
already responsive.

## 7. The control cap in a field row

An item-group field row is two columns: the content names the field (title + guidance) on the left,
the actions hold the control on the right.

```vue settings-page.vue
<template>
  <div class="layout-field-control">
    <Select
      v-model="region"
      :options="regions"
      class="w-full"
    >
      <Select.Trigger />
      <Select.Content />
    </Select>
  </div>
</template>
```

`layout-field-control` is `flex-1` + `justify-end` capped at `--layout-measure-control`, so the row
stays two-column at every viewport: the control side yields to a long field name instead of wrapping
and controls inside still pass `w-full` to fill the cap.

The cap decides where the control actually **sits**: raise it and the control grows leftward toward
the label that names it; lower it and the control pins to the right edge with the gap opening up in
between.

The default (256px) is deliberately tight, because a settings row reads as "name: current value" and
a narrow value column keeps a scannable right edge down the whole card. **A create page inverts that
priority**: the fields _are_ the payload, several carry their own descriptions, and the user is
filling them in rather than scanning them, so `layout-form-create` retunes the cap to 472px for
everything inside it. One token, retuned per band, instead of a width re-typed on every row.
