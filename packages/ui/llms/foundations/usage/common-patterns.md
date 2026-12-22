# Using Azion UI in an app: Common Patterns

> Part of [Using Azion UI in an app](../usage.md).

## Import + tokens

Pick a token by its purpose, not its value: `list_tokens` gives every semantic token's light and dark value and a one-line purpose, and the rule `azion-ui-tokens` holds the design intent behind the groups (the surface order, the two rhythm steps, radius and type by role).

Tokens style **your own** markup around a component. The component keeps its own look and changes it only through its props (`variant`, `size`); a class or style on its tag is restyling it (rule `azion-ui-style-override`):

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

`Table` (and every other composition component) has two import shapes. Lead with the compound, the form the examples and blocks use; reach for the root path only when you render the root alone:

```ts list-page.vue
import Table from '@aziontech/ui/table' // compound: Table.Row, Table.Cell, ...
import TableRoot from '@aziontech/ui/table-root' // root only, no dot-notation parts
import TableRow from '@aziontech/ui/table-row' // one part on its own
```

Bind each import to the PascalCase of its path: `table-root` is `TableRoot`, never `Table`, so `<Table.Row>` never appears on a binding that has no parts.

## Lazy-load a heavy overlay

```js settings-page.vue
import { defineAsyncComponent } from 'vue'

const Dialog = defineAsyncComponent(() => import('@aziontech/ui/dialog'))
```

## Docs pages: code samples and diagrams

- A code sample is `DocCodeGroup`. Set `language` on every sample; the block shows a label header with its readable name (Shell, JavaScript, JSON) by default.
- A **command** block holds only what the reader runs; its copy control copies exactly that (a leading `$ ` prompt is drawn but not copied). What the command prints goes in the sample's `output` field, drawn as a separate muted "Output" block with no copy control, or in prose. Never write output into the command as `# HTTP/2 200` (lint `azion-ui/no-output-in-command`, rule `azion-ui-code-samples`).
- A standalone printout (a deploy log) is `<DocCodeGroup type="output" …>`, not a "Text" sample.
- A flow diagram in a docs column is `Diagram` with one `row`: in the docs column it stacks, the nodes are centred, connectors run through the centre of each node and an edge label sits on its line. Do not offset nodes or labels to fake that.

## Logos, badges and photos

Logos, compliance badges and illustrations ship in the package: import the file and pass the URL (`import magalu from '@aziontech/ui/assets/magalu-extended-color.svg'`, then `logo: magalu`). Names follow `<brand>-<extended|symbol>-<color|mono|reversed>` (`extended` is the wordmark, `symbol` the mark; `color` for light surfaces, `reversed` for dark ones, `mono` in one ink); `catalog.json` lists every file under `imports` with `"kind": "asset"`. A client wall (`ClientQuotesSection`, `LogoWall`) on the dark site shows each brand in colour: `-extended-color` where it reads on black (GPA, Zoop, HeroSpark, Magalu), `-extended-reversed` where the colour logo has dark lettering (Axur, Contabilizei, Dafiti, Global Fashion Group); a one-ink registry `mark` only for a client with no logo file. Photos, covers, banners, clips and audio are your content: pass URLs your app serves, or `@aziontech/ui/assets/placeholder-image.svg` / `placeholder-clip.webm` / `placeholder-audio.webm` (audio only; the clip has no sound track) until you have them. Never copy a root-relative `/marketing-components/…` or `/media/…` URL from azion.com or the docs site: your app does not serve it (lint `azion-ui/no-root-relative-asset`).

## Large data and server rendering

- Pass the whole list: `Select`, `MultiSelect`, `LogViewer` and `CodeBlock` mount long lists (over 300 rows) in chunks as they scroll into view, and `Tree` renders collapsed children only when expanded. Do not page or slice the data yourself to make them fast.
- `Chart` takes 10k points per series; its hidden data table keeps an even sample of 1,000 rows, so turn on `tableView` when people need every value on screen.
- `PhoneInput` loads its flag sprite with a dynamic import after the field mounts, so it stays out of the initial chunk.
- Every block and example renders on the server (`renderToString`). Keep `window` and `document` out of `setup` in your own screens: read them in `onMounted`.

## App entry (styles + icons)

```ts main.ts
// src/main.ts
import './azion-ui.css' // the theme, the fonts and the Azion UI files this app imports
import '@aziontech/icons'
```

A bare `import '@aziontech/theme'` compiles no component class: the components render unstyled.

```ts vite.config.ts
import vue from '@vitejs/plugin-vue'
import azionUi from '@aziontech/ui/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue(), azionUi()] })
```

`azionUi()` also keeps `@aziontech/ui` out of Vite's dev pre-bundle (`optimizeDeps.exclude`). The package holds app-wide singletons (the toast store, the leave guard, the run store); a pre-bundled second copy splits them, and a page's `toast.*` never reaches the `Toaster` the shell mounted. Without the plugin, set `optimizeDeps: { exclude: ['@aziontech/ui'] }` yourself.

```ts main.ts
import { installAsyncRuns } from '@aziontech/ui/use-async-run'
import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({ history: createWebHistory(), routes: [] })
installLeaveGuard(router)
installAsyncRuns(router)
```

```vue App.vue
<script setup lang="ts">
  import { useRouterLinks } from '@aziontech/ui/use-router-links'

  useRouterLinks()
</script>
```

The two installs wire the app-wide leave guard and the long-run toasts to the router, and `useRouterLinks()` in `App.vue` sends every in-app `href` the components render (`Button`, `IconButton`, `Link`, a menu row, a plain `<a>`) through the router, so a link never reloads the page and the leave guard runs. A modified click, `target="_blank"`, `download`, an external URL, a `data-native` anchor and a click whose handler called `preventDefault()` stay with the browser (skill `azion-ui-navigation`, Commit navigation).

Toasts stack above the bars pinned to the viewport bottom: a `SaveBar`, a `SelectionBar` and an open drawer's `PanelFooter` lift them by themselves. A bar of your own (a version bar, a sticky action row) calls `useBottomBarInset(barRef)` from `@aziontech/ui/use-bottom-bar-inset`, which publishes its height as `--bottom-bar-height` while it touches the bottom edge; `--toast-offset-bottom` stays yours for fixed app chrome.

A routed page renders one root element. When the app wraps `RouterView` in a `<Transition>` (a page fade in the shell), Vue warns about, and does not animate, a page whose template has several roots or starts with a comment: wrap the page in one `<div>`.
