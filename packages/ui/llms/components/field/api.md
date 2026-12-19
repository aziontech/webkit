# Field API

> The sections of [Field](../field.md) this page holds in full: the API of each part.

The root `Field` provides `FieldInjectionKey` (`injection-key.ts`): a generated `controlId`, the reactive `invalid` / `disabled` / `required` / `readonly` flags (`readonly` drives only the `Field.Description` lock and `data-readonly`; the control takes its own `readonly`), `describedBy` (the ids of the mounted `Field.Description` and `Field.Error` parts), `labelId` (the id of the mounted `Field.Label`, which a control's popup such as the `Select` list is named by), `labelledBy` (the ids of the mounted `Field.Title` parts), `requiredId` (id of the hidden "Required" text in `Field.Label`), `requiredTextId` (`requiredId` while the Field is `required` and a `Field.Label` has registered that text as mounted, else `undefined`) and `register`. Controls read it through the shared `useFieldControl` composable; an explicit prop or attribute on the control always wins over the Field, except `aria-describedby`: the control's own ids are joined with the Field's description and error ids (deduplicated), so a consumer description never hides the Field's error. Composite controls (`Select`, `MultiSelect`, `PhoneInput`) consume the context on their root and provide `null` below it, so their inner search inputs never take the field id. Every part works outside a `Field` too (it then reads no state). Member names mirror the anatomy; there is no `Trigger`/`Content` pair: only a collapsible `Field.Set` opens, and its legend and group are the trigger and the panel.

**Context export.** `./field` also exports `useFieldContext` and the `FieldContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Field>`.

## Field.Label

Import: `import FieldLabel from '@aziontech/ui/field-label'`

`<label>` whose `for` defaults to the Field's `controlId`; it carries an `id` (its own, else a generated one) and, unless it targets another control with `for`, registers it with the Field as `labelId`; appends the Required marker (a lone `*`, hidden from assistive tech) and, in a required Field, a `hidden` "Required" text (`requiredId`; the label registers it with the Field while mounted, as `Field.Description` registers its id, so `requiredTextId` names it only while it is in the page) when the Field is `required` or its own `required` prop is set (for a label set apart from its control, outside any Field), and, when `hint` is set, a `Hint` glyph placed beside the `<label>`, not inside it: the label and the glyph sit in an inline `<span data-slot="field-label-row">` (which takes the label's `flex-auto` in a horizontal Field), so the glyph's name (`More information`) never joins the labelled control's accessible name. With no `hint` the label renders alone, with no wrapper. When it wraps a `Field` it becomes a selectable card (border, padding, hover, focus ring, selected tokens when the control inside is `data-checked`).
- Props: `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Clicking the glyph never toggles or focuses the labelled control.
- Events: _none_.
- Slots: `default`: label text, or a horizontal `Field` for a choice card.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hint` | `string` | `''` | Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. |
| `required` | `boolean` | `false` | Shows the Required marker without an enclosing Field, for a label set apart from its control. An enclosing Field's required sets it too. |

## Field.Description

Import: `import FieldDescription from '@aziontech/ui/field-description'`

guidance line in the label-sm text style; registers its id with the Field. Tone follows the Field: `readonly` (`--text-muted` with the `az-lock` glyph, `aria-hidden`, in the same one-line box as the error icon, so it sits on the first line) > `disabled` (`--text-muted`, no glyph) > `invalid` (`--text-danger`, only when no `Field.Error` is mounted) > `helper` (`--text-muted`). The lock marks a value that can never be edited here: a field disabled for a while, by a form that is saving, shows no lock, so it never reads as permanently locked. A required field keeps the helper tone: the Required marker on `Field.Label` says it is required, and no control shows a warning colour for it.
- Props: _none_. Events: _none_. Slots: `default`.

## Field.Error

Import: `import FieldError from '@aziontech/ui/field-error'`

validation message in `--text-danger` led by an `az az-circle-alert` icon (`aria-hidden`, test id `${testId}__icon`) held in a box one line tall (`h-lh`), so the icon is centred on the first line of the message and stays there when it wraps, `--spacing-2xs` from the text, with `role="alert"`; registers its id with the Field, and while it is mounted the Field counts as invalid (the control gets `aria-invalid`) even when the `invalid` prop is not set.
- Props: _none_. Events: _none_. Slots: `default`.

## Field.Group

Import: `import FieldGroup from '@aziontech/ui/field-group'`

vertical stack of fields; it is a `@container/field-group`, one of the containers `orientation="responsive"` can follow.
- Props: _none_. Events: _none_. Slots: `default`.

## Field.Set

Import: `import FieldSet from '@aziontech/ui/field-set'`

native `<fieldset>` without browser chrome, for a group of related fields or choices. It provides a light context: its `Field.Legend` registers its id, and a `Field.Description` or `Field.Error` placed in the set outside any `Field` registers there too, so a `RadioGroup` in the set with no other name is labelled by the legend and described by them (the `radiogroup` role needs its own name; the `<fieldset>` naming itself is not enough). The `<fieldset>` itself takes `aria-labelledby` pointing at the registered legend id (unless the consumer passes its own), so a legend `hint` glyph never joins the group's name. With `collapsible` it folds its first `Field.Group` (the fields) behind a disclosure button that its `Field.Legend` draws, the inline disclosure of `Reasoning`: a 16px chevron (`az-chevron-right`, `--text-muted`, `--text-default` on hover) that turns 90° when open (mirrored in right-to-left), the legend text as the label, `aria-expanded` and `aria-controls` pointing at the folded group, and `aria-describedby` pointing at the set's `Field.Description`, which stays visible in both states as the summary of the values in effect. The folded group grows from a `0fr` grid row (`data-slot="field-set-panel"`, test id `${groupTestId}__panel`), its content fading in. The set carries `data-collapsible` and `data-state="open|closed"`. The gap between the set's parts is the `--field-set-gap` custom property (`--spacing-md`, `--spacing-sm` when a `Field.Legend` is followed by a `Field.Description`), which the folded group also uses so it closes to nothing.
- Props: `collapsible` (`boolean`, default `false`): folds the `Field.Group` behind a disclosure button in the `Field.Legend`; `defaultOpen` (`boolean`, default `false`): initial open state while `v-model:open` is unbound.
- v-model: `open` (`boolean`, `update:open`): the open state of a collapsible set; unbound, it is local and starts from `defaultOpen`.
- Events: _none_. Slots: `default`: `Field.Legend`, an optional `Field.Description` (the closed summary) and the `Field.Group` of fields.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `collapsible` | `boolean` | `false` | Folds the FieldGroup of the set behind a disclosure button in its FieldLegend; a FieldDescription stays visible as the summary of the values in effect. |
| `defaultOpen` | `boolean` | `false` | Initial open state of a collapsible set when `v-model:open` is unbound. |
| `open` | `boolean` | `undefined` | Two-way value (`v-model:open`). |

## Field.Legend

Import: `import FieldLegend from '@aziontech/ui/field-legend'`

native `<legend>` captioning a `Field.Set`; it carries an `id` (its own, else a generated one) and registers it with the set. When `hint` is set, the legend holds an inline row of the caption text, a `<span data-slot="field-legend-text">` (test id `${testId}__text`) that takes the `id` instead of the `<legend>`, and a `Hint` glyph (test id `${testId}__hint`) after it, so whatever is labelled by that id (the `Field.Set`, a `RadioGroup` in it, or a raw `<fieldset aria-labelledby>` in a block) is named by the caption alone, never with `More information`.
- In a collapsible `Field.Set` the legend holds the disclosure button (test id `${testId}__trigger`, chevron `${testId}__chevron`) around the chevron and the caption text; the caption `<span data-slot="field-legend-text">` takes the `id`, so the set and the button are both named by the caption. A pointer-coarse touch target extends the button to 44px.
- Props: `type` (`'legend' \| 'label'`, default `'legend'`): `legend` titles a section, `label` matches a `Field.Label` for a group of choices; `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Empty renders no glyph and no row.
- Events: _none_. Slots: `default`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'legend' \| 'label'` | `'legend'` | Visual weight: `legend` titles a section, `label` matches a FieldLabel for a group of choices. |
| `hint` | `string` | `''` | Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. |

## Field.Content

Import: `import FieldContent from '@aziontech/ui/field-content'`

column that holds the label/title and descriptions beside a control in a horizontal Field.
- Props: _none_. Events: _none_. Slots: `default`.

## Field.Title

Import: `import FieldTitle from '@aziontech/ui/field-title'`

title inside a choice card; registers its id with the Field so the card's `Checkbox` or `Switch` is named by it through `aria-labelledby` (the wrapping `Field.Label` makes the whole card the click target).
- Props: _none_. Events: _none_. Slots: `default`.

## Field.Separator

Import: `import FieldSeparator from '@aziontech/ui/field-separator'`

horizontal rule between fields, with optional centred text.
- Props: _none_. Events: _none_. Slots: `default`, optional text.
