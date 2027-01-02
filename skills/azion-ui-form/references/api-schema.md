# API schema to controls

How to turn an API contract into a form: the control for each schema shape, what never reaches the
screen, and when `SchemaForm` is the right answer. It is a reference file of [Forms](../SKILL.md).

## The mapping

An app that holds an API contract (an OpenAPI file, a typed client) still picks each control from
the kind of value, never from the schema's JSON type. **An OpenAPI schema is not a form design**: it
says what the server accepts, not what the person is asked, in which order, under which label or
with which help. Read the schema for the limits (`required`, `maximum`, `maxLength`, `enum`) and take
the form itself from the screen's block.

| The schema says | Use |
| --- | --- |
| `enum`, two to seven values | `RadioGroup` with one typed map from value to label |
| `enum`, more values | `Select` with the same map |
| `integer`, `number` | `NumberInput` with `min` / `max` from the schema and the unit in the label |
| `boolean` | `Switch` when it applies at once, `Checkbox` when it is saved with the form |
| `format: date-time`, `format: date` | `DatePicker` (`show-time` for a date and time) |
| A key ending in `_id`, or any reference to another resource | a remote picker searched by name, with `Create <noun>` at its foot ([Resource pickers](resource-pickers.md)) |
| An array of strings or numbers | `MultiSelect` when the values come from a list, `TagEditor` for key and value tags |
| An array of objects | `AttributeEditor`, one row per object |
| `oneOf` with a `discriminator` | the choice first (`RadioGroup` or `ToggleGroup`), then the rows of the chosen variant |
| Criteria and behaviors of a rule | the `edit/edit-rule-builder` block |
| Code, a query, or an object with no fixed shape | `CodeEditor` with its `language` |
| `writeOnly`, `format: password` | `PasswordInput`; empty on edit means keep the stored value |
| `const`, or a value the person cannot change | not rendered; or a locked row that says why when the reader needs to know it is on |
| `readOnly` | not in the form; show it in the summary or the table (`Timestamp`, `CopyText`) |
| A `string` whose `maxLength` is large | still `Input` for a name, a host or a path; `Textarea` only for prose the person writes in several lines |

- **A JSON textarea is never the fallback.** A shape that maps to no row above stops the work: name
  the shape, look for its block (`npx @aziontech/ui search`), and when none draws it, report it as a
  part to design. A `Textarea` or `CodeEditor` that asks the person to type the request body is not
  a form.
- **An API description is never help text.** A schema `description` is written for the developer
  who calls the endpoint ("Serializer for individual modules", an enum list in prose), in one
  language. `Field.Description` is written for the person filling the form, in every locale the app
  ships, under [Interface text](../../azion-ui-microcopy/SKILL.md).
- **An API key is never a label.** `tls`, `http`, `is_active` and their title-cased forms (`Tls`,
  `Is active`) do not reach the screen; the label names the thing (`TLS`, `Active`), and two fields
  on one form never share a label.
- **Every enum value has a label** in one typed map per enum (`Record<RuntimeCode, string>`), so a
  new server value fails the type check instead of printing `azion_js` (rule `azion-ui-api-data`).
- **Sections come from the block**, General first and a collapsed Advanced last; the order of keys in
  the schema is not an order for the person.

## `SchemaForm`: run-time schemas only

`SchemaForm` renders a form from a JSON schema the app receives while it runs: a function declares
its arguments, a template its inputs, an integration its settings. Those fields are data, nobody
could have designed them, and a stacked form is the right answer.

It is not how a console builds its own screens. A resource's create page, its settings tab and a
rule drawer have a schema known at build time and a block that already draws them
(`create/create-page`, `edit/edit-resource`, `create/create-drawer`, `edit/edit-rule-builder`):
write their fields by hand from the table above. Generating them from the OpenAPI request body
produces a form that breaks this pattern on every row below.

**Limits against this pattern.** What `SchemaForm` renders on its own, and the repair when a
run-time form needs better:

| The schema says | `SchemaForm` renders | This pattern asks for | Repair |
| --- | --- | --- | --- |
| `integer`, `number` | a text `Input` with a numeric keyboard | `NumberInput` with the unit | a `field:<path>` slot |
| `format: date` | a text `Input` checked as `YYYY-MM-DD` | `DatePicker` | a `field:<path>` slot |
| `format: date-time` | a plain text `Input`, not checked | `DatePicker show-time` | a `field:<path>` slot |
| `enum` | a `Select` whose options are the raw values, at any count | `RadioGroup` up to seven, a label each | a `field:<path>` slot, or `ui[path].options` returning `{ value, label }` |
| `boolean` | `Switch`, always | `Checkbox` when saved with the form | a `field:<path>` slot |
| An array of strings or numbers | a `Textarea`, one value per line | `MultiSelect` or `TagEditor` | `ui[path].options` (a `MultiSelect`), or a slot |
| An array of objects | a `Textarea` holding JSON | `AttributeEditor` | `ui[path].widget: 'repeat'` |
| An object with no `properties`, any other shape | a `Textarea` holding JSON | `CodeEditor`, or a designed part | a `field:<path>` slot with `CodeEditor` |
| A `string` with `maxLength` over 200 | a `Textarea` | `Input` for a name, a host or a path | `ui[path].widget: 'input'` |
| A reference (`*_id`) | a text `Input` | a remote picker with `Create <noun>` | `ui[path].options` (a `Combobox`); Create needs a slot |
| `title` missing | the key as the label | a label that names the thing | a `title` on every property |
| `description` | printed as the helper text | help written for the reader | a schema whose descriptions are interface text, translated |
| Layout | one column of stacked fields, sections as fieldsets | `SettingsGroup` bands of `SettingsRow`s | none: a screen with that layout is composed by hand |
| When messages show | on submit (`validate-on="submit"`, the default) | on submit | none |
| `$ref`, `anyOf`, `allOf`, `if` / `then` | ignored | | resolve the schema first; `ui[path].when` for a condition |

A form that needs most of these repairs is a designed form: compose it by hand.
