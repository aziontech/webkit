# Schema Form API

> The sections of [Schema Form](../schema-form.md) this page holds in full: how it works, props, events and slots, Internationalization.

## Overview

It also reads the OpenAPI keywords such a schema may carry: `oneOf` with a `discriminator`, `format`, `writeOnly` and string maps (`additionalProperties`). Through the `ui` map the app adds what a schema cannot say: fields shown only while a predicate holds (`when`), choices loaded from the app (`options`), arrays of objects edited as repeatable fieldsets (`widget: 'repeat'`) and sections, one of them folded under Advanced settings. It is for forms whose fields are data the app only learns at run time (a function's arguments, a template's inputs, an integration's settings). A schema known at build time, an OpenAPI request body included, is not a form design: a resource's create page, settings tab or rule drawer starts from its block, with each field written by hand on the control its value takes.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `schema` | `SchemaFormSchema` |  | **Required.** JSON schema of an object (draft-07 subset); each property becomes a Field. |
| `errors` | `Record<string, string>` | `{}` | Server or external messages by field path; a field shows its message until it is edited. |
| `ui` | `Record<string, SchemaFormUi>` | `{}` | Presentation overrides by field path (`''` is the root, `*` a repeat item): widget, placeholder, hidden, order, when, options, sections and rows. |
| `validateOn` | `'blur' \| 'submit'` | `'submit'` | When fields first show their validation message: only after `validate()` (the default), or also on leaving the field. |
| `disabled` | `boolean` | `false` | Disables every field. |
| `readonly` | `boolean` | `false` | Shows every value without letting it change. |

Two-way values (`v-model`) are in [v-model](#v-model).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `schemaForm.required` | This field is required. | — |
| `schemaForm.minLength` | Use at least {count} character(s). (plural) | — |
| `schemaForm.maxLength` | Use at most {count} character(s). (plural) | — |
| `schemaForm.pattern` | This value doesn't match the expected format. | — |
| `schemaForm.patternRule` | Check the format: {rule} | — |
| `schemaForm.minimum` | Enter {min} or more. | — |
| `schemaForm.maximum` | Enter {max} or less. | — |
| `schemaForm.greaterThan` | Enter more than {min}. | — |
| `schemaForm.lessThan` | Enter less than {max}. | — |
| `schemaForm.number` | Enter a number. | — |
| `schemaForm.integer` | Enter a whole number. | — |
| `schemaForm.enum` | Choose one of the options. | — |
| `schemaForm.minItems` | Add at least {count} item(s). (plural) | — |
| `schemaForm.maxItems` | Add at most {count} item(s). (plural) | — |
| `schemaForm.listItem` | Line {line}: {message} | — |
| `schemaForm.json` | Enter valid JSON. | — |
| `schemaForm.selectPlaceholder` | Select an option | `ui[path].placeholder` |
| `schemaForm.numberPlaceholder` | A number | `ui[path].placeholder` |
| `schemaForm.numberFrom` | From {min} | `ui[path].placeholder` |
| `schemaForm.listPlaceholder` | One value per line | `ui[path].placeholder` |
| `schemaForm.email` | Enter a valid email address. | — |
| `schemaForm.uri` | Enter a full URL, such as https://example.com. | — |
| `schemaForm.date` | Enter a date as YYYY-MM-DD. | — |
| `schemaForm.datePlaceholder` | YYYY-MM-DD | `ui[path].placeholder` |
| `schemaForm.searchPlaceholder` | Search | `ui[path].placeholder` |
| `schemaForm.optionsError` | Couldn't load the options. | — |
| `schemaForm.writeOnlyPlaceholder` | Leave empty to keep the current value | `ui[path].placeholder` |
| `schemaForm.item` | Item {index} | item schema `title` |
| `schemaForm.itemTitled` | {title} {index} | — |
| `schemaForm.addItem` | Add {item} | — |
| `schemaForm.advanced` | Advanced settings | section `title` |
| `schemaForm.mapKey` | Key | — |
| `schemaForm.mapValue` | Value | — |
| `schemaForm.duplicateKey` | Each key must be unique. | — |

- Formatting: `{min}` and `{max}` go through the locale's number format (`useTranslate`). Labels and descriptions come from the schema, so a translated form needs a translated schema.
