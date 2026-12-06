<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import PanelFooter from '@aziontech/ui/panel-footer'

  export interface UpgradeFooterProps {
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Upgrade lists its keyboard shortcut. */
    shortcutsEnabled: boolean
  }

  defineProps<UpgradeFooterProps>()

  const emit = defineEmits<{
    cancel: [event: MouseEvent]
  }>()
</script>

<template>
  <PanelFooter>
    <div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:items-center md:justify-end">
      <div class="w-full md:w-fit">
        <Button
          class="w-full"
          type="button"
          label="Cancel"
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
          Upgrade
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
