---
surfaces: [app, site, docs]
---

# Rule: the lint rules, what each one means and where it is explained

`npx @aziontech/ui init` wires the Azion UI ESLint plugin (`@aziontech/ui/eslint-plugin`, preset
`strict`). This page lists every rule it ships, what to write instead of what it reports, and the rule
or skill that gives the reason. Open it when a finding is not clear; the full text of each rule is in
`node_modules/@aziontech/ui/docs/toolkit/ESLINT_PLUGIN.md`.

- **Error** stops the commit and CI: the change is not done until it is fixed.
- **Warning** is a heuristic. The rule guesses from names, comments, paths or the template, so read
  the line: fix it when the guess is right, and disable the rule on that line with the reason when it
  is not.

"Rule" below is a file in `.agents/rules/`, "skill" a folder in `.agents/skills/`. A rule that is not
there is for another kind of app: read it in `node_modules/@aziontech/ui/rules/`.

## Imports and bundle

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `no-unknown-import` | error | a subpath the installed version exports (`get_import`) | rule `azion-ui-imports` |
| `no-deep-internal-import` | error | the flat path, never `/src/` | rule `azion-ui-imports` |
| `no-barrel-import` | error | one flat path per component, never the bare package | rule `azion-ui-imports` |
| `prefer-tree-shakeable-root` | error | `<name>-root` when only the root is rendered | rule `azion-ui-performance` |
| `no-whole-icon-set-import` | error | the icon class or the icon's own subpath | rule `azion-ui-performance` |
| `no-deprecated-component` | error | the replacement the message names | rule `azion-ui-imports` |
| `no-deprecated-name` | error | the 6.0 name; `npx @aziontech/ui migrate v6` rewrites it | rule `azion-ui-imports` |
| `no-root-relative-asset` | error | an import from `@aziontech/ui/assets/<file>`, or an image the app serves | rule `azion-ui-sections` |

## Use the component

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `prefer-azion-ui-component` | error | the Azion UI component, not another UI library | rule `azion-ui-prefer-over-custom` |
| `no-unowned-element` | error (`strict` only) | the component that owns the element: `Button` for `<button>`, `Link` for `<a>` | rule `azion-ui-prefer-over-custom` |
| `prefer-value-control` | error | `NumberInput`, `DatePicker`, `PhoneInput` or `PasswordInput` instead of a typed `Input` | skill `azion-ui-form` |
| `prefer-date-picker` | warning | `DatePicker` or `DateRangePicker` for a date or a time | skill `azion-ui-form` |
| `no-raw-id-input` | warning | a picker by name instead of an ID field | skill `azion-ui-form` |
| `no-schema-form-page` | warning | the page's block, each field written with its control | skill `azion-ui-form` |
| `prefer-hint` | error | a `Hint` or a field description; a `Tooltip` only names a control | skill `azion-ui-in-product-help` |
| `prefer-table-cell-category` | error | `TableCellCategory` for a tag that never changes colour | skill `azion-ui-tables` |
| `require-tag-severity` | warning | a `severity` from the status map on a tag in a table cell | skill `azion-ui-tables` |
| `no-link-in-sentence` | error | `<Link inline>` inside a sentence | rule `azion-ui-accessibility` |
| `no-link-button-with-href` | error | `Link` to go to an address, `Button` to act | skill `azion-ui-ux-heuristics` |
| `require-accessible-name` | error | `aria-label` or `aria-labelledby` on `IconButton` and `ButtonGroup` | rule `azion-ui-accessibility` |
| `no-dropped-children` | error | the prop or the named slot; the component has no default slot | rule `azion-ui-prefer-over-custom` |
| `require-input-group-field` | error | a text field inside `InputGroup`, or a plain row without it | rule `azion-ui-tokens` |
| `require-confirm-destructive` | warning | a `ConfirmDialog` before a delete, an archive or a revert | skill `azion-ui-create-surface` |

## Style

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `no-hardcoded-color` | error | a theme token or a typography class | rule `azion-ui-tokens` |
| `no-hardcoded-motion` | error | an animation of the catalog with its `motion-reduce:` pair | rule `azion-ui-motion` |
| `no-physical-direction` | error | the logical utility (`ms-`, `pe-`, `start-`); it fixes itself | rule `azion-ui-direction` |
| `no-style-override` | error | a prop or a slot; only layout classes go on an Azion UI tag | rule `azion-ui-style-override` |
| `consistent-box-scale` | error | the height step and the one border of the element's kind | rule `azion-ui-tokens` |
| `consistent-header-action-size` | error | `size="medium"` on every action of a `PageHeader` | rule `azion-ui-page-layout` |
| `require-container-width` | warning | `class="w-full"` on a card in a flex row, or a wrapper that grows | rule `azion-ui-page-layout` |
| `no-viewport-height-calc` | error | `data-layout-fill` on the page body instead of `calc(100vh - …)` | rule `azion-ui-page-layout` |

## Navigation and page chrome

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `require-header-search` | error | `SearchTrigger` in the header, never a hand-made ⌘K field | rule `azion-ui-header-search` |
| `no-page-navigation-menu` | warning | the pages in the rail or as `PageTabs`, never a `SidebarMenu` in a page | rule `azion-ui-navigation-levels` |
| `no-tabs-in-page-header` | warning | `PageTabs` in its own row under the heading | skill `azion-ui-navigation` |
| `prefer-href-in-menu-node` | error | `href` as the destination key of a navigation node | skill `azion-ui-navigation` |
| `no-wrapped-page-chrome` | error | the site header and footer as direct children of the page | rule `azion-ui-sections` |
| `no-gap-after-closing-section` | error | the closing band last, with no `Spacer` after it | rule `azion-ui-sections` |

## Words and code samples

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `no-case-in-label` | warning | each form of the noun written by hand, never `toLowerCase()` | skill `azion-ui-microcopy` |
| `no-output-in-command` | warning | what a command prints in the sample's `output` | rule `azion-ui-code-samples` |

## Your own components

| Lint rule | Level | Write this instead | Explained in |
| --- | --- | --- | --- |
| `require-authoring-standards` | error | typed props, emits and slots, no prose comments | rule `azion-ui-construction-standards` |
| `prefer-define-model` | error | `defineModel()` | rule `azion-ui-construction-standards` |
| `no-polymorphic-as-prop` | error | `href` to switch anchor and button, never `as` | rule `azion-ui-construction-standards` |
| `require-readonly-composable-return` | error | `readonly()` refs and an explicit return type | rule `azion-ui-construction-standards` |
| `require-composable-scope-cleanup` | error | `onScopeDispose` for every listener, timer and observer | rule `azion-ui-construction-standards` |
| `require-stable-slot-forwarding` | error | the slot always forwarded, with a boolean prop beside it | rule `azion-ui-construction-standards` |

## Do

- Fix the cause: the message names the component, the prop or the token to use.
- Run `npx eslint <file> --fix` for the rules that fix themselves (`no-physical-direction`,
  `no-unknown-import` and `no-deep-internal-import` when the answer is unambiguous).

## Don't

- Don't turn a rule off for the project or lower it to a warning to make the build pass.
- Don't disable an error on a line; report it as an Azion UI gap when the rule is wrong.
