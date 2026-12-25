# Schema Form examples

> Every example of [Schema Form](../schema-form.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use to edit a function's arguments from its JSON schema: a text field with a default, an `enum` as a `Select`, an integer with `minimum` and `maximum`, a boolean as a `Switch` and a list of paths, one per line. Defaults seed the value, required fields carry the marker, and nothing turns red until the form is submitted.

File: `examples/schema-form/default.vue`

## States

### Disabled

Use while the form saves: `disabled` disables every field and takes them out of the tab order. Unlike `readonly`, the hints carry no lock, because the fields come back once the save ends.

File: `examples/schema-form/disabled.vue`

### Readonly

Use to show saved arguments the person may not change: `readonly` shows every value without letting it change, keeps the fields and the switch focusable, and puts a lock on the hints.

File: `examples/schema-form/readonly.vue`

## Content

### Custom field

Use when one field needs a control the schema cannot describe: a `field:<path>` slot replaces one control and keeps the label, description and messages; `ui` orders the keys and sets a placeholder. `x-multiline` turns a string into a `Textarea`.

File: `examples/schema-form/custom-field.vue`

### Request schema

Use for a request body described in OpenAPI: `oneOf` with a `discriminator` becomes a choice and the chosen variant's fields, `writeOnly` strings become password fields that keep the stored secret when left empty, `format` checks the email, URL and date, a string map (`additionalProperties`) is edited as key/value rows, and `ui[''].sections` folds the rest under Advanced settings.

File: `examples/schema-form/request-schema.vue`

### Collapsed section

Use to fold rarely changed keys under Advanced settings: `ui[''].sections` with `collapsed: true` gives the same look as a hand-composed `<Field.Set collapsible>`, the chevron turns 90° and the fields grow from a `0fr` grid row. The closed section states the values in effect (`Timeout (ms): 3000, Retries: 3`), so a reader who never opens it still knows what will run.

File: `examples/schema-form/collapsed-section.vue`

## Behavior

### With validation

Use to see the default submit timing and server errors: nothing turns red until Save calls `validate()`, which shows every message and focuses the first invalid field. A nested object renders as a fieldset with its own legend, its Host and Port side by side (`ui[path].rows`, one column on a narrow form), and a server message passed in `errors` by path (`origin.host`) stays on its field until the field is edited.

File: `examples/schema-form/with-validation.vue`

### Dynamic fields

Use when fields depend on other answers: `ui[path].when` shows the TTL only while caching is on and a rule's Redirect to only for the redirect behavior; a hidden field is not validated and leaves the value. `ui[path].options` loads the origins from the app as the user types, and `widget: 'repeat'` edits the array of rule objects as fieldsets with Add and Remove.

File: `examples/schema-form/dynamic-fields.vue`
