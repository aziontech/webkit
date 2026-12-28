---
title: "Tag Editor"
description: "Key and value tags of one resource, after Cloudscape's tag editor, built on `AttributeEditor`: the same rows, with the tag rules built in."
import: "@aziontech/ui/tag-editor"
structure: monolithic
stability: ga
url: https://design.azion.run/components/tag-editor
md_url: https://design.azion.run/components/tag-editor.md
json_url: https://design.azion.run/components/tag-editor.json
---

# Tag Editor

> Key and value tags of one resource, after Cloudscape's tag editor, built on `AttributeEditor`: the same rows, with the tag rules built in. It adds what tags need on top of the rows: key and value suggestions while typing, a tag limit (50 by default) that ignores tags marked for removal, the built-in key checks (required when the row has a value, unique, length, allowed characters, no key starting with a `reservedPrefix` the product reserves), and a removal that only marks a saved tag, with Undo, until the form is saved.

- Import: `import TagEditor from '@aziontech/ui/tag-editor'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [tag-editor.json](tag-editor.json)

## Usage

```vue
<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'team', value: 'payments', existing: true },
    { key: 'environment', value: 'staging' }
  ])
  const editor = ref(null)
  const save = () => {
    if (!editor.value?.validate()) return
  }
</script>

<template>
  <TagEditor
    ref="editor"
    v-model:tags="tags"
    :key-suggestions="['team', 'environment', 'owner']"
    aria-label="Resource tags"
  />
</template>
```

## When to use

- Use TagEditor when the person adds, edits or removes key/value tags (labels) on a resource; it enforces tag limits and reserved prefixes. For a short list of same-field rows inside a form (environment variables, headers) use AttributeEditor; to edit many cells of many records in place use DataGrid.
- The Tags section of a create or settings form of any resource.
- Labels used for cost allocation, ownership or search, where keys repeat across resources and suggestions help keep them consistent.

## When not to use

- Environment variables, headers or any pairs without tag rules: use `attribute-editor`.
- Showing tags read-only: use `tag` (or `key-value-list`).
- Picking from a fixed list of labels: use `multi-select`.

## Do

- Mark saved tags with `existing: true`: their key is read-only, and Remove marks them `markedForRemoval` (Undo puts them back) so the save request knows what to delete.
- Call the exposed `validate()` on Save; it also flags empty keys, which are not flagged while typing.
- Feed `keySuggestions` with the keys already used in the account so tags stay consistent.
- Pass server errors per row through `errors`; they replace the built-in message of that cell.
- Keep the default `limit` unless the backend has another one.

## Related

- [attribute-editor](attribute-editor.md): the rows, Add, Remove, limit text, focus and announcements underneath.
- [input](input.md): key and value controls when there is nothing to suggest.
- [combobox](combobox.md): key and value controls when `keySuggestions` or the row key's `valueSuggestions` are set: free text, suggestions as options.
- [tag](tag.md): how the saved tags read outside the editor.
- `state/state-form-validation` (SectionRejected): the rule for server errors passed through `errors`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keySuggestions` | `string[]` | `[]` | Keys offered while typing a key, for example the keys already used in the account. |
| `valueSuggestions` | `Record<string, string[]>` | `{}` | Values offered per key while typing a value. |
| `limit` | `number` | `50` | Most tags allowed; tags marked for removal do not count. |
| `keyMaxLength` | `number` | `128` | Longest key allowed, in characters. |
| `valueMaxLength` | `number` | `256` | Longest value allowed, in characters. |
| `reservedPrefix` | `string` | `''` | Prefix reserved for the platform (for example `acme:`); keys may not start with it. Empty allows every prefix. |
| `errors` | `TagEditorErrors` | `[]` | Server errors per row, aligned with `tags`; shown in place of the built-in checks. |
| `disabled` | `boolean` | `false` | Disables every control. |
| `ariaLabel` | `string` | `''` | Accessible name of the list of tags. Empty uses the locale catalog. |

Two-way values (`v-model:tags`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:tags` | `TagEditorTag[]` | `[]` | `update:tags` | Tags being edited, via `defineModel('tags')`. Saved tags carry `existing`; Remove marks them `markedForRemoval` until Undo. Unbound, the editor keeps its own tags. |

## States

- Visual states: `default`, `empty`, `at limit` (Add disabled, and Undo unavailable with `tagEditor.limitReached` as its `disabledReason`, so it stays focusable and says why), `invalid` (per cell), `marked for removal` (controls disabled, a short muted note (`tagEditor.markedNote`) laid over the end of the value field on the disabled fill, at most 60 % of the field so the value stays readable, and an Undo icon button (`az-undo`, tooltip `tagEditor.undo`) in place of Remove, the same 32 px as the trash button, so the row keeps the action column of every other row), `disabled` (every control disabled, Add included, and no tags-left line under Add, since no tag can be added)
- A field with suggestions is a `Combobox` with free text allowed and no leading icon, and every keystroke updates the tag, so the checks run while typing; a field with nothing to suggest is a plain `Input`, so no `Use "…"` row appears.
- A saved key is read-only: renaming it is a remove plus an add.
- `data-disabled` mirrors `disabled` (the prop or the surrounding field's); `data-invalid` mirrors the field's `invalid`.
- `empty`: no rows; the `tagEditor.emptyTitle` line (part `tag-editor__editor__empty`, rendered by `attribute-editor`) shows above Add, and Add stays available.
- `disabled` drops the tags-left line (part `tag-editor__editor__limit`) and, with it, the `aria-describedby` of Add that points at it.
- States it cannot be in: `loading` (no prop; the tags come from the consumer), a component-level `error` (server errors are per cell through `errors` and show as the `invalid` cell state) and `readonly` (no prop; only a saved tag's key is read-only).
- Saved tags (`existing`) render the key read-only.
- `disabled` (the prop or the enclosing `Field`): `data-disabled` on the root and on the `AttributeEditor`; every key and value field is disabled, Remove is not rendered, Add new tag is disabled, and Undo on a marked row is disabled.
- `invalid`: `aria-invalid` + `data-invalid` on the root from the enclosing `Field`; a cell with an error is invalid on its own field.
- Not states of TagEditor: `loading`, `error` and `readonly` (a saved key is read-only per field, not the whole editor).

## Accessibility

- Keyboard map: as `attribute-editor`; while disabled, Tab skips every field and Add new tag (native `disabled`) and no Remove is rendered; Remove on a saved tag (which marks it) moves focus to that row's Undo and announces `This tag will be removed when you save.`, and Undo moves focus back to the row's Remove, since the pressed button is replaced; a field with suggestions is a `combobox` and opens its list on focus and ArrowDown, Enter picks the highlighted suggestion, Escape closes the list (as `combobox`).
- ARIA: rows, labels, errors and announcements come from `attribute-editor`; Remove and Undo are named by the tag key ("Remove tag env", "Undo removal of tag env"), by position only while the key is empty; a marked tag keeps a visible note ("Removed on save"), short enough to show whole in a phone-wide field; the full sentence is announced.
- Inside a `Field`: the root is a `role="group"` that reads the field through `useFieldControl`: `id` from the field, `aria-labelledby` from `Field.Title`, `aria-describedby` from `Field.Description` / `Field.Error` (plus `requiredTextId` when required and a `Field.Label` renders the hidden "Required" text), `aria-invalid` + `data-invalid` from the field's `invalid`, and the field's `disabled` disables every row. Each cell keeps its own inner field from `attribute-editor`, so the row inputs never take the outer field's id.

## Right-to-left

- Layout: inherited from `attribute-editor` (logical utilities only).
- Icons: the trash glyph is not mirrored.
- User data: keys and values keep the direction of their own text.

## Responsive

- Container queries: inherited from `attribute-editor` (cells side by side from `@md`, stacked below).
- Narrow (≤ 640 px or a narrow container): stacked key and value with their own labels.
- Touch: nothing depends on hover; Remove and Undo reach 44 px on a coarse pointer through `IconButton`'s touch target.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `tagEditor.label` | Tags | `ariaLabel` |
| `tagEditor.key` / `value` | Key / Value | — |
| `tagEditor.keyPlaceholder` | Enter key | — |
| `tagEditor.valuePlaceholder` | Enter value | — |
| `tagEditor.add` | Add new tag | — |
| `tagEditor.remove` | Remove tag | — |
| `tagEditor.undo` | Undo | — |
| `tagEditor.undoLabel` | Undo removal of tag {index} | — |
| `tagEditor.markedForRemoval` | This tag will be removed when you save. | — |
| `tagEditor.markedNote` | Removed on save | — |
| `tagEditor.emptyTitle` | No tags associated with the resource. | — |
| `tagEditor.remaining` | You can add {count} more tag(s) (plural) | — |
| `tagEditor.limitReached` | You have reached the limit of {count} tag(s). (plural) | `limit` |
| `tagEditor.keyRequired` | Enter a key. | — |
| `tagEditor.keyDuplicate` | This key is already used by another tag. | — |
| `tagEditor.keyReserved` | Keys cannot start with "{prefix}". | `reservedPrefix` |
| `tagEditor.keyInvalid` | Use letters, numbers, spaces and + - = . _ : / @ only. | — |
| `tagEditor.tooLong` | Use {count} character(s) or fewer. (plural) | `keyMaxLength`, `valueMaxLength` |

- Formatting: the tags left go through the plural rules of the active locale (the nearest `ConfigProvider`'s, else the device locale). Allowed key characters include letters of every script (`\p{L}`).
- What the person sends stays unambiguous: `v-model:tags` is a list of `{ key, value }` pairs (a server reads each as `key=value`), whatever the language of the labels.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to edit the key and value tags of a resource, here two saved tags and a new one. Keys suggest the account's keys while typing and the environment value suggests its usual values; removing a saved tag marks it for removal with Undo, removing a new tag deletes the row.

File: `examples/tag-editor/default.vue`

### States

#### Validation

Use when the editor sits in a form with a Save button. A key with the reserved `acme:` prefix (`reserved-prefix`) and a duplicated key show their errors as they are typed; Save runs `validate()`, which also flags empty keys. The saved tag marked for removal does not count toward the limit of five.

File: `examples/tag-editor/validation.vue`

#### Server errors

Use when the server rejects a tag on save: pass its messages through `errors`, one entry per row aligned with `tags`, and each shows on its cell in place of the built-in checks.

File: `examples/tag-editor/server-errors.vue`

#### At limit

Use when a resource takes a fixed number of tags: at the `limit`, Add is disabled and the line under the list says the limit is reached. Undo on the tag marked for removal stays focusable and gives the same reason, since restoring it would go over.

File: `examples/tag-editor/at-limit.vue`

#### Empty

Use for a resource with no tags yet: the empty line says so above Add, and Add stays available.

File: `examples/tag-editor/empty.vue`

#### Disabled

Use while the tags are locked for a while, such as until a deployment finishes: `disabled` disables every key and value field and Add new tag, and Remove is not rendered. The `Field` carries `disabled` too, so its description says why. A value that never changes is read-only, not disabled.

File: `examples/tag-editor/disabled.vue`
