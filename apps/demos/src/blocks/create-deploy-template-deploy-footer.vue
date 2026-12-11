<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'
  import type { DeployTemplateLabels } from './create-deploy-template.vue'

  export interface DeployFooterProps {
    /** The settings are loading: Deploy is disabled. */
    loading?: boolean
    /** Deploy cannot run yet: the button is disabled and shows no shortcut. */
    disabled?: boolean
    /** The button text; empty reads Deploy. */
    label?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<DeployFooterProps>(), {
    loading: false,
    disabled: false,
    label: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Deploy was pressed. */
    deploy: [event: MouseEvent]
  }>()

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))
  const text = computed(() => props.label || copy.value.deploy)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div class="flex w-full justify-end">
    <div class="max-sm:w-full">
      <Button
        v-if="loading || disabled"
        key="loading"
        class="w-full"
        :label="text"
        variant="primary"
        size="large"
        disabled
      />
      <Button
        v-else
        key="ready"
        class="w-full"
        variant="primary"
        size="large"
        :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
        @click="(event: MouseEvent) => emit('deploy', event)"
      >
        {{ text }}
        <Kbd
          meta
          key-name="enter"
          size="small"
          aria-hidden="true"
        />
      </Button>
    </div>
  </div>
</template>
