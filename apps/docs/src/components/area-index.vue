<script setup lang="ts">
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocPageHeader from '@aziontech/ui/doc-page-header'

  defineProps<{
    title: string
    description: string
    items: { title: string; to: string; text: string; lang?: string }[]
    breadcrumbs?: { label: string; href?: string }[]
  }>()

  defineSlots<{ default?(): unknown }>()
</script>

<template>
  <div
    class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
  >
    <DocPageHeader
      :title="title"
      :description="description"
      :breadcrumbs="breadcrumbs"
    />
    <slot />
    <DocCardGroup :columns="3">
      <DocCard
        v-for="item in items"
        :key="item.to"
        :title="item.title"
        :href="item.to"
        :lang="item.lang"
      >
        {{ item.text }}
      </DocCard>
    </DocCardGroup>
  </div>
</template>
