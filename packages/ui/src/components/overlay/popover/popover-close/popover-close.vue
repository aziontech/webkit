<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { usePopoverContext } from '../composables/use-popover-context'

  defineOptions({
    name: 'PopoverClose',
    inheritAttrs: false
  })

  export interface PopoverCloseProps {
    /** Accessible label for the close control. Empty uses the locale catalog (`Close`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<PopoverCloseProps>(), {
    ariaLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ popover: en.popover })
  const ctx = usePopoverContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'popover-close')

  function onClick() {
    ctx.setOpen(false)
    ctx.focusTrigger()
  }
</script>

<template>
  <IconButton
    data-slot="popover-close"
    v-bind="attrs"
    icon="az az-x"
    :aria-label="props.ariaLabel || t('popover.close')"
    variant="outline"
    size="small"
    :data-testid="testId"
    @click="onClick"
  />
</template>
