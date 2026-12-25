---
name: field
category: input
structure: composition
status: implemented
spec_version: 18
checksum: a1e16600b39bc8906a591b8d5d417c81a3fb40c3eb1b4cc5c83d2ccb188d5f2b
created: 2026-11-10
last_updated: 2026-12-25
---

# Field — Component Spec

## Purpose

One composable form field that wraps **any** control (`Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `PhoneInput`, `InputGroup`, `Combobox`, `DatePicker`, `DateRangePicker`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`) with its label, description and error. The root `Field` owns the field state (`invalid`, `disabled`, `required`) and the ids, and shares them through `provide`/`inject`: the control picks up its `id`, `aria-describedby`, `aria-invalid`, `disabled` and `required` from the Field, `Field.Label` points its `for` at the control and shows the Required marker, and `Field.Description` / `Field.Error` register themselves so the control is described by them. Grouping parts (`Field.Set`, `Field.Legend`, `Field.Group`, `Field.Content`, `Field.Title`, `Field.Separator`) build fieldsets, choice cards and settings rows. One anatomy serves every control, so there is no per-control field wrapper.

## When to use

- Use Field (Field.Label, Field.Description, Field.Error) around every form control; it wires the id, the required marker and the error for you. Field.Description and Field.Error also work alone, under a control that is not inside a Field; for an optional explanation beside a label (a click-open note) use Hint; information needed to fill the field goes in Field.Description.
- Any labelled form control: a text input, a select, a textarea, a password, a phone number, a slider.
- A checkbox, radio or switch with its label beside it (`orientation="horizontal"`).
- A selectable checkbox or switch card: `Field.Label` wrapping a horizontal `Field` (replaces the v5 `*-block` variants). For one choice among cards use `RadioGroup variant="card"`, never a radio inside a `Field.Label`.
- A group of related controls under one caption (`Field.Set` + `Field.Legend`), or a form section (`Field.Group`).
- Rarely changed settings folded under one caption (`Field.Set collapsible`, Advanced settings), with a `Field.Description` that states the values in effect while it is closed.

## When NOT to use

- A control with no visible label inside a toolbar or a table cell: render the control alone with an `aria-label`.
- A group of mutually exclusive cards with icons: use `radio-group` with `variant="card"`.
- A static key/value read-out: use `key-value-list`.

## Related

- `input-group`: wraps an input with addons; put it inside a `Field` and use `InputGroup.Input` as the control.
- `phone-input`, `password-requirements`: a phone number control and the live password rules row, each placed inside a `Field`.

## Best practices

- Put the state on the `Field`, not on the control: `<Field invalid>` sets `aria-invalid` on the control and the invalid tone on `Field.Description`.
- Set `required` on the `Field` from the first render, never only after a submit: it shows the Required marker on `Field.Label` and sets `required` on the control, and nothing turns a warning colour. A required field submitted empty is `invalid`, with a `Field.Error` that says what to enter; it turns red only then.
- Let the Field own the ids. Pass an explicit `id` on the control and `for` on `Field.Label` only when another part of the page needs the id (focusing the first invalid field, an error summary link).
- Render `Field.Description` for guidance and `Field.Error` for a validation message; both are announced through `aria-describedby`. `Field.Error` has `role="alert"`, so render it only when there is an error.
- Choice cards: `<Field.Label><Field orientation="horizontal">control + Field.Content</Field></Field.Label>`. Never nest a choice card inside another `Field`; group cards with `Field.Set`.
- Use `orientation="responsive"` for settings rows that stack in a narrow container and sit side by side in a wide one; it follows the nearest container (a `Field.Group`, a Card, a dialog or drawer body).

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Checkbox from '@aziontech/ui/checkbox'

  const name = ref('')
  const terms = ref(false)
</script>

<template>
  <Field.Set>
    <Field.Legend>Account</Field.Legend>
    <Field.Description>Shown on invoices.</Field.Description>
    <Field.Group>
      <Field
        required
        :invalid="!name"
      >
        <Field.Label>Name</Field.Label>
        <Input
          v-model="name"
          autocomplete="name"
        />
        <Field.Description>Your full legal name.</Field.Description>
        <Field.Error v-if="!name">Enter your name.</Field.Error>
      </Field>
      <Field.Separator>Or</Field.Separator>
      <Field.Label>
        <Field orientation="horizontal">
          <Checkbox v-model="terms" />
          <Field.Content>
            <Field.Title>Accept the terms</Field.Title>
            <Field.Description>You can withdraw at any time.</Field.Description>
          </Field.Content>
        </Field>
      </Field.Label>
    </Field.Group>
  </Field.Set>
</template>
```

Folded settings: a collapsible set; the legend becomes the disclosure button and the description stays as the summary:

```vue
<template>
  <Field.Set
    v-model:open="advancedOpen"
    collapsible
  >
    <Field.Legend>Advanced settings</Field.Legend>
    <Field.Description>Timeout 3000 ms, 3 retries</Field.Description>
    <Field.Group>
      <Field>
        <Field.Label>Timeout (ms)</Field.Label>
        <NumberInput v-model="timeout" />
      </Field>
    </Field.Group>
  </Field.Set>
</template>
```

Tree-shaking alternative: the standalone root + each part from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import Field from '@aziontech/ui/field-root'
  import FieldLabel from '@aziontech/ui/field-label'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import FieldGroup from '@aziontech/ui/field-group'
  import FieldSet from '@aziontech/ui/field-set'
  import FieldLegend from '@aziontech/ui/field-legend'
  import FieldContent from '@aziontech/ui/field-content'
  import FieldTitle from '@aziontech/ui/field-title'
  import FieldSeparator from '@aziontech/ui/field-separator'
</script>
```

## Sub-components

The root `Field` provides `FieldInjectionKey` (`injection-key.ts`): a generated `controlId`, the reactive `invalid` / `disabled` / `required` / `readonly` flags (`readonly` drives only the `Field.Description` lock and `data-readonly`; the control takes its own `readonly`), `describedBy` (the ids of the mounted `Field.Description` and `Field.Error` parts), `labelId` (the id of the mounted `Field.Label`, which a control's popup such as the `Select` list is named by), `labelledBy` (the ids of the mounted `Field.Title` parts), `requiredId` (id of the hidden "Required" text in `Field.Label`), `requiredTextId` (`requiredId` while the Field is `required` and a `Field.Label` has registered that text as mounted, else `undefined`) and `register`. Controls read it through the shared `useFieldControl` composable (`src/composables/use-field-control`); an explicit prop or attribute on the control always wins over the Field, except `aria-describedby`: the control's own ids are joined with the Field's description and error ids (deduplicated), so a consumer description never hides the Field's error. Composite controls (`Select`, `MultiSelect`, `PhoneInput`) consume the context on their root and provide `null` below it, so their inner search inputs never take the field id. Every part works outside a `Field` too (it then reads no state). Member names mirror the anatomy; there is no `Trigger`/`Content` pair: only a collapsible `Field.Set` opens, and its legend and group are the trigger and the panel.

- `field-label/field-label.vue`: `<label>` whose `for` defaults to the Field's `controlId`; it carries an `id` (its own, else a generated one) and, unless it targets another control with `for`, registers it with the Field as `labelId`; appends the Required marker (a lone `*`, hidden from assistive tech) and, in a required Field, a `hidden` "Required" text (`requiredId`; the label registers it with the Field while mounted, as `Field.Description` registers its id, so `requiredTextId` names it only while it is in the page) when the Field is `required` or its own `required` prop is set (for a label set apart from its control, outside any Field), and, when `hint` is set, a `Hint` glyph placed beside the `<label>`, not inside it: the label and the glyph sit in an inline `<span data-slot="field-label-row">` (which takes the label's `flex-auto` in a horizontal Field), so the glyph's name (`More information`) never joins the labelled control's accessible name. With no `hint` the label renders alone, with no wrapper. When it wraps a `Field` it becomes a selectable card (border, padding, hover, focus ring, selected tokens when the control inside is `data-checked`).
  - Props: `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Clicking the glyph never toggles or focuses the labelled control.
  - Events: _none_.
  - Slots: `default`: label text, or a horizontal `Field` for a choice card.
- `field-description/field-description.vue`: guidance line in the label-sm text style; registers its id with the Field. Tone follows the Field: `readonly` (`--text-muted` with the `az-lock` glyph, `aria-hidden`, in the same one-line box as the error icon, so it sits on the first line) > `disabled` (`--text-muted`, no glyph) > `invalid` (`--text-danger`, only when no `Field.Error` is mounted) > `helper` (`--text-muted`). The lock marks a value that can never be edited here (owner decision OD-1129-6): a field disabled for a while, by a form that is saving, shows no lock, so it never reads as permanently locked. A required field keeps the helper tone: the Required marker on `Field.Label` says it is required, and no control shows a warning colour for it.
  - Props: _none_. Events: _none_. Slots: `default`.
- `field-error/field-error.vue`: validation message in `--text-danger` led by an `az az-circle-alert` icon (`aria-hidden`, test id `${testId}__icon`) held in a box one line tall (`h-lh`), so the icon is centred on the first line of the message and stays there when it wraps, `--spacing-2xs` from the text, with `role="alert"`; registers its id with the Field, and while it is mounted the Field counts as invalid (the control gets `aria-invalid`) even when the `invalid` prop is not set.
  - Props: _none_. Events: _none_. Slots: `default`.
- `field-group/field-group.vue`: vertical stack of fields; it is a `@container/field-group`, one of the containers `orientation="responsive"` can follow.
  - Props: _none_. Events: _none_. Slots: `default`.
- `field-set/field-set.vue`: native `<fieldset>` without browser chrome, for a group of related fields or choices. It provides a light context: its `Field.Legend` registers its id, and a `Field.Description` or `Field.Error` placed in the set outside any `Field` registers there too, so a `RadioGroup` in the set with no other name is labelled by the legend and described by them (the `radiogroup` role needs its own name; the `<fieldset>` naming itself is not enough). The `<fieldset>` itself takes `aria-labelledby` pointing at the registered legend id (unless the consumer passes its own), so a legend `hint` glyph never joins the group's name. With `collapsible` it folds its first `Field.Group` (the fields) behind a disclosure button that its `Field.Legend` draws, the inline disclosure of `Reasoning`: a 16px chevron (`az-chevron-right`, `--text-muted`, `--text-default` on hover) that turns 90° when open (mirrored in right-to-left), the legend text as the label, `aria-expanded` and `aria-controls` pointing at the folded group, and `aria-describedby` pointing at the set's `Field.Description`, which stays visible in both states as the summary of the values in effect. The folded group grows from a `0fr` grid row (`data-slot="field-set-panel"`, test id `${groupTestId}__panel`), its content fading in. The set carries `data-collapsible` and `data-state="open|closed"`. The gap between the set's parts is the `--field-set-gap` custom property (`--spacing-md`, `--spacing-sm` when a `Field.Legend` is followed by a `Field.Description`), which the folded group also uses so it closes to nothing.
  - Props: `collapsible` (`boolean`, default `false`): folds the `Field.Group` behind a disclosure button in the `Field.Legend`; `defaultOpen` (`boolean`, default `false`): initial open state while `v-model:open` is unbound.
  - v-model: `open` (`boolean`, `update:open`): the open state of a collapsible set; unbound, it is local and starts from `defaultOpen`.
  - Events: _none_. Slots: `default`: `Field.Legend`, an optional `Field.Description` (the closed summary) and the `Field.Group` of fields.
- `field-legend/field-legend.vue`: native `<legend>` captioning a `Field.Set`; it carries an `id` (its own, else a generated one) and registers it with the set. When `hint` is set, the legend holds an inline row of the caption text, a `<span data-slot="field-legend-text">` (test id `${testId}__text`) that takes the `id` instead of the `<legend>`, and a `Hint` glyph (test id `${testId}__hint`) after it, so whatever is labelled by that id (the `Field.Set`, a `RadioGroup` in it, or a raw `<fieldset aria-labelledby>` in a block) is named by the caption alone, never with `More information`.
  - In a collapsible `Field.Set` the legend holds the disclosure button (test id `${testId}__trigger`, chevron `${testId}__chevron`) around the chevron and the caption text; the caption `<span data-slot="field-legend-text">` takes the `id`, so the set and the button are both named by the caption. A pointer-coarse touch target extends the button to 44px.
  - Props: `type` (`'legend' \| 'label'`, default `'legend'`): `legend` titles a section, `label` matches a `Field.Label` for a group of choices; `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Empty renders no glyph and no row.
  - Events: _none_. Slots: `default`.
- `field-content/field-content.vue`: column that holds the label/title and descriptions beside a control in a horizontal Field.
  - Props: _none_. Events: _none_. Slots: `default`.
- `field-title/field-title.vue`: title inside a choice card; registers its id with the Field so the card's `Checkbox` or `Switch` is named by it through `aria-labelledby` (the wrapping `Field.Label` makes the whole card the click target).
  - Props: _none_. Events: _none_. Slots: `default`.
- `field-separator/field-separator.vue`: horizontal rule between fields, with optional centred text.
  - Props: _none_. Events: _none_. Slots: `default`, optional text.

<!-- Resulting layout:

  packages/ui/src/components/input/field/
  ├── field.vue
  ├── index.ts
  ├── injection-key.ts
  ├── field-label/field-label.vue
  ├── field-description/field-description.vue
  ├── field-error/field-error.vue
  ├── field-group/field-group.vue
  ├── field-set/field-set.vue
  ├── field-legend/field-legend.vue
  ├── field-content/field-content.vue
  ├── field-title/field-title.vue
  └── field-separator/field-separator.vue

  `./field` → index.ts; `./field-root` → field.vue; each part flat (`./field-label`). -->

**Context export.** `./field` also exports `useFieldContext` and the `FieldContext` type (`composables/use-field-context.ts`, `CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Field>`.

## Props

| Prop          | Type                                         | Default      | Required | JSDoc                                                                                                                                                  |
| ------------- | -------------------------------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `orientation` | `'vertical' \| 'horizontal' \| 'responsive'` | `'vertical'` | false    | Layout axis: label above the control, beside it, or beside it once the enclosing container (a FieldGroup, Card, drawer or dialog body) is wide enough. |
| `invalid`     | `boolean`                                    | `false`      | false    | Marks the field invalid: the control sets aria-invalid and FieldDescription switches to the invalid tone.                                              |
| `disabled`    | `boolean`                                    | `false`      | false    | Disables the wrapped control and dims the field.                                                                                                       |
| `required`    | `boolean`                                    | `false`      | false    | Shows the Required marker on FieldLabel and sets required on the wrapped control.                                                                      |
| `readonly`    | `boolean`                                    | `false`      | false    | Marks a value that can never be edited here: FieldDescription shows the lock glyph; set readonly on the control as well.                               |

## Events

| Event | Payload | Notes |
| ----- | ------- | ----- |

## Slots

| Slot      | Scope | Notes                                                                                                                         |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | `Field.Label`, the control, `Field.Description`, `Field.Error` (or `Field.Content` beside the control in a horizontal field). |

## States

- Visual states: `default`, `disabled`, `invalid`, `required`
- `data-orientation`: `vertical` | `horizontal` | `responsive`
- `data-invalid`, `data-disabled`, `data-required` mirror the props on the root; `data-invalid` is also set while a `Field.Error` is mounted
- `data-slot` identifies every part (`field`, `field-label`, `field-description`, `field-error`, `field-group`, `field-set`, `field-set-panel`, `field-legend`, `field-content`, `field-title`, `field-separator`)
- A collapsible `Field.Set`: `data-collapsible`, `data-state="open|closed"`
- Responsive: `orientation="responsive"` queries the nearest container (`@md:`), not only `Field.Group`: inside a Card, a drawer or dialog body (`@container/panel`), a settings section or a `Field.Group` it stacks the label above the control in a narrow box and puts them side by side from `@md`, where the label keeps its own width up to half the row and the control takes the rest (give the labels of a stack of rows one basis, `class="@md:basis-32"`, to start their controls on one edge). With no container ancestor it stays vertical.
- Hit area: in a horizontal field the label answers across at least 24 px of height with a mouse and 44 px on a coarse pointer, through an invisible layer behind its text (a link in the label or the description stays clickable). On a coarse pointer the rows of a nested `Field.Group` sit 24 px apart, so two labels never overlap.

## Motion & Animations

| Trigger                      | Animation / Transition                                                                                                                                                                                                                                                       | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| choice card hover/focus      | `transition-colors duration-moderate-01 ease-productive-entrance`                                                                                                                                                                                                            | inline (matches catalog)                               | `motion-reduce:transition-none` |
| collapsible set chevron      | `transition duration-fast-02 ease-productive-entrance`, the chevron turns 90° (`rtl:` -90°)                                                                                                                                                                                  | `fast-02`                                              | `motion-reduce:transition-none` |
| collapsible set open / close | Vue `<Transition>` on the `v-show` group: `transition-all` from `grid-rows-[0fr]` to `grid-rows-[1fr]`, its child fading `opacity-0` to `opacity-100` with `*:transition-opacity` (the inline disclosure fold), `ease-productive-entrance` in and `ease-productive-exit` out | `fast-02`                                              | `motion-reduce:transition-none` |

## Tokens

| Region                | Token (TOKENS.md)                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| field gap             | `var(--spacing-xs)`                                                                                          |
| group gap             | `var(--spacing-lg)`                                                                                          |
| set gap               | `var(--spacing-md)` through `--field-set-gap` (`var(--spacing-sm)` after a legend followed by a description) |
| content gap           | `var(--spacing-2xs)`                                                                                         |
| label typography      | `.text-label-sm`                                                                                             |
| legend typography     | `.text-label-md`                                                                                             |
| legend gap            | `var(--spacing-2xs)` before a `Field.Description`, `var(--spacing-md)` before anything else                  |
| title typography      | `.text-body-sm`                                                                                              |
| label text            | `var(--text-default)`                                                                                        |
| muted text            | `var(--text-muted)`                                                                                          |
| required marker       | the label's colour: `var(--text-default)`, `var(--text-muted)` when disabled                                 |
| error text            | `var(--text-danger)`                                                                                         |
| card border           | `var(--border-default)`                                                                                      |
| card selected border  | `var(--border-selected)`                                                                                     |
| card selected surface | `var(--primary-selected)` (the RadioGroup card's selected fill)                                              |
| card surface          | `var(--bg-surface)`                                                                                          |
| card hover            | `var(--bg-hover)`                                                                                            |
| card shape            | `var(--shape-button)`                                                                                        |
| card padding          | `var(--spacing-sm)`                                                                                          |
| separator line        | `var(--border-default)`                                                                                      |
| focus ring            | `var(--ring-color)`                                                                                          |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the control keeps its own ring; a choice card shows `has-[:focus-visible]:ring-2 ring-(--ring-color) ring-offset-1 ring-offset-(--bg-canvas)` around the whole card.
- Keyboard map: the Field adds no keys; `Tab` reaches the control, and clicking `Field.Label` focuses or toggles it.
- ARIA: root `role="group"`; `Field.Label` `for`: control `id`; control `aria-describedby`: every mounted `Field.Description` and `Field.Error` id; control `aria-invalid` when the Field is `invalid` or a `Field.Error` is mounted; `required` / `aria-required` when it is `required`; `Field.Error` `role="alert"`; `Field.Set` is a native `fieldset` named by its `legend`; the `*` is `aria-hidden`; a control whose role cannot take `aria-required` (DatePicker, DateRangePicker, FileDropzone, TagEditor) adds `requiredTextId` to its `aria-describedby`, so a required Field with no `Field.Label` (a `Field.Title` or an outside label) points at no missing id (REQ-1, R4-BA-2).
- Contrast ≥4.5:1 for label, description and error text in every tone, including disabled.
- `motion-reduce:transition-none` on the choice card transition.
- Touch target: the whole choice card is the target; a horizontal Field's label extends the control's target.

## Examples

The field's examples live in `packages/ui/examples/field/` and render on the docs site (`/components/<name>`):

- Default: label, input, description.
- Required: a required field whose label carries a `hint` (the state example for `required`).
- Disabled: a disabled field (the state example for `disabled`).
- Invalid: an invalid field with both a description and an error (the state example for `invalid`).
- Readonly: a read-only ID whose description shows the lock (the state example for `readonly`).
- Horizontal: checkbox and switch beside their labels.
- Responsive: settings rows with `orientation="responsive"` that stack in a narrow container and sit side by side in a wide one.
- ChoiceCard: checkbox and switch choice cards (the v5 `*-block` variants).
- Fieldset: `Field.Set` + `Field.Legend` grouping radio choices and fields.
- CollapsibleFieldSet: rarely changed settings folded under Advanced settings with `<Field.Set collapsible v-model:open>`: the legend becomes the disclosure button and the `Field.Description` states the values in effect while it is closed.
- InputGroup: `InputGroup` + `InputGroup.Input` inside a Field.
- Validation: a form validated on submit that moves focus to the first invalid field.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
