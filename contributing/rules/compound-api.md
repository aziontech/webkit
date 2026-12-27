---
paths:
  - 'packages/ui/package.json'
  - 'packages/ui/src/components/**/index.ts'
  - 'packages/ui/src/components/**/injection-key.ts'
---

# Rule: compound API — composition first, props for data, names from anatomy

Composition (`structure: composition`) components in the Azion UI layer expose a **compound API**: every structural sub-component is importable on its own **and** attached to the root for dot-notation (`<Table.Row>`, `<Pagination.Button>`). The root itself stays importable two ways: as the **compound** (`@aziontech/ui/table`, every structural sub-component attached; companion parts are imported on their own, see below) and as a **standalone, tree-shakeable root** (`@aziontech/ui/table-root`, nothing attached). This rule fixes how that API is shaped, named, and typed so every composition component reads the same way.

It rests on three decisions, in priority order:

1. **Anatomy is elements, not props.** The structural parts of a component (where things go) are sub-components the consumer composes by hand. Props are for **bulk data** (the data-driven `data` + `columns` model) and **scalar configuration** (`maxHeight`, `paginated`, `pageSize`), never for things that have the shape of a slot.
2. **Shared state flows through `provide`/`inject`,** surfaced as **context-aware sub-components** so the consumer wires nothing. `<TableSearch>` reads and drives the table's global filter through the injected context; it takes no `model-value` / `@update`.
3. **Names come from the component's own anatomy,** not from a convention copied between components. `<Table.SortButton>`, not `<Table.Trigger>`.

## The compound API shape

Each composition component ships an **`index.ts`** next to the root `.vue`. The root is the default export with the sub-components attached via `Object.assign`. Because the package is consumed as source, the consumer's toolchain derives `<Table.Row>`'s type straight from `index.ts`; at publish time the publish workflow also emits an adjacent `index.d.ts` for non-source consumers.

```ts
// index.ts — one source of truth (runtime + the type vue-tsc derives from it).
import Table from './table.vue'
import TableRow from './table-row/table-row.vue'
import TableCell from './table-cell/table-cell.vue'
// ...one import per public sub-component

export default Object.assign(Table, {
  Row: TableRow,
  Cell: TableCell
  // ...
})
```

`Object.assign` returns `typeof Table & { Row: ..., Cell: ... }`, so the generated `index.d.ts` types `<Table.Row>` / `<Table.Cell>` with no manual annotation. **Do not hand-write `index.d.ts`**: `.d.ts` is gitignored (a build artifact); a hand-written one is never committed, and a consumer's `vue-tsc` reads no types from a plain `index.js` unless the consumer enables `allowJs`, which a create-vue app does not (this repo's `tsconfig.base.json` enabling it does not reach the consumer). The index must be `.ts`.

All forms stay available to the consumer:

```vue
<script setup>
  import Table from '@aziontech/ui/table' // compound — leads the docs, dot-notation
  import TableRoot from '@aziontech/ui/table-root' // standalone root — tree-shaking (no sub-components attached)
  import TableRow from '@aziontech/ui/table-row' // standalone sub-component — tree-shaking
</script>

<template>
  <Table>
    <Table.Header
      ><Table.Row><Table.HeadCell>Name</Table.HeadCell></Table.Row></Table.Header
    >
  </Table>
</template>
```

The dot-notation **must** use a PascalCase root binding (`Table`). `table` (lowercase) collides with the native `<table>` element and will not resolve to the component.

## Wiring rules (exports)

- **No per-component `package.json`.** Components and sub-components do **not** ship a local `package.json`. The root `packages/ui/package.json#exports` map points every public path directly at a source file, so a per-folder `package.json` (`main`/`module`/`types`/`browser`) would never be consulted for resolution. `sideEffects` is declared once at the root (`["**/*.css", "src/styles/katex.js"]`: a stylesheet, and the module that imports the KaTeX stylesheet for the lazy formula renderer).
- **Root export** in `packages/ui/package.json#exports` points the component's public path at `index.ts` (not the root `.vue`):
  ```json
  "./table": "./src/components/data/table/index.ts"
  ```
- **Standalone root export (tree-shaking).** Alongside the compound, add a flat `<name>-root` key pointing **directly at the root `.vue`**, bypassing `index.ts`:
  ```json
  "./table-root": "./src/components/data/table/table.vue"
  ```
  The compound path cannot be tree-shaken: `Object.assign(Table, { Row, Cell, ... })` in `index.ts` references every sub-component, so a bundler retains them all even when the consumer only renders `<Table>`. The `-root` key resolves straight to the root `.vue`, so a root-only import pulls in nothing else. Sub-components are already individually importable; this gives the **root** the same tree-shakeable path. The compound (`./table` → `index.ts`) still leads the docs; the `-root` key is the opt-in for consumers who want only the root.
- **Sub-component exports stay flat and unchanged**: one entry per public sub-component pointing at its `.vue` (`"./table-row": ".../table-row/table-row.vue"`); keys are flat, the category stays in the source path only (see [`imports.md`](./imports.md)).
- **The package ships source and is consumed as source** (the exports map points at `./src/...`, and `.vue` files already import `.ts` such as `injection-key.ts`). A `.ts` index is therefore safe: the consumer's build transpiles it the same way it transpiles every `.vue` and the shared `injection-key.ts`. `.d.ts` files are gitignored and generated at publish time by the publish workflow ([`publish-ui.yml`](../../.github/workflows/publish-ui.yml) runs `vue-tsc --declaration --emitDeclarationOnly` right before `npm publish`, on release-please's `release: published`), not in dev or CI.

## Naming — anatomy, not generic convention

The members of the compound mirror **that component's** real anatomy. Do not copy a part name from another component because it exists there.

| Concern                                                                   | Correct                          | Wrong                                     |
| ------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------- |
| A part that is structural                                                 | `Header`, `Body`, `Row`, `Cell`  | —                                         |
| A control that toggles state but opens nothing                            | `SortButton` (says what it does) | `Trigger` (it opens no `Content`)         |
| A part that opens a paired overlay with `open`/`closed` + `aria-expanded` | `Trigger` + `Content`            | naming it after the table/list it sits in |

`Trigger` / `Content` belong to **overlay / disclosure** components (dropdown, dialog, popover): anything with `data-state="open|closed"`. A component with no open/close state has **no** `Trigger`. When a non-overlay component needs an overlay (row-action menu, filter popover), it **composes** the overlay component; the trigger comes from that overlay, not from the host's compound.

## Elements vs props — the anti-pattern

Anything slot-shaped stays a slot/sub-component; do not collapse it into a config array.

```vue
<!-- ✅ Compose real elements -->
<template #toolbar>
  <IconButton icon="az az-filter" />
  <TableSearch placeholder="Search" />
</template>

<!-- ❌ Config-array for UI — inextensible on the first customization -->
<Table :toolbar-actions="[{ icon: 'az az-filter' }, { type: 'search' }]" />
```

Repeated **data** is the one thing that earns props (`:data` + `:columns`); hand-authoring N rows as elements is the wrong trade. That data-driven mode renders through the same sub-components (our markup / tokens / a11y); it does not bypass them.

## Companion parts — heavy features stay out of the compound

The compound cannot be tree-shaken: `Object.assign` keeps every attached part in the bundle even when the page renders only the root. So the compound attaches the **structural** parts only. A part that composes another overlay or input component (a `Tooltip`, `DropdownMenu`, `Popover`, `Input`, `CopyButton`) to deliver a feature is a **companion part**: it lives in the component's folder, reads the same injected context, has its own flat export, and is **not** attached. The consumer imports it on its own.

| Kind                                                 | Attached                                                              | Example                                                              |
| ---------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Structural part (where things go)                    | yes, `<Table.Row>`                                                    | `Header`, `Body`, `Row`, `HeadCell`, `Cell`, `SortButton`, `Toolbar` |
| Companion part (a feature built on other components) | no, `import TableCellActions from '@aziontech/ui/table-cell-actions'` | Table's cell presets and toolbar controls                            |

A companion part is still documented in its root's spec, under Sub-components, marked as a companion. The catalog records it (`attached: false`) so the MCP offers the standalone import, never a dot-notation it does not have.

## When a sub-component earns its existence

Interactivity alone does not justify a sub-component. A clickable row is `@click` fallthrough (or a `row-click` event in data-driven mode); a clickable cell is a `clickable` prop + composed content. A part becomes a sub-component only when it owns enough of its **own** markup, a11y, or state to stand alone (`SortButton`: glyph + three sort states + focus ring + touch target).

## Extension points

An app extends a compound without forking it (`CODE_QUALITY.md` 3.5):

- **Every exported component carries `data-slot="<its own name>"`** on its root (`table-row`, `select-item`), so an app can style any part from outside.
- **A compound with a context exports it.** `index.ts` exports `use<Root>Context` and the `<Root>Context` type next to the default compound, so an app can write its own context-aware part:

```ts
export { useTimelineContext } from './composables/use-timeline-context'
export type { TimelineContext } from './injection-key'
```

## Hard prohibitions

- Do not export composition sub-components without also attaching them to the root compound (`index.ts` via `Object.assign`). The one exception is a companion part (above): it is exported and never attached.
- Do not attach a part that composes an overlay or input component to the compound; make it a companion part, so the compound import stays as light as its structural parts.
- Do not ship the compound `index.ts` root export without **also** adding the standalone `<name>-root` export pointing at the root `.vue`. The compound path retains every sub-component (`Object.assign`), so a root-only consumer has no tree-shakeable way in without the `-root` key.
- Do not make the index a plain `index.js`: a consumer's `vue-tsc` derives no types from it without `allowJs` (off in a create-vue app), so `<Root.Part>` ends up untyped. It must be `index.ts`.
- Do not hand-write `index.d.ts`: it is gitignored and generated at publish time (by the publish workflow's `vue-tsc --declaration --emitDeclarationOnly` step) from `index.ts`, not committed or built in dev.
- Do not invent a `Trigger` (or any overlay part name) on a component that has no `data-state="open|closed"`.
- Do not turn a slot-shaped concern into a prop (config arrays of UI). Anatomy is elements; props are data + scalar config.
- Do not require the consumer to wire shared state by hand when a context-aware sub-component can read it from `inject`.

## Enforcement

- **`check-extension.mjs`** (`check:extension`, the `extension` gate and a `toolkit` CI step) fails a new exported component without `data-slot` on its own name or an exported `<Component>Props`, and a compound with an `injection-key.ts` whose `index.ts` does not export its context composable and type. Today's findings are listed in `scripts/code-quality-baseline.json`, which only shrinks.

- `component-scaffolder` emits `index.ts` for every `structure: composition` component (the exports target plus the `Object.assign` compound), adds **both** the compound root entry (`./<name>` → `index.ts`) **and** the standalone `./<name>-root` entry (→ root `.vue`) to `packages/ui/package.json#exports`, and writes no per-component `package.json` (see [`contributing/skills/component-scaffold/SKILL.md`](../skills/component-scaffold/SKILL.md)).
- The spec's `## Usage` block (composition) **leads with the compound dot-notation** form; the standalone imports are documented as the tree-shaking alternative. See [`.specs/_template.md`](../../.specs/_template.md).
- `validate-references.mjs` blocks any phantom `@aziontech/ui/*` import; the standalone sub-component paths must exist in `packages/ui/package.json#exports`.
- Sub-agent prompts inject this rule alongside [`no-invention.md`](./no-invention.md), [`styling.md`](./styling.md), [`dependencies.md`](./dependencies.md), and [`migration.md`](./migration.md). Any deviation surfaces as `BLOCKED:` and stops the run.
