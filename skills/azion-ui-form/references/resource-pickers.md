# Resource pickers

A field whose value is another resource: the searchable picker, creating the missing resource without
leaving the form, and how the same values read back. It is a reference file of [Forms](../SKILL.md).

## A picker, never an ID field

A field whose value is the ID of another resource is a **searchable resource picker**: the person
types part of a name, sees names, and picks one; the ID travels in `v-model` and never has to be
read or typed. Each option shows the **name first**, with the kind or a shortened ID
(`org_01a1…3f2a`) as secondary text, so two resources with the same name can still be told apart.

The picker follows the long-list rule in `/azion-ui-ux-heuristics`: search past 7 options, a fixed
first batch with Load more, a no-match line, and a `Create <noun>` action when the person may not
have the resource yet ([Create flows](../../azion-ui-create-surface/SKILL.md), section 6). A whole
resource the flow may reuse or create gets its own band instead: the `create/create-resource-picker`
block (Existing / New).

| The field needs | Use |
| --- | --- |
| One resource (the default) | a `Select` with a search field |
| One resource, and typing is the way in (a directory of people, a large catalog) | a `Combobox` with server search |
| Several resources | a `MultiSelect` with `searchable` (and `:filter="false"` plus its `search` event when the server filters); the chosen ones show as chips with their names |
| A list filter on a referenced resource | a `PropertyFilter` property whose values come from `loadValues`, so the token prints the name while the URL keeps the ID ([Property filter](../../azion-ui-lists/references/property-filter.md)) |

## A `Select` with a search field

The search sits in `Select.Content`'s `#search` slot. `Select.Content` draws the rest from its props:

- `more-rows`, `loading-more`, `more-count` and `@load-more` for the Load more row (a divider, then one
  full-width button that reads `Load 20 more`; see Load more in
  [Loading, empty and error states](../../azion-ui-states/SKILL.md));
- `loading` for the first batch, `error` with `@retry` for a load that failed;
- `action-label` with `@action` for `Create <noun>`.

`display-value` on the `Select` names the chosen resource even when the current page of results does
not hold it (an edit form opens on a saved ID). A newer request aborts the older one, and only the
newest one may change the state.

```vue organization-picker.vue
<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { onBeforeUnmount, ref, watch } from 'vue'

  type Organization = { id: string; name: string }
  const props = defineProps<{
    listOrganizations: (query: {
      search: string
      page: number
      signal: AbortSignal
    }) => Promise<{ items: Organization[]; total: number }>
    selectedName?: string
  }>()

  const pageSize = 20
  const organizationId = ref('')
  const search = ref('')
  const items = ref<Organization[]>([])
  const total = ref(0)
  const page = ref(1)
  const loading = ref(false)
  const error = ref('')
  const names = new Map<string, string>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined

  const shortId = (id: string) => (id.length > 12 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id)

  async function load(next: number) {
    controller?.abort()
    const request = new AbortController()
    controller = request
    page.value = next
    loading.value = true
    error.value = ''
    try {
      const result = await props.listOrganizations({
        search: search.value.trim(),
        page: next,
        signal: request.signal
      })
      if (request !== controller) return
      result.items.forEach((item) => names.set(item.id, item.name))
      items.value = next === 1 ? result.items : [...items.value, ...result.items]
      total.value = result.total
    } catch {
      if (request === controller) error.value = 'Could not load organizations.'
    } finally {
      if (request === controller) loading.value = false
    }
  }

  watch(search, () => {
    clearTimeout(timer)
    timer = setTimeout(() => load(1), 250)
  })
  load(1)
  onBeforeUnmount(() => {
    clearTimeout(timer)
    controller?.abort()
  })
</script>

<template>
  <Field required>
    <Field.Label>Organization</Field.Label>
    <Select
      v-model="organizationId"
      placeholder="Select an organization"
      :display-value="(id: string) => names.get(id) ?? props.selectedName ?? shortId(id)"
    >
      <Select.Trigger />
      <Select.Content
        :loading="loading && page === 1"
        :error="error"
        :more-rows="items.length < total"
        :loading-more="loading && page > 1"
        :more-count="Math.min(pageSize, total - items.length)"
        @retry="load(page)"
        @load-more="load(page + 1)"
      >
        <template #search>
          <Input
            v-model="search"
            size="small"
            placeholder="Search by name"
            aria-label="Search organizations"
          />
        </template>
        <Select.Item
          v-for="organization in items"
          :key="organization.id"
          :value="organization.id"
        >
          {{ organization.name }}
          <span class="text-(--text-muted)">{{ shortId(organization.id) }}</span>
        </Select.Item>
      </Select.Content>
    </Select>
    <Field.Description>The organization that owns the new project.</Field.Description>
  </Field>
</template>
```

## A `Combobox` with server search

It fits when a first batch of names is enough: `:filter="false"` hands filtering to the server,
`:allow-custom="false"` rejects text that names no resource, `:loading` shows the spinner and the
loading row, `:error` with `@retry` shows a failed search, and each option's `description` carries the
secondary text. `search` fires on every keystroke, so debounce it; keep the chosen option in
`options`, or the field falls back to showing the raw value.

```vue assignee-picker.vue
<script setup lang="ts">
  import Combobox, { type ComboboxOption } from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { onBeforeUnmount, ref } from 'vue'

  type Person = { id: string; name: string; email: string }
  const props = defineProps<{ findPeople: (text: string) => Promise<Person[]> }>()

  const assigneeId = ref('')
  const options = ref<ComboboxOption[]>([])
  const query = ref('')
  const loading = ref(false)
  const error = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined
  let latest = 0

  async function find() {
    const id = ++latest
    loading.value = true
    error.value = ''
    try {
      const people = await props.findPeople(query.value.trim())
      if (id !== latest) return
      const chosen = options.value.find((option) => option.value === assigneeId.value)
      const found = people.map((person) => ({
        value: person.id,
        label: person.name,
        description: person.email
      }))
      options.value =
        chosen && !found.some((option) => option.value === chosen.value)
          ? [chosen, ...found]
          : found
    } catch {
      if (id === latest) error.value = 'Could not load people.'
    } finally {
      if (id === latest) loading.value = false
    }
  }

  function search(text: string) {
    query.value = text
    clearTimeout(timer)
    timer = setTimeout(find, 250)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Field>
    <Field.Label>Assignee</Field.Label>
    <Combobox
      v-model="assigneeId"
      :options="options"
      :filter="false"
      :allow-custom="false"
      :loading="loading"
      :error="error"
      placeholder="Search people by name or email"
      @search="search"
      @retry="find"
    />
  </Field>
</template>
```

Pasting a full ID into the search is still useful to people who have one: when the text matches
the ID's pattern, resolve it with the API's get-by-ID call and offer that one resource as the
result.

## Create the missing resource in place

A form whose field needs a resource or an item that does not exist yet never sends the reader to
another page to create it and come back: the typed work would be lost. The field offers
`Create <noun>`, and a drawer holding **that resource's own create form** (the same sections and
fields as its create page) opens over the form, creates it and selects it back; the form is exactly as
the user left it ([Drawers](../../azion-ui-navigation/references/drawers.md), Create what is missing).

| The form is in | The create form opens in |
| --- | --- |
| A page (a workload needs a digital certificate) | a `large` drawer |
| A `large` drawer (a rule needs an origin) | a `medium` drawer stacked over it, never a third (`create/create-drawer`, variant `NestedDrawer`) |

It holds for an item of the open resource (an origin) and for a first-level resource (a Certificate, a
Function, a Firewall) alike. Only a resource whose creation takes several steps (a repository import,
a provisioning wizard) opens its create page in a new tab instead, so the form keeps its typing, and
the field offers `Refresh`.

The example is the Origin field of a rule drawer (Rules Engine > Add rule > Origin > Create origin):

```vue rule-origin-field.vue
<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import type { SelectOptionItem } from '@aziontech/ui/select'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import CreateOriginDrawer from './create-origin-drawer.vue'

  defineProps<{ submitting: boolean }>()

  const originId = ref('')
  const originError = ref('')
  const origins = ref<SelectOptionItem<string>[]>([{ value: 'origin-api', label: 'api-backend' }])
  const childOpen = ref(false)

  const onOriginCreated = (origin: { id: string; name: string }) => {
    origins.value = [{ value: origin.id, label: origin.name }, ...origins.value]
    originId.value = origin.id
    originError.value = ''
    childOpen.value = false
    toast.success(`Origin "${origin.name}" created.`)
  }
</script>

<template>
  <Field
    required
    :invalid="!!originError"
    :disabled="submitting"
  >
    <Field.Label>Origin</Field.Label>
    <Select
      v-model="originId"
      :options="origins"
      placeholder="Select an origin"
      @update:model-value="originError = ''"
    >
      <Select.Trigger />
      <Select.Content
        action-label="Create origin"
        @action="childOpen = true"
      />
    </Select>
    <Field.Error v-if="originError">{{ originError }}</Field.Error>
  </Field>

  <CreateOriginDrawer
    v-model:open="childOpen"
    @created="onOriginCreated"
  />
</template>
```

`CreateOriginDrawer` is your own drawer: copy its shape from the `NestedDrawer` variant
(`parts/nested-form-drawer.vue`), which has the form, the footer, the leave guard and the failed save.

- **`Create <noun>` is `action-label` with `@action`, on a plain `v-model`.** `Select.Content` draws
  the row, closes the list and returns focus to the trigger before it emits `action`, so you control no
  open state and add no fake option for it.
- **Parent and child are two independent forms.** Each has its own `<form>`, its own `submitting` flag,
  its own `<fieldset :disabled>` and its own Save `:loading` (Pattern 1 of
  [Loading, empty and error states](../../azion-ui-states/SKILL.md), per drawer); neither save locks
  the other. Guard each handler against a second run and release the flag in `finally`.
- **On the child's save, wire the resource back into the parent**: append it to the `Select`'s options,
  set the parent's model to the new value, clear the parent's error for that field, `toast.success`,
  close the child. The parent form keeps everything else the user had typed.
- **A child whose save fails stays open** with what was typed and a way to try again.
- **Stacking is built in.** The child `Drawer` portals after the parent, so it sits over it at the same
  layer, and `Select.Content` already sits above every drawer. Add no `z-*` overrides to the overlay,
  the content or the popups.
- Everything else follows the drawer form: Approach A sections inside each drawer, validation on
  submit only, Enter submits through the Save `Button type="submit"`.

## Reading it back: IDs and times in read views

The same values in a detail page or a table: **the name first**, linked by name; the ID as
secondary mono text with a copy button (`TableCellId`, with `resource` naming what it copies); a time
as `Timestamp` or `TableCellTime`, relative with the absolute date a hover away. [Tables](../../azion-ui-tables/SKILL.md)
owns the cell recipes.
