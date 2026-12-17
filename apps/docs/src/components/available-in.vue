<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import Tag from '@aziontech/ui/tag'
  import { computed, useId } from 'vue'

  import { availableHint, availableWays } from '../lib/available-in'
  import { format, messages as t } from '../lib/i18n'
  import type { ComponentChannel } from '../lib/types'

  const props = defineProps<{
    component: string
    channels: ComponentChannel[]
    generative: boolean
  }>()

  const ways = computed(() => availableWays(props.channels, props.generative))
  const hint = computed(() => availableHint(props.component, ways.value))

  const labelId = useId()
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-(--spacing-xs)"
    data-docs-available-in
  >
    <span class="inline-flex items-center gap-(--spacing-2xs)">
      <span
        :id="labelId"
        class="text-label-sm text-(--text-muted)"
        >{{ t.availableIn }}</span
      >
      <Hint
        :content="hint"
        :aria-label="format(t.availableInHintLabel, { component })"
      />
    </span>
    <ul
      class="m-0 flex list-none flex-wrap items-center gap-(--spacing-2xs) p-0"
      :aria-labelledby="labelId"
    >
      <li
        v-for="way in ways"
        :key="way.value"
        class="flex"
      >
        <Tag
          :label="way.label"
          severity="neutral"
          size="small"
        />
      </li>
    </ul>
  </div>
</template>
