# Schema Form

> A form rendered from a JSON schema: each property of an object schema becomes a `Field` with its label, description, Required marker and control, and a nested object becomes a fieldset with its own legend. It edits one value object through `v-model`, seeds the schema's defaults, validates the supported draft-07 keywords with built-in messages (on leaving a field, or only after `validate()`), and shows server messages passed by field path. It also reads the OpenAPI keywords such a schema may carry: `oneOf` with a `discriminator`, `format`, `writeOnly` and string maps (`additionalProperties`). Through the `ui` map the app adds what a schema cannot say: fields shown only while a predicate holds (`when`), choices loaded from the app (`options`), arrays of objects edited as repeatable fieldsets (`widget: 'repeat'`) and sections, one of them folded under Advanced settings. It is for forms whose fields are data the app only learns at run time (a function's arguments, a template's inputs, an integration's settings). A schema known at build time, an OpenAPI request body included, is not a form design: a resource's create page, settings tab or rule drawer starts from its block, with each field written by hand on the control its value takes.

- Import: `import SchemaForm from '@aziontech/ui/schema-form'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [schema-form.json](schema-form.json)

## When to use

- A function, template or integration declares its own arguments as a JSON schema and the console must ask for them.
- The same settings form must follow a schema the server sends (fields added or removed without a release).
- A form of typed values (text, choices, numbers, switches, lists) whose schema reaches the app at run time, with choices read from other endpoints through a loader the app supplies.

## Do

- Give every property a `title` and a one-sentence `description`; the key is only the fallback label.
- Put limits in the schema (`minimum`, `maxLength`, `pattern`, `enum`) so the form checks them; say the rule in the `description` when it is a `pattern`: the pattern message repeats it (`Check the format: …`), since the built-in message cannot name the rule on its own.
- Keep the default `validate-on="submit"`, the kit's one validation timing (`skills/azion-ui-form`): nothing turns red until the form is submitted, then each field updates as the user types. Use `blur` only for a long form filled top to bottom outside a drawer or dialog, where a format error is cheaper to fix while the field is fresh.
- Call `validate()` on submit and stop when it returns `valid: false`; it shows every message and focuses the first invalid field.
- Pass server rejections in `errors` keyed by path (`origin.host`): the field turns invalid with that message until the user edits it (the form-validation rule). Put a section-level failure in an `Alert` above the form, not in `errors`.
- Use a `field:<path>` slot for a control the schema cannot express (`RadioGroup` cards, a resource picker); the slot keeps the label, description and messages.
- Know what it renders on its own: a number is a text `Input` with a numeric keyboard, a date is typed as `YYYY-MM-DD`, an `enum` is a `Select` labelled by `x-enum-labels`, `ui[path].labels` or a `oneOf` of `const` and `title` (else the raw values), a list is one value per line in a `Textarea`, and an array of objects or a free-form object is JSON in a `CodeEditor`. Where the form pattern asks for another control (`NumberInput`, `DatePicker`, a `RadioGroup`), give it in the `field:<path>` slot; the form pattern lists each limit and its repair ("`SchemaForm`: run-time schemas only").
- Give every `enum` value a label the reader understands: `x-enum-labels` in the schema, `ui[path].labels` from the app, or a `oneOf` of `{ const, title }`; a raw API value (`read_only`) is never the option text.
- Do not rely on unsupported keywords (`$ref`, `anyOf`, `allOf`, `if`/`then`/`else`, `uniqueItems`, `multipleOf`, `patternProperties`, a `oneOf` without a `discriminator`): they are ignored, so validate them on the server. Express an `if`/`then` as `ui[path].when`.
- Define `ui` once in the script, not inline in the template: a new `ui` object rebuilds the fields and seeds defaults again.
- Keep a `when` predicate pure and cheap (it runs on every change); read the second argument (the object holding the field) inside a repeat item.
- An `options` loader receives the typed text (empty on first load) and resolves to `{ value, label?, description? }`; filter on the server, return a short list, and let it reject on failure (the field then says so). SchemaForm calls it; it never fetches on its own.
- Mark secrets `writeOnly`: the field starts empty, an empty field leaves the key out of the value, so a PATCH keeps the stored secret.
- Put rarely changed keys in a collapsed section (`ui[''].sections`), not in a second form.
- Put short fields that are read together in a row (`ui[path].rows`: two or three short fields, such as host and port, or minimum and maximum); keep text areas, lists and JSON on their own line.

## Don’t

- A schema known at build time, an OpenAPI request body included (a resource's create page, settings tab, create drawer or rule drawer) → start from the block (`create/create-page`, `edit/edit-resource`, `create/create-drawer`, `edit/edit-rule-builder`) and write each `field` by hand with the control its value takes. An OpenAPI schema is not a form design.
- A form with a fixed, designed layout (settings sections, create pages) → compose `field`, `input`, `select` and `switch` by hand (`edit/edit-resource`, `create/create-page`).
- Rows of key/value pairs the user adds and removes → use `attribute-editor`.
- Editing the schema itself, or raw JSON → use `code-editor`.
- A single choice or value → use the control directly inside a `field`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md) — the wrapper every generated field uses; SchemaForm adds no field chrome of its own.
- [input](input.md), `select`, `switch`, `textarea`, `password-input` — the controls it renders per type and format.
- [combobox](combobox.md), `multi-select` — the controls of a field whose choices come from `ui[path].options`.
- [accordion](accordion.md) — folds a collapsed section.
- [attribute-editor](attribute-editor.md) — user-defined key/value rows; SchemaForm uses it for string maps and for the Add and Remove of a repeat.
- [code-editor](code-editor.md) — the JSON view of the same value, when the user prefers to type it.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `schema` | `SchemaFormSchema` | `—` | true | JSON schema of an object (draft-07 subset); each property becomes a Field. |
| `errors` | `Record<string, string>` | `{}` | false | Server or external messages by field path; a field shows its message until it is edited. |
| `ui` | `Record<string, SchemaFormUi>` | `{}` | false | Presentation overrides by field path (`''` is the root, `*` a repeat item): widget, placeholder, hidden, order, when, options, sections and rows. |
| `validateOn` | `'blur' \| 'submit'` | `'submit'` | false | When fields first show their validation message: only after `validate()` (the default), or also on leaving the field. |
| `disabled` | `boolean` | `false` | false | Disables every field. |
| `readonly` | `boolean` | `false` | false | Shows every value without letting it change. |
| `modelValue` | `SchemaFormValue` | `—` | false | Two-way value (`v-model`). |

## v-model

| Model     | Type                      | Default | Emits               | Notes                                                                                                                                                                              |
| --------- | ------------------------- | ------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `Record<string, unknown>` | `{}`    | `update:modelValue` | The edited object. Each change emits a new object; an emptied field removes its key, and an emptied nested object is removed. Defaults are seeded on mount and on a schema change. |

## Schema mapping

| Schema                                                                  | Control                                                                                                               | Checks                                                                             |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `string`                                                                | `Input` (large)                                                                                                       | `minLength`, `maxLength` (also the input's `maxlength`), `pattern`                 |
| `string` with `x-multiline: true` or `maxLength` over 200               | `Textarea`                                                                                                            | same as `string`                                                                   |
| `enum` (string or number values)                                        | `Select` with one option per value                                                                                    | `enum`; numbers also `minimum` / `maximum`                                         |
| `enum` with `x-enum-labels` (a map by value, or a list in `enum` order) | `Select` whose options show the labels; the value stays the code                                                      | `enum`                                                                             |
| `oneOf` of `{ const, title }` (no `discriminator`)                      | `Select` of the consts, labelled by their titles                                                                      | `enum`                                                                             |
| `number`, `integer`                                                     | `Input` with `inputmode` decimal / numeric                                                                            | number, whole number, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` |
| `boolean`                                                               | `Switch`                                                                                                              | none (a switch always holds a value)                                               |
| `array` of strings or numbers                                           | `Textarea` in the code font, one value per line                                                                       | `minItems`, `maxItems`, and each item's string or number keywords                  |
| `object` with `properties`                                              | `Field.Set` with `Field.Legend`, its fields inside                                                                    | its own `required` list                                                            |
| `string` with `format: email`                                           | `Input` with `type="email"`                                                                                           | `email` plus the `string` checks                                                   |
| `string` with `format: uri` (or `url`)                                  | `Input` with `inputmode="url"`                                                                                        | an absolute URL                                                                    |
| `string` with `format: date`                                            | `Input` with the `YYYY-MM-DD` placeholder                                                                             | a real calendar date as `YYYY-MM-DD`                                               |
| `string` with `writeOnly: true` or `format: password`                   | `PasswordInput` (show/hide toggle)                                                                                    | the `string` checks; empty leaves the key out                                      |
| `object` with `oneOf` and `discriminator.propertyName`                  | `Field.Set`: a `Select` of the variants, then the chosen variant's fields                                             | a variant must be chosen                                                           |
| `object` with `additionalProperties` of type `string` (a map)           | `AttributeEditor` with Key and Value columns                                                                          | unique keys; rows with an empty key are left out                                   |
| `array` of objects with `ui[path].widget: 'repeat'`                     | `AttributeEditor` of fieldsets, one per item, with Add (named after the item schema's `title`: `Add rule`) and Remove | `minItems`, `maxItems` (Add stops, Remove hides at the limits), each item's fields |
| any field with `ui[path].options`                                       | `Combobox` (searches through the loader), or `MultiSelect` for an array                                               | `required`, `minItems`, `maxItems`                                                 |
| anything else (arrays of objects, objects without properties)           | `CodeEditor` in JSON, loaded when the first such field mounts                                                         | valid JSON                                                                         |

`required` (on the parent object) adds the Required marker and the required check; `title` is the label (else the key); `description` is the helper text, replaced by the message while invalid (a `pattern` failure on a field with a `description` restates it as `Check the format:` followed by the description, so the rule stays on screen); `default` seeds the value; `readOnly` makes that field (and a nested object's fields) read-only, never disabled: it stays focusable and readable whether or not the form is `readonly`, and `validate()` skips its own rules (an OpenAPI `readOnly` property listed in `required` does not block a create form); a server message from `errors` still shows on it. The type is read from `default`, `enum`, `properties`, `oneOf` or `items` when `type` is missing. `ui[path].widget` swaps the control (`input`, `textarea`, `select`, `number`, `switch`, `list`, `json`, `password`, `repeat`, `map`). A variant is named by its discriminator property's `const` (or first `enum` value) and labelled by its `title`; the choice is labelled by the discriminator property's `title`. A key two variants share keeps its value when the choice changes.

## ui options

| Key           | Type                                             | Applies to | Effect                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ------------------------------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `widget`      | `SchemaFormUi['widget']`                         | a field    | Control to render instead of the one the schema implies; `repeat` needs an array of objects, `map` an object.                                                                                                                                                                                                                                                                                                                                                                      |
| `placeholder` | `string`                                         | a field    | Placeholder of the control.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `hidden`      | `boolean`                                        | a field    | Leaves the field out of the form; its value is kept.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `order`       | `string[]`                                       | an object  | The keys to ask first.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `when`        | `(value, parent) => boolean`                     | a field    | Shows the field while it returns true. A hidden field is not validated and its key leaves the value; showing it again brings back what it held, else its `default`.                                                                                                                                                                                                                                                                                                                |
| `options`     | `(query: string) => Promise<SchemaFormOption[]>` | a field    | Choices from the app: called with `''` when the field appears and with the typed text (after 250 ms) as the user searches; a late answer to an older query is dropped.                                                                                                                                                                                                                                                                                                             |
| `labels`      | `Record<string, string>`                         | a field    | Option text per `enum` value, over `x-enum-labels`; a value without a label shows the value.                                                                                                                                                                                                                                                                                                                                                                                       |
| `sections`    | `SchemaFormSection[]`                            | an object  | Groups keys under a legend (`{ title, description, keys }`) or, with `collapsed: true`, under a closed disclosure whose trigger lines up with the fields (`--accordion-inset: 0`); a section without `title` is "Advanced settings". Ungrouped keys come first.                                                                                                                                                                                                                    |
| `rows`        | `string[][]`                                     | an object  | Keys shown side by side, one list per row, in the list's order, at the place of whichever of the row's keys comes first in the form; the fields share the width equally from 408 px of form width (`@sm/schema-form`) and stack below it. A row holds plain fields only: a fieldset, repeat, map or variant choice keeps its own line, keys of different sections never share a row, and a row left with fewer than two plain fields is ignored, so its keys keep their own lines. |

Paths inside a repeat item carry the index (`rules.0.path`) in `v-model`, `errors`, `validate()` and the `field:<path>` slot; `ui` addresses every item with `*` (`rules.*.target`).

## States

- Visual states per field come from `Field`: `default`, `invalid` (message under the control), `disabled`, read-only. A field that cannot be edited (the form is `readonly`, or its schema node is `readOnly`) passes `readonly` to its `Field`, so its description shows the lock glyph; a `disabled` form (for example while it saves) shows no lock (OD-1129-6).
- `data-disabled` and `data-readonly` on the root mirror the props; each field carries `data-path` and `data-widget`.
- Validation timing: a field shows its own message after `validate()` (the default, `validate-on="submit"`), or also after the user leaves it (`validate-on="blur"`), and from then on updates as the user types. Opening a `Select` does not count as leaving its field.
- Server messages (`errors`) show at once, win over the field's own message and leave once that field is edited; a new `errors` object shows them again.
- Draft text: a number, list or JSON field keeps what the user typed while it does not parse; the value then holds no key for it, and the field reports "Enter a number." or "Enter valid JSON."
- Hidden (`when`): the field is not rendered, not validated and its key is removed from the value; a variant not chosen is hidden the same way.
- Loading options: the `Combobox` shows its spinner and loading row; a rejected loader shows "Couldn't load the options." in the list.
- Repeat: an empty array shows the editor's empty text; the item fieldsets carry `data-testid` `__item`; Add is disabled at `maxItems` and Remove is hidden at `minItems`.
- Map: a duplicate key marks its row invalid at once and fails `validate()` on the map's path.
- Sections: `data-widget="section"`; a collapsed section opens when `validate()` focuses a field inside it.
- Rows: `data-widget="row"` and `data-testid` `__row`; a field hidden by `when` leaves its place to the others, and a row with no field left is not rendered.

## Accessibility

- Every control is wrapped in a `Field` (`role="group"`): `Field.Label` targets the control by id, the description and the message join `aria-describedby`, `required` and `invalid` set `aria-required` and `aria-invalid`. A repeat, a map, a nested object and a section render a `Field.Set` instead; its `<fieldset>` takes `aria-describedby` pointing at its description and its message (the `minItems` / `maxItems` text), so both are announced when focus enters the group.
- A nested object is a real `<fieldset>` with a `<legend>`, so its fields are announced with the group name.
- Messages are text under the control, never colour alone; the message replaces the description while it shows, as the design sample does.
- `validate()` moves focus to the first invalid control, in reading order, so keyboard and screen-reader users land on the problem.
- Keyboard map: no keys of its own; Tab moves through the controls in schema order (or `ui` order, then sections; a row's fields from start to end, in the row's key order); each control keeps its own keys (the `Combobox` arrows and Enter, the `Accordion` trigger's Enter and Space).
- A repeat and a map are `<fieldset>`s named by the property title; each repeat item is a `role="group"` named "Item 2" (or the item schema's `title` and number), its Remove button is named "Remove item 2", and Add and Remove are announced by `AttributeEditor`'s live region, which also moves focus to the new row.
- A collapsed section is an `Accordion` trigger with `aria-expanded`; a closed section's fields are still validated, and `validate()` opens it before moving focus.
- A field that appears or disappears through `when` is not announced; keep the controlling field just before it so the change happens where the user is.
- A `field:<path>` slot control must name itself (the scope gives `invalid`, `required`, `disabled`); Azion UI inputs read the Field context and need nothing.
- Visible focus, contrast and touch targets come from the composed controls.

## Right-to-left

- Layout: a column of `Field`s, and a grid for a row, whose columns follow the reading direction (the first key is at the start edge); the composed controls use logical utilities.
- Icons: none of its own.
- Keyboard: no arrow keys of its own.
- User data: list and JSON text keep the browser's own direction per line; values are not wrapped in `<bdi>`.

## Internationalization

| Key                               | English source                                 | Override prop          |
| --------------------------------- | ---------------------------------------------- | ---------------------- |
| `schemaForm.required`             | This field is required.                        | —                      |
| `schemaForm.minLength`            | Use at least {min} characters.                 | —                      |
| `schemaForm.maxLength`            | Use at most {max} characters.                  | —                      |
| `schemaForm.pattern`              | This value doesn't match the expected format.  | —                      |
| `schemaForm.patternRule`          | Check the format: {rule}                       | —                      |
| `schemaForm.minimum`              | Enter {min} or more.                           | —                      |
| `schemaForm.maximum`              | Enter {max} or less.                           | —                      |
| `schemaForm.number`               | Enter a number.                                | —                      |
| `schemaForm.integer`              | Enter a whole number.                          | —                      |
| `schemaForm.enum`                 | Choose one of the options.                     | —                      |
| `schemaForm.minItems`             | Add at least {min} values.                     | —                      |
| `schemaForm.maxItems`             | Add at most {max} values.                      | —                      |
| `schemaForm.listItem`             | Line {line}: {message}                         | —                      |
| `schemaForm.json`                 | Enter valid JSON.                              | —                      |
| `schemaForm.selectPlaceholder`    | Select an option                               | `ui[path].placeholder` |
| `schemaForm.numberPlaceholder`    | A number                                       | `ui[path].placeholder` |
| `schemaForm.numberFrom`           | From {min}                                     | `ui[path].placeholder` |
| `schemaForm.listPlaceholder`      | One value per line                             | `ui[path].placeholder` |
| `schemaForm.email`                | Enter a valid email address.                   | —                      |
| `schemaForm.uri`                  | Enter a full URL, such as https://example.com. | —                      |
| `schemaForm.date`                 | Enter a date as YYYY-MM-DD.                    | —                      |
| `schemaForm.datePlaceholder`      | YYYY-MM-DD                                     | `ui[path].placeholder` |
| `schemaForm.searchPlaceholder`    | Search                                         | `ui[path].placeholder` |
| `schemaForm.optionsError`         | Couldn't load the options.                     | —                      |
| `schemaForm.writeOnlyPlaceholder` | Leave empty to keep the current value          | `ui[path].placeholder` |
| `schemaForm.item`                 | Item {index}                                   | item schema `title`    |
| `schemaForm.addItem`              | Add {item}                                     | —                      |
| `schemaForm.advanced`             | Advanced settings                              | section `title`        |
| `schemaForm.mapKey`               | Key                                            | —                      |
| `schemaForm.mapValue`             | Value                                          | —                      |
| `schemaForm.duplicateKey`         | Each key must be unique.                       | —                      |

- Formatting: `{min}` and `{max}` go through the locale's number format (`useTranslate`). Labels and descriptions come from the schema, so a translated form needs a translated schema.

## Responsive

- Container queries: the root is a `@container/schema-form`; a row puts its fields side by side from `@sm/schema-form` (408 px), and slot content can react to the same width.
- Narrow: below 408 px of form width a row stacks to one column, so every field is full width; without `rows` every field is full width at any size.
- Touch: targets come from the composed controls.
- Reflow: no horizontal scroll at 320 px; long values wrap in the textarea.

## Examples

### Default

```vue
<script setup>
  import SchemaForm from '@aziontech/ui/schema-form'
  import { ref } from 'vue'

  const schema = {
    type: 'object',
    required: ['greeting', 'region'],
    properties: {
      greeting: {
        type: 'string',
        title: 'Greeting',
        description: 'The text the function returns on every request.',
        default: 'Hello from the edge',
        maxLength: 80
      },
      region: {
        type: 'string',
        title: 'Region',
        description: 'Where the function reads its data from.',
        enum: ['sa-east', 'us-east', 'eu-west']
      },
      timeout: {
        type: 'integer',
        title: 'Timeout (ms)',
        description: 'How long the function waits for its origin.',
        minimum: 100,
        maximum: 30000,
        default: 3000
      },
      debug: {
        type: 'boolean',
        title: 'Debug headers',
        description: 'Adds timing headers to every response.',
        default: false
      },
      allowedPaths: {
        type: 'array',
        title: 'Allowed paths',
        description: 'Requests to other paths return 404.',
        items: { type: 'string', pattern: '^/' }
      }
    }
  }

  const args = ref({ greeting: 'Hello from the edge', timeout: 3000, debug: false })
</script>

<template>
  <SchemaForm
    v-model="args"
    class="w-full max-w-(--container-sm)"
    :schema="schema"
  />
</template>
```

### WithValidation

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import SchemaForm from '@aziontech/ui/schema-form'
  import { ref } from 'vue'

  const schema = {
    type: 'object',
    required: ['name', 'origin'],
    properties: {
      name: {
        type: 'string',
        title: 'Name',
        description: 'Lowercase letters, numbers and hyphens.',
        pattern: '^[a-z0-9-]+$',
        minLength: 3
      },
      origin: {
        type: 'object',
        title: 'Origin',
        description: 'Where requests go when the cache misses.',
        required: ['host'],
        properties: {
          host: { type: 'string', title: 'Host', default: 'origin.example.com' },
          port: { type: 'integer', title: 'Port', minimum: 1, maximum: 65535, default: 443 }
        }
      }
    }
  }

  const ui = { origin: { rows: [['host', 'port']] } }

  const value = ref({ name: 'shop' })
  const formEl = ref(null)
  const saving = ref(false)
  const serverErrors = ref({})

  const save = async (event) => {
    const { valid } = await formEl.value.validate()
    if (!valid) return
    event.submitter?.focus()
    saving.value = true
    setTimeout(() => {
      saving.value = false
      serverErrors.value = { 'origin.host': 'This host does not answer on the chosen port.' }
    }, 600)
  }
</script>

<template>
  <form
    class="flex w-full max-w-(--container-sm) flex-col gap-(--spacing-lg)"
    novalidate
    :aria-busy="saving || undefined"
    @submit.prevent="save"
  >
    <SchemaForm
      ref="formEl"
      v-model="value"
      :schema="schema"
      :ui="ui"
      :errors="serverErrors"
      :disabled="saving"
    />
    <div class="flex justify-end">
      <Button
        type="submit"
        label="Save"
        variant="primary"
        size="medium"
        :loading="saving"
      />
    </div>
  </form>
</template>
```

### CustomField

```vue
<script setup>
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SchemaForm from '@aziontech/ui/schema-form'
  import { ref } from 'vue'

  const schema = {
    type: 'object',
    properties: {
      mode: {
        type: 'string',
        title: 'Cache mode',
        enum: ['honor', 'override'],
        default: 'honor'
      },
      ttl: { type: 'integer', title: 'TTL (seconds)', minimum: 0, default: 3600 },
      notes: { type: 'string', title: 'Notes', 'x-multiline': true }
    }
  }

  const ui = { '': { order: ['ttl', 'mode'] }, notes: { placeholder: 'Why this cache policy' } }
  const settings = ref({})
</script>

<template>
  <SchemaForm
    v-model="settings"
    :schema="schema"
    :ui="ui"
    class="max-w-(--container-sm)"
  >
    <template #field:mode="{ value, setValue, disabled }">
      <RadioGroup
        :model-value="value"
        variant="card"
        orientation="horizontal"
        aria-label="Cache mode"
        :options="[
          {
            value: 'honor',
            label: 'Honor origin headers',
            description: 'Cache for as long as the origin says.'
          },
          {
            value: 'override',
            label: 'Override with TTL',
            description: 'Cache for the TTL below, whatever the origin says.'
          }
        ]"
        :disabled="disabled"
        @update:model-value="setValue"
      />
    </template>
  </SchemaForm>
</template>
```
