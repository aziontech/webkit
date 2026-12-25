---
name: tag-editor
category: input
structure: monolithic
status: implemented
spec_version: 13
template: 2
checksum: ba0f2c0f3f4e28bcd143c19162003e0f9a7a65fc9aa6ac99a567fc4b8d8185c0
created: 2026-11-11
last_updated: 2026-12-22
---

# TagEditor — Component Spec

## Purpose

Key and value tags of one resource, after Cloudscape's tag editor, built on `AttributeEditor` (see its Purpose): the same rows, with the tag rules built in. It adds what tags need on top of the rows: key and value suggestions while typing, a tag limit (50 by default) that ignores tags marked for removal, the built-in key checks (required when the row has a value, unique, length, allowed characters, no key starting with a `reservedPrefix` the product reserves), and a removal that only marks a saved tag, with Undo, until the form is saved.

## When to use

- Use TagEditor when the person adds, edits or removes key/value tags (labels) on a resource; it enforces tag limits and reserved prefixes. For a short list of same-field rows inside a form (environment variables, headers) use AttributeEditor; to edit many cells of many records in place use DataGrid.
- The Tags section of a create or settings form of any resource.
- Labels used for cost allocation, ownership or search, where keys repeat across resources and suggestions help keep them consistent.

## When NOT to use

- Environment variables, headers or any pairs without tag rules: use `attribute-editor`.
- Showing tags read-only: use `tag` (or `key-value-list`).
- Picking from a fixed list of labels: use `multi-select`.

## Related

- `attribute-editor`: the rows, Add, Remove, limit text, focus and announcements underneath.
- `input`: key and value controls when there is nothing to suggest.
- `combobox`: key and value controls when `keySuggestions` or the row key's `valueSuggestions` are set: free text, suggestions as options.
- `tag`: how the saved tags read outside the editor.
- `state/state-form-validation` (SectionRejected): the rule for server errors passed through `errors`.

## Best practices

- Mark saved tags with `existing: true`: their key is read-only, and Remove marks them `markedForRemoval` (Undo puts them back) so the save request knows what to delete.
- Call the exposed `validate()` on Save; it also flags empty keys, which are not flagged while typing.
- Feed `keySuggestions` with the keys already used in the account so tags stay consistent.
- Pass server errors per row through `errors`; they replace the built-in message of that cell.
- Keep the default `limit` unless the backend has another one.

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

## Props

| Prop               | Type                       | Default | Required | JSDoc                                                                                                          |
| ------------------ | -------------------------- | ------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `keySuggestions`   | `string[]`                 | `[]`    | false    | Keys offered while typing a key, for example the keys already used in the account.                             |
| `valueSuggestions` | `Record<string, string[]>` | `{}`    | false    | Values offered per key while typing a value.                                                                   |
| `limit`            | `number`                   | `50`    | false    | Most tags allowed; tags marked for removal do not count.                                                       |
| `keyMaxLength`     | `number`                   | `128`   | false    | Longest key allowed, in characters.                                                                            |
| `valueMaxLength`   | `number`                   | `256`   | false    | Longest value allowed, in characters.                                                                          |
| `reservedPrefix`   | `string`                   | `''`    | false    | Prefix reserved for the platform (for example `acme:`); keys may not start with it. Empty allows every prefix. |
| `errors`           | `TagEditorErrors`          | `[]`    | false    | Server errors per row, aligned with `tags`; shown in place of the built-in checks.                             |
| `disabled`         | `boolean`                  | `false` | false    | Disables every control.                                                                                        |
| `ariaLabel`        | `string`                   | `''`    | false    | Accessible name of the list of tags. Empty uses the locale catalog.                                            |

Types: `TagEditorTag = { key: string; value: string; existing?: boolean; markedForRemoval?: boolean }`; `TagEditorErrors = ({ key?: string; value?: string } | undefined)[]`. Exposed: `validate(): boolean`.

Extension points: the consumer `class` and other attributes land on the root (`v-bind="$attrs"`), the root carries `data-slot="tag-editor"`, and `TagEditorProps`, `TagEditorTag` and `TagEditorErrors` are exported types.

## v-model

| Model          | Type             | Default | Emits         | Notes                                                                                                                                                               |
| -------------- | ---------------- | ------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:tags` | `TagEditorTag[]` | `[]`    | `update:tags` | Tags being edited, via `defineModel('tags')`. Saved tags carry `existing`; Remove marks them `markedForRemoval` until Undo. Unbound, the editor keeps its own tags. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `empty`, `at limit` (Add disabled, and Undo unavailable with `tagEditor.limitReached` as its `disabledReason`, so it stays focusable and says why), `invalid` (per cell), `marked for removal` (controls disabled, a short muted note (`tagEditor.markedNote`) laid over the end of the value field on the disabled fill, at most 60 % of the field so the value stays readable, and an Undo icon button (`az-undo`, tooltip `tagEditor.undo`) in place of Remove, the same 32 px as the trash button, so the row keeps the action column of every other row), `disabled` (every control disabled, Add included, and no tags-left line under Add, since no tag can be added)
- `data-disabled` mirrors `disabled` (the prop or the surrounding field's); `data-invalid` mirrors the field's `invalid`.
- `empty`: no rows; the `tagEditor.emptyTitle` line (part `tag-editor__editor__empty`, rendered by `attribute-editor`) shows above Add, and Add stays available.
- `disabled` drops the tags-left line (part `tag-editor__editor__limit`) and, with it, the `aria-describedby` of Add that points at it.
- States it cannot be in: `loading` (no prop; the tags come from the consumer), a component-level `error` (server errors are per cell through `errors` and show as the `invalid` cell state) and `readonly` (no prop; only a saved tag's key is read-only).
- Saved tags (`existing`) render the key read-only.
- `disabled` (the prop or the enclosing `Field`): `data-disabled` on the root and on the `AttributeEditor`; every key and value field is disabled, Remove is not rendered, Add new tag is disabled, and Undo on a marked row is disabled.
- `invalid`: `aria-invalid` + `data-invalid` on the root from the enclosing `Field`; a cell with an error is invalid on its own field.
- Not states of TagEditor: `loading`, `error` and `readonly` (a saved key is read-only per field, not the whole editor).

## Motion & Animations

_none_

## Tokens

| Region                  | Token (TOKENS.md)                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| marked-for-removal note | `.text-body-sm`, `var(--text-muted)` on `var(--bg-disabled)`, end corners `var(--shape-control)` |
| everything else         | inherited from `attribute-editor`                                                                |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: every control keeps its own ring.
- Keyboard map: as `attribute-editor`; while disabled, Tab skips every field and Add new tag (native `disabled`) and no Remove is rendered; Remove on a saved tag (which marks it) moves focus to that row's Undo and announces `This tag will be removed when you save.`, and Undo moves focus back to the row's Remove, since the pressed button is replaced; a field with suggestions is a `combobox` and opens its list on focus and ArrowDown, Enter picks the highlighted suggestion, Escape closes the list (as `combobox`).
- ARIA: rows, labels, errors and announcements come from `attribute-editor`; Remove and Undo are named by the tag key ("Remove tag env", "Undo removal of tag env"), by position only while the key is empty; a marked tag keeps a visible note ("Removed on save"), short enough to show whole in a phone-wide field; the full sentence is announced.
- Contrast ≥4.5:1 from the semantic text tokens; disabled fields and buttons use the disabled tokens of `Input`, `Combobox` and `Button`.
- Touch target: Remove and Undo are 32 px buttons (`medium`), with the 44 px hit area of `IconButton` on a coarse pointer.
- Inside a `Field`: the root is a `role="group"` that reads the field through `useFieldControl`: `id` from the field, `aria-labelledby` from `Field.Title`, `aria-describedby` from `Field.Description` / `Field.Error` (plus `requiredTextId` when required and a `Field.Label` renders the hidden "Required" text), `aria-invalid` + `data-invalid` from the field's `invalid`, and the field's `disabled` disables every row. Each cell keeps its own inner field from `attribute-editor`, so the row inputs never take the outer field's id.

## Internationalization

| Key                          | English source                                         | Override prop                    |
| ---------------------------- | ------------------------------------------------------ | -------------------------------- |
| `tagEditor.label`            | Tags                                                   | `ariaLabel`                      |
| `tagEditor.key` / `value`    | Key / Value                                            | —                                |
| `tagEditor.keyPlaceholder`   | Enter key                                              | —                                |
| `tagEditor.valuePlaceholder` | Enter value                                            | —                                |
| `tagEditor.add`              | Add new tag                                            | —                                |
| `tagEditor.remove`           | Remove tag                                             | —                                |
| `tagEditor.undo`             | Undo                                                   | —                                |
| `tagEditor.undoLabel`        | Undo removal of tag {index}                            | —                                |
| `tagEditor.markedForRemoval` | This tag will be removed when you save.                | —                                |
| `tagEditor.markedNote`       | Removed on save                                        | —                                |
| `tagEditor.emptyTitle`       | No tags associated with the resource.                  | —                                |
| `tagEditor.remaining`        | You can add {count} more tag(s) (plural)               | —                                |
| `tagEditor.limitReached`     | You have reached the limit of {count} tag(s). (plural) | `limit`                          |
| `tagEditor.keyRequired`      | Enter a key.                                           | —                                |
| `tagEditor.keyDuplicate`     | This key is already used by another tag.               | —                                |
| `tagEditor.keyReserved`      | Keys cannot start with "{prefix}".                     | `reservedPrefix`                 |
| `tagEditor.keyInvalid`       | Use letters, numbers, spaces and + - = . _ : / @ only. | —                                |
| `tagEditor.tooLong`          | Use {count} character(s) or fewer. (plural)            | `keyMaxLength`, `valueMaxLength` |

- Formatting: the tags left go through the plural rules of the active locale (the nearest `ConfigProvider`'s, else the device locale). Allowed key characters include letters of every script (`\p{L}`).
- What the person sends stays unambiguous: `v-model:tags` is a list of `{ key, value }` pairs (a server reads each as `key=value`), whatever the language of the labels.

## Right-to-left

- Layout: inherited from `attribute-editor` (logical utilities only).
- Icons: the trash glyph is not mirrored.
- Keyboard: no arrow-key handling of its own.
- User data: keys and values keep the direction of their own text.

## Responsive

- Container queries: inherited from `attribute-editor` (cells side by side from `@md`, stacked below).
- Narrow (≤ 640 px or a narrow container): stacked key and value with their own labels.
- Touch: nothing depends on hover; Remove and Undo reach 44 px on a coarse pointer through `IconButton`'s touch target.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: see `.size-limit.json` entry `tag-editor` (it carries `attribute-editor`).
- Runtime budget: 50 tags validate on every keystroke under one frame (one pass to count keys).
- Heavy parts: none.

## Examples

- Default: saved and new tags with key and value suggestions.
- Validation: reserved prefix, duplicated key and a tag marked for removal, with `validate()` on Save; justified because the built-in checks are the component's reason to exist.
- ServerErrors: use when the server rejects a tag on save: pass its messages through `errors`, one entry per row aligned with `tags`, and each shows on its cell in place of the built-in checks.
- AtLimit: use when a resource takes a fixed number of tags: at the `limit`, Add is disabled and the line under the list says the limit is reached.
- Empty: use for a resource with no tags yet: the empty line says so above Add, and Add stays available.
- Disabled: saved tags locked until a deployment finishes, in a disabled `Field` whose description says why: every field disabled, no Remove, Add disabled.

## Decisions and open questions

- **Suggestions use `Combobox`** (audit 7, A7-082; it replaced the native `datalist`, whose popup and indicator glyph could not follow the theme). A field with suggestions is a `Combobox` with free text allowed and no leading icon; every keystroke updates the tag, so the checks still run while typing. A field with nothing to suggest stays a plain `Input`, so no `Use "…"` row appears without suggestions.
- **Saved keys are read-only.** Renaming a saved key is a remove plus an add, as in Cloudscape.
- **Empty keys are flagged on `validate()`, not while typing**, so a new row does not start red (form-validation rule: show required errors after Save).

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
