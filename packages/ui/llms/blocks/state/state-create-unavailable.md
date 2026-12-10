# StateCreateUnavailable (`state/state-create-unavailable`)

> What a create route renders when the resource cannot be created there (no form in the app, or no create endpoint in the API): the route's PageHeader, then a flush Card with an EmptyState saying what cannot be done and why, Back to Resources and Documentation, and, when another way in exists, a Via CLI row with the command and a CopyButton. Never a form that cannot submit or an error page. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/state/state-create-unavailable/state-create-unavailable.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-create-unavailable")`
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

A flush `Card` holding the explanation and the other way in.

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

- `Default` — primary (the code below)
- `NoEndpoint` — No create endpoint: Resources can't be created yet, no surface can add one, existing ones stay editable; no CLI row.

Each variant is the same screen in another state: `get_block("state/state-create-unavailable", { variant })`, or the file under `blocks/state/state-create-unavailable/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'

  import CreateUnavailableCli from './parts/create-unavailable-cli.vue'

  export interface CreateUnavailableProps {
    /** The page heading, the create route's own name. */
    title?: string
    /** What cannot be done here, in the empty state's heading. */
    emptyTitle?: string
    /** Why, and what the person can still do, in one or two sentences. */
    emptyDescription?: string
    /** A command that creates the resource from a terminal; empty hides the CLI row. */
    command?: string
    /** Where the list of this resource lives. */
    backHref?: string
    /** The label of the way back to the list. */
    backLabel?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
  }

  withDefaults(defineProps<CreateUnavailableProps>(), {
    title: 'Create resource',
    emptyTitle: "Resources can't be created here yet",
    emptyDescription:
      'This console has no form for resources yet. Create one with the Azion CLI, and it shows up in your list to view and manage here.',
    command: 'azion deploy',
    backHref: '/resources',
    backLabel: 'Back to Resources',
    docsHref: 'https://example.com/docs/resources'
  })

  const emit = defineEmits<{
    back: [event: MouseEvent]
  }>()
</script>

<template>
  <div
    data-block="state/state-create-unavailable"
    class="layout-boundary"
  >
    <div class="layout-column flex flex-col">
      <PageHeader :title="title" />
      <section class="layout-section-start">
        <Card :padded="false">
          <template #default>
            <EmptyState
              icon="az az-circle-off"
              :title="emptyTitle"
              :description="emptyDescription"
            >
              <template #actions>
                <div class="flex w-full flex-col gap-(--spacing-xs) md:w-fit md:flex-row">
                  <Button
                    :label="backLabel"
                    icon="az az-arrow-left"
                    variant="secondary"
                    size="medium"
                    :href="backHref"
                    class="w-full"
                    @click="(event: MouseEvent) => emit('back', event)"
                  />
                  <Button
                    label="Documentation"
                    aria-label="Documentation (opens in a new tab)"
                    icon="az az-book"
                    variant="outline"
                    size="medium"
                    :href="docsHref"
                    target="_blank"
                    class="w-full"
                  />
                </div>
              </template>
            </EmptyState>
            <CreateUnavailableCli
              v-if="command"
              :command="command"
            />
          </template>
        </Card>
      </section>
    </div>
  </div>
</template>
```

## `parts/create-unavailable-cli.vue`

```ts
<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'

  export interface CreateUnavailableCliProps {
    /** The command the row shows and copies. */
    command: string
  }

  defineProps<CreateUnavailableCliProps>()
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item>
        <Item.Media type="icon">
          <i
            class="az az-terminal text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>Via CLI</Item.Title>
          <Item.Description
            >Run the command in your project to create it from a terminal.</Item.Description
          >
        </Item.Content>
        <div class="flex basis-full justify-end md:max-w-(--container-3xs) md:flex-1 md:basis-auto">
          <Item.Actions class="w-full">
            <InputGroupRoot class="w-full">
              <Input
                :model-value="command"
                class="min-w-0 flex-1"
                aria-label="Via CLI command"
                readonly
                monospace
                :spellcheck="false"
              />
              <CopyButton
                :value="command"
                aria-label="Copy the Via CLI command"
                copied-label="Command copied"
                size="small"
              />
            </InputGroupRoot>
          </Item.Actions>
        </div>
      </Item>
    </Item.List>
  </div>
</template>
```
