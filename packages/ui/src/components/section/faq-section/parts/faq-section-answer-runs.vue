<script setup lang="ts">
  import type { FaqSectionAnswerRun } from '../lib/answer-run'

  defineOptions({ name: 'FaqSectionAnswerRuns', inheritAttrs: false })

  defineProps<{
    runs: FaqSectionAnswerRun[]
    newTabLabel: string
  }>()
</script>

<template>
  <template
    v-for="(run, runIndex) in runs"
    :key="runIndex"
  >
    <a
      v-if="run.href"
      :href="run.href"
      :target="run.external ? '_blank' : undefined"
      :rel="run.external ? 'noopener noreferrer' : undefined"
      class="text-link"
      >{{ run.text
      }}<span
        v-if="run.external"
        class="sr-only"
        >{{ ' ' + newTabLabel }}</span
      ></a
    >
    <strong v-else-if="run.strong">{{ run.text }}</strong>
    <em v-else-if="run.emphasis">{{ run.text }}</em>
    <template v-else>{{ run.text }}</template>
  </template>
</template>
