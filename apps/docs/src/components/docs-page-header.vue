<script setup lang="ts">
  import type { DocPageHeaderProps } from '@aziontech/ui/doc-page-header'
  import DocPageHeader from '@aziontech/ui/doc-page-header'

  withDefaults(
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
</script>

<template>
  <DocPageHeader
    :title="title"
    :meta-actions="metaActions"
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
    </template>
  </DocPageHeader>
</template>
