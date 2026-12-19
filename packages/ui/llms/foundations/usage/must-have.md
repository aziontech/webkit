# Using Azion UI in an app: Must Have

> Part of [Using Azion UI in an app](../usage.md).

- ✅ Flat import: `import Button from '@aziontech/ui/button'`.
- ✅ PascalCase binding matching the last path segment: `@aziontech/ui/icon-button` > `IconButton`.
- ✅ One `ConfigProvider` at the app root with the user's locale and the catalogs of every language the app offers.
- ✅ Color, spacing, radius, and typography from `@aziontech/theme` tokens (`var(--primary)`, `var(--spacing-md)`, `text-button-lg`).
- ✅ `import './azion-ui.css'` (the theme, the fonts and `./azion-ui.sources.css`, as `azion-ui init` writes it) and `import '@aziontech/icons'` once near the app entry.
- Without Vite, run `npx @aziontech/ui css` after adding or removing an Azion UI import.
- ✅ The tree-shakeable `<name>-root` path (or specific sub-components) when you only need the root.
- ✅ Icons via the `@aziontech/icons` font: side-effect import once (`import '@aziontech/icons'`) + the icon CSS classes.
- ✅ Colour logos (`az-color az-<name>`) need no import: `./azion-ui.css` compiles the ones your sources name, so write the whole class in the code (`'az-color az-react'`, never `` `az-color az-${name}` ``). A logo named only in fetched data goes in `@source inline("az-react");` in `azion-ui.css`; the whole set (`import '@aziontech/icons/azionicons-color'`, about 85 KB gzip) is only for a page that shows every logo.
- ✅ Artwork and icon names from the published lists: `node_modules/@aziontech/ui/llms/foundations/` (`illustrations.md`, `diagrams.md`, `brand-marks.md`, `icons.md`) or the MCP `list_assets` (`variant`, plus a `query` such as "ddos" or "delete"). Icon classes are `az az-<name>`, and `az-color az-<name>` for a colour logo; pick one by what it stands for (`list_assets` gives each icon's group, category and meaning, and a product icon names only that product). Azion UI 6 uses only the Azion set: write `az az-check`, never the removed `pi pi-check` set (the default `@aziontech/icons` entry no longer loads it; `azion-ui migrate v6` rewrites old classes).
- ✅ An Azion UI component reused instead of a hand-rolled or third-party equivalent.
- ✅ A control that matches the value's type: `DatePicker` (`show-time` for an instant) or `DateRangePicker` for dates and periods, a searchable picker for a reference to another resource, a `Select` or `RadioGroup` for an enum (`/azion-ui-form`, Pick the control from the kind of value; the lint rule `prefer-value-control` fails a typed date, and `prefer-date-picker` and `no-raw-id-input` warn on the text fields it cannot see).
