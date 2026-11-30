<script setup lang="ts">
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocPageHeader from '@aziontech/ui/doc-page-header'

  defineProps<{
    title: string
    description: string
    items: { title: string; to: string; text: string }[]
    note?: string
  }>()
</script>

<template>
  <div
    class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <DocPageHeader
      :title="title"
      :description="description"
    />
    <DocCardGroup :columns="3">
      <DocCard
        v-for="item in items"
        :key="item.to"
        :title="item.title"
        :href="item.to"
      >
        {{ item.text }}
      </DocCard>
    </DocCardGroup>
    <p
      v-if="note"
      class="max-w-3xl text-body-sm text-(--text-muted)"
      data-docs-area-note
    >
      {{ note }}
    </p>
  </div>
</template>
