<script setup lang="ts">
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

  export interface ExpandedDialogProps {
    /** Title of the expanded card. */
    title: string
    /** Description of the expanded card. */
    description: string
    /** The chart forms of the toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<ExpandedDialogProps>(), {
    forms: () => [],
    labels: () => ({})
  })

  const open = defineModel<boolean>('open', { default: false })
  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
</script>

<template>
  <Dialog
    v-model:open="open"
    size="large"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{ title }}</DialogTitle>
          <DialogDescription>{{ description }}</DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex min-w-0 flex-col gap-(--spacing-md)">
          <div v-if="forms.length">
            <ToggleGroup
              v-model="form"
              :options="forms"
              size="small"
              :aria-label="copy.chartFormFor(title)"
            />
          </div>
          <slot />
        </div>
      </PanelBody>
    </DialogContent>
  </Dialog>
</template>
