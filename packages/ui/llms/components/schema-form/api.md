# Schema Form API

> The sections of [Schema Form](../schema-form.md) this page holds in full: how it works, props, events and slots, Schema mapping.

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

Two-way values (`v-model`) are in [v-model](../schema-form.md#v-model).

## Schema mapping

| Schema | Control | Checks |
| --- | --- | --- |
| `string` | `Input` (large) | `minLength`, `maxLength` (also the input's `maxlength`), `pattern` |
| `string` with `x-multiline: true` or `maxLength` over 200 | `Textarea` | same as `string` |
| `enum` (string or number values) | `Select` with one option per value | `enum`; numbers also `minimum` / `maximum` |
| `enum` with `x-enum-labels` (a map by value, or a list in `enum` order) | `Select` whose options show the labels; the value stays the code | `enum` |
| `oneOf` of `{ const, title }` (no `discriminator`) | `Select` of the consts, labelled by their titles | `enum` |
| `number`, `integer` | `Input` with `inputmode` decimal / numeric | number, whole number, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` |
| `boolean` | `Switch` | none (a switch always holds a value) |
| `array` of strings or numbers | `Textarea` in the code font, one value per line | `minItems`, `maxItems`, and each item's string or number keywords |
| `object` with `properties` | `Field.Set` with `Field.Legend`, its fields inside | its own `required` list |
| `string` with `format: email` | `Input` with `type="email"` | `email` plus the `string` checks |
| `string` with `format: uri` (or `url`) | `Input` with `inputmode="url"` | an absolute URL |
| `string` with `format: date` | `Input` with the `YYYY-MM-DD` placeholder | a real calendar date as `YYYY-MM-DD` |
| `string` with `writeOnly: true` or `format: password` | `PasswordInput` (show/hide toggle) | the `string` checks; empty leaves the key out |
| `object` with `oneOf` and `discriminator.propertyName` | `Field.Set`: a `Select` of the variants, then the chosen variant's fields | a variant must be chosen |
| `object` with `additionalProperties` of type `string` (a map) | `AttributeEditor` with Key and Value columns | unique keys; rows with an empty key are left out |
| `array` of objects with `ui[path].widget: 'repeat'` | `AttributeEditor` of fieldsets, one per item, with Add (named after the item schema's `title`: `Add rule`) and Remove | `minItems`, `maxItems` (Add stops, Remove hides at the limits), each item's fields |
| any field with `ui[path].options` | `Combobox` (searches through the loader), or `MultiSelect` for an array | `required`, `minItems`, `maxItems` |
| anything else (arrays of objects, objects without properties) | `CodeEditor` in JSON, loaded when the first such field mounts | valid JSON |

`required` (on the parent object) adds the Required marker and the required check; `title` is the label (else the key); `description` is the helper text, replaced by the message while invalid (a `pattern` failure on a field with a `description` restates it as `Check the format:` followed by the description, so the rule stays on screen); `default` seeds the value; `readOnly` makes that field (and a nested object's fields) read-only, never disabled: it stays focusable and readable whether or not the form is `readonly`, and `validate()` skips its own rules (an OpenAPI `readOnly` property listed in `required` does not block a create form); a server message from `errors` still shows on it. The type is read from `default`, `enum`, `properties`, `oneOf` or `items` when `type` is missing. `ui[path].widget` swaps the control (`input`, `textarea`, `select`, `number`, `switch`, `list`, `json`, `password`, `repeat`, `map`). A variant is named by its discriminator property's `const` (or first `enum` value) and labelled by its `title`; the choice is labelled by the discriminator property's `title`. A key two variants share keeps its value when the choice changes.
