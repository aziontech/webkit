<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'

  export interface UpgradeFooterProps {
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeFooterProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    cancel: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <PanelFooter>
    <div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:items-center md:justify-end">
      <div class="w-full md:w-fit">
        <Button
          class="w-full"
          type="button"
          :label="copy.cancel"
          variant="outline"
          size="medium"
          :disabled="submitting"
          @click="(event: MouseEvent) => emit('cancel', event)"
        />
      </div>
      <div class="w-full md:w-fit">
        <Button
          class="w-full"
          variant="primary"
          size="medium"
          :loading="submitting"
          type="submit"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+Enter Control+Enter' : undefined"
        >
          {{ copy.upgrade }}
          <Kbd
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  </PanelFooter>
</template>
