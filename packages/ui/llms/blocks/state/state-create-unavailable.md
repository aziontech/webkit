# StateCreateUnavailable (`state/state-create-unavailable`)

> What a create route renders when the resource cannot be created there (no form in the app, or no create endpoint in the API): the route's PageHeader, then a flush Card with an EmptyState saying what cannot be done and why, Back to Resources and Documentation, and, when another way in exists, a Via CLI row with the command and a CopyButton. Never a form that cannot submit or an error page. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/state/state-create-unavailable/state-create-unavailable.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-create-unavailable")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Button](../../components/button.md), [Card](../../components/card.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), `InputGroupRoot`, [Item](../../components/item.md), [PageHeader](../../components/page-header.md)
- Skills: `azion-ui-states`, `azion-ui-create-surface`, `azion-ui-microcopy`

## Asked as

create not available; create unavailable; no create form; no create endpoint; cannot create resource; create route without form; read-only resource kind; criação indisponível; sem formulário de criação; não é possível criar; creación no disponible; sin formulario de creación; no se puede crear

What a create route shows when the resource cannot be created there: the app has no form for the kind yet, or the API has no create endpoint. The page keeps the route's heading and says what cannot be done here, why, and what is still possible.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`).

## When to use

- Use state-create-unavailable on a create route for a kind the app has no form for, or the API cannot create.

## When not to use

- An empty list that can create: use `state/state-first-use`.
- A role that cannot create: the 403 of `state/state-error-page`.
- A failed submit: keep the form, see `create/create-page`.

## Building blocks

### A. Page heading — `PageHeader` (required)

The route's own name (`Create resource`), with no actions.

### B. Frame — `Card` (required)

A flush `Card` holding the explanation and the other way in. It fills the height under the heading (`flex-1`), so the explanation sits centred and the CLI row at its foot.

### C. Explanation — `EmptyState` (required)

A neutral `az az-circle-off` glyph, what cannot be done here, then why and what is still possible. Never a danger tone: nothing failed.

### D. Actions — `Button` (required)

The secondary `Back to Resources` (a link that also emits `back`) and the outlined `Documentation` in a new tab; full width on a phone.

### E. Other way in — `Item`, `InputGroupRoot`, `Input`, `CopyButton` (optional)

A `Via CLI` row with the command in a read-only monospace `Input` and a `CopyButton`. An empty `command` hides it.

## Data

`CreateUnavailableProps` is exported from `state-create-unavailable.vue`; the block fetches nothing.

| Prop               | Type     | What it does                                          |
| ------------------ | -------- | ----------------------------------------------------- |
| `title`            | `string` | The page heading.                                     |
| `emptyTitle`       | `string` | What cannot be done here.                             |
| `emptyDescription` | `string` | Why, and what the person can still do.                |
| `command`          | `string` | The Via CLI command (`azion deploy`); empty hides it. |
| `backHref`         | `string` | The list (`/resources`).                              |
| `backLabel`        | `string` | The way back (`Back to Resources`).                   |
| `docsHref`         | `string` | Documentation, in a new tab.                          |

| Event  | Payload   | When                                          |
| ------ | --------- | --------------------------------------------- |
| `back` | `(event)` | Back to Resources, for a router to handle it. |

## Do

- Keep the route's heading; say what is missing and why, then what is still possible.
- Say whether the gap is this console (`here yet`) or the API (`yet`, no surface can add one).

## Don't

- Don't draw the form with a disabled Save, an error page or a danger alert.
- Don't offer a CLI command or another surface that cannot create it either.

## Copy

- `Resources can't be created here yet` (the console), `Resources can't be created yet` (the API).

## Accessibility

- The `PageHeader` title is the `h1`, the `EmptyState` heading an `h2`; glyphs are decorative.
- Documentation names its new tab; the command `Input` and the copy button have their own labels.

## States

- Default: no form for the kind; Back to Resources, Documentation and the Via CLI row.
- NoEndpoint: no create endpoint; `Resources can't be created yet`, no CLI row.

## Related

- `state/state-first-use`, `create/create-page`, `create/create-hub`, `state/state-error-page`.

## Variants

- `Default` — primary (the files below)
- `NoEndpoint` — No create endpoint: Resources can't be created yet, no surface can add one, existing ones stay editable; no CLI row.

Each variant is the same screen in another state: `get_block("state/state-create-unavailable", { variant })`, or the file under `blocks/state/state-create-unavailable/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add state/state-create-unavailable`.

- `blocks/state/state-create-unavailable/state-create-unavailable.vue` (`Default`)
- `blocks/state/state-create-unavailable/create-unavailable-copy.ts`
- `blocks/state/state-create-unavailable/parts/create-unavailable-cli.vue`
