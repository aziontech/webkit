---
surfaces: [app, site, docs]
---

# Rule: importing and naming what @aziontech/ui ships

Every component (marketing page sections included) has one flat, single-segment import path. Get the path right and the binding name follows from it. Icons, test ids and blocks follow one naming standard too: use those words exactly.

## Do

- Import from the flat path: `import Button from '@aziontech/ui/button'`.
- Name the binding in PascalCase matching the last path segment: `@aziontech/ui/empty-state` > `EmptyState`, `@aziontech/ui/icon-button` > `IconButton`.
- Import each component you use on its own line, from its own subpath.
- Use a part with a dot on its compound (`<Dialog.Header>`), or import it alone under its `<root>-<part>` name (`@aziontech/ui/dialog-header`).
- Import a marketing page section the same way: `import PricingPlansSection from '@aziontech/ui/pricing-plans-section'`, the subpath equals the section's `_id` in the site JSON. Every section ends in `-section`; the pieces it is made of keep the bare name (`Hero`, `Stats`, `Quote`). See rule `azion-ui-sections`.

## Don't

- Do not prefix with a category. Never `@aziontech/ui/feedback/skeleton`: the category lives in the folder, not the import.
- Do not import from `/src/`. Never `@aziontech/ui/src/components/...`.
- Do not reach into deep internals or a component's private files.
- Do not use a bare-package barrel: never `import { Button } from '@aziontech/ui'`. There is no barrel entry: it breaks tree-shaking and will not resolve.
- Do not let the binding disagree with the subpath: `import Chip from '@aziontech/ui/chips'` is wrong (singular binding, plural path). Pick the real path; match the binding to it.

## Example

```vue list-page.vue
<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
</script>
```

## How to find the real path

The published subpaths are listed in `node_modules/@aziontech/ui/catalog.json` (the `imports` object). If a path is not there, it does not exist: do not guess. Ask the Azion UI MCP (`suggest_component`) or grep the catalog.

## Props, slots and events on an Azion UI tag

- Take each name from `get_component`: one idea has one name on every component. Adornment slots are `#leading` / `#trailing`, side slots `#start` / `#end`; an activation handler takes `(event, item)`: `@row-click="(event, row) => openRow(row)"`.
- Never `left` / `right` for a position, side or alignment: use `start` / `end`, or `leading` / `trailing` for an icon. The one exception is an edge of a picture that does not mirror (`NetworkMap` `fade` and `position`, `Texture` and `ConsoleMockupShell` fades), which names the picture's own edge. `RegistrationFrame` sides and corners are `start` / `end` (`top-start`, `bottom-end`).

## Icons

Write `az az-<name>` with a name the icons package ships, and `az-color az-<name>` for a colour logo. Interface glyphs take Lucide-style names (`az az-x`, `az az-menu`, `az az-settings`, `az az-chevron-down`), a brand is spelled out (`az-color az-openai`), and every official Azion product and Solution has an icon named after it (`az az-functions`, `az az-sql-database`, `az az-waf`). `@aziontech/icons/manifest` gives the group, category and meaning of each. Never `pi pi-*` or the retired `ai`, `ai-cor` and `ai-color` classes.

## Test ids

A component's `data-testid` is its own kebab name with no category (`button`, `dialog`, `dialog-header`), and an inner element is `<testid>__<part>`. In a test, find a component by it: `getByTestId('dialog__close')`, never by tag position, utility class or generated markup, which change between versions. When a page has several of the same component, pass your own: `<Button data-testid="signup-submit" />` wins over the default.

## Blocks

A block id is `<group>/<block>` with a singular job group (`account`, `ai`, `auth`, `create`, `dashboard`, `detail`, `edit`, `settings`, `state`, `view`, `shell`, `top-bar`, `page`). A variant is named after its state: `loading`, `empty`, `error`, `success`, `<subject>-<state>` (`deploy-error`) or `no-<thing>`. Copy one by passing its name to `--variant`:

```bash
npx @aziontech/ui add create/create-hub --variant RepositoriesLoading
```

## Old, deprecated and preview parts

- **Names from before 6.0 do not work.** 6.0 removed them with no alias. `npx @aziontech/ui migrate v6` rewrites them, `npx @aziontech/ui doctor` checks the result and `azion-ui/no-deprecated-name` flags what is left; `node_modules/@aziontech/ui/MIGRATION_V6.md` is the guide. Do not fix call sites by hand.
- **Deprecated from 6.0 on:** a part is marked, kept working for at least one major, then removed. When `azion-ui/no-deprecated-component` flags an import, move to the replacement it names before the next major. Never suppress it or keep building on the old part.
- **Preview** (a Preview tag on the docs page, `stability: "preview"` from the MCP): the API may change in a minor release, named in the changelog, with no deprecation cycle. Pin the Azion UI version, or expect to adapt, when you build on one. The cycle starts when it becomes GA.
