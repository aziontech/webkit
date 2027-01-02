<script setup lang="ts">
  import { computed } from 'vue'

  import { pageSource } from '../lib/areas'
  import { cached, keys } from '../lib/data'
  import type { MarkdownDoc } from '../lib/types'
  import MarkdownParts from './markdown-parts.vue'

  const props = defineProps<{ route: string }>()

  const doc = computed(() => {
    const path = pageSource(props.route)
    return path ? cached<MarkdownDoc>(keys.markdown(path)) : undefined
  })
</script>

<template>
  <section
    v-if="doc"
    class="flex max-w-4xl flex-col gap-(--spacing-sm)"
    data-docs-source
  >
    <MarkdownParts :parts="doc.parts" />
  </section>
</template>
