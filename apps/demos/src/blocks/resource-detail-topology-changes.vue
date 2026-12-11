<script setup lang="ts">
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import type { TopologyStagedChange } from './resource-detail.use-topology-staging'

  export interface TopologyChangesProps {
    /** The id of the heading that names the list. */
    headingId: string
    /** The staged changes. */
    changes: TopologyStagedChange[]
    /** What the list says when nothing is staged. */
    emptyText: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<TopologyChangesProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex flex-col gap-(--spacing-xs)"
  >
    <h3
      :id="headingId"
      class="m-0 text-label-md text-(--text-default)"
    >
      {{ copy.topologyChanges }}
    </h3>
    <ul
      v-if="changes.length"
      class="m-0 flex list-none flex-col gap-(--spacing-xs) p-0"
    >
      <li
        v-for="change in changes"
        :key="change.key"
        class="flex flex-wrap items-center justify-between gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
      >
        <span class="text-body-sm text-(--text-default)">{{ change.kind }}</span>
        <span class="text-body-sm text-(--text-muted)">{{
          copy.changeFromTo(change.from, change.to)
        }}</span>
      </li>
    </ul>
    <p
      v-else
      class="m-0 text-body-sm text-(--text-muted)"
    >
      {{ emptyText }}
    </p>
  </section>
</template>
