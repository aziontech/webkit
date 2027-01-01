# DetailDomainsCard (`detail/detail-domains-card`)

> The domains one resource answers on, with the environment, policy and certificate of each, and one action to add another. Use it as a section of a Settings tab for a short list the resource owns; for a list that needs search, filters or pages use `view/view-table`.

- Surface: app
- Source: `blocks/detail/detail-domains-card/detail-domains-card.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-domains-card")`
- Components: [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), [EmptyState](../../components/empty-state.md), [OutcomeIcon](../../components/outcome-icon.md), [ResourceActions](../../components/resource-actions.md), `TableCellCategory`, `TableCellLink`
- Skills: `azion-ui-tables`

## Asked as

domains section; domains card; domains table; resource domains; domain list in settings; hostnames; seção de domínios; domínios do recurso; lista de domínios; attached resources; related resources table; recursos vinculados

A short list of the things one resource is attached to, shown in place inside its Settings tab. Here they are its domains: the user sees every address the resource answers on, which environment, deployment policy and certificate each one uses, and can edit, delete or add one without leaving the settings page.

## When to use

- Use detail-domains-card inside a section of a resource's Settings tab for a short list of the records it owns; it is a section, not a page.
- A section of a resource's Settings tab lists related records owned by that resource (domains, attached origins, bound certificates) and the list is short enough to read without search or paging.
- Each related record has two to four attributes worth scanning side by side, and one or two row actions.
- The user adds a related record from inside the resource, so the action reads `Add <Module>`.

## When not to use

- The related records are many and need search, filters or columns: use the list of `view/view-table`, scoped to the resource.
- A first-level list of one resource type reached from the sidebar: use `view/view-table`.
- Pairs of keys and values the user types in place: use `edit/edit-variables`.
- Choosing one existing resource inside a form: use `create/create-resource-picker`.

## Building blocks

### A. Container — `Card` (required)

`Card :padded="false"` holds the table and the footer as one surface, so the table runs edge to edge and the footer rule meets the card border. It sits as the body of a `SettingsGroup` band of the Settings tab, under that section's heading.

### B. Attached table — `DataTable`, `TableCellLink` (required)

A data-driven `DataTable :bordered="false"` given `:data`, `:columns` and `row-key`, one row per attached record, each cell rendered through a `#cell-<accessorKey>` slot. The first column is `principal` and carries the record's name (the domain): text by default, a `TableCellLink` when `domain-href` returns the page of each domain. The last column is `type: 'action'` with no header text. No sorting, search or paging: if the list needs them, it is a record table instead. It sets `stackable`: on a phone each domain becomes a card with its environment, policy and certificate under the name, so the environment is never cut under the actions column.

### C. Environment chip — `TableCellCategory` (optional)

One chip per row, following `skills/azion-ui-tables`: Environment is a `TableCellCategory` with the layers glyph (one neutral severity, so no environment reads as a status). Policy is plain text and Certificate is an outcome mark beside plain text, so the row keeps one chip. A record without an environment leaves its Environment and Policy cells empty instead of printing a placeholder.

### D. Certificate — `OutcomeIcon` (required)

The Certificate cell is a small `OutcomeIcon` beside the certificate's name, never a `Tag`: a domain with a certificate shows the `success` check and the certificate it is served with (`*.example.com`, `Platform (free)`); a domain with none shows the `neutral` dash and "No certificate" in `--text-muted`. The words name the certificate, so the check is named "Verified"; "No certificate" already says the state, so the dash is hidden from screen readers. The same rule holds wherever a certificate is listed: the Domains list of the console and the domains of a workload (`edit/edit-resource`).

### E. Row actions — `ResourceActions` (required)

`ResourceActions`, named after the record ("Actions for shop.example.com"), opens a menu placed `bottom-end`: Edit and, with `logsHref` and `metricsHref`, View logs and View metrics in the first group, Delete alone in the last. A record the platform generated (the default domain) cannot be edited or deleted: its menu holds those two links alone, and with neither address it has no menu.

### F. Footer — `Button` (required)

Below a top rule, a muted count on the left ("3 domains") and an outlined medium `Add <Module>` `Button` with a plus icon on the right. The row wraps on narrow cards.

### G. Load failure — `DataTable` failed state (optional)

When `error` is set, the `DataTable` draws its failed state (`ListState`) inside the card frame, with the message and Try again, so no second frame sits inside the card; the footer keeps Add domain at its end and drops the count, since nothing was counted.

### H. No domains — `EmptyState` (optional)

With no domains, the table's `#empty` slot holds a medium `EmptyState`: "No domains yet" and "Add a domain so this resource answers on your own hostname.", with no button of its own, since the footer's Add domain is the one way to add.

## Data

The card takes its domains and the request's state through props and emits every action; it fetches nothing. `DomainsCardDomain` and `DomainsCardProps` are exported from `detail-domains-card.vue`, and `sample.ts` holds the domains `variants/preview.vue` passes. The card never reads it: with `domains` left out it shows its empty state.

| Prop | Type | What it does |
| --- | --- | --- |
| `domains` | `DomainsCardDomain[]` | The rows and the footer count. Left out or `[]`, the empty state. |
| `loading` | `boolean` | The request is in flight: the table shows its loading state. |
| `error` | `string` | Why the domains failed to load, shown with Try again in the table's failed state. |
| `domainHref` | `(domain: DomainsCardDomain) => string` | The link of a domain's page; left out, the domain is text. |
| `logsHref` | `(domain) => string` | Builds the Events page filtered to a domain over the last 15 minutes; adds View logs to its … menu. Left out, the item is hidden. |
| `metricsHref` | `(domain) => string` | Builds the Metrics page filtered to a domain; adds View metrics after View logs. Left out, the item is hidden. |
| `labels` | `DomainsCardLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Add domain. |
| `retry` | `(event)` | Try again in the failed table. |
| `row-action` | `(event, { value, domain })` | Edit or Delete in a row menu. |

To go live, render the card from the settings section that owns the request:

```vue
<script setup lang="ts">
  import { useResourceDomains } from '@/api'
  import DetailDomainsCard from './detail-domains-card.vue'

  const { data, pending, error, refresh } = useResourceDomains()
  const loadError = "Could not load the domains. Check your connection and retry."
</script>

<template>
  <DetailDomainsCard
    :domains="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and `variants/`; nothing else imports the sample.

## Do

- Keep the card unpadded and the table borderless, so there is one border around the whole list.
- Keep one chip per row: the Environment `TableCellCategory`; every other attribute is plain text, with a glyph where it helps.
- Leave a cell empty when the attribute does not apply to that record.
- Hide the row menu on records the user cannot change, rather than showing disabled options.
- Count the records in the footer with the right singular or plural noun.
- Follow `skills/azion-ui-tables` for column kinds and the action column.

## Don't

- Don't add search, filters or pagination; switch to the `view/view-table` list when the list needs them.
- Don't use a primary or large button for Add; the page's Save belongs to the settings form.
- Don't put Delete in the same group as Edit, or use a destructive color in the menu trigger.
- Don't write a dash or "None" in cells that do not apply.
- Don't wrap the table in a second card or give it its own border.

## Copy

- **Translate or reword through `labels`:** every string lives in `domains-card-copy.ts`; pass `labels` with any key (`{ addDomain: 'Adicionar domínio' }`) to replace it.
- **Column headers:** short nouns without punctuation, e.g. "Domain", "Environment", "Policy", "Certificate".
- **Add action:** `Add <object>` in sentence case, e.g. "Add domain"; never "Create" inside a resource.
- **Count:** a number and the noun, singular or plural, e.g. "1 domain", "3 domains".
- **Row menu:** single verbs, e.g. "Edit", "Delete"; the trigger tooltip reads "Row actions".
- **Attribute values:** the value as the product names it, e.g. "Production", "Managed".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The row menu trigger's `aria-label` names the record, e.g. "Actions for shop.example.com", so a screen reader user knows which row it acts on.
- Menu option icons carry `aria-hidden="true"`; the option label is the accessible name.
- The action column has no visible header; its cells hold only the labeled trigger.
- The menu is reachable by keyboard, opens on Enter or Space and returns focus to its trigger on close.
- The count is plain text, read after the table, before the Add button.
- Hostnames and certificate names render `dir="ltr"`, so `*.example.com` keeps its order in right-to-left.
- The certificate check is named "Verified"; the dash beside "No certificate" is `aria-hidden`, since the words already say it.

## States

- Default: three domains from `domains`, one generated by the platform with no row menu, two the user added with Edit and Delete, and the footer counting them beside Add domain; `loading` shows the table's loading state and `error` its failed state with Try again.
- Loading: `loading`; the table shows its loading rows and the footer keeps Add domain.
- Empty: `domains` is `[]` or left out; the table's `#empty` slot holds a medium `EmptyState` ("No domains yet", "Add a domain so this resource answers on your own hostname.") and the footer counts 0 domains beside Add domain, the one way to add.
- Error: `error` set; the table's failed state shows the message with Try again inside the card, and the footer keeps Add domain at its end with no count.

## Related

- `edit/edit-resource`: the Settings tab whose Domains section renders this card.
- `view/view-table`: the full list, with filters and pages, for longer related lists.
- `edit/edit-delete-dialog`: the dialog behind the row menu's Delete.
- `DataTable`: the table this card wraps; see `skills/azion-ui-tables`.

## Variants

- `Default` — primary (the files below)
- `Loading` — Use while the domains load: the table shows its loading rows and the footer keeps Add domain.
- `Empty` — Use when the resource has no domains: pass `[]`. The footer's Add domain stays the one way to add.
- `Error` — Use when the domains could not load: pass the message in `error`, and answer `retry`.

Each variant is the same screen in another state: `get_block("detail/detail-domains-card", { variant })`, or the file under `blocks/detail/detail-domains-card/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-domains-card`, or read every file on [detail-domains-card/code.md](detail-domains-card/code.md).

- `blocks/detail/detail-domains-card/detail-domains-card.vue` (`Default`)
- `blocks/detail/detail-domains-card/sample.ts`
- `blocks/detail/detail-domains-card/domains-card-copy.ts`
