<script setup lang="ts">
  import MathFormula from '../../../ai/lib/math-formula'
  import { linkedRel } from '../../lib/linked-cell'
  import type { ArticleBodySectionRun } from '../article-body-section.vue'

  defineOptions({ name: 'ArticleBodySectionRuns', inheritAttrs: false })

  defineProps<{
    runs: ArticleBodySectionRun[]
    newTabLabel: string
  }>()

  const isRemote = (href: string): boolean => /^https?:/i.test(href)
  const linkTarget = (href: string): '_blank' | undefined => (isRemote(href) ? '_blank' : undefined)
</script>

<template>
  <template
    v-for="(run, runIndex) in runs"
    :key="runIndex"
  >
    <a
      v-if="run.kind === 'link'"
      :href="run.href"
      :target="linkTarget(run.href)"
      :rel="linkedRel(linkTarget(run.href))"
      >{{ run.text
      }}<span
        v-if="isRemote(run.href)"
        class="sr-only"
        >{{ ' ' + newTabLabel }}</span
      ></a
    >
    <strong v-else-if="run.kind === 'strong'">{{ run.text }}</strong>
    <em v-else-if="run.kind === 'em'">{{ run.text }}</em>
    <code v-else-if="run.kind === 'code'">{{ run.text }}</code>
    <MathFormula
      v-else-if="run.kind === 'math'"
      :tex="run.text"
    />
    <template v-else>{{ run.text }}</template>
  </template>
</template>
