<script setup lang="ts">
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import type { DetailEnvironmentTab } from './detail-environment.vue'

  export interface EnvironmentTabBarProps {
    /** The Settings tab holds unsaved edits. */
    dirty?: boolean
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentTabBarProps>(), {
    dirty: false,
    labels: () => ({})
  })

  const tab = defineModel<DetailEnvironmentTab>({ required: true })

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const tabs = computed<{ value: DetailEnvironmentTab; label: string }[]>(() => [
    { value: 'overview', label: copy.value.tabOverview },
    { value: 'settings', label: copy.value.tabSettings }
  ])
</script>

<template>
  <div class="sticky top-0 z-10 bg-(--bg-canvas)">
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
