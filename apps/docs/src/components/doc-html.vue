<script setup lang="ts">
  import { computed, defineAsyncComponent } from 'vue'

  import { splitTables } from '../lib/html-tables'
  import RawHtml from './raw-html.vue'

  const DocTable = defineAsyncComponent(() => import('./doc-table.vue'))

  const props = withDefaults(defineProps<{ html: string; tag?: string }>(), { tag: 'div' })

  const parts = computed(() => splitTables(props.html))
</script>

<template>
  <template
    v-for="(part, index) in parts"
    :key="index"
  >
    <RawHtml
      v-if="part.kind === 'html'"
      :tag="tag"
      :html="part.html"
    />
    <DocTable
      v-else
      :head="part.head"
      :rows="part.rows"
      :align="part.align"
      :caption="part.caption"
    />
  </template>
</template>
