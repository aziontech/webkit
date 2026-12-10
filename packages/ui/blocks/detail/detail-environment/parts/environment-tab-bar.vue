<script setup lang="ts">
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'

  import type { DetailEnvironmentTab } from '../detail-environment.vue'

  export interface EnvironmentTabBarProps {
    /** The Settings tab holds unsaved edits. */
    dirty?: boolean
  }

  withDefaults(defineProps<EnvironmentTabBarProps>(), { dirty: false })

  const tab = defineModel<DetailEnvironmentTab>({ required: true })

  const tabs: { value: DetailEnvironmentTab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'settings', label: 'Settings' }
  ]
</script>

<template>
  <div class="sticky top-0 z-1 bg-(--bg-canvas)">
    <PageTabs v-model="tab">
      <Tabs.Trigger
        v-for="item in tabs"
        :key="item.value"
        :value="item.value"
        :label="item.label"
        :dirty="dirty && item.value === 'settings'"
      />
    </PageTabs>
  </div>
</template>
