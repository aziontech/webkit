# List states and Load more

Part of [Loading, empty and error states](../SKILL.md), which says which state a view owns and what renders it.

Every list, table and picker shows its states through one `ListState`: it picks loading, failed, empty or
no match from what you pass, draws it and announces it. The components that hold a list (`Table`,
`DataTable`, `Select`, `Tree` and the others) already carry it, so use their props there and place a
`ListState` yourself only under a list you write.

## Render the states of a list

The rows, then one `ListState` for loading, failed and empty:

```vue list-page.vue
<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'

  type Row = { id: string; name: string }
  const rows = ref<Row[]>([])
  const loading = ref(true)
  const error = ref('')

  const fetchRows = async (): Promise<Row[]> => {
    const response = await fetch('/api/workloads')
    if (!response.ok) throw new Error('The workloads could not be loaded.')
    return response.json()
  }
  const onCreate = () => {
    /* open the create flow */
  }

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      rows.value = await fetchRows()
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }
  onMounted(load)
</script>

<template>
  <!-- the rows show only when there is something to show -->
  <ul
    v-if="!loading && !error"
    class="flex flex-col gap-(--spacing-xs)"
  >
    <li
      v-for="r in rows"
      :key="r.id"
    >
      {{ r.name }}
    </li>
  </ul>

  <!-- ListState picks loading, failed or empty, draws it and announces it -->
  <ListState
    :loading="loading"
    :error="error"
    error-title="Could not load the workloads"
    :count="rows.length"
    empty-title="No workloads yet"
    @retry="load"
  >
    <!-- Loading: reserve the shape of the arriving rows -->
    <template #loading>
      <div class="flex flex-col gap-(--spacing-sm)">
        <Skeleton
          v-for="n in 3"
          :key="n"
          variant="rectangle"
          width="100%"
          height="44px"
        />
      </div>
    </template>

    <!-- Empty: one reason + one action; role none because ListState announces it -->
    <template #empty>
      <EmptyState
        role="none"
        title="No workloads yet"
        description="Create your first workload to see it here."
      >
        <template #actions>
          <Button
            label="Create workload"
            variant="primary"
            @click="onCreate"
          />
        </template>
      </EmptyState>
    </template>
  </ListState>
</template>
```

## Load more: a divider, then one full-width button

A list that loads in pages ends in the Load more row of `ListState`: a divider across the panel
under the last row, then one full-width ghost button that names the next page, `Load 10 more`. Pass
`more-rows` while rows remain, `more-count` with the size of the next page (the smaller of the
batch and what is left), and `loading-more` while the page is on its way; answer `load-more` by
fetching it. The button keeps focus and stays in its loading state while `loading-more` is on, then
the row leaves when the last page arrives. The pickers (`Select.Content`, `MultiSelect.Content`,
`Command`) take the same `more-rows`, `loading-more` and `load-more` and draw the same row; `Combobox`
takes them on `ComboboxLoadMore` in its `load-more` slot.

```vue
<script setup lang="ts">
  import ListState from '@aziontech/ui/list-state'
  import { computed, ref } from 'vue'

  const PAGE_SIZE = 10
  const props = defineProps<{
    fetchPage: (offset: number) => Promise<{ items: { id: string; name: string }[]; total: number }>
  }>()

  const rows = ref<{ id: string; name: string }[]>([])
  const total = ref(0)
  const loadingMore = ref(false)
  const nextCount = computed(() => Math.min(PAGE_SIZE, total.value - rows.value.length))

  async function loadMore() {
    loadingMore.value = true
    try {
      const page = await props.fetchPage(rows.value.length)
      rows.value = [...rows.value, ...page.items]
      total.value = page.total
    } finally {
      loadingMore.value = false
    }
  }
</script>

<template>
  <ul>
    <li
      v-for="row in rows"
      :key="row.id"
    >
      {{ row.name }}
    </li>
  </ul>
  <ListState
    :count="rows.length"
    :more-rows="nextCount > 0"
    :more-count="nextCount"
    :loading-more="loadingMore"
    @load-more="loadMore"
  />
</template>
```

- **Do:** lay the row edge to edge at the bottom of its panel or card, so the divider spans it and
  the button sits the same distance from the divider and from the bottom edge, and name the next
  page in the label (`Load 10 more`); the last page names what is left (`Load 3 more`).
- **Don't:** hand-roll a Load more button in a footer slot, a text link, or a second divider over
  the row (`ListState` draws the divider and the button), or replace the rows with a spinner while
  the next page loads; the rows stay and the button shows the loading state.
