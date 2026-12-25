<script setup lang="ts">
  import TooltipContent from '../../../overlay/tooltip/parts/tooltip-content.vue'

  defineOptions({
    name: 'ConversationHistoryTip',
    inheritAttrs: false
  })

  export interface ConversationHistoryTipProps {
    /** Returns the control the tip names and anchors to. */
    trigger: () => HTMLElement | null
    /** Text of the tip. */
    content: string
    /** Test id of the tip; its panel takes the panel suffix. */
    testId: string
    /** Keeps the tip closed. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ConversationHistoryTipProps>(), {
    disabled: false
  })

  const control = props.trigger()
  const isHovered =
    Boolean(control?.matches(':hover')) && globalThis.matchMedia('(hover: hover)').matches
  const engagedOnMount =
    !props.disabled && (isHovered || Boolean(control?.matches(':focus-visible')))
</script>

<template>
  <TooltipContent
    :trigger="trigger"
    :content="content"
    :test-id="testId"
    :disabled="disabled"
    :default-open="engagedOnMount"
    side="end"
  />
</template>
