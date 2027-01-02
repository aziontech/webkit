# Imports, tokens and bundles

The code shapes for importing a component, styling your own markup around it and keeping the bundle
small.

## Import and tokens

Pick a token by its purpose, not its value: `list_tokens` gives every semantic token's light and
dark value and a one-line purpose, and the rule `azion-ui-tokens` holds the design intent behind the
groups (the surface order, the two rhythm steps, radius and type by role).

Tokens style **your own** markup around a component. The component keeps its own look and changes
it only through its props (`variant`, `size`); a class or style on its tag is restyling it (rule
`azion-ui-style-override`):

```vue domain-settings.vue
<script setup>
  import Button from '@aziontech/ui/button'
</script>

<template>
  <section
    class="flex flex-col gap-(--spacing-md) rounded-(--shape-card) bg-(--bg-surface) p-(--spacing-lg)"
  >
    <p class="text-body-sm text-(--text-muted)">Changes apply to every domain.</p>
    <Button
      variant="primary"
      label="Save"
    />
  </section>
</template>
```

## Compound vs tree-shakeable root

`Table` (and every other composition component) has two import shapes. Lead with the compound, the
form the examples and blocks use; reach for the root path only when you render the root alone:

```ts list-page.vue
import Table from '@aziontech/ui/table' // compound: Table.Row, Table.Cell, ...
import TableRoot from '@aziontech/ui/table-root' // root only, no dot-notation parts
import TableRow from '@aziontech/ui/table-row' // one part on its own
```

Bind each import to the PascalCase of its path: `table-root` is `TableRoot`, never `Table`, so
`<Table.Row>` never appears on a binding that has no parts.

## Lazy-load a heavy overlay

```js settings-page.vue
import { defineAsyncComponent } from 'vue'

const Dialog = defineAsyncComponent(() => import('@aziontech/ui/dialog'))
```

## Icons and colour logos

- Icons via the `@aziontech/icons` font: side-effect import once (`import '@aziontech/icons'`) + the icon CSS classes.
- Colour logos (`az-color az-<name>`) need no import: `./azion-ui.css` compiles the ones your sources name, so write the whole class in the code (`'az-color az-react'`, never `` `az-color az-${name}` ``). A logo named only in fetched data goes in `@source inline("az-react");` in `azion-ui.css`; the whole set (`import '@aziontech/icons/azionicons-color'`, about 85 KB gzip) is only for a page that shows every logo.

- Never `ai ai-<name>`, `ai-cor ai-<name>` or `ai-color ai-<name>`: the old base classes are gone in Azion UI 6. Use `az az-<name>` and, for a colour logo, `az-color az-<name>` (never `az-<name>-color`).
- Never a default or namespace binding of `@aziontech/icons` (`import Icons from '@aziontech/icons'`): it is a font; import it for side effects only.

## Large data and server rendering

- Pass the whole list: `Select`, `MultiSelect`, `LogViewer` and `CodeBlock` mount long lists (over 300 rows) in chunks as they scroll into view, and `Tree` renders collapsed children only when expanded. Do not page or slice the data yourself to make them fast.
- `Chart` takes 10k points per series; its hidden data table keeps an even sample of 1,000 rows, so turn on `tableView` when people need every value on screen.
- `PhoneInput` loads its flag sprite with a dynamic import after the field mounts, so it stays out of the initial chunk.
- Every block and example renders on the server (`renderToString`). Keep `window` and `document` out of `setup` in your own screens: read them in `onMounted`.
