<script setup lang="ts">
  import type { DocPageHeaderProps } from '@aziontech/ui/doc-page-header'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { useInteractive } from '../composables/use-interactive'

  const props = withDefaults(
    defineProps<{
      title?: string
      metaActions?: NonNullable<DocPageHeaderProps['metaActions']>
    }>(),
    { title: '', metaActions: () => [] }
  )

  defineSlots<{
    title?(): unknown
    'title-trailing'?(): unknown
    actions?(): unknown
    description?(): unknown
    details?(): unknown
  }>()

  const interactive = useInteractive()
  const links = computed(() => props.metaActions.filter((action) => action.href))
</script>

<template>
  <DocPageHeader
    :title="title"
    :meta-actions="interactive ? metaActions : []"
  >
    <template
      v-if="$slots['title']"
      #title
    >
      <slot name="title" />
    </template>
    <template
      v-if="$slots['title-trailing']"
      #title-trailing
    >
      <slot name="title-trailing" />
    </template>
    <template
      v-if="$slots['actions']"
      #actions
    >
      <slot name="actions" />
    </template>
    <template
      v-if="$slots['description']"
      #description
    >
      <slot name="description" />
    </template>
    <template #details>
      <slot name="details" />
      <div
        v-if="!interactive && metaActions.length"
        class="flex h-7 items-center text-label-sm text-(--text-muted)"
        data-docs-meta-links
      >
        <Link
          v-for="action in links"
          :key="action.href"
          :href="action.href"
          :target="action.target"
          :label="action.label"
        />
      </div>
    </template>
  </DocPageHeader>
</template>
