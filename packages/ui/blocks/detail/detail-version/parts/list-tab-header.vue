<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'

  export interface ListTabHeaderProps {
    /** The tab title. */
    title: string
    /** One sentence on what the list holds. */
    description: string
    /** The label of the heading action; empty hides it. */
    actionLabel: string
    /** The glyph of the heading action. */
    actionIcon: string
  }

  defineProps<ListTabHeaderProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent]
  }>()
</script>

<template>
  <PageHeader
    :title="title"
    :description="description"
    size="small"
    :heading-level="2"
  >
    <template #actions>
      <Button
        v-if="actionLabel"
        :label="actionLabel"
        variant="outline"
        size="medium"
        :icon="actionIcon"
        @click="(event: MouseEvent) => emit('action', event)"
      />
    </template>
  </PageHeader>
</template>
