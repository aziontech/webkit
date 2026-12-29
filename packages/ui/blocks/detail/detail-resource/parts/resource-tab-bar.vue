<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'

  const props = defineProps<{
    /** The resource name, the page's visually hidden h1 above the tabs. */
    heading: string
    /** The tabs, in order. */
    tabs: { value: string; label: string }[]
    /** The tab that holds unsaved changes; empty when none does. */
    dirtyTab?: string
    /** Address of the Events page filtered to this resource; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }>()

  const model = defineModel<string>({ required: true })

  defineSlots<{ actions?(): unknown }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <h1 class="sr-only">{{ heading }}</h1>
  <div class="sticky top-0 z-10 bg-(--bg-canvas)">
    <PageTabs v-model="model">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
        :dirty="Boolean(dirtyTab) && tab.value === dirtyTab"
      />
      <template
        v-if="$slots.actions || eventsHref"
        #actions
      >
        <Button
          v-if="eventsHref"
          :label="copy.viewInEvents"
          variant="outline"
          size="medium"
          icon="az az-real-time-events"
          :href="eventsHref"
        />
        <slot name="actions" />
      </template>
    </PageTabs>
  </div>
</template>
