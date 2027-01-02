# Drawers

When a drawer may open, how a form creates a missing resource in place, the sizes and the stack, and
where help goes over a modal. It is a reference file of [Navigation](../SKILL.md); read it before you
open a `Drawer` from anything.

> **A drawer opens over a screen the reader already reached, to add or edit one item of that screen.
> It is never the first surface of a product or a resource: opening, configuring or editing a
> resource navigates to its page. And when a form needs a resource that does not exist yet, a drawer
> creates it right there, so the reader never leaves the form to make it. The first drawer is
> `large`; at most one more drawer, `medium`, stacks on it. Nothing deeper.**

## The path down

Every step towards a thing is a page with a URL until the reader stands on the screen that owns it.
Only then does a drawer open, over that screen:

```
rail (level 1 ─▶ level 2) ─▶ resource list ─▶ resource page ─▶ tab ─▶ drawer (large) ─▶ nested drawer (medium)
└──────────────────── pages: routes, breadcrumb, back button ──────────────────┘  └────── overlays: no route ──────┘
```

The levels (the rail's two levels and `PageTabs`) are routes. A drawer is not a level: it has no
route, no breadcrumb entry and no `aria-current` row, and closing it leaves the reader exactly where
they were.

## Is a drawer the right surface?

The table "What a click opens" in [Navigation](../SKILL.md) gives the surface for each click.

**The test:** _is the screen this thing belongs to already open behind the click?_ If yes, a drawer.
If the drawer would open over some other screen (configuring a product from the product list, from a
dashboard, from the rail), it is the wrong surface: navigate to the resource's page and let the
drawers start there. Variables are the one first-level drawer
([Create flows](../../azion-ui-create-surface/SKILL.md)), and they still pass the test: the drawer
opens over the variables list, the screen that owns them.

## Create what is missing, where it is missing

> **When a form needs a resource that does not exist yet, the form offers to create it right there,
> in a drawer. This is a must, not an option: never make the reader leave the form, create the
> resource somewhere else and come back.**

The reader is on the Workload page, creating a workload. The Certificate field is empty because they
have not created a digital certificate yet. Without this rule they would have to cancel or abandon
the workload, go to Certificates, create one, come back and start again. With it, the Certificate
field offers **Create certificate**, a drawer opens over the workload form, they create the
certificate, the drawer closes, and the new certificate is already selected in the field. The
workload form is exactly as they left it.

- **Every field that points at another resource offers the create.** A `Select` shows a
  `Create <noun>` row through its `action-label` and `@action`; a `create/create-resource-picker` band shows it as its
  New mode, and the New mode opens the drawer when the resource needs more than a name. With nothing
  to pick yet, the field still renders and says so: `No certificates yet.` plus the create option.
- **It applies to first-level resources too.** A certificate, a function, a firewall or an
  application is created on its own page when the reader starts from its module (`Create
  certificate` on the Certificates list). When another form needs it, the same form opens in a drawer
  instead. One form, two containers: the drawer holds the same sections and fields as the create
  page, so the reader sees the same thing in both places.
- **The size follows the depth, not the resource.** Opened from a page (a create page or a settings
  tab), the drawer is the first drawer: `large`. Opened from a field inside a drawer, it is the
  nested drawer: `medium`. Depth two still holds: a field inside the nested drawer never opens a
  third, it links to the resource's create page in a new tab.
- **Saving wires it back.** On save the drawer closes, the new resource is added to the field's
  options and selected, the field's error clears, and a toast confirms it. Cancel returns to the form
  with nothing changed.
- **It passes the test above.** The drawer opens over the form that needs the resource, which is the
  screen the reader is working on. It creates one missing piece of that work.
- **When the create does not fit a drawer.** A resource whose creation takes several steps (a
  project imported from a repository, a provisioning wizard) cannot become one drawer. Then the
  create option opens its create page in a new browser tab, and the field offers `Refresh` to load
  what was created there. The form tab is never navigated away.

## Why a page, not a drawer, for the first step

- **A drawer has no URL.** A configuration screen is something people reload, bookmark, send to a
  colleague and come back to with the back button. A drawer loses all four.
- **A drawer is worth its context.** It earns its place by keeping the owner visible behind it. Opened
  as the first step, it covers a screen that is not the owner, so the reader sees the wrong context
  and none of the right one.
- **Configuration grows.** A product's settings start as one form and become tabs (Settings, Rules,
  Domains, Logs). A page takes tabs; a drawer never carries `PageTabs`. A drawer that needs tabs, a
  breadcrumb or a second-level navigation is a page.

## Sizes and stacking

| Layer | `size` | Width | Holds |
| --- | --- | --- | --- |
| First drawer (the standard) | `large`, the default | 40% of the screen, at least 552 px | one item of the screen behind it, or a missing resource |
| Nested drawer (at most one) | `medium` | 30% of the screen, at least 472 px | the create of one resource or item the parent's field needs |
| — | `small` | 408 px | not part of this stack: a narrow panel that holds no form |

The large and medium widths are shares of the screen, so the page behind a drawer stays in view at
every desktop width, and large is always the widest. Below the `md` breakpoint every size becomes a
full-width sheet.

**A companion is not a drawer.** The AI assistant (`ai/ai-chat-drawer`) and the Events of a resource
(`view/view-events-explorer`, `parts/events-panel.vue`) are about the page, not an item of it, and
the reader keeps them while moving between pages. They are a `DockedPanel` in the `docked-panels`
slot of `ConsoleLayout`: at the side or at the bottom, floating or pinned, as the reader chooses.
Below 1024 px a `DockedPanel` is a `medium` drawer. A drawer is for one item: it opens, the reader
finishes, it closes. When the content should survive a page change, use `DockedPanel`; otherwise use
`Drawer`. A companion never opens a drawer over itself.

- **The standard drawer is the widest.** Every form drawer carries the shared form anatomy (Section
  bands over a flush card of rows, label and control side by side), and the row keeps label and
  control on one line only from the drawer's `@md` container width. `large` gives every form that
  room, so one item never reflows between drawers of different widths.
- **Depth two, never three.** The nested drawer is the last layer. A third layer means the flow is a
  page: open the create page in a new tab (the drawers keep their typing) or bind the field with the
  `create/create-resource-picker`. A nested drawer may create any missing resource whose create
  fits in one drawer, first-level ones included.
- **The child is one step narrower than the parent.** At `medium` over `large`, a strip of the parent
  (at least 80 px on a desktop) stays visible at its start edge, so the reader sees which form the
  child returns to. Never stack two drawers of the same size: the parent disappears and the stack
  reads as one drawer that replaced its content.
- **Each drawer is its own form.** Its own Save, its own `submitting` flag; saving the child appends
  and selects the new item in the parent's field and closes the child, and the parent keeps what was
  typed ([Resource pickers](../../azion-ui-form/references/resource-pickers.md), Create the missing resource in place).
- **Focus returns down the stack.** Closing the child returns focus to the control that opened it in
  the parent; closing the parent returns it to the trigger on the page. `Escape` closes the top
  layer only.
- **No navigation inside a drawer.** No `PageTabs`, no breadcrumb, no menu. A link that
  leaves the screen opens in a new tab, so the open drawers keep their work.
- **Phones.** Below `md` each drawer is a bottom sheet and below `sm` a full-screen sheet; the nested
  one covers its parent fully. The depth limit still holds.

## Help inside a dialog or a drawer

The help region of the layout (`ConsoleLayout` and `AppLayout` `tools`, holding a `HelpPanel`) is part
of the page. While a modal `Dialog` or `Drawer` is open, its overlay covers that region, its focus
trap keeps focus out of it and `aria-modal` hides it from screen readers, so help opened from inside
the modal opens **behind** it, out of reach (in a compact layout the tools are a drawer of their own
and would stack one layer more than the depth rule allows).

- **Inside a modal, the help glyph shows its text in place.** A `Hint` for one sentence; a `Popover`
  for a few lines, ending in a "Learn more" `Link` that opens the docs in a new tab. Both are layers
  above the modal, so they open in front of it and `Escape` closes them before the modal.
- **Never open the tools region from inside a modal**, and never close the modal to show help: the
  person loses their place and, in a form, what they typed.
- **On the page, help stays in the tools region.** The header's help button and the help button in a
  band's `info` slot (`SettingsGroup`, `Subheader`) toggle the tools, which sit beside the work.

## Why these three numbers

A drawer is a secondary surface on top of a page, and stacking is the exception:

- **One nested drawer, not zero.** The quick-create of a missing item is the case where sending the
  reader away loses typed work.
- **Depth two, not three.** At console widths a third layer would leave no part of the first visible,
  which is the reason to stack at all.
- **The standard drawer is the largest.** Ours hold full forms in the shared anatomy, so the default is
  the size that fits that anatomy, and the nested child steps down from it.
