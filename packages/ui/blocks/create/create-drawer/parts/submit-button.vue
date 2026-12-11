<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface SubmitButtonProps {
    /** The save is in flight: the button spins. */
    loading?: boolean
    /** Why there is nothing to submit yet; set, the button is disabled and says why. */
    disabledReason?: string
  }

  withDefaults(defineProps<SubmitButtonProps>(), { loading: false, disabledReason: '' })

  defineSlots<{
    /** The button label. */
    default(): unknown
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <Button
    variant="primary"
    size="medium"
    :loading="loading"
    :disabled="!!disabledReason"
    :disabled-reason="disabledReason"
    type="submit"
    :aria-keyshortcuts="
      shortcutsEnabled && !disabledReason ? toAriaKeyshortcuts('meta+enter') : undefined
    "
  >
    <slot />
    <Kbd
      v-if="!disabledReason"
      meta
      key-name="enter"
      size="small"
      aria-hidden="true"
    />
  </Button>
</template>
