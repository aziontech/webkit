---
name: azion-ui-create-surface
description: Where a create or settings form LIVES, and what it is built from. Use whenever you add or review a flow that creates a resource, edits one, or asks a question that commits — a "New X" button, a create route, an "add" affordance inside a detail page, a settings tab. Fixes the surface (a first-level resource creates on a PAGE; anything created inside a resource opens a DRAWER; nothing creates in a dialog), the anatomy every one of them shares (Section band with a Hint glyph over a flush card of rows, control right or stacked when wide), what belongs behind the collapsed Advanced band (the endpoint's not-required, already-defaulted fields), and the commit model (create pages carry a persistent bar; settings pages mount one only once something is edited), and how a flow picks an existing resource (an Existing / New band whose picker carries search past 7 options and Load more).
status: active
last_updated: 2026-12-15
scope: general
enforced_by: [ui-verify, azion-ui-component-states, azion-ui-accessibility, azion-ui-prefer-over-custom]
---

# Skill: azion-ui-create-surface

## Purpose

"Where does this form go?" gets asked once per module and answered differently every time. One team
ships a create page, the next ships a modal for the same shape of task, a third puts an inline row in
the table, and the product teaches the reader three habits for one action. The cost is not
aesthetic: a modal cannot be linked or reloaded, a page thrown up over a list destroys the context
the reader was working in, and a dialog that holds a nine-field form traps them in a box they cannot
resize.

This pattern removes the question. The surface is a **property of what is being created**, not a choice
the module makes. Three rules decide it, and one anatomy is shared by all of them so a reader who has
created one resource recognizes every other.

## 1. The surface rule

> **A first-level resource creates on a PAGE. Anything created inside a resource opens a DRAWER.
> Nothing creates in a dialog.**

**First level** means a resource the primary navigation routes to directly: the things the sidebar
lists. Creating one is the whole task: the reader came to do it, nothing behind it needs to stay
visible, and the result is something they will link to, reload and share. So it gets its own URL
(`/<module>/new`), its own screen, no sidebar, and it survives a refresh and the back button.

**Inside a resource** means a thing that only exists in the context of another: a record in a zone, a
rule in an application, a column in a table, a domain on a workload. Creating one is a step in work
already underway. The list behind the drawer is the context, and it has to stay visible: the thing
being added is judged against the things already there. A page here would throw that away and make
the reader navigate back to it.

**Dialogs never create, and never edit.** A dialog is for a short blocking decision with one answer
(a delete, a confirmation, a destructive guard) or a secret shown once (a new token or key the
person copies before it is gone). The moment it holds a form, even a one-field rename, it is a drawer
with worse ergonomics: no resize, no scroll room, and a stray Escape destroys typed work. An edit
lives where its create lives: a resource edits on its page, an item inside it in a drawer (decision
F13-RF-S-4).

### The one exception, and how to recognize another

**Variables create in a drawer at the first level.** A variable is a `KEY=value` pair; the flow is a
repeater over one triad, and it is routinely used to paste a whole `.env` at once. A dedicated page
for that would be a page whose entire content is one repeated row.

That is the shape of the exception, and it is the only test that licenses another: **the resource is
a single small tuple, and creating it is normally done in bulk.** "It only has three fields" is not
enough: a certificate has three fields and still creates on a page, because one certificate is one
deliberate act. If you cannot say both halves of the test out loud about your resource, it creates on
a page.

### Deciding

| What you are creating                        | Surface                | Route                          |
| -------------------------------------------- | ---------------------- | ------------------------------ |
| A resource the sidebar routes to             | Page                   | `/<module>/new`                |
| A resource inside another resource           | Drawer                 | none — it opens over the owner |
| A tuple normally created in bulk (variables) | Drawer, at first level | none                           |
| A confirmation, a destructive guard          | `ConfirmDialog`        | none                           |
| A resource another form needs, not made yet  | Drawer, over that form | none — it opens over the form  |

**Configuring a resource is never a drawer.** A Configure, Settings or Edit action on a product or a
resource navigates to that resource's page, on its settings tab; drawers open only over the screen
that owns their item. The first drawer is `large`, a nested one `medium`, never a third
([Navigation](../azion-ui-navigation/SKILL.md), Drawers).

**A form creates what it is missing.** When a field needs a resource that does not exist yet (the
certificate of a workload being created), the field offers `Create <noun>` and a drawer opens over the
form with that resource's own create form, the same bands as its create page. On save the new
resource is selected in the field and the form is as the reader left it. This holds for first-level
resources too: their page is where they start from their own module, the drawer is where another form
needs them. Never send the reader away to create it and come back. Only a resource that creates in
several steps opens its create page in a new tab ([Navigation](../azion-ui-navigation/SKILL.md), Create what is missing).

**Settings use the create surface again.** The page that edits a resource is the page that created
it, with values in it. Same bands, same rows, same order, so the two are one object seen twice, and
nothing has to be relearned between them.

## 2. The anatomy every form shares

One shape, whether it is a page or a drawer:

```
Heading (what this is, one line)
  Section — title + Hint glyph
    card
      row: name · guidance · control
      row: name · guidance · control
  Section — title + Hint glyph
    card
      ...
  Section "Advanced" — collapsed, gear glyph
    card
      the optional, already-defaulted rows
```

- **A band is a `Section`**: a title, an optional `Hint` (the ⓘ glyph that reveals its text on hover
  or focus), and a flush card of rows. The guidance is a **Hint, not a paragraph**: a sentence
  printed under every band is prose the reader has to cross to reach the controls, and on a page of
  four bands it costs more room than the fields do. The glyph costs 20px and answers only when asked.
- **A row is the label.** The row's title names the field and its description carries the guidance,
  so there is no separate `<Field.Label for>` and the control takes an `aria-label`. That is what makes the
  shape compact: name, guidance and control share one line's worth of height instead of three.
- **The control sits right, capped at a fixed cell width**, so every field on the page ends at the
  same x and the card reads as a column rather than a ragged edge. A switch sits hard right at its
  natural size.
- **A control that cannot work in that cell makes the row stack**: a textarea, a code block, a radio
  group, a table, an editor. Name and guidance above, control at the full measure below. This is what
  keeps the anatomy usable for long-form fields instead of forcing a page to abandon it the first
  time it needs a textarea.
- **The band step is the same everywhere**, and the page opens on that same step: header, heading,
  first band, then every band after it. One rhythm, top to bottom.

**The control in the row follows the type of the value** ([Forms](../azion-ui-form/SKILL.md), Pick the control from the kind of value): an
instant is a `DatePicker` with `show-time`, a period one `DateRangePicker`, an enum a `Select` or
`RadioGroup` with human labels, a reference to another resource a searchable picker labelled with
the thing (`Organization`, never `Organization ID`). A row never asks for an ISO date or an ID typed
by hand.

Each piece of the anatomy is a component: compose them, never re-type their markup:

| Piece                        | Component                                                                                                                                                                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading                      | `PageHeader` (`@aziontech/ui/page-header`), `size="small"` on a settings tab                                                                                                                                                                                      |
| Section, Advanced band       | `SettingsGroup` (`@aziontech/ui/settings-group`); Advanced is `collapsible icon="az az-settings"`                                                                                                                                                                 |
| Row (field, switch, stacked) | `SettingsRow` (`@aziontech/ui/settings-row`) with `variant` `field`, `compact` or `stacked`                                                                                                                                                                       |
| Commit bar                   | `SaveBar` (`@aziontech/ui/save-bar`): `variant="centered"` on a create page (Cancel and Save in a raised card centred at the bottom), `variant="plain"` on an in-page form saved as one unit, `variant="fade"` on a wizard step, the floating default on settings |
| Destructive guard            | `ConfirmDialog` (`@aziontech/ui/confirm-dialog`)                                                                                                                                                                                                                  |

## 3. Advanced is the endpoint's not-required set

A form should ask, at rest, only what has to be answered. Everything else goes into ONE collapsed
band at the end, titled **Advanced**, with a gear glyph.

A field belongs in Advanced when **all three** are true:

1. the endpoint does not require it,
2. it already carries the endpoint's own default, and
3. it is not what the reader came here to decide.

The third clause is why this cannot be inferred from `required` alone. A firewall's modules and a WAF
set's thresholds are entirely optional too, and burying them would hide the point of the form. Read
the API, then ask what the person filling this in actually came to choose.

Two consequences worth stating:

- **Nothing required is ever inside the disclosure.** A failed submit must always point at a field
  already on screen; a form that scrolls to a collapsed band to show an error is a form that hid the
  question and then blamed the reader.
- **Submitting untouched sends what the API would have applied anyway.** That is the proof the
  defaults are right. If collapsing a field changes what gets created, it was not a default.

The collapsed region must be **`inert`** while closed: the rows are still in the DOM, and without it
a keyboard user tabs into fields nobody can see.

## 4. The commit model

**Create pages carry a persistent bar.** The reader arrived to fill the form in; there is always
something to commit. Cancel and Save, on the page's own measure, at the same height as the header so
the screen is bracketed by two equal bands.

**Settings pages mount the bar only once something is edited**, and it slides up when it appears. A
settings page opens read-mostly: a Save bar pinned from the first paint is a permanent call to action
for work nobody started, spending height to say there is nothing to do. Mount it, do not merely hide
it: a hidden bar still reserves its space.

- **A page-level commit owes a Discard.** Without it the only way back is undoing each field by hand
  and hoping the bar goes away. The word is exactly `Discard` (outlined, before Save): it restores the
  saved record and the reader stays on the page. `Cancel` is for leaving a create page or closing a
  dialog, so a settings bar never says Cancel ([Interface text](../azion-ui-microcopy/SKILL.md) § Verbs).
- **Per-band saves are for pages whose bands are genuinely separate records** (an application's build
  configuration vs. its branch controls). When the page is ONE record, a per-band Save asks which part
  of one record the reader meant.
- **A create or edit drawer's footer is Cancel plus the primary action.** An outlined `Cancel`
  first in reading order and the primary (`Save`, `Create table`) last, at the end, both medium.
  Cancel closes through the same guard as the panel's X, the overlay and Escape. Every create and
  edit drawer uses this one footer, so the reader never hunts for the way out (owner decision
  OD-1129-9, 2026-11-29).
- **Leaving never throws typed work away silently.** Every exit of a create or edit surface (a page's
  Cancel and header Back, a drawer's X, overlay and Escape, a route change) goes through one guard:
  `useLeaveGuard(() => form)` from `@aziontech/ui/use-leave-guard` (the `useUnsavedChanges` API,
  registered with the app-wide route guard the app installs once with `installLeaveGuard(router)`)
  and one `ConfirmDialog v-bind="guard.dialogProps"` with Keep editing (`guard.keepEditing`) and
  Discard changes (`guard.discardAndLeave`). A route change (header Back, a link, the browser's Back)
  asks through the route guard on its own, so a page's Cancel and Back only navigate; a drawer passes
  `enabled: open`, binds `:open` and calls `await guard.confirmLeave()` in its `@update:open` handler.
  A navigation the user already committed to (after Create or Delete) runs inside
  `leaveWithoutAsking(() => router.replace(path))`. A clean form leaves at once, with no dialog.
- **Escape on a full-page create = Cancel.** A create page or wizard calls
  `useEscapeToCancel(onCancel)` from `@aziontech/ui/use-escape-to-cancel`, so Escape runs the
  Cancel path above (clean leaves, dirty asks). It stays inert while the request is in flight, while a
  menu, listbox, popover, tooltip or dialog is open, during IME composition, and when a control used
  the key. Edit and settings pages are places, not tasks: Escape stays inert there.

### Creating is not deploying

**Save creates, and stops.** Publishing spends real infrastructure, and a button labelled Save must
not do it as a side effect. Anything that costs money or serves traffic is a separate, explicit act
from the resource itself. On a draft version the primary is **Save and build** (it builds, it does not
deploy); only under the `latest` deployment policy, where every build deploys, does the one action read
**Build and deploy**, with a SaveBar hint that says so. A settings change that only takes effect on the
next deploy says that in the SaveBar hint, and Save still does not deploy.

The same rule kills the "Save as draft / Save and deploy" pair: two buttons where one spends
infrastructure and the other does not, with nothing on the bar saying which.

**After Create the reader lands on what they made.** The page navigates with `router.replace` to
the new resource's page (a versioned resource: its draft version), inside `leaveWithoutAsking`, so
Back never returns to the filled form, and the success toast names the resource: `"edge-app created."`.
The toast carries no Open action: the reader is already there. Cancel goes to the page the flow came
from (`?from=`) or the product list, never `router.back()`. Where every other commit lands (Save,
Deploy, Delete, a version switch, leaving with unsaved changes) is the one
[Commit navigation table](../azion-ui-navigation/SKILL.md#commit-navigation--where-the-user-lands-after-create-save-deploy-and-delete).

## 5. The lock

One flag for the whole scope while a request is in flight. The outer `<fieldset :disabled>` is the
native safety net **and** every control takes `:disabled` from the same flag: a fieldset blocks
interaction for the subtree, but each control renders its disabled _visual_ from its own prop, so the
fieldset alone leaves the form looking live mid-submit. The commit button carries `:loading`. Release
on success **and** failure.

Validation runs **on submit only**. `required` is set from the first render and draws no colour; a
failed submit sets the red `invalid` state on a field that is empty but required or holds a value the
endpoint cannot accept, with a message that says what to enter. Nothing is judged while the reader is
still typing, and editing a field clears its error. A request-level
failure is a toast with a way to recover: never silent, and never a validation summary.

## 6. Picking an existing resource

Many create flows need a resource that may already exist: the application a workload serves, the
firewall that protects it, the certificate on a domain, the function a rule runs. The reader either
reuses one or makes one, and the form says which in one place.

**A whole resource the reader may reuse or create gets its own band with an Existing / New choice.**

- A `ToggleGroup` at the top of the band, `Existing <noun>` / `New <noun>`, full width.
- **Existing is the default when at least one exists.** When none exist, there is no choice to
  offer: the segment is not rendered and the band opens on the New fields.
- **Existing** shows an inline picker: one selectable `Item` row per resource (icon, name,
  description), the chosen row marked with `data-selected`, a trailing `az-check`, and
  `aria-pressed`. **New** shows the resource's own create fields in the same band.
- Switching modes keeps both answers: going to New and back finds the same resource still chosen.

**The picker is a long list**, so it follows the long-list rule in `/azion-ui-ux-heuristics`
(Usability rules § 2 and § 3):

- a search above the rows **when there are more than 7 resources**, matching name and description;
- a fixed first batch, a `Load N more` footer while more remain, `Skeleton` rows in the shape of the
  `Item` while a batch loads;
- a no-match line that offers the other mode: `No firewall matches "api". Create one instead, or
  clear the search.`;
- a value chosen beyond the first batch is shown on open, never hidden behind Load more;
- the count in a `role="status"` region, so the result of every search and load is announced;
- a required or invalid message sits **above** the rows, under the search, where it is seen before
  the list is scanned.

**A single field that references an existing resource stays a row with a `Select`**: a domain's
certificate, a rule's function, an environment. It follows the same rule in the Select's own
panel: search in `Select.Content`'s `#search` slot past 7 options, Load more in its `#footer`, and a
`Create <noun>` option there that opens the resource's create form in a drawer (section 1). When the
options come from the server, debounce the search, page with Load more and pass `display-value` so the
chosen name shows before its page is loaded; [Forms](../azion-ui-form/SKILL.md) (Pick the control from the kind of value) has the code, and a
`Combobox` with server search for the case where typing is the way in. The person never types the
resource's ID.

**New is never a trip away.** In the band, New shows the create fields inline when the resource needs
only a name or two; when it needs its full form, New opens that form in a drawer over the page.

Build the band and the picker once as shared components and pass the noun, the icon and the
options. Every flow that reuses a resource then reads the same, and the one hand-made copy that
would ship without search never exists.

## How to check it works

- First-level resource: a page at `/<module>/new`. Inside a resource: a drawer. Never a dialog.
- An edit or a rename: the resource's page or a drawer, never a dialog. A dialog holds only a delete,
  a confirmation or a secret shown once.
- Configure, Settings or Edit on a resource: its page, never a drawer. First drawer `large`, nested
  `medium`, never a third.
- A first-level drawer passes BOTH halves of the exception test (small tuple **and** normally bulk).
- A field that needs a resource not created yet offers `Create <noun>` in a drawer and selects it
  on save; the reader never leaves the form to create it.
- Settings reuse the create page's bands, in the same order.
- Every band is a Section with a title and a Hint, not a paragraph of prose.
- Rows carry the name and guidance; the control has an `aria-label`, not a separate label.
- Wide controls stack their row instead of being squeezed into the cell.
- Advanced holds only fields that are not required, already defaulted, and not the point of the form.
- Nothing required is inside the disclosure; the collapsed region is `inert`.
- Create page: persistent Cancel + Save (a create that runs an act instead of storing a resource names it: Purge). Settings page: bar mounts on first edit, with Discard.
- Drawer: Cancel, then the primary action at the end.
- A dirty form asks before Cancel, Back, X, overlay, Escape or any route change discards it (`useLeaveGuard`, one guard installed with `installLeaveGuard`); a clean one leaves at once.
- Escape on a full-page create runs Cancel (`useEscapeToCancel`); edit and settings pages ignore it.
- Save creates and stops: no deploy, no publish, no charge as a side effect.
- Create replaces the route with the new resource's page and its toast names the resource, with no Open action; every other landing follows the Commit navigation table of `azion-ui-navigation`.
- One `submitting` flag locks the fieldset AND every control; released in `finally`.
- `required` static from the first render; validation on submit only sets `invalid` for an empty or a malformed value.
- A reusable resource gets an Existing / New band; Existing is the default when any exist, and the segment is absent when none do.
- Every pick of an existing resource (inline picker or `Select`) has search past 7, Load more, a no-match line, and shows a pre-chosen value on open.
- Every control matches its value's type ([Forms](../azion-ui-form/SKILL.md), Pick the control from the kind of value): no date, time or resource ID typed as text.
