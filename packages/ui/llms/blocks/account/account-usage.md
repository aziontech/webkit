# AccountUsage (`account/account-usage`)

> The Usage page of the organization settings: what the plan includes each month and how much this billing cycle used, one bar per amount, grouped by product family. People check whether a limit is close and change the plan. For the plan, invoices and payment methods use `account/account-billing`.

- Surface: app
- Source: `blocks/account/account-usage/account-usage.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-usage")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [EmptyState](../../components/empty-state.md), [Item](../../components/item.md), [PageHeader](../../components/page-header.md), [Progress](../../components/progress.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Tag](../../components/tag.md), `use-locale`
- Skills: `azion-ui-states`, `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-microcopy`

## Asked as

usage page; plan usage; plan limits; usage limits; quota usage; near limit; uso do plano; limites do plano; consumo do plano; página de uso; uso del plan; límites del plan

The Usage page of an organization: what its plan includes each month and how much the current billing cycle used, one amount per row. The reader opens it to check whether a limit is close before it is billed past it, and to change the plan when one is. It is its own item in the organization settings menu, beside Billing, and a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the breadcrumbs, the ⌘K palette and the `<main>`.

## When to use

- Use account-usage for the page that lists a plan's monthly limits with this cycle's usage, grouped by product.
- A sidebar or dashboard card that summarises the same numbers links here for the full list.

## When not to use

- The plan, invoices and payment methods: use `account/account-billing`.
- Usage charts over time, per product or per resource: use a `dashboard` block.
- Choosing another plan: use `account/account-change-plan-drawer`.

## Building blocks

### A. Page heading — `PageHeader`, `Tag`, `Button` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`), as on the general settings page, with "Usage" and one sentence of purpose. The plan is a small neutral `Tag` (`Pro plan`) beside the title, and Change plan is the one outlined action (emits `change-plan`); both are left out when the account has no plan.

### B. Bands — `SettingsGroup`, `Card`, `Item`, `SettingsRow` (required)

One `SettingsGroup` per product family, in the order the plan lists them (`group` of each limit: Build, Secure, Store, Observe; a limit with no `group` falls in Plan limits). Each band has a `hint` (what the plan includes and that usage past a limit is billed at the row's rate) and an `anchor`, over a flush `Card :padded="false"` whose `Item.List` holds one `SettingsRow` per limit. The bands stack with the spacing `SettingsGroup` gives itself, in one `section` named Plan limits.

### C. Usage row — `Progress`, `Tag` (required)

The row title is the metered amount and its description the rate past the limit. Its control is used of included (`88 GB / 100 GB`) and the share, over a small rounded `Progress` named `<label> used`. The bar is `info` (blue) inside the limit and `warning` (yellow) from 80%, and a band with rows near the limit shows a small warning `Tag` with the count (`1 Near Limit`) in its `info` slot, beside the heading.

### D. No plan and no usage — `EmptyState` (conditional)

With `plan` set to `null`, a flush `Card` holds an `EmptyState` with Choose a plan (primary, emits `change-plan`). With `limits` set to `[]`, a flush `EmptyState` says limits and usage appear when the first billing cycle starts.

### E. First load — `Skeleton`, `Alert` (Loading and Error)

While `loading`, three cards of Skeleton rows replace the bands and Change plan is disabled. With `error`, a danger `Alert` with Try again replaces them; Try again emits `retry`.

## Data

The page takes the limits and the plan through props and emits every action; it fetches nothing. `UsageLimit`, `AccountUsageProps` and `AccountUsageLabels` are exported from `account-usage.vue`, every visible string lives in `usage-copy.ts` (the values that hold a number or a name are functions), amounts follow the page locale, and `sample.ts` holds the plan and the six limits the preview passes. A left-out `plan` reads as no plan and left-out `limits` as no usage yet, never a sample.

| Prop | Type | What it does |
| --- | --- | --- |
| `limits` | `UsageLimit[]` | What the plan includes and this cycle's usage, one row each, banded by `group`. |
| `plan` | `string \| null` | The plan the limits belong to; `null` shows Choose a plan instead of the bands. |
| `loading` | `boolean` | The first load is in flight: Skeleton cards replace the bands. |
| `error` | `string` | Why the first load failed, in a danger Alert with Try again. |
| `labels` | `AccountUsageLabels` | Copy that replaces the English defaults of `usage-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `change-plan` | `(event)` | Change plan in the heading, or Choose a plan with none. |
| `retry` | `(event)` | Try again after a failed first load. |

To go live, render the page from a route that owns the request and send `change-plan` to the plan picker:

```vue
<script setup lang="ts">
  import { useRouter } from 'vue-router'

  import { useAccountUsage } from '@/api'
  import AccountUsage from './account-usage.vue'

  const router = useRouter()
  const { data, pending, error, refresh } = useAccountUsage()
  const loadError = 'Could not load your usage. Try again in a moment.'
</script>

<template>
  <AccountUsage
    :limits="data?.limits ?? []"
    :plan="data?.plan ?? null"
    :loading="pending"
    :error="error ? loadError : ''"
    @change-plan="router.push('/account/billing')"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.

## Do

- Keep the numbers the same as the plan usage card in the console sidebar: same amounts, same 80% threshold.
- Band the limits by the product family the plan lists them under, in its order.
- Put the rate past the limit in the row description, so the reader sees what crossing it costs.

## Don't

- Don't render a `Sidebar`, `AppHeader`, `Command` palette or `<main>` in the page; `ConsoleLayout` owns them.
- Don't colour a bar inside the limit `warning` or `danger`; blue means inside the plan.
- Don't put the usage back on a Billing tab; it is its own page in the settings menu.

## Copy

- **Page title:** "Usage"; description: "What your plan includes each month and how much this billing cycle used."
- **Plan:** `Pro plan`; action `Change plan`.
- **Bands:** `Build`, `Secure`, `Store`, `Observe`; tag `1 Near Limit`; hint "What Pro includes each month and how much this cycle used. Usage past a limit is billed at the rate under it."
- **Row:** `Object Storage`, `Then as low as $0.021 per GB-month`, `88 GB / 100 GB`, `88%`.
- **Empty:** "No plan yet", "Choose a plan to see what it includes each month and how much the account used.", `Choose a plan`; "No usage yet", "Limits and usage appear here when the first billing cycle starts."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Every bar is a `progressbar` named `<label> used`, with its value; the amount beside it reads "88 GB of 100 GB" to a screen reader.
- The near-limit state is said in words (the Tag and the share), never by colour alone.
- The bands are one `section` named Plan limits; each band heading is an h2 with an anchor.

## States

- Default: the Pro plan with six limits in four bands, two near the limit.
- Loading: `loading`; Skeleton cards in place of the bands.
- Error: `error`; a danger Alert with Try again in place of the bands.
- NoSubscription: `plan` is `null`; Choose a plan.
- Empty: `limits` is `[]`; No usage yet.

## Related

- `account/account-billing`: the plan, invoices and payment methods.
- `settings/settings-general`: the same page layout for the organization's general settings.
- `account/account-change-plan-drawer`: where Change plan leads.

## Variants

- `Default` — primary (the files below)
- `Loading` — Use while the first request runs: pass `loading`. The heading stays and Change plan is disabled.
- `Error` — Use when the usage could not load: pass the message in `error`, and answer `retry`.
- `NoSubscription` — Use when the account has no plan: pass `null` in `plan`. The page offers Choose a plan.
- `Empty` — Use when the plan has no usage yet: pass `[]` in `limits`. The page says when usage appears.

Each variant is the same screen in another state: `get_block("account/account-usage", { variant })`, or the file under `blocks/account/account-usage/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-usage`, or read every file on [account-usage/code.md](account-usage/code.md).

- `blocks/account/account-usage/account-usage.vue` (`Default`)
- `blocks/account/account-usage/sample.ts`
- `blocks/account/account-usage/usage-copy.ts`
- `blocks/account/account-usage/usage-format.ts`
- `blocks/account/account-usage/parts/usage-bands.vue`
